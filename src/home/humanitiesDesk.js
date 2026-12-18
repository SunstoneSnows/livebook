import * as THREE from 'three';
import { humanStack, closedScroll, realVolume } from './humanitiesProps.js';
import { humanitiesSubjects, humanitiesBooks, humanitiesHref } from './humanitiesRoute.js';
import { h } from '../ui/Panel.js';
import './humanitiesDesk.css';

// 理科五科在左，照原来的样子前后交错；人文四科在右，围成一道缓弧，卷着的《山河人间》横在弧口前面。
// 竖屏时理科在上两排，人文的弧在下面，画卷在最下面。镜头抬高，往下看。
export function deskArrangement(width, height) {
  const narrow = width / height < 1.17;
  const L = narrow ? {
    places: { 物理:[-1.0,-5.0,.08], 化学:[.02,-5.15,0], 地理:[1.04,-5.0,-.08], 数学:[-.56,-4.0,.06], 英语:[.6,-4.0,-.06] },
    human: [[-.62,-2.3,.3],[-.16,-2.86,.1],[.38,-2.86,-.1],[.84,-2.3,-.3]],
    roll: [.11,-1.62,0,.92],
  } : {
    places: { 物理:[-2.48,-2.35,.1], 化学:[-1.98,-3.3,.06], 数学:[-1.48,-2.35,.03], 地理:[-.98,-3.3,0], 英语:[-.48,-2.35,-.03] },
    human: [[.15,-2.64,.3],[.63,-3.28,.1],[1.17,-3.28,-.1],[1.65,-2.64,-.3]],
    roll: [.89,-1.98,0,.92],
  };
  return { ...L, narrow, scale: 1, elevation: narrow ? 42 : 38 };
}

function shelves(subject) {
  const groups = new Map();
  for (const b of humanitiesBooks(subject)) {
    const notation = b.edition.match(/（(.+谱)）/)?.[1] || '';
    const name = b.subject === '艺术' ? '高中艺术' : b.stage;
    const key = name + notation;
    if (!groups.has(key)) groups.set(key, { name, notation, books: [] });
    groups.get(key).books.push(b);
  }
  return [...groups.values()];
}

export function makeHumanities(group, tentCard) {
  const roll = closedScroll(1.2);
  const root = new THREE.Group();
  root.add(roll);
  const scroll = { name:'山河人间', scroll:true, hot:0, root,
    unroll: k => roll.userData.unroll(roll.userData.reach * k) };
  // 画卷是人文四科共用的那件东西：指着画卷，它往前滚开一截，露出山尖；指着四本书里的任一本，也滚开一点。
  scroll.open = 0;
  scroll.tick = (time, hot, k) => scroll.unroll(Math.max(scroll.open, k || 0));
  group.add(scroll.root);
  const subjects = humanitiesSubjects.map(name => {
    const root = new THREE.Group();
    const stack = humanStack(name); root.add(stack);
    const volumes = humanitiesBooks(name);
    const shared = volumes.filter(b=>b.subject==='艺术').length;
    const line = (volumes.length-shared) + ' 册' + (shared ? ' · 共用艺术 ' + shared + ' 册' : ' · ' + stack.userData.book.edition);
    const slip = tentCard({ name, line, books: volumes, color: '#a44631' }, 30);
    // 后排两摞相向摆，桌签略收窄，给相邻的折角留缝。
    slip.scale.setScalar(.83);
    const groups = shelves(name);
    const shelf = groups.findIndex(g=>g.books.some(b=>b.key === stack.userData.book.key));
    slip.position.set(0, 0, .4); root.add(slip);
    group.add(root);
    return {name, root, stack, human:true, hot:0, shelves:groups, shelf:Math.max(0, shelf)};
  });
  function arrange(A) {
    const [rx, rz, ry, rs] = A.roll;
    scroll.root.position.set(rx, 0, rz); scroll.root.rotation.y = ry; scroll.root.scale.setScalar(rs);
    subjects.forEach((s, i) => {
      const [x, z, yaw] = A.human[i];
      s.x = x; s.z = z; s.yaw = yaw;
      s.root.position.set(x, 0, z); s.root.rotation.y = yaw; s.root.scale.setScalar(1);
    });
  }
  const entries = [scroll,...subjects];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function tick(dt, time, hover, k) {
    for (const s of entries) s.hot += ((s === hover ? 1 : 0) - s.hot)*Math.min(1,dt*9);
    for (const s of subjects) s.stack.userData.fan(reduce.matches ? 0 : s.hot);          // 和理科一样：错开，不抬起
    const want = reduce.matches ? 0 : hover === scroll ? 1 : subjects.includes(hover) ? .5 : 0;
    const ease = (t) => t * t * (3 - 2 * t);
    scroll.raw = (scroll.raw || 0) + (want - (scroll.raw || 0)) * Math.min(1, dt * 4);
    scroll.open = ease(scroll.raw);
    scroll.tick(time,scroll.hot,k,reduce.matches);
  }
  return { entries, scroll, subjects, arrange, tick, reduce };
}

// 书仍然在三维桌面上摊开。学段、曲谱版本在桌面上方切换，整科可直接看关系图。
export function volumeBar(s, change, home) {
  const current=s.shelves[s.shelf];
  const choose = (label, selected, target) => h('button',{
    type:'button','aria-pressed':String(selected),
    onclick:()=>{ if(!selected) change(s.shelves.indexOf(target)); },
  },label);
  const stages = [...new Set(s.shelves.map(b=>b.name))];
  const editions=s.shelves.filter(b=>b.name===current.name);
  return h('nav',{class:'folio-nav','aria-label':s.name+'教材'},
    h('button',{class:'folio-home',onclick:home},'‹ 全部科目'),
    h('div',{class:'folio-nav-head'}, h('b',{},s.name),
      stages.map(name=>choose(name,current.name===name,
        s.shelves.find(b=>b.name===name && b.notation===current.notation)||s.shelves.find(b=>b.name===name)))),
    h('a',{href:humanitiesHref(s.name),class:'folio-all'},'全科关系图 ›'),
    editions.length>1 ? h('div',{class:'folio-editions'},editions.map(b=>choose(b.notation,b===current,b))) : null,
  );
}

export function fanVolumes(s) {
  return s.shelves[s.shelf].books.map(b=>{
    const g=realVolume(b);
    const id='human-'+b.key;
    Object.assign(g.userData,{s, id, volume:b, mode:'stack', hv:0});
    return g;
  });
}

export function volumePose(g, vertical) {
  const u=g.userData, shelf=u.s.shelves[u.s.shelf];
  const cols = vertical ? (shelf.books.length<=6 ? 2 : 3) : (shelf.books.length<=6 ? shelf.books.length : 5);
  const i=shelf.books.indexOf(u.volume), row=Math.floor(i/cols);
  const count=Math.min(cols,shelf.books.length-row*cols);
  const pos=i%cols-(count-1)/2;
  return { p:new THREE.Vector3(pos*.615,u.T/2, .22+row*.89), yaw:-pos*.027, sc:1 };
}
