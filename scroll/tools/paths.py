"""与 paths.cjs 共用网址到源码的映射。是否允许读取仍由 serve.resolve 判定。"""
import json
from pathlib import Path

ROUTES = json.loads(Path(__file__).with_name("paths.json").read_text(encoding="utf-8"))


def source_path(url: Path) -> Path:
    if url.is_absolute() or ".." in url.parts:
        raise ValueError(url)
    exact = ROUTES.get(url.as_posix()) or ROUTES.get(url.as_posix() + "/")
    if exact:
        return Path(exact)
    group = ROUTES.get(f"{url.parent.as_posix()}/*{url.suffix}")
    if group:
        return Path(group) / url.name
    for part in url.parents:
        folder = ROUTES.get(part.as_posix() + "/")
        if folder:
            return Path(folder) / url.relative_to(part)
    return url
