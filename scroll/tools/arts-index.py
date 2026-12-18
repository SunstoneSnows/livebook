"""以本机教材目录页和章树校对课目，产出只含索引的 arts.json。依赖 PyMuPDF。"""
import json
import re
from pathlib import Path

import fitz

APP = Path(__file__).resolve().parents[1]
LIB = APP.parents[1] / '教材库' / '课本'
SUBJECTS = {'历史', '艺术·美术', '美术', '艺术'}
PAGES = json.loads((APP / 'data/content/pages.js').read_text().partition('window.BOOKS')[2].partition('=')[2].strip().rstrip(';'))
NUMBER = r'(?<!\d)(\d{1,3})(?![\d世、年月])'
INTRO = {
    '小学/艺术·美术/人教版/一年级下册.pdf': (15, '单元导入 · 云南沧源岩画'),
    '小学/艺术·美术/人教版/三年级下册.pdf': (1, '单元导入 · 人面鱼纹彩陶盆'),
}
# 一条映射对应教材中的一处材料。按课合并，避免把一幅作品或一段录音计作整课。
NOTES = {
    'wenxiu:4': '从黄文秀驻村的经历看百坭村怎样发展生产。',
    'fangsheng:0': '对照商鞅方升，找出对应的变法措施。',
    'fangsheng:1 fangsheng:2': '看旧方升上新刻的诏书，试量一升粟。',
    'fangsheng:3': '从粮食买卖看统一度量衡与商品流通的关系。',
    'jiahu:5': '看贾湖骨笛的形制与音孔，听合成示意。',
    'bells:1': '看编钟的排列，听试音示意。',
    'guanJu:1 bells:0': '读《关雎》，听曾侯乙编钟试音示意。',
    'silk:0 silk:1': '看张骞通西域与河西商旅拟景。',
    'duRed:1': '借杜牧《赤壁》回望三国。',
    'south:0': '看江南开发与田园拟景。',
    'drinking:2': '读陶渊明《饮酒》（其五）。',
    'shenlong:2': '看王羲之《兰亭序》的唐代摹本。',
    'canal:0 canal:1': '了解隋唐大运河与洛阳含嘉仓。',
    'banquet:1': '看《韩熙载夜宴图》中的南唐宴饮。',
    'pipa:1 anji:3': '读《琵琶行》，看赵州桥。',
    'post:0': '看元代驿站与往来。',
    'haichao:1 qingming:3': '读《望海潮》中的杭州，看《清明上河图》中的汴京。',
    'huoban:2 niannu:1': '试印活字，读《念奴娇·赤壁怀古》。',
    'suzhou:0 suzhou:1': '看徐扬《姑苏繁华图》与桥市拟景。',
    'riverBridge:0': '看“一五”计划中的武汉长江大桥。',
    'railway:0 railway:2 railway:3': '看高铁与街道出行拟景。',
    'railway:1': '看高铁过江拟景。',
    'railway:5 railway:6': '临窗对读两张不同年份的高铁图，分清示意线路与运营里程。',
    'crane:1': '看唐诗里的黄鹤楼拟景。',
    'qianli:1': '看《千里江山图》的青绿设色。',
    'banquet:2 banquet:3': '看《韩熙载夜宴图》的设色。',
    'cangyuan:0 cangyuan:1 cangyuan:2': '看沧源岩画一号点的实拍。',
    'nut:3': '读《核舟记》，试开核舟小窗。',
    'banpo:2': '看半坡聚落与彩陶。',
    'danceBasin:0 banpo:3': '转看舞蹈纹彩陶盆示意，了解半坡彩陶。',
    'railway:4': '在树荫街道拟景中取景。',
    'jiangnan:1': '读汉乐府《江南》，看采莲拟景。',
    'jingzhang:0 jingzhang:1 jingzhang:2': '看京张铁路如何折返，了解邮驿变迁。',
    'qianli:0 fuchun:0 fuchun:1': '看《千里江山图》和《富春山居图》。',
    'bamboo:1 banquet:0 qingming:0': '读《竹里馆》，看《韩熙载夜宴图》和《清明上河图》。',
    'red:3': '读苏轼《赤壁赋》，看赤壁拟景。',
    'riverSnow:1': '读柳宗元《江雪》，看寒江拟景。',
    'riverSnow:3 riverSnow:4': '读柳宗元《江雪》，看寒江拟景，暂未收录交响曲。',
    'danceBasin:1': '转看舞蹈纹彩陶盆示意。',
    'drinking:1': '读陶渊明《饮酒》（其五）。',
    'lanting:2': '对看明人所画兰亭雅集、王羲之序文与唐代摹本。',
    'shenlong:0 shenlong:1': '在《兰亭序》中找不同的“之”字，比较大小和笔法。',
    'shenlong:3 shenlong:4': '展卷看章法，近看“一觞一咏”中的两个“一”。',
    'shenlong:5': '把人和机器人临写的“之”放回《兰亭序》中对照。',
    'paintedSpring:1': '读苏轼《惠崇春江晚景》。',
    'maple:1 qinPoem:0': '读《枫桥夜泊》和《琴诗》。',
    'maple:2': '读张继《枫桥夜泊》，暂未收录苏州弹词演唱。',
    'maple:3': '读张继《枫桥夜泊》，暂未收录徐振民的乐曲。',
    'anji:4': '看赵州桥的桥拱结构。',
    'bells:2': '看曾侯乙编钟，听试音示意。',
    'sun:1 pipa:2': '听古琴《阳关三叠》录音片段，试弹琵琶。',
    'nanStar:5': '从馈源舱拉远至群山，再推近看舱，比较两种镜头的落点。',
    'yingxi:1 yingxi:2': '幕前看原创影鹤的镂空与敷彩，幕后看拨杆和关节。',
}
NOTES = {key: note for keys, note in NOTES.items() for key in keys.split()}

