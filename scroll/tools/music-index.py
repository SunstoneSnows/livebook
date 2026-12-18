"""Build the local music catalogue from the contents pages of both notations.

Only catalogue metadata, curated links and review notes leave this script.
No PDF pages, extracted body text, images or audio are stored. Requires PyMuPDF.
Run python3 tools/music-index.py --write to refresh the catalogue.
"""
from pathlib import Path
import argparse
import json
import re

import fitz

ROOT = Path(__file__).resolve().parents[1]
LIBRARY = ROOT.parent.parent / "教材库" / "课本"
OUTPUT = ROOT / "data/textbooks" / "music.json"

# One link per existing book area, grouped by the actual curriculum activity.
# Reference passages and related works do not by themselves complete a topic.
MATERIALS = {
    ("一年级上册", "打击乐竞演"): (
        ["bells:3"], ["bells"], "可看曾侯乙编钟、试敲示意钟架，未收《楚商》录音。"),
    ("一年级上册", "彩排现场"): (
        ["stream:0"], ["stream"], "可听古琴曲《流水》的当代演奏节选。"),
    ("一年级上册", "高山流水遇知音"): (
        ["boya:0", "boya:3"], ["boya", "qin"], "可入画看伯牙与子期，读古文节选，试拨七弦。"),
    ("一年级下册", "活动五分钟 · 池上"): (
        ["pond:1"], ["pond"], "可读白居易的同名诗，未收本课歌曲。"),
    ("二年级上册", "中州古乐"): (
        ["jiahu:0"], [], "可试贾湖骨笛合成音，未收《原始狩猎图》录音。"),
    ("五年级上册", "阳关三叠"): (
        [], ["sun", "west"], "可读王维送别诗，听古琴演奏节选。"),
    ("五年级上册", "东方之珠"): (
        ["harbourLights:3"], [], "在维港对照本册谱例、听辨乐段和节奏。原谱与歌曲录音自备。"),
    ("七年级上册", "中国音乐考古博物馆"): (
        ["qin:1", "sun:0", "west:1", "west:2", "jiahu:2"], ["qin", "sun", "west", "jiahu", "bells"],
        "可辨器、写展签、拆谱、听琴与分角试演。合唱校音内置，原谱和《楚商》录音自备。"),
    ("七年级下册", "音乐为什么会让人浮想联翩？"): (
        ["fuchun:2", "riverSnow:2"], ["fuchun", "riverSnow"],
        "可看《富春山居图》无用师卷，读《江雪》。"),
    ("七年级下册", "记谱法与二度创作的空间"): (
        ["qin:0"], ["qin"], "可在七弦上试音，未按课本减字谱打谱。"),
    ("八年级上册", "揭开旋律表现的奥秘"): (
        ["qianli:2"], ["qianli"], "可沿《千里江山图》观察山势起伏。"),
    ("八年级上册", "探索旋律结构的规律"): (
        ["moon:1"], ["moon"], "听原创合成小曲《潮回》，辨认“鱼咬尾”。《春江花月夜》谱例见本册第 14 页。"),
}

# Staff-notation scans have their own checked page areas. Keep work-only
# references for the items whose staff-notation page has not been mapped.
STAFF_AREAS = {
    ("二年级上册", "中州古乐"): ["jiahu:1"],
    ("五年级上册", "东方之珠"): ["harbourLights:4"],
    ("七年级上册", "中国音乐考古博物馆"): ["jiahu:3"],
}

# Reviewed activities, not a deduction from the number of linked works.
# The two verified editions share an activity but never share page areas.
REVIEWED = {
    ("七年级上册", "中国音乐考古博物馆"): {
        "entry": {"site": "marshFlute", "music": "objects"},
        "evidence": {
            "material": "七上第46至51页的六件乐器、鼓的演变、《幽兰》文字谱和《阳关三叠》一叠，原页用个人教材打开。",
            "task": "排六件文物、为鼓写解说，按文字谱辨指法，听琴后按本册的谱分声部试唱并分角色演送别。",
            "observe": "能说明两件唐代乐器为何可以并列，举出文字谱没记下的声音细节，和同伴把握休止与接唱。",
            "source": "art/音乐考古.md",
        },
    },
}


def tidy(t):
    return " ".join(t.replace("\x08", "").split())


def contents_lines(page):
    """The book stores column labels, titles and folios out of reading order."""
    lines = []
    for block in page.get_text("dict", flags=0)["blocks"]:
        for line in block["lines"]:
            title = tidy("".join(s["text"] for s in line["spans"]))
            if not title or "仅供" in title or title.replace(" ", "") == "目录":
                continue
            x, y = line["bbox"][:2]
            lines.append((y, x, title))
    rows = []
    for y, x, title in sorted(lines):
        if not rows or y - rows[-1][0] > 7:
            rows.append((y, []))
        rows[-1][1].append((x, title))
    for _, line in rows:
        yield [title for _, title in sorted(line)]


def plain(text):
    return re.sub(r"\s+", "", text).replace("艺术·音乐", "音乐").replace("•", "·")


