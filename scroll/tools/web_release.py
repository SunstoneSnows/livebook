"""Compile adjacent classic scripts and styles for each entry, in order."""

import hashlib
import json
import posixpath
import re
import shutil
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from threading import Lock
from urllib.parse import unquote, urlsplit

from tools.paths import source_path


def digest(data):
    return hashlib.sha256(data).hexdigest()[:24]


class PageTags(HTMLParser):
    """Record source spans instead of serializing or rewriting inline markup."""

    def __init__(self, text):
        super().__init__()
        self.text = text
        self.lines = [0] + [m.end() for m in re.finditer("\n", text)]
        self.links = set()
        self.groups = []
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == "link" and attr.get("rel") == "stylesheet":
            ext, name = "css", attr.get("href")
            plain = len(attrs) == 2
        elif tag == "script":
            ext, name = "js", attr.get("src")
            plain = len(attrs) == 1
        else:
            return
        if not name or not re.fullmatch(r"[\w./-]+\." + ext, name):
            return
        self.links.add(name)
        # Qualified tags (defer, media, crossorigin, etc.) retain their semantics.
        if not plain or ".." in Path(name).parts or name.startswith("/"):
            return
        line, column = self.getpos()
        start = self.lines[line - 1] + column
        end = start + len(self.get_starttag_text())
        if tag == "script":
            if not self.text.startswith("</script>", end):
                return
            end += len("</script>")
        if self.groups:
            prev = self.groups[-1]
            if prev[2] == ext and not self.text[prev[1]:start].strip():
                prev[1] = end
                prev[3].append(name)
                return
        self.groups.append([start, end, ext, [name]])


def stylesheet_text(path, text):
    """The bundle lives beside index.html, including when deployed in a subfolder."""
    def rebase(match):
        url = match.group(2)
        if re.match(r"^(?:[\w+.-]+:|/|#)", url):
            return match.group()
        name = posixpath.normpath(posixpath.join(path.parent.as_posix(), url))
        return 'url("' + name + '")'

    return re.sub(r'''url\(\s*(["']?)(.*?)\1\s*\)''', rebase, text)


def stamp(path):
    st = path.stat()
    return st.st_ino, st.st_size, st.st_mtime_ns, st.st_ctime_ns


class WebReader:
    """Keep one previous generation for requests crossing a source edit."""

    def __init__(self, resolve, entry="index.html"):
        self.resolve = resolve
        self.entry = entry
        self.prefix = "guide-" if entry == "progress.html" else "reader-"
        self.lock = Lock()
        self.versions = {}
        self.current = {}
        self.previous = {}

    def build(self):
        with self.lock:
            if self.current and all(stamp(path) == v for path, v in self.versions.items()):
                return self.current
            versions = {}

            def read(name):
                path = self.resolve(Path(name))
                versions[path] = stamp(path)
                return path.read_text(encoding="utf-8")

            html = read(self.entry)
            output = {}
            chunks = []
            start = 0
            for a, b, ext, names in PageTags(html).groups:
                chunks.append(html[start:a])
                sources = []
                for name in names:
                    text = read(name)
                    if ext == "css":
                        text = stylesheet_text(Path(name), text)
                    sources.append(text)
                # Keep global bindings shared. A newline ends any trailing comment
                # before the separator, so the next IIFE cannot become a call.
                data = ("\n;\n" if ext == "js" else "\n").join(sources).encode()
                # Keep the original classic-script format on machines without
                # LiveBook's build dependencies. No installation at runtime.
                if ext == "js" and len(data) > 256_000 and shutil.which("node"):
                    tool = Path(__file__).with_name("compact-reader.cjs")
                    if tool.is_file():
                        compact = subprocess.run(["node", str(tool)], input=data, stdout=subprocess.PIPE)
                        if compact.returncode != 2:
                            compact.check_returncode()
                            data = compact.stdout
                filename = self.prefix + digest(data) + "." + ext
                output[filename] = data
                pattern = '<script src="{}"></script>' if ext == "js" else '<link rel="stylesheet" href="{}">'
                chunks.append(pattern.format(filename))
                start = b
            chunks.append(html[start:])
            result = "".join(chunks)
            # The main reader is a single classic script after the markup.
            # A blocking, async or deferred tag can all suppress WebKit's
            # first paint. Fetch right away, attach after the shell loads.
            marker = "<!-- reader assets -->"
            scripts = [name for name in output if name.endswith(".js")]
            if marker in result and len(scripts) == 1:
                script = scripts[0]
                preload = f'<link id="reader-code" rel="preload" as="script" href="{script}">'
                result = result.replace(f'<script src="{script}"></script>', "", 1)
                result = result.replace("</head>", preload + "\n</head>", 1)
            output[self.entry] = result.encode()
            self.versions = versions
            self.previous, self.current = self.current, output
            return self.current

    def get(self, name):
        if name == self.entry:
            return self.build()[name]
        with self.lock:
            if name in self.current:
                return self.current[name]
            if name in self.previous:
                return self.previous[name]
        return self.build().get(name)


