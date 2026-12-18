// 书桌上人文这一组的实物：四摞课本、卷起来的《山河人间》，以及书摞底下的接触阴影。
// 按当前已有内容摆放各科教材。封套上的书画与长卷呼应。
import * as THREE from 'three';
import { humanitiesBooks } from './humanitiesRoute.js';
import { jacketColor, jacketTexture } from './handscroll.js';
import volMeta from './folio/covers/meta.json';
import titleFontUrl from './folio/free.woff2?url';          // 和长卷开卷题字同一种字（志莽行，只含这几个字）
import panorama from './folio/skyline.webp';

const BOOK_H = 0.6, LEAF_T = 0.0017;
const siteCovers = __SHANHE_SITE_COVERS__ ? new THREE.TextureLoader() : null;
function coverMaterial(b) {
  if (!siteCovers) return new THREE.MeshLambertMaterial({ map: jacketTexture(b.subject, b) });
  const map = siteCovers.load('/scroll/covers/' + b.key + '.jpg');
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshLambertMaterial({ map });
}
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
// 四本扉面依次对应《梦回繁华》、东京街市、《千里江山图与旋律》、《千里江山图》。
// 书签与摞顶共用一个来源，册子有调整时回落到该科首册。
const featured = {语文:'818068db3c20fa33',历史:'cb41f952e9fdd679',音乐:'99a59a77598e9100',美术:'746f6177d6a7ccd0'};
function stackedVolumes(subject) {
  const vols = humanitiesBooks(subject).filter(b => b.subject === subject);
  const top = vols.findIndex(b => b.key === featured[subject]);
  if (top > 0) vols.unshift(...vols.splice(top, 1));
  return vols;
}

// 书摞贴桌的地方：一块边缘柔和的暗影，比书的占地略大，压在书底下。
// 从高处看背光的书摞，底下这一圈压暗了，书才像落在桌上，不像浮着。
export function contactPad(W, D, m = 0.07, alpha = 0.6) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), sx = S / (W + 2 * m), sy = S / (D + 2 * m);
  x.shadowColor = `rgba(22,13,5,${alpha})`; x.shadowBlur = m * 0.9 * Math.min(sx, sy); x.shadowOffsetX = S * 2;
  x.fillStyle = '#000'; x.fillRect(m * sx - S * 2, m * sy, W * sx, D * sy);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(W + 2 * m, D + 2 * m), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  pad.rotation.x = -Math.PI / 2; pad.position.y = 0.0006; pad.renderOrder = 1;
  return pad;
}

// 一摞：这一科已入卷的各册，厚薄按页数，最上面一本露出书衣，微微错开（和理科那几摞同一套尺寸）
export function humanStack(subject) {
  const vols = stackedVolumes(subject), top = vols[0], m = volMeta[top.key], W = (BOOK_H * m.size[0]) / m.size[1];
  const g = new THREE.Group();
  const pages = new THREE.MeshLambertMaterial({ color: 0xf1ebde }), back = new THREE.MeshLambertMaterial({ color: jacketColor(subject) });
  const face = coverMaterial(top);
  // 全学段并排，压缩整摞高度，保留各册相对厚度。扇开时仍按正常书厚。
  const thickness = vols.map(b => Math.max(.018,(Math.floor(volMeta[b.key].pages/2)+1)*LEAF_T*BOOK_H/2));
  const stackScale = Math.min(1, .315 / thickness.reduce((sum, t) => sum + t, 0));
  g.userData.book = top;
  let y = 0;
  const n = vols.length, list = [], pivot = new THREE.Vector3(-W / 2, 0, -BOOK_H / 2), up = new THREE.Vector3(0, 1, 0);
  for (let j = n - 1; j >= 0; j--) {
    const T = thickness[j] * stackScale;
    const size = volMeta[vols[j].key].size;
    const w = BOOK_H * size[0] / size[1];
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, T, BOOK_H), [pages, pages, j === 0 ? face : back, back, pages, pages]);
    mesh.userData.volumeKey = vols[j].key;
    const r = hash(j, subject.charCodeAt(0));
    mesh.position.set((r - 0.5) * 0.028, y + T / 2, (hash(j + 7, subject.charCodeAt(1)) - 0.5) * 0.024);
    mesh.rotation.y = (r - 0.5) * 0.11;
    mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); y += T;
    list.push({ mesh, j, base: mesh.position.clone(), yaw: mesh.rotation.y });
  }
  g.add(contactPad(W, BOOK_H));
  g.userData.top = y;
  let ready = false;
  // 指着这一科：和理科那几摞一样，下面几本绕左后角像扑克牌一样错开，最上面一本不动
  g.userData.fan = (h) => {
    if (h > .16 && !ready) {
      ready = true;
      for (const {mesh, j} of list) if (j) mesh.material[2] = coverMaterial(vols[j]);
    }
    for (const b of list) {
      const a = n > 1 ? h * 0.3 * (b.j / (n - 1)) : 0;
      b.mesh.position.copy(b.base).sub(pivot).applyAxisAngle(up, a).add(pivot).setY(b.base.y);
      b.mesh.rotation.y = b.yaw + a;
    }
  };
  return g;
}