def check_landing(doc, path, row):
    # Page numbers can shift across score editions. Check the indexed topic
    # against the destination page, disregarding pinyin and dash variants.
    title = re.sub(r"（(创乐工坊|小小歌唱家)）|活动五分钟", "", row["title"])
    def han(value):
        return re.sub(r"[^\u3400-\u9fff]", "", value)
    assert han(title) and han(title) in han(doc[row["pdf"]-1].get_text()), (path, row)


def read_volume(path):
    primary = "小学" in path.parts
    starter = path.stem == "一年级上册"
    first = 9 if starter else 7 if primary else 5  # PDF page preceding printed 1
    directory = (7, 8, 9) if starter else (5, 6) if primary else (5,)
    rows = []
    tree = path.with_suffix(".目录树.json")
    with fitz.open(path) as doc:
        unit = ""
        for n in directory:
            for line in contents_lines(doc[n-1]):
                if line[0].startswith("第") or line[0] == "印在心里的歌":
                    unit = " ".join(line)
                    continue
                if line[0] in ("音乐测评", "学习测评"):
                    pages = [i+1 for i in range(len(doc)-18, len(doc))
                             if line[0] in plain(doc[i].get_text())]
                    assert len(pages) == 1, (path, pages)
                    rows.append(dict(unit="册末", title=line[0], pdf=pages[0]))
                    continue
                if line[0] == "中国音乐故事":
                    rows.append(dict(unit=line[0], title=line[1], pdf=first))
                    continue
                if primary:
                    assert len(line) in (2, 3) and line[-1].isdecimal(), (path, line)
                    title, number = line[-2:]
                    if title != "do re mi之歌":
                        title = plain(title)
                    if line[0].startswith("学习项目"):
                        title = line[0] + " " + title
                    if path.stem == "二年级下册" and title == "送别":
                        title += "（" + line[0] + "）"
                else:
                    title, number = re.split(r"…[ …]*", line[0])
                    title = tidy(title)
                page = int(number)
                assert unit and page >= 1 and page + first <= len(doc)
                # This one linked warm-up is printed on the unlisted unit opener.
                if path.stem == "一年级下册" and title == "劳动最光荣":
                    assert "《池上》" in plain(doc[first+page-2].get_text())
                    rows.append(dict(unit=unit, title="活动五分钟 · 池上",
                                     page=page-1, pdf=first+page-1))
                rows.append(dict(unit=unit, title=title, page=page, pdf=first+page))
        assert [r["pdf"] for r in rows] == sorted(r["pdf"] for r in rows), path
        assert len(set((r["unit"], r["title"]) for r in rows)) == len(rows), path
        if tree.exists():
            unit_names = {plain(r["unit"]) for r in rows} | {plain(r["title"]) for r in rows}
            for item in json.loads(tree.read_text()):
                # In Grade 1A the web tree adds two “小舞台” labels absent
                # from the printed contents pages. Use the latter throughout.
                if starter and item["title"] == "小舞台":
                    continue
                assert plain(item["title"]) in unit_names, (path, item["title"])
        for r in rows:
            check_landing(doc, path, r)
            title = re.sub(r"^学习项目. ", "", r["title"])
            key = (path.stem, title)
            item = MATERIALS.get(key)
            if not item:
                continue
            links, works, note = item
            if key in REVIEWED:
                review = REVIEWED[key]
                r.update(status="done", entry=review["entry"], note=note, evidence=review["evidence"])
            else:
                r.update(status="part", note=note)
            if "简谱" in path.parent.name and links:
                r.update(links=links)
                # Reviewed activities can include works outside the mapped areas.
                if key in REVIEWED and works:
                    r.update(works=works)
            else:
                if works:
                    r.update(works=works)
                if "五线谱" in path.parent.name and (staff := STAFF_AREAS.get(key)):
                    r.update(links=staff)
    return rows


def catalogue():
    books = {}
    for path in sorted(LIBRARY.glob("*/艺术·音乐/*/*.pdf")):
        books[path.relative_to(LIBRARY).as_posix()] = read_volume(path)
    sources = json.loads((ROOT / "data/content/pages.js").read_text().split("window.BOOKS", 1)[1]
                         .split("=", 1)[1].strip().rstrip(";"))
    entries = {f"{name}:{i}": row for name, group in sources.items()
               for i, row in enumerate(group) if "/艺术·音乐/" in row["file"]}
    for file, rows in books.items():
        for i, row in enumerate(rows):
            for ref in row.get("links", []):
                b = entries.pop(ref)
                assert b["file"] == file and row["pdf"] <= b["pdf"] < rows[i+1]["pdf"], (b, row)
    assert not entries, list(entries)
    return books


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true")
    opts = parser.parse_args()
    data = catalogue()
    if opts.write:
        OUTPUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    else:
        assert json.loads(OUTPUT.read_text()) == data, "Music index changed"
    all_rows = sum(data.values(), [])
    print(len(data), "books,", len(all_rows), "entries,",
          sum(len(row.get("links", [])) for row in all_rows), "verified textbook links,",
          sum(row.get("status") == "done" for row in all_rows), "completed topics,",
          sum(row.get("status") == "part" for row in all_rows), "partly covered topics")
