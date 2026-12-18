#!/usr/bin/env python3
"""人文长卷的本机预览。仅提供静态作品和阅读组件，用户的书在浏览器内打开。"""

import argparse
import errno
import gzip
import mimetypes
import re
import shutil
import webbrowser
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit
from urllib.request import build_opener, ProxyHandler

from tools.paths import source_path
from tools.web_release import INSTRUMENTS, WebReader, digest, export_site, reading_files, stamp

HERE = Path(__file__).resolve().parent
HOST = "127.0.0.1"
# A launcher must not attach to an older process that still served books.
SERVER_ID = b"astra-static-reader-v2"
PAGES = {"index.html", "progress.html", "workshop.html", "city/index.html", "tide/index.html"}
NOTICES = {
    "books.md", "art/贾湖骨笛.md", "art/维港.md", "art/音乐考古.md", "art/纸影.md", "art/史前农耕.md", "art/方升.md", "art/观星.md", "art/流觞.md", "art/神龙本.md", "art/百坭.md", "art/近现代选材.md", "sound/诗词朗读核对.md", "art/SOURCES.md", "art/关沟.md", "sound/SOURCES.md",
    "expanse/浔阳·两把琵琶.md", "assets/OFL.txt", "expanse/OFL-ZhiMangXing.txt",
    "assets/THREE-LICENSE.txt", "textbooks/pdfjs/NOTICE.txt",
}
SCRIPTS = {
    ".", "src/core", "src/content", "src/reader", "src/lake", "src/pass", "src/vendor",
    "expanse", "tide", "city", "progress", "assets/pass", "textbooks",
}
# Exact URL folders only. The private recording directory now also lives under assets.
MEDIA = {"assets", "assets/pass", "art", "art/preview", "expanse",
         "progress", "progress/thumbs", "previews"}
MEDIA_TYPES = {".woff", ".woff2", ".ttf", ".otf", ".svg", ".png", ".jpg", ".jpeg",
               ".webp", ".avif", ".ico", ".mp3", ".m4a", ".aac", ".ogg", ".wav",
               ".flac", ".webm", ".mp4", ".glb"}
PDFJS_TYPES = {
    ".mjs": "text/javascript", ".wasm": "application/wasm",
    ".bcmap": "application/octet-stream", ".pfb": "application/octet-stream",
    ".ttf": "font/ttf",
}


def public_type(relative):
    """Only serve the frontend and its assets, never private files or build inputs."""
    name = relative.as_posix()
    ext = relative.suffix.lower()
    if name in PAGES or (relative.parent == Path("previews") and ext == ".html"):
        return "text/html; charset=utf-8"
    if name in NOTICES:
        return "text/plain; charset=utf-8"
    if relative.parts[:2] == ("textbooks", "pdfjs"):
        if re.fullmatch(r"LICENSE(?:_[A-Z0-9_]+)?", relative.name):
            return "text/plain; charset=utf-8"
        return PDFJS_TYPES.get(ext)
    if relative.parent.as_posix() in SCRIPTS and ext in {".js", ".css"}:
        return "text/javascript; charset=utf-8" if ext == ".js" else "text/css; charset=utf-8"
    if name in INSTRUMENTS or (relative.parent == Path("sound/readings") and name in reading_files(resolve)):
        return "audio/mpeg"
    if ext in MEDIA_TYPES and relative.parent.as_posix() in MEDIA:
        return mimetypes.guess_type(name)[0] or "application/octet-stream"
    return None


def resolve(relative):
    """Share the same allowlist for direct requests, compilation and export."""
    if relative.is_absolute() or not relative.parts or any(p.startswith(".") for p in relative.parts):
        raise ValueError(relative)
    path = HERE / source_path(relative)
    if not public_type(relative) or path.resolve() != path or not path.is_file():
        raise ValueError(relative)
    return path


READER = WebReader(resolve)
GUIDE = WebReader(resolve, "progress.html")


