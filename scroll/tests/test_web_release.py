"""Run with python3 -B tests/test_web_release.py. Uses an ephemeral loopback port."""
import gzip
import hashlib
import re
import sys
import unittest
from http.client import HTTPConnection
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
from unittest.mock import patch
from urllib.parse import urlsplit
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import serve
from tools.web_zip import package
from tools.web_release import PageTags, WebReader, export_site


class ReaderTest(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name).resolve()
        for name, value in {"HERE": root, "READER": WebReader(serve.resolve)}.items():
            replacement = patch.object(serve, name, value)
            replacement.start()
            self.addCleanup(replacement.stop)
        (root / "assets/sound").mkdir(parents=True)
        (root / "assets/sound/pipa.mp3").write_bytes(b"0123456789")
        (root / "index.html").write_text(
            '<link rel="stylesheet" href="expanse/main.css">\n'
            '<style>body{margin:0}</style><script>window.start=1</script>'
            '<script src="a.js"></script>\n<script src="b.js"></script>'
            '<script defer src="extra.js"></script><script src="end.js"></script>')
        (root / "src/expanse").mkdir(parents=True)
        (root / "src/expanse/main.css").write_text(
            'a{src:url(f.woff2)}b{src:url("../assets/b.jpg")}c{src:url(data:image/svg+xml,c)}')
        (root / "a.js").write_text("const a=1 //" + "x" * 800)
        (root / "b.js").write_text("(() => console.log(a))()")
        (root / "end.js").write_text("console.log('end')")
        server = serve.ThreadingHTTPServer((serve.HOST, 0), serve.Reader)
        self.port = server.server_port
        Thread(target=server.serve_forever, args=(.01,), daemon=True).start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)

    def request(self, path, headers=None, method="GET", status=200):
        conn = HTTPConnection(serve.HOST, self.port, timeout=4)
        try:
            conn.request(method, path, headers=headers or {})
            res = conn.getresponse()
            self.assertEqual(res.status, status, path)
            return res.read(), res.headers
        finally:
            conn.close()

    def test_order_and_refresh(self):
        html, headers = self.request("/")
        self.assertEqual(self.request("/?source=1")[0], (serve.HERE / "index.html").read_bytes())
        self.assertIn(b'<style>body{margin:0}</style><script>window.start=1</script>', html)
        self.assertIn(b'<script defer src="extra.js"></script>', html)
        css, js, end = re.findall(r'reader-[a-f0-9]{24}\.\w+', html.decode())
        self.assertEqual(self.request("/" + css)[0],
                         b'a{src:url("expanse/f.woff2")}b{src:url("assets/b.jpg")}c{src:url(data:image/svg+xml,c)}')
        self.assertIn(b'\n;\n(() => console.log(a))()', self.request("/" + js)[0])
        self.assertEqual(self.request("/" + end)[0], b"console.log('end')")
        (serve.HERE / "b.js").write_text("console.log('changed')")
        updated, _ = self.request("/index.html", {"If-None-Match": headers["ETag"]})
        self.assertNotIn(js.encode(), updated)
        self.request("/" + js)  # A page open during an edit can finish loading.

    def test_cache_and_range(self):
        path = "/" + re.search(r'reader-[a-f0-9]+\.js', self.request("/")[0].decode()).group()
        accept = {"Accept-Encoding": "br, gzip"}
        body, headers = self.request(path, accept)
        self.assertIn("immutable", headers["Cache-Control"])
        self.assertEqual(gzip.decompress(body), self.request(path, {"Accept-Encoding": "gzip;q=0, *"})[0])
        self.assertEqual(self.request(path, accept, "HEAD")[1]["Content-Length"], str(len(body)))
        self.request(path, {**accept, "If-None-Match": 'W/' + headers["ETag"]}, status=304)
        audio = "/sound/pipa.mp3"
        self.assertEqual(self.request(audio, {"Range": "bytes=1-3"}, status=206)[0], b"123")
        self.assertEqual(self.request(audio, {"Range": "bytes=-2"}, status=206)[0], b"89")
        self.request(audio, {"Range": "bytes=10-"}, status=416)
        self.request(audio, {"Range": "bytes=3-", "If-Range": '"old"'})

    def test_reading_allowlist(self):
        timing = serve.HERE / "src/expanse/recitations.js"
        timing.write_text("window.ShanRecitations={}")
        (serve.HERE / "assets/sound/readings").mkdir()
        (serve.HERE / "assets/sound/readings/pipa.mp3").write_bytes(b"test")
        (serve.HERE / "assets/sound/local.mp3").write_bytes(b"private")
        self.request("/sound/readings/pipa.mp3", status=404)
        self.request("/sound/local.mp3", status=404)
        self.request("/assets/sound/local.mp3", status=404)
        self.request("/assets/sound/readings/pipa.mp3", status=404)
        self.request("/src/expanse/recitations.js", status=404)
        timing.write_text('window.ShanRecitations={"pipa":[0,0,100,1]}')
        self.assertEqual(self.request("/sound/readings/pipa.mp3")[0], b"test")

    def test_separate_recordings(self):
        folder = serve.HERE / "media"
        (folder / "expanse").mkdir(parents=True)
        audio = folder / "sound/readings"
        audio.mkdir(parents=True)
        cues = folder / "expanse/recitations.js"
        cues.write_text('window.ShanRecitations={"pipa":[0,0,100,1]}')
        (audio / "private.mp3").write_bytes(b"private")
        reader = serve.reader_with_recordings(folder)
        self.assertEqual(reader.resolve(Path("a.js")), serve.HERE / "a.js")
        key = Path("sound/readings/pipa.mp3")
        with self.assertRaises(ValueError):
            reader.resolve(key)
        (audio / "pipa.mp3").write_bytes(b"audio")
        self.assertEqual(reader.resolve(key).read_bytes(), b"audio")
        with self.assertRaises(ValueError):
            reader.resolve(Path("sound/readings/private.mp3"))
        with self.assertRaises(ValueError):
            serve.resolve(key)
        cues.write_text('window.ShanRecitations={}')
        with self.assertRaises(ValueError):
            serve.reader_with_recordings(folder)

    def test_checkout_recordings(self):
        (serve.HERE / "src/expanse/recitations.js").write_text('window.ShanRecitations={"pipa":[0,0,100,1]}')
        audio = serve.HERE / "assets/sound/readings"
        audio.mkdir()
        (audio / "pipa.mp3").write_bytes(b"sample")
        reader = serve.reader_with_recordings(serve.HERE)
        self.assertEqual(reader.resolve(Path("sound/readings/pipa.mp3")), audio / "pipa.mp3")
        with self.assertRaises(ValueError):
            reader.resolve(Path("assets/sound/readings/pipa.mp3"))

    def test_access(self):
        self.request("/", {"Host": "external.test"}, status=403)
        (serve.HERE / "secret.pdf").write_bytes(b"private")
        (serve.HERE / "a-link.js").symlink_to(serve.HERE / "secret.pdf")
        for path in ["/secret.pdf", "/expanse/%2E%2E/a.js", "/a-link.js", "/reader-000.js"]:
            self.request(path, status=404)


