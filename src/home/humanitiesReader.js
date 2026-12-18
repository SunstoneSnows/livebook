import * as THREE from 'three';
import { Book } from '../book/Book.js';
import { PdfSource } from '../book/PageSource.js';
import { PageTextures } from '../book/PageTextures.js';
import { h } from '../ui/Panel.js';
import { viewport } from '../ui/viewport.js';
import { humanitiesHref } from './humanitiesRoute.js';
import './humanitiesReader.css';

// 与长卷共用同源、由读者主动保存的原版 PDF。没有库时不创建，也不写入临时选取的文件。
function savedCopy(key) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('shan.books');
    request.onupgradeneeded = () => request.transaction.abort();
    request.onerror = request.onblocked = () => resolve(null);
    request.onsuccess = () => {
      const db = request.result;
      try {
        if (!db.objectStoreNames.contains('books')) { resolve(null); return; }
        const read = db.transaction('books').objectStore('books').get(key);
        read.onsuccess = () => resolve(read.result?.exact && read.result.saved ? read.result.file : null);
        read.onerror = () => reject(read.error);
      } finally { db.close(); }
    };
  }).catch(() => null);
}

async function verifiedPDF(file, volume) {
  if (!crypto.subtle) throw Error('请用 HTTPS 或 localhost 打开书桌，以便核对教材版本。');
  const size = file.size ?? file.byteLength;
  if (!size || size > 512 * 1024 * 1024) throw Error('请选择 512 MB 以内的完整教材 PDF。');
  const data = file instanceof ArrayBuffer ? file : await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', data);
  const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  if (hash !== volume.hash || hash.slice(0, 16) !== volume.key) {
    throw Error('文件与这册教材的版本不符，请重新选择。');
  }
  return data;
}

export async function openHumanitiesReader(stage, volume, subject, { group, ui }) {
  const title = [volume.edition, volume.subject, volume.title].join(' · ');
  const dialog = h('dialog', { class: 'folio-reader', 'aria-label': title });
  const back = h('button', { type: 'button', onclick: () => dialog.close() }, '‹ 收起');
  const link = h('a', { href: humanitiesHref(subject, volume.key) }, '入卷看关联 ›');
  const file = h('input', { type: 'file', accept: '.pdf,application/pdf', hidden: true });
  const choose = h('button', { type: 'button', hidden: true, onclick: () => file.click() }, '选择本机 PDF');
  const status = h('p', { role: 'status' }, '正在查找本机课本…');
  const picker = h('section', {}, h('strong', {}, title), file, choose, status,
    h('small', {}, '仅在本机读取，不会上传。'));
  dialog.append(h('header', {}, back, h('b', {}, title), link), picker);
  const previous = { visible: group.visible, hidden: ui.hidden, calm: stage.calm, resize: stage.onResize };
  const closed = new Promise(resolve => dialog.addEventListener('close', resolve, { once: true }));
  const ac = new AbortController();
  let source, book, textures;
  const localStage = { scene: stage.scene, updaters: new Set() };

  async function load(f) {
    if (!dialog.open) return;
    choose.disabled = true;
    let data;
    try {
      status.textContent = '正在核对教材版本…';
      data = await verifiedPDF(f, volume);
    } catch (error) {
      status.textContent = error.message;
      choose.hidden = choose.disabled = false;
      return;
    }
    if (!dialog.open) return;
    try {
      status.textContent = '正在打开课本…';
      source = await PdfSource.open(volume.key, data);
      if (!dialog.open) { await source.pdf.loadingTask.destroy(); return; }
      const first = await source.pdf.getPage(1);
      const { width, height } = first.getViewport({ scale: 1 });
      if (!dialog.open) return;
      const pageCount = source.pageCount;
      // 只请求高清页，避免 PdfSource 的低清整册预载及持久化缓存。
      textures = new PageTextures({
        async image(kind, i) {
          const image = await source.image(kind, i);
          if (!dialog.open) { image.close(); throw Error('已收起'); }
          return image;
        },
      }, pageCount, stage.renderer);
      textures.hi.set(0, await textures._load('hi', 0));
      if (!dialog.open) return;
      // Book 的构造函数注册逐帧回调，单独收集以便收起时注销。
      book = new Book(localStage, { pageCount, pageSize: [width, height] }, textures);
      group.visible = false;
      stage.calm = true;
      for (const fn of localStage.updaters) stage.updaters.add(fn);
      picker.remove();
      dialog.classList.add('reading');
      controls(dialog, stage, book, ac.signal);
      back.focus();
    } catch {
      if (!dialog.open) return;
      if (book) { dialog.close(); return; }
      source?.pdf.loadingTask.destroy().catch(() => {});
      source = null;
      status.textContent = '无法打开课本，请重新选择完整的 PDF。';
      choose.hidden = choose.disabled = false;
    }
  }

  document.body.append(dialog);
  try {
    dialog.showModal();
    ui.hidden = true;
    file.onchange = () => {
      const f = file.files[0];
      file.value = '';
      if (f) load(f);
    };
    savedCopy(volume.key).then(f => {
      if (f) return load(f);
      status.textContent = '请选择与上方版本一致的教材。';
      choose.hidden = false;
    });
    await closed;
  } finally {
    ac.abort();
    for (const fn of localStage.updaters) stage.updaters.delete(fn);
    book?.group.removeFromParent();
    book?.group.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    textures?.blank.dispose();
    textures?.hi.forEach(t => { t.dispose(); t.image.close?.(); });
    source?.pdf.loadingTask.destroy().catch(() => {});
    stage.onResize = previous.resize;
    stage.calm = previous.calm;
    stage.resetView();
    group.visible = previous.visible;
    ui.hidden = previous.hidden;
    dialog.remove();
  }
}