def reader_with_recordings(folder):
    """Build only. Keep scripts, artwork and catalogue in this checkout."""
    folder = folder.resolve()
    timing = Path("expanse/recitations.js")
    # Existing release machines keep the media root separate, in the original layout.
    # A checkout following the new source layout can also supply the recordings.
    legacy = (folder / timing).is_file()

    def recording(relative):
        asset = folder / (relative if legacy else source_path(relative))
        if asset.resolve() != asset or not asset.is_file() or not asset.stat().st_size:
            raise ValueError(f"Missing recording or invalid path: {relative}")
        return asset

    cues = recording(timing)
    prefix = cues.read_text(encoding="utf-8").partition("window.ShanRecitations=")[0]
    if not all(not line.strip() or line.lstrip().startswith("//") for line in prefix.splitlines()):
        raise ValueError("Invalid reading cues")
    tracks = reading_files(lambda _: cues)
    if not tracks:
        raise ValueError("No recordings configured")

    def overlay(relative):
        if relative != timing and relative.as_posix() not in tracks:
            return resolve(relative)
        return recording(relative)

    return WebReader(overlay)


def accepts_gzip(header):
    wildcard = False
    for coding in header.lower().split(","):
        name, _, weight = coding.strip().partition(";")
        allowed = not re.fullmatch(r"\s*q\s*=\s*0(?:\.0*)?\s*", weight)
        if name.strip() == "gzip":
            return allowed
        if name.strip() == "*":
            wildcard = allowed
    return wildcard


@lru_cache(maxsize=12)
def compressed(body):
    return gzip.compress(body, compresslevel=5, mtime=0)