# Explicit set of published images, runtime dependencies and source notices.
# Do not recurse through project assets: a newly saved screenshot is private.
DYNAMIC = {"src/lake/lake-ink.js", "assets/pass/survey.js"}
DYNAMIC.update("tide/" + name + ".js" for name in
               "brush timber wings junks market frontier zhou banks silk water".split())
IMAGES = {"assets/seal.svg", "assets/gzh-avatar.jpg", "assets/gzh-qr.jpg", "assets/pass/scroll.jpg", "progress/range.jpg"}
IMAGES.update("expanse/dawn-" + part + ".webp" for part in ("paper", "skiff", "day", "warm", "night"))
IMAGES.update("assets/pass/" + era + "-" + view + ".jpg"
              for era in "qin han jin tang song yuan ming".split() for view in ("view", "lane", "near"))
IMAGES.update("assets/" + name + ".jpg" for name in
              ("yuan tang shore4 shore0 song shore2 lake-view shore3 anji ming qin jin scene-guest scene-bells "
               "scene-snowfall spring-bank fast-dish sky-antenna harbour baini lanting jiahu fangsheng fangsheng-edict han scroll night oarsman chile").split())
IMAGES.update({"art/preview/suzhou.jpg", "art/preview/zhiyin.jpg"})
IMAGES.update("art/" + name + ".jpg" for name in
              ("fuchun tingqin he-today zhiyin suzhou he-1871 qianli qingming xunyang chibi "
               "cangyuan shenlong he-tang banquet").split())
INSTRUMENTS = {"sound/pipa.mp3", "sound/liushui.mp3", "sound/yangguan.mp3", "sound/dizi.mp3", "sound/dongxiao.mp3"}
MEDIA = IMAGES | INSTRUMENTS | {"assets/brush.woff2", "assets/voy.woff2", "assets/jiang.woff2",
                                "expanse/free.woff2", "expanse/margin.woff2", "expanse/signature.woff2"}


def reading_files(resolve):
    """Use the reader's explicit track list, never a scan of local recordings."""
    timing = resolve(Path("expanse/recitations.js")).read_text(encoding="utf-8")
    tracks = json.loads(timing.partition("window.ShanRecitations=")[2])
    if not isinstance(tracks, dict) or not all(re.fullmatch(r"[a-zA-Z0-9-]+", k) for k in tracks):
        raise ValueError("Invalid reading list")
    return {"sound/readings/" + key + ".mp3" for key in tracks}