# 按本册具体课目核定的说明与进度。换版、跨课或增删材料后须复核，不能沿用原有结论。
LESSONS = {
    ('初中/历史/统编版/七年级上册.pdf', '第2课 原始农业与史前社会'): {
        'links': ['banpo:0', 'banpo:1', 'banpo:4', 'banpo:5', 'banpo:6', 'banpo:7', 'jiahu:4'],
        'status': 'done',
        'note': '对照谷粒、农具和屋基，解释农耕与定居的关系。比较随葬品，推断贫富分化。图解为示意。',
        'evidence': {
            'material': '本册第 9–14 页。谷粒、房屋、骨器、彩陶、墓地和流域六组原创图解，另可试贾湖骨笛。',
            'task': '辨认谷种，剖看半坡与河姆渡房屋，结合农具说明生产和定居的关系。对照墓葬，分辨史料与推测。',
            'observe': '能指出不同地区的作物和房屋特点，以多项遗存解释农耕生活，依据随葬品差异推断贫富分化。',
            'source': 'art/史前农耕.md',
        },
    },
    ('初中/历史/统编版/八年级下册.pdf', '第13课 中国特色社会主义事业取得新成就'): {
        'links': ['harbourLights:2'],
        'status': 'part',
        'note': '对照香港回归交接仪式和当代维港拟景。',
    },
    ('小学/艺术·美术/人教版/三年级下册.pdf', '第1课 皮影的生命力'): {
        'links': ['yingxi:0'],
        'entry': {'site': 'shadow'},
        'status': 'done',
        'note': '到幕前换纸人，拼关节、摆动作，对照动态线，换衣配景。可取原创纸样，在课堂上剪制。',
        'evidence': {
            'material': '本册第 28–31 页。原创影鹤、纸影人、几何轮廓、两种布景和可打印的十片纸样。',
            'task': '比较鹤与纸人的关节，拼接、摆姿势，观察动态线，按故事配景。取纸样或自画，剪制活动纸板人。',
            'observe': '能辨认连接点，用同一纸人表现两个不同的动作，说明身体倾斜和四肢弯曲怎样改变动势。',
            'source': 'art/纸影.md',
        },
    },
    ('小学/艺术·美术/人教版/四年级上册.pdf', '第3课 青铜蕴巧思'): {
        'links': ['fangsheng:4'],
        'status': 'part',
        'note': '对看编钟与方升，辨认青铜器上铭文的不同用途。',
        'works': ['fangsheng', 'bells'],
    },
    ('高中/美术/人教版/选择性必修1绘画.pdf', '第3课 众人拾柴（集体创作）'): {
        'status': 'part',
        'note': '围绕港景协商分工，可取三联底稿。集体绘制在课上完成。',
        'links': ['harbourLights:5'],
    },
}