// 摊开的各册：每一册用它自己的书衣（小学、初中、高中都有），厚薄按页数。
export function realVolume(b) {
  const m = volMeta[b.key];
  if (!m) throw new Error('请重新生成书桌教材索引 ' + b.key);
  const root = new THREE.Group(), W = (BOOK_H * m.size[0]) / m.size[1];
  const T = Math.max(0.018, ((Math.floor(m.pages / 2) + 1) * LEAF_T * BOOK_H) / 2);
  const pages = new THREE.MeshLambertMaterial({ color: 0xf1ebde }), back = new THREE.MeshLambertMaterial({ color: jacketColor(b.subject) });
  const face = coverMaterial(b);
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(W, T, BOOK_H), [pages, pages, face, back, pages, pages]);
  mesh.castShadow = mesh.receiveShadow = true; root.add(mesh);
  root.userData = { W, T, mesh, face };
  return root;
}

function brocade() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const x = c.getContext('2d');
  const bg = x.createLinearGradient(0, 0, 0, 128); bg.addColorStop(0, '#5f8a80'); bg.addColorStop(.5, '#6f988c'); bg.addColorStop(1, '#557d73');
  x.fillStyle = bg; x.fillRect(0, 0, 512, 128);
  // 暗花：一行行小团花，锦缎的样子，颜色只比底色亮一点
  x.strokeStyle = 'rgba(214,226,200,.32)'; x.lineWidth = 1.6;
  for (let row = 0; row < 4; row++) for (let i = 0; i < 16; i++) {
    const cx = i * 32 + (row % 2) * 16 + 8, cy = row * 32 + 16;
    x.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; x.moveTo(cx, cy); x.quadraticCurveTo(cx + Math.cos(a + .5) * 9, cy + Math.sin(a + .5) * 9, cx + Math.cos(a) * 10, cy + Math.sin(a) * 10); } x.stroke();
    x.beginPath(); x.arc(cx, cy, 2.2, 0, Math.PI * 2); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); t.anisotropy = 8;
  return t;
}

let titleFont;
function slip(title) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 112;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
  const paint = () => {
    const x = c.getContext('2d');
    x.fillStyle = '#eee2c6'; x.fillRect(0, 0, 512, 112);
    x.strokeStyle = 'rgba(120,80,40,.45)'; x.lineWidth = 3; x.strokeRect(10, 10, 492, 92);
    x.fillStyle = '#182d2b'; x.font = '82px DeskTitle, "Kaiti SC", "STKaiti", "KaiTi", serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    [...title].forEach((ch, i) => x.fillText(ch, 256 + (i - 1.5) * 96, 60));
    t.needsUpdate = true;
  };
  paint();
  titleFont ??= new FontFace('DeskTitle', 'url("' + titleFontUrl + '")').load().then((f) => document.fonts.add(f)).catch(() => {});
  titleFont.then(paint);
  return t;
}

// 展开时露出来的那一截：先是天头的青绿绫子，再是画心的上端（远山的山尖）
function revealTexture(L, D) {
  const W = 1024, H = Math.round((W * D) / L), c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const silk = Math.round(H * 0.08), edge = 26;
  x.fillStyle = '#5f8a80'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#efe4cc'; x.fillRect(edge - 4, silk - 4, W - 2 * edge + 8, H);
  x.fillStyle = '#f3ead4'; x.fillRect(edge, silk, W - 2 * edge, H);
  const img = new Image();
  img.onload = () => {
    const w = W - 2 * edge, h = H - silk, sh = img.width * h / w;
    x.drawImage(img, 0, 0, img.width, Math.min(sh, img.height), edge, silk, w, h);
    t.needsUpdate = true;
  };
  img.src = panorama;
  return t;
}