class Reader(BaseHTTPRequestHandler):
    def log_request(self, code="-", size="-"):
        if str(code).startswith("5"):
            super().log_request(code, size)

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        try:
            self.route()
        except (BrokenPipeError, ConnectionResetError):
            pass
        except (OSError, ValueError, UnicodeError):
            self.send_error(404)

    def route(self):
        port = self.server.server_port
        if self.headers.get("Host") not in (f"{HOST}:{port}", f"localhost:{port}"):
            return self.send_error(403)
        url = urlsplit(self.path)
        request = unquote(url.path, errors="strict").removeprefix("/")
        if request == "_astra":
            mode = b"-source" if getattr(self.server, "source_only", False) else b""
            data = SERVER_ID + mode
            return self.stream(BytesIO(data), "text/plain", len(data), digest(data))
        relative = Path(request or "index.html")
        content_type = public_type(relative)
        bundle = re.fullmatch(r"(?:reader|guide)-[0-9a-f]{24}\.(js|css)", request)
        index = request in ("", "index.html", "progress.html") and not getattr(self.server, "source_only", False)
        if bundle or (index and "1" not in parse_qs(url.query).get("source", [])):
            compiler = GUIDE if request == "progress.html" or request.startswith("guide-") else READER
            data = compiler.get(relative.name)
            if data is None:
                return self.send_error(404)
            return self.stream(BytesIO(data), content_type, len(data), digest(data), bool(bundle))
        path = resolve(relative)
        with path.open("rb") as source:
            version = stamp(path)
            self.stream(source, content_type, version[1], digest(repr(version).encode()))

    def headers_for(self, status, content_type, length, byte_range=None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        if status != 304:
            self.send_header("Content-Length", str(length))
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Cache-Control", self.cache_control)
        self.send_header("ETag", self.etag)
        self.send_header("Vary", "Accept-Encoding")
        if self.encoded:
            self.send_header("Content-Encoding", "gzip")
        self.send_header("Accept-Ranges", "bytes")
        if byte_range and status in (206, 416):
            self.send_header("Content-Range", byte_range)
        self.end_headers()

    def stream(self, source, content_type, size, version, immutable=False):
        # Respond to byte ranges on the original representation. Never inflate
        # an audio file or the entire portable edition into server memory.
        part = re.fullmatch(r"bytes=(\d{0,18})-(\d{0,18})", self.headers.get("Range", ""))
        self.encoded = (not part and 768 <= size <= 8 * 1024 * 1024 and
                        content_type.startswith(("text/", "application/wasm")) and
                        accepts_gzip(self.headers.get("Accept-Encoding", "")))
        self.cache_control = "public, max-age=31536000, immutable" if immutable else "no-cache"
        self.etag = '"' + version + ("-gzip" if self.encoded else "") + '"'
        tags = self.headers.get("If-None-Match", "").split(",")
        if any(t.strip().removeprefix("W/") in ("*", self.etag) for t in tags):
            return self.headers_for(304, content_type, 0)
        if part and any(part.groups()) and self.headers.get("If-Range", self.etag) == self.etag:
            first, last = part.groups()
            start = int(first) if first else max(size - int(last), 0)
            end = min(int(last), size - 1) if first and last else size - 1
            if start > end:
                return self.headers_for(416, content_type, 0, byte_range=f"bytes */{size}")
            length = end - start + 1
            self.headers_for(206, content_type, length, byte_range=f"bytes {start}-{end}/{size}")
            if self.command == "HEAD":
                return
            source.seek(start)
            if end == size - 1:
                shutil.copyfileobj(source, self.wfile)
                return
            while length:
                chunk = source.read(min(length, 65536))
                if not chunk:
                    break
                self.wfile.write(chunk)
                length -= len(chunk)
            return
        if self.encoded:
            data = compressed(source.read())
            source, size = BytesIO(data), len(data)
        self.headers_for(200, content_type, size)
        if self.command != "HEAD":
            shutil.copyfileobj(source, self.wfile)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8763)
    parser.add_argument("--no-open", action="store_true", help="不自动打开浏览器")
    parser.add_argument("--city", action="store_true", help="直接进入虹桥一刻")
    parser.add_argument("--river", action="store_true", help="直接展开江上长卷")
    parser.add_argument("--source", action="store_true", help="逐个加载原始脚本，便于调试")
    parser.add_argument("--build-web", type=Path, metavar="DIR", help="将网页及公开素材导出到新目录")
    parser.add_argument("--readings-from", type=Path, help="仅导出时读取指定目录的时间表和对应音轨")
    args = parser.parse_args()
    if args.readings_from and not args.build_web:
        parser.error("--readings-from 只用于网页导出")
    if args.build_web:
        try:
            reader = reader_with_recordings(args.readings_from) if args.readings_from else READER
            export_site(reader, args.build_web, NOTICES)
        except FileExistsError as error:
            parser.error(f"导出需使用新目录，路径已存在  {error.filename}")
        except (OSError, ValueError) as error:
            parser.error(f"网页导出失败，请检查素材和输出路径  {error}")
        print(f"网页目录  {args.build_web.resolve()}")
        return
    start = "city/index.html" if args.city else ("index.html#river" if args.river else "")
    try:
        server = ThreadingHTTPServer((HOST, args.port), Reader)
    except OSError as error:
        if error.errno != errno.EADDRINUSE:
            raise
        old_url = f"http://{HOST}:{args.port}/"
        try:
            with build_opener(ProxyHandler({})).open(old_url + "_astra", timeout=0.6) as response:
                if response.read(64) == SERVER_ID + (b"-source" if args.source else b""):
                    print(f"本机长卷已开启  {old_url}{start}")
                    if not args.no_open:
                        webbrowser.open(old_url + start)
                    return
        except OSError:
            pass
        server = ThreadingHTTPServer((HOST, 0), Reader)
    with server:
        server.source_only = args.source
        if not args.source:
            for data in READER.build().values():
                compressed(data)
        url = f"http://{HOST}:{server.server_port}/{start}"
        print(f"人文长卷  {url}\n按 Control+C 结束本机预览。", flush=True)
        if not args.no_open:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