def junior_history(path):
    """初中历史的单元标题无页码，以单元首课标定归属。"""
    if path.stem == '九年级上册':
        return {
            1: '第一单元 文明的产生和古代亚非文明', 5: '第二单元 古代欧洲文明',
            7: '第三单元 封建时代的欧洲', 10: '第四单元 中古时期的亚洲、非洲和美洲',
            13: '第五单元 走向近代', 16: '第六单元 资本主义制度的初步确立',
            19: '第七单元 第一次工业革命和马克思主义的诞生',
        }
    starts = {}
    for node in json.loads(path.with_suffix('.目录树.json').read_text()):
        title = node['title']
        if '单元' not in title:
            continue
        first = node['child_nodes'][0]
        if title.endswith('单元'):
            title += ' ' + first['title']
            first = first['child_nodes'][0]
        starts[int(re.match(r'第(\d+)', first['title'])[1])] = title
    return starts


def index(path, key):
    stage, subject, *_ = key.split('/')
    junior = subject == '历史' and stage == '初中'
    short = path.stem in ('选择性必修4设计', '选择性必修5工艺')
    if subject == '历史':
        elective = path.stem.startswith('选择性')
        start, stop = 3, 5 if elective else 6
        offset = 5 if elective or junior else 7
    else:
        start, stop = (4, 6) if short or stage != '高中' else (5, 7)
        offset = 5 if short else 7
    appendix = []
    with fitz.open(path) as book:
        raw = ''.join(p.get_text() for p in book.pages(start, stop))
        count = len(book)
        # 纲要上册目录只写“附录”，四张表的名称和起页取自表头。
        if path.stem == '必修中外历史纲要（上）':
            for page in book.pages(210, 221):
                text = re.sub(r'\s+', '', page.get_text())
                for title in re.findall(r'中国(?:古代朝代表|(?:古代|近代|现代)史大事年表)', text):
                    appendix.append((title, page.number + 1 - offset))
            assert len(appendix) == 4
    t = re.sub(r'[\s\x07\x08]|仅供个人学习使用，未经授权不得另做他用', '', raw)
    t = re.sub(r'·{2,}|…|/', '', t).translate(str.maketrans('０１２３４５６７８９', '0123456789'))
    if path.stem == '必修2艺术与文化（上册）':
        t = t.split('Contents')[-1]
    sections = [(int(p), u + ' ' + n) for u, n, p in re.findall(r'(第[一二三四五六七八九十]+单元)(.{0,50}?)' + NUMBER, t)]
    units = junior_history(path) if junior else {}
    rows = []

    def insert(title, page, unit=None):
        page = int(page)
        if unit is None:
            unit = max((s for s in sections if s[0] <= page), default=(0, '概述' if sections else '工艺'))[1]
        assert 1 <= page <= count - offset, (path, page)
        rows.append(dict(unit=unit.strip(), title=title, page=page, pdf=page + offset))

    lessons = re.findall(r'第(\d+)课(.{1,50}?)' + NUMBER, t)
    for number, name, page in lessons:
        unit = units[max(n for n in units if n <= int(number))] if junior else None
        insert(f'第{int(number)}课 ' + re.sub('^活动课', '活动课 ', name), page, unit)
    if junior:
        for title, page in re.findall(r'(（[一二三]）如何.*?)' + NUMBER, t):
            insert(title, page, '学史方法')
        for title, page in re.findall(r'附录(.{1,24}?大事年表（[上下]）)' + NUMBER, t):
            insert(title, page, '附录')
    elif subject == '历史':
        title, page = re.search(r'活动课(.{2,36}?)' + NUMBER, t).groups()
        insert('活动课 ' + title, page, '活动课')
    else:
        for title, page in re.findall(r'(雕塑概述|设计概述|导论|非物质文化遗产|综合练习诗书画印|温故知新)' + NUMBER, t):
            title = title.replace('综合练习诗书画印', '综合练习 诗书画印')
            insert(title, page, '概述' if title.endswith(('概述', '导论')) else '拓展')
    # 保留有独立查阅价值的图表、技法。评价表、书目、后记不计入课目。
    appendix.extend(re.findall(r'(中外历史大事年表|简明中外美术史对照年表|绘画材料与技法|绘画知识拓展|中外绘画年表概览|中外雕塑年表概览)' + NUMBER, t))
    for title, page in appendix:
        insert(title, page, '附录')
    if key in INTRO:
        p, name = INTRO[key]
        insert(name, p)
    rows.sort(key=lambda r: r['page'])
    assert lessons and len({r['page'] for r in rows}) == len(rows), key
    assert len(lessons) == len(re.findall(r'第\d+课', t)), key
    assert all('单元' in r['unit'] or r['unit'] in {'活动课','附录','拓展','学史方法','工艺','概述'} for r in rows), key
    return rows


