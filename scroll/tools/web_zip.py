#!/usr/bin/env python3
"""Build the public static ZIP directly from the reader's approved export."""
import argparse
import gzip
import hashlib
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import serve
from tools.web_release import export_site


def write_entry(archive, name, data, method):
    # ZipInfo supplies a fixed timestamp. zipfile marks non-ASCII names UTF-8.
    info = ZipInfo(name)
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    archive.writestr(info, data, compress_type=method)


def package(output, *, precompress=False, force=False):
    """Never zip an existing folder, even when rebuilding an existing archive."""
    if output.suffix.lower() != ".zip":
        raise ValueError("请指定 .zip 文件")
    if not force and output.exists():
        raise FileExistsError(f"{output} 已存在，请换文件名或使用 --force")
    output.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=output.parent) as tmp:
        site = Path(tmp) / "site"
        files = export_site(serve.READER, site, serve.NOTICES)
        pending = Path(tmp) / "release.zip"
        with ZipFile(pending, "w") as archive:
            for name in sorted(files):
                path = site / name
                data = path.read_bytes()
                compressed = path.suffix in {".jpg", ".woff2", ".mp3", ".bcmap"}
                write_entry(archive, name, data, ZIP_STORED if compressed else ZIP_DEFLATED)
                # Only the server may negotiate gzip. Keep original URLs, classic
                # script execution, source debugging, and uncompressed fallback.
                if precompress and path.suffix in {".js", ".mjs", ".html", ".css"} and len(data) >= 1024:
                    write_entry(archive, name + ".gz", gzip.compress(data, mtime=0), ZIP_STORED)
        with ZipFile(pending) as archive:
            bad = archive.testzip()
            if bad:
                raise ValueError(f"压缩包校验失败 {bad}")
        if force:
            os.replace(pending, output)
        else:
            os.link(pending, output)  # Atomic and refuses any concurrent overwrite.
    return len(files)


def main():
    cli = argparse.ArgumentParser(description="从发布白名单生成可直接解压部署的静态网页 ZIP")
    cli.add_argument("output", type=Path, help="输出 .zip 文件")
    cli.add_argument("--precompress", action="store_true", help="另带 .gz 副本，仅供已启用静态预压缩协商的服务器")
    cli.add_argument("--force", action="store_true", help="成功校验后替换已有的 ZIP")
    args = cli.parse_args()
    try:
        count = package(args.output, precompress=args.precompress, force=args.force)
    except (OSError, ValueError) as err:
        cli.error(str(err))
    print(f"{args.output}  {count} 个原文件  {args.output.stat().st_size:,} 字节")
    print("SHA-256", hashlib.sha256(args.output.read_bytes()).hexdigest())


if __name__ == "__main__":
    main()