class StaticExportTest(unittest.TestCase):
    def test_release(self):
        with TemporaryDirectory() as directory:
            site = Path(directory) / "reader"
            export_site(serve.READER, site, serve.NOTICES)
            for name in ("index.html", "progress.html", "city/index.html", "tide/index.html"):
                page = site / name
                for link in PageTags(page.read_text()).links:
                    self.assertTrue((page.parent / link).is_file(), link)
            guide = (site / "progress.html").read_text()
            files = re.findall(r'href="(guide-[0-9a-f]{24}\.(?:css|js))"', guide)
            self.assertEqual(len(files), 2)
            self.assertTrue(all((site / name).is_file() for name in files))
            self.assertNotIn('<script src="', guide)
            html = (site / "index.html").read_text()
            self.assertIn('id="shan-opening"', html)
            self.assertNotIn("<!-- first landscape -->", html)
            self.assertNotIn("data:image/webp;base64,", html)
            self.assertNotIn("first-view", html)
            self.assertNotIn("first-view", guide)
            self.assertFalse(any((site / "expanse").glob("first-view.*")))
            self.assertLess(len(gzip.compress(html.encode(), 5)), 100 * 1024)
            script = re.search(r'<link id="reader-code" rel="preload" as="script" href="(reader-[a-f0-9]+\.js)">', html)
            self.assertIsNotNone(script)
            self.assertTrue((site / script.group(1)).is_file())
            rules = (site / "_headers").read_text()
            bundles = {p.name for p in site.iterdir()
                       if re.fullmatch(r"(reader|guide)-[0-9a-f]{24}\.(css|js)", p.name)}
            self.assertEqual(len(bundles), 4)
            self.assertEqual(set(re.findall(r"^/(.+)$", rules, re.M)), bundles)
            self.assertEqual(rules.count("max-age=31536000, immutable"), len(bundles))
            self.assertNotIn('<script src="reader-', html)
            for license in serve.NOTICES | {"textbooks/pdfjs/LICENSE"}:
                self.assertTrue((site / license).is_file(), license)
            for pattern in ("cmaps/*.bcmap", "standard_fonts/*.pfb", "wasm/openjpeg.wasm"):
                self.assertTrue(any((site / "textbooks/pdfjs").glob(pattern)), pattern)
            audio = {p.relative_to(site).as_posix() for p in site.rglob("*.mp3")}
            self.assertEqual(audio, serve.INSTRUMENTS | serve.reading_files(serve.resolve))
            self.assertFalse((site / "previews").exists())
            self.assertFalse(any(site.rglob("*.pdf")))
            self.assertFalse(any(site.rglob("*.py")))
            for notice in serve.NOTICES:
                if not notice.endswith(".md"):
                    continue
                page = site / notice
                text = page.read_text(encoding="utf-8")
                self.assertNotIn("127.0.0.1", text)
                for href in re.findall(r"\]\(([^)\s]+)\)", text):
                    url = urlsplit(href)
                    if not url.scheme and url.path:
                        self.assertFalse(url.path.startswith("/"), href)
                        self.assertTrue((page.parent / url.path).is_file(), href)
            self.assertIn("](progress.html)", (site / "books.md").read_text())
            self.assertIn("](../index.html#shan/playPipa?fold=player)",
                          (site / "expanse/浔阳·两把琵琶.md").read_text())
            # The compiled stylesheet is at the site root, independent of
            # where the static server mounts it.
            for css in site.rglob("*.css"):
                for _, href in re.findall(r"""url\(\s*(["']?)(.*?)\1\s*\)""", css.read_text()):
                    url = urlsplit(href.strip())
                    if not url.scheme and url.path:
                        self.assertFalse(url.path.startswith("/"), href)
                        self.assertTrue((css.parent / url.path).is_file(), href)

    def test_zip(self):
        with TemporaryDirectory() as directory:
            dest = Path(directory) / "长卷.zip"
            (dest.parent / "personal.pdf").write_bytes(b"private")
            count = package(dest)
            with ZipFile(dest) as archive:
                names = archive.namelist()
                self.assertEqual(len(names), count)
                self.assertEqual(sorted(set(names)), names)
                self.assertIn("index.html", names)
                self.assertTrue(archive.getinfo("art/关沟.md").flag_bits & 0x800)
                self.assertTrue(serve.NOTICES.issubset(names))
                # The only non-reader file is generated routing metadata.
                self.assertEqual({key for key in names if not serve.public_type(Path(key))}, {"_headers"})
                self.assertFalse(any(key.startswith(("previews/", "tests/", "tools/"))
                                     or key.endswith((".gz", ".pdf", ".py")) for key in names))
            with self.assertRaises(FileExistsError):
                package(dest)
            original = hashlib.sha256(dest.read_bytes()).digest()
            package(dest, force=True)
            self.assertEqual(original, hashlib.sha256(dest.read_bytes()).digest())
            package(dest, force=True, precompress=True)
            with ZipFile(dest) as archive:
                self.assertTrue(set(names).issubset(archive.namelist()))
                self.assertIn("index.html.gz", archive.namelist())
                for key in set(archive.namelist()).difference(names):
                    self.assertTrue(key.endswith(".gz"))
                    self.assertEqual(gzip.decompress(archive.read(key)), archive.read(key[:-3]))


if __name__ == "__main__":
    unittest.main()