function controls(dialog, stage, book, signal) {
  const last = book.leafForPage(book.count - 1);
  const prev = h('button', { 'aria-label': '上一页', onclick: () => turn(book.current - 1) }, '‹');
  const next = h('button', { 'aria-label': '下一页', onclick: () => turn(book.current + 1) }, '›');
  const page = h('input', { 'aria-label': '跳到 PDF 页码', inputmode: 'numeric', autocomplete: 'off' });
  const zoom = h('button', { onclick: () => magnify(stage.user.zoom < 1 ? 1 : .55) }, '放大');
  const pager = h('footer', {}, prev, 'PDF', page, ' / ' + book.count, next, zoom);
  dialog.append(pager);
  // 竖屏时镜头离桌面很远，纸上的字仍须清晰。
  const clearPages = () => book.group.traverse(o => { if (o.material) o.material.fog = false; });
  clearPages();
  const fit = (leaf, instant = false) => {
    const single = leaf === 0 || leaf === book.leafCount;
    const x = single ? book.W * (leaf === 0 ? .5 : -.5) : 0;
    const gap = Math.max(dialog.querySelector('header').getBoundingClientRect().bottom,
      viewport.height - pager.getBoundingClientRect().top) + 10;
    const height = book.H * viewport.height / Math.max(100, viewport.height - 2 * gap);
    const dist = stage.fitDistance(book.W * (single ? 1 : 2), height, 1.06);
    stage.shot({ target: new THREE.Vector3(x, .08, 0), dir: new THREE.Vector3(0, 1, .12), dist, instant });
    zoom.textContent = '放大';
  };
  const sync = () => {
    page.value = book.spread.filter(i => i != null).map(i => i + 1).join('–');
    prev.disabled = !book.current;
    next.disabled = book.current === last;
    book.textures.want([book.back(book.current), book.front(book.current + 1),
      book.front(book.current - 1), book.back(book.current - 2)]);
  };
  function turn(target) {
    if (book.busy || target < 0 || target > last || target === book.current) return;
    book.turnTo(target, { max: 2 });
  }
  function magnify(value) {
    const scale = THREE.MathUtils.clamp(value, .34, 1);
    if (scale === 1) stage.resetView();
    else stage.zoomBy(scale / stage.user.zoom);
    zoom.textContent = scale === 1 ? '放大' : '复位';
  }
  page.onfocus = () => page.select();
  page.onblur = () => {
    const n = Number(page.value);
    if (Number.isInteger(n) && n >= 1 && n <= book.count) turn(book.leafForPage(n - 1));
    sync();
  };
  dialog.onkeydown = e => {
    e.stopPropagation();
    if (e.target === page) { if (e.key === 'Enter') page.blur(); return; }
    if (e.key === 'ArrowRight' || e.key === 'PageDown') turn(book.current + 1);
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') turn(book.current - 1);
  };
  stage.onResize = () => fit(book.current, true);
  fit(book.current, true);
  sync();
  book.on(type => {
    if (type === 'turnstart') {
      clearPages();
      prev.disabled = next.disabled = true;
      if (book.anim.from === 0 || book.anim.from === book.leafCount || stage.viewChanged) fit(book.anim.to);
    } else { fit(book.current); sync(); }
  });

  const ray = new THREE.Raycaster();
  let press;
  dialog.addEventListener('pointerdown', e => {
    if (e.target !== dialog || e.button || book.busy || press) return;
    ray.setFromCamera({ x: 2 * e.clientX / viewport.width - 1, y: 1 - 2 * e.clientY / viewport.height }, stage.camera);
    const meshes = [book.leftTop, book.rightTop].filter(leaf => leaf.visible).flatMap(leaf => [leaf.front, leaf.back]);
    const hit = ray.intersectObjects(meshes, false)[0];
    if (!hit && stage.user.zoom === 1) return;
    const dir = hit?.point.x > 0 ? 1 : -1;
    if (stage.user.zoom === 1 && (book.current + dir < 0 || book.current + dir > last)) return;
    press = { x: e.clientX, y: e.clientY, id: e.pointerId, dir, pan: stage.user.zoom < 1 };
    dialog.setPointerCapture(e.pointerId);
  }, { signal });
  dialog.addEventListener('pointermove', e => {
    if (press?.id !== e.pointerId) return;
    const dx = e.clientX - press.x;
    if (press.pan) {
      stage.panBy(dx, e.clientY - press.y);
      press.x = e.clientX; press.y = e.clientY;
    } else {
      const delta = -dx * press.dir;
      if (!press.drag && delta > 7) press.drag = book.beginDrag(press.dir);
      if (press.drag) book.dragTo(delta / Math.min(viewport.width * .72, viewport.height));
    }
  }, { signal });
  function release(e) {
    if (press?.id !== e.pointerId) return;
    const commit = e.type === 'pointerup';
    if (press.drag) book.endDrag(commit && book.anim.p > .22);
    else if (commit && !press.pan) turn(book.current + press.dir);
    press = null;
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) dialog.addEventListener(type, release, { signal });
  dialog.addEventListener('wheel', e => {
    e.preventDefault();
    if (!book.busy) magnify(stage.user.zoom * Math.exp(e.deltaY * .002));
  }, { passive: false, signal });
}
