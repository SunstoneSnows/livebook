// 桌面的实物模型。山水是长卷实机的净观画面。封套与长卷共用书画局部。
import * as THREE from 'three';
import panorama from './folio/skyline.webp';
import ferry from './folio/dawn-ferry.webp';
import brush from './folio/free.woff2?url';
import writing from './folio/shenlong.webp';
import bridge from './folio/qingming.webp';
import listening from './folio/tingqin.webp';
import hills from './folio/qianli.webp';

const jackets = {
  语文: ['#924735', writing],
  历史: ['#324760', bridge],
  音乐: ['#61516b', listening],
  美术: ['#2b625a', hills],
  艺术: ['#835933', panorama],
};
const kai = '"Kaiti SC","STKaiti","KaiTi","Songti SC",serif';
const imageCache = new Map();
function original(src) {
  if (!imageCache.has(src)) imageCache.set(src, new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  }));
  return imageCache.get(src);
}
function sheet(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = height;
  return canvas.getContext('2d');
}
function texture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function lambert(color, extra) { return new THREE.MeshLambertMaterial({ color, ...extra }); }
function print(t, intensity) {
  return lambert(0xffffff, { map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: intensity });
}
function part(root, geometry, material, x=0, y=0, z=0) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x,y,z); m.castShadow = m.receiveShadow = true; root.add(m);
  return m;
}

export function jacketColor(subject) { return jackets[subject][0]; }

// 只取册目信息和长卷中的书画，不读取教材页面。综合艺术在两科书架上用同一套书衣。
export function jacketTexture(name, volume) {
  const label = volume?.subject || name;
  const [color, src] = jackets[label];
  const c = sheet(384, 528), map = texture(c.canvas);
  function paint(img) {
    c.fillStyle = color;
    c.fillRect(0,0,384,528);
    c.save();
    c.globalAlpha = .12;
    c.fillStyle = '#f3deab';
    for (let x=0;x<384;x+=4) c.fillRect(x,0,1,528);
    for (let y=0;y<528;y+=4) c.fillRect(0,y,384,1);
    c.restore();
    // 书衣上的绢本小窗。桌面、各学段同一套装帧，避免把自制封套当成教材原封。
    const low = volume ? 273 : 211;
    c.fillStyle = '#e6d8b5';
    c.fillRect(39,22,322,478);
    if (img) {
      // 方形画心和横向长卷都按原比例居中裁切。
      const h = 500-low, scale = Math.min(img.width/322, img.height/h);
      const sw = 322*scale, sh = h*scale;
      c.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,39,low,322,h);
    }
    c.strokeStyle = '#967749'; c.lineWidth = 1.5;
    c.strokeRect(45,28,310,low-33);
    c.fillStyle = '#202927'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = (volume ? '700 100px ' : '700 129px ')+kai;
    c.fillText(label,200,volume ? 130 : 122);
    if (volume) {
      c.fillStyle = color;
      c.font = '700 24px "Songti SC", "STSong", serif';
      c.fillText(volume.stage + ' · ' + volume.edition,200,56,288);
      // 带专题名的高中册分成课程类别、专题两行。年级和上下册始终连写。
      const lines = volume.title.match(/^((?:选择性)?必修\d?)(?![上下]册$)(.+)$/);
      if (lines) {
        c.font = '700 32px '+kai;
        c.fillText(lines[1],200,197,284);
        c.font = '700 36px '+kai;
        c.fillText(lines[2],200,237,284);
      } else {
        c.font = '700 46px '+kai;
        c.fillText(volume.title,200,216,284);
      }
    }
    // 线装书的针孔与边线
    c.strokeStyle = '#21190e6b'; c.lineWidth=6;
    c.beginPath(); c.moveTo(26,0); c.lineTo(26,528); c.stroke();
    c.fillStyle='#161817'; c.strokeStyle='#ebe3c7'; c.lineWidth=3;
    c.beginPath(); c.moveTo(15,0); c.lineTo(15,528); c.stroke();
    for (const y of [38,184,343,488]) {
      c.beginPath(); c.arc(15,y,5,0,Math.PI*2); c.fill();
      c.beginPath(); c.moveTo(16,y); c.lineTo(0,y); c.stroke();
    }
    map.needsUpdate = true;
  }
  paint(null); original(src).then(paint);
  return map;
}

export function boundBook(name, volume) {
  const root = new THREE.Group();
  const W=.436, T=.052, depth=.6;
  const face = print(jacketTexture(name,volume),.24), cloth = lambert(jacketColor(volume?.subject || name));
  const paper = lambert(0xe8d8b8);
  const mesh = part(root, new THREE.BoxGeometry(W-.009,T-.012,depth-.012),[paper,cloth,paper,paper,paper,paper]);
  part(root, new THREE.BoxGeometry(W,.007,depth), [cloth,cloth,face,cloth,cloth,cloth], 0,T/2-.0035);
  part(root, new THREE.BoxGeometry(W,.006,depth),cloth,0,-T/2+.003);
  root.userData={W,T,mesh,face};
  return root;
}

