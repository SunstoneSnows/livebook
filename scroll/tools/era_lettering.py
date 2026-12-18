"""Rebuild the 20-character margin type with python3 tools/era_lettering.py.

Original display lettering for this landscape, not facsimiles of historical
scripts. Seven brush glyphs (魏晋南北朝隋唐) from the local Ma Shan Zheng
subset. The derivative font is distributed under SIL OFL 1.1, see assets/OFL.txt.
Requires fontTools with Brotli. No network, raster images or system fonts.
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.svgLib.path import parse_path
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import RecordingPen

ROOT = Path(__file__).resolve().parents[1]
brush = TTFont(ROOT / "assets/voy.woff2")
letters = {}
# 100 x 100 design space. Each filled stroke is wound alike, even
# where the two ends of a pressure stroke cross the next stroke.
def write(char, *strokes):
    dest = TTGlyphPen(None)
    pen = Cu2QuPen(TransformPen(dest, (10, 0, 0, -10, 0, 880)), 0.8)
    for stroke in strokes:
        path = RecordingPen()
        parse_path(stroke, path)
        area = AreaPen()
        path.replay(area)
        path.replay(ReverseContourPen(pen) if area.value < 0 else pen)
    letters[char] = dest.glyph()

def bar(x, y, end, w=5):
    return f"M{x} {y}H{end}v{w}H{x}Z"

def post(x, y, end, w=7):
    return f"M{x} {y}h{w}V{end}h-{w}Z"

def cut(x, y, end, w=4):
    # Triangular knife finish, restrained on the short cross strokes.
    return f"M{x} {y}H{end-13}l5 -6 9 8 -2 {w-2}H{x+1}Z"

def roundbar(x, y, end):
    return f"M{x} {y-2.9}H{end}q6 3 0 5.8H{x}q-6 -2.9 0 -5.8Z"

# A broken, slightly flared edge like a cut in stone.
write("远",
    "M10 14L14 10 30 23 25 30Z",
    "M9 40L28 38 25 67 19 71 20 45 8 46Z",
    "M5 82Q18 65 29 70C49 78 60 86 96 80L90 90Q51 91 31 78Q21 74 12 89Z",
    "M39 14L82 11 83 18 38 20Z",
    "M32 32L90 29 90 36 33 39Z",
    "M47 36L55 35Q54 61 33 68L31 65Q47 53 47 36Z",
    "M65 34L72 33 71 57Q72 63 81 60L87 48 92 63Q83 70 69 66Q63 64 64 57Z")
write("古",
    "M8 32L93 27 94 35 7 39Z",
    "M46 6L55 7 52 58 44 58Z",
    "M20 53L28 55 30 92 21 93Z",
    "M23 54L78 50 83 53 78 92 70 91 72 58 25 61Z",
    "M25 83L75 81 75 88 26 90Z")

# Tall, rounded joints. 秦 has a different master in 先秦 and 秦汉.
write("先",
    "M27 9Q32 5 33 11Q33 28 15 37Q9 38 13 33Q26 23 27 9Z",
    roundbar(27,22,78),
    "M47 6Q50 0 53 6V46H47Z",
    roundbar(13,43,87),
    "M34 44H41Q41 82 14 92Q7 92 12 87Q34 76 34 44Z",
    "M58 44H65V76Q64 86 75 86Q84 86 84 75V69Q87 63 90 69V76Q89 92 75 92C63 92 58 88 58 76Z")
write("秦.seal",
    roundbar(22,12,78), roundbar(25,25,75), roundbar(12,38,88),
    "M47 5Q50 0 53 5V17Q52 48 9 59Q3 58 7 54Q46 42 47 17Z",
    "M57 39L63 38Q73 48 94 54Q98 59 91 59Q70 54 57 39Z",
    "M32 52Q51 51 63 47Q69 47 67 52Q52 57 32 57Q27 55 32 52Z",
    post(47,53,94,6),roundbar(21,65,79),
    "M41 65H47Q40 84 16 91Q10 90 14 86Q33 79 41 65Z",
    "M53 65H59Q68 80 86 86Q90 90 84 91Q63 85 53 65Z")
write("秦",
    "M15 17Q22 13 29 15L77 13 84 18 81 19 20 21Z",
    "M23 27L74 25 79 30 25 32Z",
    "M5 40Q9 34 16 37L78 36Q83 36 87 32L96 39 93 41 19 42Q8 44 5 40Z",
    "M45 6Q50 4 57 9Q47 47 5 60L3 57Q39 39 45 6Z",
    "M54 39L62 38Q75 50 95 47Q91 60 82 57Q67 54 54 39Z",
    "M30 53L63 47 70 52Q47 56 30 56Z",
    "M46 54L54 54 54 88 48 94 45 88Z",
    "M19 64Q22 58 29 61L74 60 81 65 77 66 28 66Q21 68 19 64Z",
    "M39 65L46 66Q36 83 8 89L6 86Q30 75 39 65Z",
    "M53 65L59 63Q77 81 96 76Q94 87 85 88Q68 85 53 65Z")
write("汉",
    "M12 15Q31 15 30 26Q24 31 19 24Z",
    "M7 36Q26 35 25 46Q19 51 15 44Z",
    "M5 78Q18 74 33 51L36 53Q29 69 18 85Q11 92 5 78Z",
    "M34 20Q35 13 43 16L77 15 82 12 91 19 86 22Q75 72 24 90L22 87Q62 65 76 21L45 23Q37 26 34 20Z",
    "M39 28L44 27Q65 77 97 74Q93 91 82 86Q53 69 39 28Z")

for c in "魏晋南北朝隋唐":
    glyph = brush["glyf"][brush.getBestCmap()[ord(c)]]
    glyph.removeHinting()
    letters[c] = glyph

write("两",cut(5,10,95),post(34,13,47),post(59,13,47),
    post(9,28,93,8),"M13 30H81L85 25 95 32 90 36V85Q90 94 79 95Q79 90 68 87V84H82V34H13Z",
    "M34 44H41Q41 65 19 79L18 76Q33 61 34 44Z",
    "M37 55Q57 65 49 74Q46 76 45 71L37 58Z",
    "M59 44H66Q66 67 46 81L44 79Q58 63 59 44Z",
    "M61 54Q83 65 77 75Q74 78 71 71L61 57Z")
write("宋",
    "M43 4Q63 9 53 18Q49 19 48 14Z",
    "M14 15Q15 26 7 32Q4 40 12 39Q21 35 18 15Z",
    "M15 20H81L86 15 96 24 90 26 79 36 77 34 82 24H15Z",
    cut(7,44,93),"M45 29L57 31 53 35V92L45 95Z",
    "M39 46H48Q35 74 5 88L4 85Q26 70 39 46Z",
    "M53 46L56 44Q72 68 97 76Q90 79 88 86Q66 76 53 46Z")
write("元",
    "M23 21Q37 23 65 15Q74 13 78 19Q79 25 66 24Q46 25 30 29Q24 29 23 21Z",
    "M8 43Q20 45 75 34Q83 32 90 38Q93 43 81 43Q54 42 19 51Q12 52 8 43Z",
    "M37 45L47 47Q42 81 5 93Q31 76 37 45Z",
    "M55 41L66 43Q54 77 63 79Q81 84 86 69L90 58Q88 72 95 80C97 89 55 96 51 81Q48 73 55 41Z")

write("明",
    post(7,16,82,8),cut(10,17,38,5),post(32,18,77,7),
    bar(12,41,37),bar(12,67,37),
    "M48 7L56 10V49Q56 77 29 95L26 93Q49 72 48 48Z",
    "M51 9H80L84 5 94 12 89 16V86Q89 95 77 95L74 90 63 86V83H81V14H51Z",
    bar(52,33,85),bar(52,56,85))
write("清",
    "M10 7Q35 11 26 22Q23 24 20 20Z",
    "M4 31Q27 34 19 45Q16 47 13 42Z",
    "M4 67H13L30 28 32 30 20 72 23 87Q24 95 14 92L12 77 4 71Z",
    cut(33,13,93), cut(36,25,88),cut(28,38,96,5), post(57,4,42,8),
    post(36,48,95,8), "M40 50H77L81 46 91 52 86 55V87Q86 95 74 95L72 91 63 88V85H78V54H40Z",
    bar(41,62,82,4),bar(41,74,82,4))
write("近",
    "M9 12L15 6 30 23 24 29Z",bar(5,39,25,8),post(18,43,76,8),
    "M4 85L19 72H26Q34 83 51 83H96L94 91H49Q31 91 22 80L9 93Z",
    "M37 15Q68 12 83 5L89 12Q71 20 45 22V40Q45 63 33 78L26 73Q37 61 37 40Z",
    bar(42,35,95,8),post(67,39,79,8))
write("现",bar(5,12,37,8),bar(6,40,37,8),post(17,15,72,8),
    "M4 73L37 63V71L6 82Z",bar(44,9,90,8),post(44,11,65,8),post(82,10,65,8),
    "M63 26H71V42Q71 79 34 95L29 88Q63 75 63 42Z",
    "M67 52H75V83H87V70L95 72V84Q95 91 88 91H74Q67 91 67 84Z")
write("代",
    "M30 5L38 8Q29 35 7 56L3 47Q22 29 30 5Z",post(19,33,95,8),
    "M35 40L94 31V39L36 48Z",
    "M51 5H60Q62 68 85 85L89 68 96 73Q94 94 86 95Q54 88 51 5Z",
    "M71 10L77 6 90 21 83 26Z")

def build():
    f = FontBuilder(1000, isTTF=True)
    names = {c: "uni%04X" % ord(c) if len(c)==1 else "uni79E6.seal" for c in letters}
    glyphs = {".notdef":TTGlyphPen(None).glyph(), **{names[c]:g for c,g in letters.items()}}
    f.setupGlyphOrder(list(glyphs))
    f.setupCharacterMap({ord(c): names[c] for c in letters if len(c)==1})
    f.setupGlyf(glyphs)
    f.setupHorizontalMetrics({n:(1000,getattr(g,"xMin",0)) for n,g in glyphs.items()})
    f.setupHorizontalHeader(ascent=880, descent=-120)
    f.setupVerticalMetrics({n:(1000,880-getattr(g,"yMax",0)) for n,g in glyphs.items()})
    f.setupVerticalHeader(ascent=500,descent=-500)
    f.setupNameTable(dict(familyName="Shanhe Margin",styleName="Regular",psName="ShanheMargin-Regular",
        fullName="Shanhe Margin",uniqueFontIdentifier="1.0;ShanheMargin-Regular",version="Version 1.0",
        copyright=brush["name"].getDebugName(0)+"; additional lettering for Shanhe Renjian, 2026",
        licenseDescription="Licensed under the SIL Open Font License, Version 1.1",licenseInfoURL="https://openfontlicense.org"))
    f.setupOS2(sTypoAscender=880,sTypoDescender=-120,usWinAscent=900,usWinDescent=160)
    f.setupPost()
    addOpenTypeFeaturesFromString(f.font,"feature ss01 { sub uni79E6 by uni79E6.seal; } ss01;")
    f.font["head"].created=f.font["head"].modified=3880137600
    f.font.recalcTimestamp=False
    f.font.flavor="woff2"
    f.save(ROOT / "assets/expanse/margin.woff2")

if __name__=="__main__":
    build()