// 卷起来的画：锦缎包首、深色轴头、一条题签、一道系绳。
// unroll(d)：轴往前滚 d，后面平摊出 d 长的一截——天头的绫子和画心上端的山尖；天杆留在原处。
export function closedScroll(L = 1.2) {
  const g = new THREE.Group(), R = 0.062, DMAX = 0.6;
  const roll = new THREE.Group(); roll.position.y = R; g.add(roll);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 48, 1, true), new THREE.MeshStandardMaterial({ map: brocade(), roughness: .62, metalness: .05 }));
  body.rotation.z = Math.PI / 2; body.castShadow = body.receiveShadow = true; roll.add(body);
  const wood = new THREE.MeshStandardMaterial({ color: 0x3b2417, roughness: .45 });
  for (const s of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(R * .98, R * .98, .008, 48), new THREE.MeshStandardMaterial({ color: 0xd9c9a4, roughness: .8 }));
    cap.rotation.z = Math.PI / 2; cap.position.set(s * (L / 2 + .004), 0, 0); roll.add(cap);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(R * .62, R * .7, .06, 32), wood);
    knob.rotation.z = Math.PI / 2; knob.position.set(s * (L / 2 + .038), 0, 0); knob.castShadow = true; roll.add(knob);
    const end = new THREE.Mesh(new THREE.SphereGeometry(R * .62, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), wood);
    end.rotation.z = -s * Math.PI / 2; end.position.set(s * (L / 2 + .068), 0, 0); roll.add(end);
  }
  // 题签贴在朝上偏外的一面，读得正
  const sl = new THREE.Mesh(new THREE.PlaneGeometry(.36, .079), new THREE.MeshStandardMaterial({ map: slip('山河人间'), roughness: .85 }));
  const a = -0.35;
  sl.position.set(-L * .22, Math.cos(a) * (R + .001), Math.sin(-a) * (R + .001)); sl.rotation.x = -Math.PI / 2 - a; roll.add(sl);
  // 系绳：绕一圈，结头垂下两段（结头不跟着轴转）
  const cordMat = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: .7 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R + .002, .0038, 8, 48), cordMat);
  ring.rotation.y = Math.PI / 2; ring.position.set(L * .12, 0, 0); roll.add(ring);
  const tails = new THREE.Group(); g.add(tails);
  for (const k of [0, 1]) {
    const pts = [new THREE.Vector3(L * .12, R * 2, .01), new THREE.Vector3(L * .12 + .03 + k * .02, R * 1.3, R + .03), new THREE.Vector3(L * .12 + .05 + k * .05, .004, R + .09 + k * .03)];
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, .003, 6), cordMat); tube.castShadow = true; tails.add(tube);
  }
  // 天杆和摊开的那一截
  const stick = new THREE.Mesh(new THREE.BoxGeometry(L * .98, .01, .018), new THREE.MeshStandardMaterial({ color: 0x4a3422, roughness: .5 }));
  stick.position.set(0, .005, -.009); stick.castShadow = true; stick.visible = false; g.add(stick);
  const map = revealTexture(L, DMAX);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(L, DMAX), new THREE.MeshStandardMaterial({ map, roughness: .9 }));
  strip.rotation.x = -Math.PI / 2; strip.position.y = .0016; strip.receiveShadow = true; strip.visible = false; g.add(strip);
  g.userData.unroll = (d) => {
    d = Math.max(0, Math.min(DMAX, d));
    roll.position.z = d; roll.rotation.x = d / R; tails.position.z = d;
    const on = d > .003; strip.visible = stick.visible = on;
    if (on) { const f = d / DMAX; strip.scale.y = f; strip.position.z = d / 2; map.repeat.set(1, f); map.offset.set(0, 1 - f); }
  };
  // 指向用的范围：盖住卷着和展开后的整块地方。轴滚走了，指针也还在画卷上，不会一进一出地抖
  const hit = new THREE.Mesh(new THREE.BoxGeometry(L + .2, 2 * R, DMAX + 2 * R + .04), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(0, R, DMAX / 2 - .02); g.add(hit);
  g.userData.length = L; g.userData.reach = DMAX;
  return g;
}