def published_notice(name, text, manifest, public_urls):
    """Keep source credits and deep links usable at any static hosting prefix."""
    parent = posixpath.dirname(name)

    def link(match):
        label, href = match.groups()
        if href.startswith("http://127.0.0.1:8763/"):
            parsed = urlsplit(href)
            file = parsed.path.lstrip("/") or "index.html"
            if file not in manifest:
                raise ValueError(f"{name}: unknown reader link {href}")
            path = posixpath.relpath(file, parent or ".")
            href = parsed._replace(scheme="", netloc="", path=path).geturl()
            return f"[{label}]({href})"
        if href.startswith("#") or urlsplit(href).scheme:
            return match.group()
        # A reference to a production script/test or a private preview remains
        # plain text. Never add files to the public set by following a notice.
        parsed = urlsplit(href)
        origin = source_path(Path(name)).parent.as_posix()
        target = posixpath.normpath(posixpath.join(origin, unquote(parsed.path)))
        if target not in public_urls:
            return label
        ref = posixpath.relpath(public_urls[target], parent or ".")
        if parsed.path.startswith("./") and not ref.startswith("."):
            ref = "./" + ref
        return f"[{label}]({parsed._replace(path=ref).geturl()})"

    if name == "books.md":
        text = re.sub(r"(?m)^- 按\[项目说明\].*8763.*$", "- 教材 PDF 由浏览器在本机按页读取，网页包不含教材。", text)
    return re.sub(r"\[([^\]\n]*)\]\(([^)\s]+)\)", link, text)


def export_site(reader, destination, notices):
    """Write a clean static directory without overwriting previous releases."""
    resolve = reader.resolve
    compiled = {**reader.build(), **WebReader(resolve, "progress.html").build()}
    # Cache only content-addressed assets. Keep both entry documents
    # revalidatable so a saved article link always picks up the next release.
    compiled["_headers"] = "".join(
        f"/{name}\n  Cache-Control: public, max-age=31536000, immutable\n\n"
        for name in sorted(compiled)
        if re.fullmatch(r"(?:reader|guide)-[0-9a-f]{24}\.(?:js|css)", name)
    ).encode()
    paths = MEDIA | DYNAMIC | notices | reading_files(resolve)
    pages = {"city/index.html", "tide/index.html"}
    for name in pages:
        page = resolve(Path(name)).read_text(encoding="utf-8")
        for href in PageTags(page).links:
            paths.add(posixpath.normpath(posixpath.join(posixpath.dirname(name), href)))
    for entry in ("index.html", "progress.html"):
        paths.update(PageTags(compiled[entry].decode()).links - compiled.keys())
    root = resolve(Path("index.html")).parent
    for thumb in (root / source_path(Path("progress/thumbs/files.txt"))).read_text().splitlines():
        match = re.fullmatch(r"progress/thumbs/(assets|art)-([\w-]+)-[0-9]{1,4}\.jpg", thumb)
        if not match or "/".join(match.groups()) + ".jpg" not in IMAGES:
            raise ValueError(f"Invalid relation preview {thumb}")
        paths.add(thumb)
    pdfjs = root / source_path(Path("textbooks/pdfjs"))
    paths.update("textbooks/pdfjs/" + name for name in ("pdf.min.mjs", "pdf.worker.min.mjs", "LICENSE"))
    for pattern in ("cmaps/*.bcmap", "standard_fonts/*.pfb", "standard_fonts/*.ttf",
                    "wasm/*.wasm", "cmaps/LICENSE", "standard_fonts/LICENSE_*", "wasm/LICENSE_*"):
        for p in pdfjs.glob(pattern):
            if p.is_file() and not p.name.startswith("."):
                paths.add("textbooks/pdfjs/" + p.relative_to(pdfjs).as_posix())
    files = {name: resolve(Path(name)) for name in paths | pages}
    manifest = files.keys() | compiled.keys()
    public_urls = {source_path(Path(url)).as_posix(): url for url in manifest}
    destination.mkdir(parents=True, exist_ok=False)
    for name, data in compiled.items():
        (destination / name).write_bytes(data)
    for name, source in files.items():
        target = destination / name
        target.parent.mkdir(parents=True, exist_ok=True)
        if name in notices and name.endswith(".md"):
            text = published_notice(name, source.read_text(encoding="utf-8"), manifest, public_urls)
            target.write_text(text, encoding="utf-8")
        else:
            shutil.copyfile(source, target)
    return manifest