def verify_titles(path, rows):
    """逐条核对目标页，忽略注音、课号及标点，防止教材换版后错页。"""
    with fitz.open(path) as book:
        for row in rows:
            title = re.sub(r'^第\d+课 |^单元导入 · |^活动课 |^综合练习 ', '', row['title'])
            title = re.sub(r'[^一-鿿]', '', title)
            text = book[row['pdf'] - 1].get_text()
            assert title and title in re.sub(r'[^一-鿿]', '', text), (path, row)


def build():
    books = {}
    for path in sorted(LIB.rglob('*.pdf')):
        key = path.relative_to(LIB).as_posix()
        if key.split('/')[1] in SUBJECTS:
            books[key] = index(path, key)
            verify_titles(path, books[key])
    assert len(books) == 40
    for work, entries in PAGES.items():
        for idx, entry in enumerate(entries):
            if entry['file'].split('/')[1] not in SUBJECTS:
                continue
            row = next(r for r in reversed(books[entry['file']]) if r['page'] <= entry['page'])
            assert row['pdf'] - row['page'] == entry['pdf'] - entry['page'], entry
            ref = f'{work}:{idx}'
            row.setdefault('links', []).append(ref)
    pending = dict(LESSONS)
    used_notes = set()
    for key, items in books.items():
        for row in items:
            lesson = pending.pop((key, row['title']), None)
            if lesson:
                links = row.pop('links', [])
                assert sorted(links) == sorted(lesson['links']), (key, row, links)
                row.update(lesson)
            elif 'links' in row:
                row['status'] = 'part'
                row['note'] = ''.join(dict.fromkeys(NOTES[ref] for ref in row['links']))
                used_notes.update(row['links'])
    assert not pending, pending.keys()
    assert used_notes == NOTES.keys(), NOTES.keys() - used_notes
    rows = [r for b in books.values() for r in b]
    refs = [ref for row in rows for ref in row.get('links', [])]
    assert len(refs) == len(set(refs))
    out = APP / 'data/textbooks' / 'arts.json'
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(books, ensure_ascii=False, indent=2) + '\n')
    print(len(books), '册', len(rows), '项', sum('links' in r for r in rows), '项有关联', len(refs), '处材料')


if __name__ == '__main__':
    build()