// 手卷的纸心尺寸固定。卷轴移动时展开两端藏起的画幅，山峰本身不会被左右拉伸。
const FULL=2.93, OPEN=2.03, DEPTH=1.02, RAD=.058, N=64;
let titleFont;
function paper() {
  const c = sheet(1960, 686);
  const map = texture(c.canvas);
  function paint(img) {
    c.fillStyle='#f1e6c9'; c.fillRect(0,0,1960,686);
    if (img) c.drawImage(img,0,25,1960,636);
    for (const y of [0,661]) {
      c.fillStyle = '#857149'; c.fillRect(0,y,1960,25);
      c.fillStyle = '#b5a477'; c.fillRect(0,y+2,1960,21);
      c.strokeStyle='#e9dbad94'; c.lineWidth=1.3;
      c.beginPath(); for(let i=-20;i<1960;i+=22){c.moveTo(i,y+2);c.lineTo(i+11,y+23);c.lineTo(i+22,y+2)} c.stroke();
      c.fillStyle='#423528'; c.fillRect(0,y===0?25:658,1960,3);
    }
    // 题字落在卷首留白中；两端舒展后仍靠着画面左侧的山口。
    const wash=c.createLinearGradient(260,0,790,0);
    wash.addColorStop(0,'#f8efd7'); wash.addColorStop(.7,'#f8efd7bd'); wash.addColorStop(1,'#f8efd700');
    c.fillStyle=wash; c.fillRect(0,29,800,625);
    c.fillStyle='#182d2b'; c.textAlign='center'; c.textBaseline='middle';
    c.font='125px DeskTitle,'+kai;
    [...'山河人间'].forEach((ch,i)=>c.fillText(ch,442,147+126*i));
    c.fillStyle='#654632'; c.font='600 48px '+kai;
    c.fillText('展',540,489); c.fillText('卷',540,551);
    map.needsUpdate=true;
  }
  titleFont ??= new FontFace('DeskTitle','url("'+brush+'")').load().then(font=>document.fonts.add(font)).catch(()=>{});
  paint(null);
  Promise.all([original(panorama),titleFont]).then(([img])=>paint(img));
  return map;
}

function spindle(parent) {
  const axle = new THREE.Group(); parent.add(axle);
  const wood = new THREE.MeshStandardMaterial({color:0x48291d,roughness:.44});
  const band = new THREE.MeshStandardMaterial({color:0xb49252,roughness:.51,metalness:.4});
  const silk = lambert(0xbca578);
  const cylinder = (r,len,z,mat) => {
    const o = part(axle, new THREE.CylinderGeometry(r,r,len,24),mat,0,0,z);
    o.rotation.x=Math.PI/2;
  };
  cylinder(.031,DEPTH+.182,0,wood);
  cylinder(RAD,DEPTH,0,silk);
  for(const side of [-1,1]){
    cylinder(.054,.024,side*(DEPTH/2+.01),wood);
    cylinder(.037,.012,side*(DEPTH/2+.036),band);
    cylinder(.042,.034,side*(DEPTH/2+.082),wood);
    cylinder(RAD+.001,.019,side*(DEPTH/2-.056),band);
  }
  return axle;
}

export function createScroll() {
  const root=new THREE.Group();
  const plane=new THREE.PlaneGeometry(FULL,DEPTH,N,1);
  plane.rotateX(-Math.PI/2);
  const face=print(paper(),.32);
  // the plane stays just above the wood between the two lifted edges
  const page=part(root,plane,face);
  const rolls=[spindle(root),spindle(root)];
  let last=-1;
  function unroll(k) {
    if(Math.abs(last-k)<.0001)return;
    last=k;
    const width=OPEN+(FULL-OPEN)*k;
    const {position,uv}=plane.attributes;
    for(let i=0;i<position.count;i++){
      const u=(i%(N+1))/N-.5, x=width*u;
      const lift=Math.max(0,1-(width/2-Math.abs(x))/.153);
      position.setX(i,x);position.setY(i,.005+lift*lift*.035);
      uv.setX(i,.5+x/FULL);
    }
    position.needsUpdate=uv.needsUpdate=true;
    plane.computeVertexNormals();
    rolls.forEach((o,i)=>{
      const side=i===0?-1:1;
      o.position.set(side*(width/2+.019),RAD,0);
      o.rotation.z=-side*(width-OPEN)/(RAD*2);
    });
  }
  unroll(0);
  const boatMap=texture(sheet(256,102).canvas);
  original(ferry).then(img=>{
    if(!img)return;
    const ctx=boatMap.image.getContext('2d');
    ctx.drawImage(img,0,0,257,144,0,0,256,102);
    ctx.drawImage(img,267,0,104,136,108,-6,53,63);
    boatMap.needsUpdate=true;
  });
  const boat=part(root,new THREE.PlaneGeometry(.165,.077),new THREE.MeshBasicMaterial({map:boatMap,transparent:true,depthWrite:false}));
  boat.rotation.x=-Math.PI/2;boat.castShadow=boat.receiveShadow=false;
  return {root, page, unroll, tick(time,hot,progress,reduce) {
    const t=reduce?0:time;
    boat.position.set(.105+.355*Math.sin(t*.084),.009,.323+Math.sin(t*1.32)*.002);
    boat.rotation.z=Math.cos(t*1.03)*.017;
    face.emissiveIntensity=.32+hot*.088+progress*.16;
    unroll(progress+(reduce?0:hot*.125)*(1-progress));
  }};
}
