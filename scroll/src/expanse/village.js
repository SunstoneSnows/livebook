// 武陵 · All dimensions in metres. The lane through the orchard is kept
// open, with three transverse paths between the fields and the houses.
window.WuLing=function WuLing(T,root){
  'use strict'
  const {sin,cos,sqrt,hypot,PI,min,max,abs,floor,atan2}=Math,tau=2*PI
  let seed=43784
  const rand=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[floor(rand(0,a.length))],V=(...a)=>new T.Vector3(...a)
  const blocks=[],frames=[],colors=new Map()
  const ink=0x27242a,wood=0x543624,oak=0x805132,reed=0xc39755,clay=0xb18c66,rope=0xb68e54,bark=0x553e35
  const tile=0x344b4a,teal=0x294c46,stone=0x837966
  const baseMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const group=(name,parent=root)=>{const g=new T.Group();g.name=name;parent.add(g);return g}
  // Vertex-painted batches. Texture cells hold only small fragments of
  // brushwork (a spray of five-petalled flowers, a reed, a clump of rice).
  function stamp(){
    const sheet=document.createElement('canvas')
    sheet.width=sheet.height=1024
    const c=sheet.getContext('2d')
    function ellipse(x,y,a,b,k,col){
      c.beginPath();c.ellipse(x,y,a,b,k,0,tau);c.fillStyle=col;c.fill()
    }
    function stroke(x,y,u,v,w,col){
      c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()
    }
    function blade(x,y,u,v,w,col){
      const k=rand(.41,.76),a=x+(u-x)*k,b=y+(v-y)*k
      c.beginPath();c.moveTo(x,y)
      c.quadraticCurveTo(a-w,b-abs(u-x)*.66,v===y?u+w:u,v)
      c.quadraticCurveTo(a+w,b-abs(u-x)*.4,x,y)
      c.fillStyle=col;c.fill()
    }
    for(let cell=0;cell<16;cell++){
      c.save();c.translate(cell%4*256,floor(cell/4)*256);c.beginPath();c.rect(3,3,250,250);c.clip()
      if(cell<6){
        const pink=cell<4
        for(let j=0;j<17;j++){
          const r=rand(.3,1),a=j*2.4,x=128+102*r*cos(a),y=128+86*r*sin(a)
          stroke(127,153,x,y,j%3?1.56:3,'#694036')
          for(let k=0;k<(pink?9:17);k++){
            const X=x+rand(-23,23),Y=y+rand(-16,16),R=rand(5,12)
            if(!pink||rand()<.13){
              ellipse(X,Y,R*1.41,R*.57,rand(-1,1),pick(['#75944b','#567638','#a0b767','#5a814c','#305936','#9cad52']))
            }else{
              const pal=cell===0||cell===3?['#f2afad','#f7d2b6','#f59795','#ffe3d7','#f5b1af']:['#ee857a','#f5928e','#da5b5f','#f79488','#fbd1b3']
              const col=pick(pal)
              for(let m=0;m<5;m++)ellipse(X+R*.64*sin(m*1.257),Y+R*.64*cos(m*1.257),R*.65,R*.53,-m*1.257,col)
              ellipse(X,Y,R*.4,R*.39,0,'#bf4855')
              ellipse(X-1,Y-1,R*.2,R*.2,0,'#ffdc77')
            }
          }
        }
      }else if(cell===6){
        for(let j=0;j<5;j++){
          const X=rand(42,220),Y=rand(64,168)
          stroke(127,201,X,Y,2,'#496235')
          for(let i=0;i<8;i++)blade(X,Y,X+rand(-56,58),Y+rand(-29,77),rand(3,12),pick(['#a4b76f','#476c40','#315539','#6d904c']))
        }
      }else if(cell<12){
        const field=cell===7||cell===8
        for(let i=0;i<(field?40:100);i++){
          const x=rand(21,235),u=x+rand(-64,64),y=rand(field?12:53,208)
          const col=cell===8?pick(['#b4ad51','#d7ac45','#928432','#b5933a']):pick(['#aac553','#6d983e','#88b64b','#4c782e','#477543'])
          blade(x,260,u,y,rand(2,10),col)
          if(cell===8&&i%3===0)ellipse(u,y,4,19,rand(-1,1),'#ffe088')
          if(cell===11&&i%5===0){
            ellipse(u,y,7,4,0,'#fff7ba');ellipse(u,y,4,7,0,'#fbe9b6');ellipse(u,y,3,3,0,'#efaa3a')
          }
        }
      }else if(cell===12){
        const g=c.createRadialGradient(128,128,3,128,128,122)
        g.addColorStop(0,'#fffffffb');g.addColorStop(.48,'#ffffff83');g.addColorStop(1,'#ffffff00')
        c.fillStyle=g;c.fillRect(0,0,256,256)
      }else{
        c.fillStyle='#d6d3c7';c.fillRect(0,0,256,256)
        if(cell===13){
          for(let i=0;i<16;i++){
            const g=c.createLinearGradient(i*16,0,(i+1)*16,0)
            ;['#605f57','#d9cab1','#fff5e8','#b4a995','#766959'].forEach((co,k)=>g.addColorStop(k/4,co))
            c.fillStyle=g;c.fillRect(i*16,0,16,256)
            for(let j=0;j<12;j++)stroke(i*16,j*21,(i+1)*16,j*21,1.74,'#463430')
          }
        }
        if(cell===14)for(let i=0;i<1400;i++){
          const x=rand(0,256),y=rand(-50,256)
          stroke(x,y,x+rand(-2,2),y+rand(8,74),rand(.5,2.7),pick(['#ac9870','#ecdcad','#bbaa87','#fffbd9','#96856e']))
        }
        if(cell===15)for(let i=0;i<4700;i++){
          ellipse(rand(0,256),rand(0,256),rand(.5,5),rand(.3,3),.12,pick(['#74685222','#e5cb9026','#fff6e454','#57413121']))
        }
      }
      c.restore()
    }
    const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=3;return tex
  }
  const tex=stamp()
  const foliageMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:tex,alphaTest:.39})
  // A gust travels from the orchard across the paths. The blade bases
  // stay put, and only the flowering sprays at the tips of the boughs stir.
  const breeze={value:0}
  frames.push(t=>breeze.value=t)
  foliageMat.onBeforeCompile=shader=>{
    shader.uniforms.peachWind=breeze
    shader.vertexShader='uniform float peachWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float bloom=step(.75,uv.y);
      float grass=step(.25,uv.y)*(1.-step(.5,uv.y))+
                  step(.75,uv.x)*step(.5,uv.y)*(1.-bloom);
      float age=peachWind*1.83-position.x*.61-position.z*.285;
      float wind=.52*sin(age)+.24*sin(age*.75+position.z)+.24*sin(2.3*age);
      float reach=bloom*smoothstep(.7,5.,position.y)*.114+grass*fract(uv.y*4.)*.084;
      transformed.x+=wind*reach;
      transformed.z+=.28*reach*sin(age*1.3);
      transformed.y+=.16*reach*cos(age*1.8);
    `)
  }
  const fadeMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map:tex,transparent:true,depthWrite:false,opacity:.42})
  const make=mat=>({p:[],c:[],idx:[],uv:[],mat})
  let paint=make(baseMat),leaves=make(foliageMat),shadow=make(fadeMat)
  const origin=[0,0,0];let cs=1,ss=0
  function at(x=0,z=0,a=0,y=0){origin[0]=x;origin[1]=y;origin[2]=z;cs=cos(a);ss=sin(a)}
  function vertex(b,x,y,z,color,k=1,u=0,v=0){
    const id=b.p.length/3
    b.p.push(origin[0]+cs*x+ss*z,y+origin[1],origin[2]-ss*x+cs*z)
    if(!colors.has(color))colors.set(color,new T.Color(color))
    const rgb=colors.get(color)
    b.c.push(rgb.r*k,rgb.g*k,rgb.b*k)
    if(b.mat.map)b.uv.push(u,v)
    return id
  }
  function flush(b,owner,name,cast=true){
    if(!b.idx.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
    if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    g.setIndex(b.idx);g.computeVertexNormals()
    const mesh=new T.Mesh(g,b.mat);mesh.name=name;mesh.receiveShadow=b!==shadow;mesh.castShadow=cast
    owner.add(mesh)
    b.p.length=b.idx.length=b.c.length=b.uv.length=0
    return mesh
  }
  function finish(name,cast=true){
    flush(paint,root,name,cast);flush(leaves,root,name+' · 笔触',cast)
    flush(shadow,root,name+' · 地影',false)
  }
  function quad(a,b,d,e,col,k=1,cell=-1){
    const g=cell<0?paint:cell===12?shadow:leaves
    const u=cell%4*.25+.005,v=1-floor(cell/4)*.25-.005,i=g.p.length/3
    // Transmitted light catches the flower tips and new growth. Give
    // each blade a darker root to ground it against the soil.
    const flowers=cell>=0&&cell<4,grass=cell>=7&&cell<12
    const foot=k*(flowers?1.15:grass ? .62 : 1),tip=k*(flowers?2.03:grass?1.75:1)
    vertex(g,...a,col,foot,u,v-.24);vertex(g,...b,col,foot,u+.24,v-.24)
    vertex(g,...d,col,tip,u+.24,v);vertex(g,...e,col,tip,u,v)
    g.idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  function tri(a,b,c,color,s=1){
    const i=vertex(paint,...a,color,s)
    vertex(paint,...b,color,s);vertex(paint,...c,color,s);paint.idx.push(i,i+1,i+2)
  }
  function rect(x,z,w,d,col,y=.016,k=1,cell=-1){
    w/=2;d/=2;quad([x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d],col,k,cell)
  }
  function shade(x,z,w,d,y=.063){rect(x,z,w,d,0x292422,y,1,12)}
  function box(x,y,z,w,h,d,col,k=1){
    const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2,u=y+h
    const a=[l,y,f],A=[l,u,f],q=[r,y,f],Q=[r,u,f],m=[r,y,b],M=[r,u,b],n=[l,y,b],N=[l,u,b]
    quad(a,q,Q,A,col,k);quad(q,m,M,Q,col,k*.93)
    quad(m,n,N,M,col,k);quad(n,a,A,N,col,k*.93)
    quad(A,Q,M,N,col,k);quad(n,m,q,a,col,k*.64)
  }
  function tube(a,b,r,q,col,n=5){
    const A=V(...a),B=V(...b),dir=B.clone().sub(A).normalize()
    const u=V().crossVectors(dir,abs(dir.y)>.88?V(1,0,0):V(0,1,0)).normalize()
    const v=V().crossVectors(dir,u)
    const start=paint.p.length/3
    for(let j=0;j<n;j++){
      const p=j*tau/n,w=u.clone().multiplyScalar(cos(p)).addScaledVector(v,sin(p))
      vertex(paint,...A.clone().addScaledVector(w,r).toArray(),col,.88)
      vertex(paint,...B.clone().addScaledVector(w,q).toArray(),col)
      const a=start+j*2,b=start+(j+1)%n*2
      paint.idx.push(a,b,a+1,b,b+1,a+1)
    }
    for(let j=1;j<n-1;j++)paint.idx.push(start,start+2*j+2,start+2*j,start+1,start+2*j+1,start+2*j+3)
  }
  function lathe(x,y,z,rows,color,n=10){
    for(let j=0;j<rows.length;j++){
      const [h,w,d=w,k=1,X=0,Z=0]=rows[j],o=paint.p.length/3
      for(let i=0;i<n;i++){
        const a=i*tau/n
        vertex(paint,x+X+sin(a)*w,y+h,z+Z+cos(a)*d,color,k)
        const m=o+i,l=o+(i+1)%n
        if(j)paint.idx.push(m-n,l-n,m,l-n,l,m)
      }
    }
  }
  function oval(x,y,z,w,h,d,col,n=7){
    lathe(x,y,z,[[-h,0,0,.54],[-h*.52,w*.88,d*.87,.8],[h*.17,w,d],[h*.72,w*.73,d*.69],[h,0,0]],col,n)
  }
  function card(x,y,z,w,h,r,cell,k=1,tilt=0,col=0xffffff){
    const a=.5*w*cos(r),b=.5*w*sin(r),s=h*sin(tilt)*sin(r),u=-h*sin(tilt)*cos(r),v=h*cos(tilt)
    quad([x-a,y,z-b],[x+a,y,z+b],[x+a+s,y+v,z+b+u],[x-a+s,y+v,z-b+u],col,k,cell)
  }
  function block(x,z,w,d){blocks.push([x-w*.5,x+w*.5,z-d*.5,z+d*.5])}

  // Small paths stop at the actual field margins. Cross-lanes leave
  // enough room for a first-person visitor to walk around the courtyards.
  for(let i=-6;i<6;i++)for(let j=-4;j<4;j++){
    rect(i*10.8+5.4,j*10.3+5.15,10.804,10.304,0x98a65f,.009,rand(.93,1.02),15)
  }
  const crossings=[26.9,8.43,-9,-23.8],tracks=[-31,0,30]
  function lane(x,z,w,d,y){
    const vertical=d>w,length=max(w,d),half=min(w,d)/2,N=Math.ceil(length/.85)
    const lips=[-1,-.81,-.4,.13,.64,.85,1]
    const palette=[0x84904f,0xb59361,0xd1b288,0xd2af78,0xcdab73,0xab8d56,0x829449]
    let previous
    // Carry a single strip across the whole path. Feather each verge
    // independently, with russet wear along the walked centre.
    for(let i=0;i<=N;i++){
      const X=(i/N-.5)*length,along=vertical?z+X:x+X
      const bend=.21*sin(along*.254+z)+.13*sin(along*.58+x)
      const fade=max(.24,min(1,min(i,N-i)*.24))
      const p=-half*fade+rand(-.18,.19)+bend,q=half*fade+rand(-.19,.18)+bend
      const crossing=vertical?crossings.some(c=>abs(c-along)<1.46):tracks.some(c=>abs(c-along)<(c===0?2.21:1.46))
      const sun=i?rand(.96,1.035):1
      const offset=leaves.p.length/3
      for(let j=0;j<lips.length;j++){
        const f=(lips[j]+1)*.5,t=p+(q-p)*f
        const xx=vertical?x+t:x+X,zz=vertical?z+X:z+t
        const k=sin(xx*1.31+zz*.3)*.07+sin(zz*1.53-xx*.55)*.06
        const color=fade<.26?0x94a457:crossing?0xcaad7e:palette[j]
        const id=vertex(leaves,xx,y,zz,color,sun+k,.755+.24*f,.005+.06*abs(i%8-4))
        if(i&&j)leaves.idx.push(previous+j-1,previous+j,id,previous+j-1,id,id-1)
      }
      previous=offset
      for(let j=0;j<4;j++){
        const k=(j%2?p:q)+.24*sin(15*X+j*7)
        const xx=vertical?x+k:x+X,zz=vertical?z+X:z+k
        const l=rand(.29,.84),a=rand(0,PI),cell=pick([9,10,11]),v=rand(.74,1.22)
        if(crossing||abs(along)>30&&j>1)continue
        card(xx,.02,zz,l,l*(.37+.17*sin(.8*along)),a,cell,v,.29*cos(X*3+j))
        if(j===0)shade(xx,zz,.85,.65,y+.003)
      }
    }
  }
  lane(0,1,3.96,83,.045)
  for(const z of crossings)lane(0,z,115,2.62,.034)
  for(const x of [-31,30])lane(x,.24,2.41,80,.024)
  for(let i=0;i<3100;i++){
    const x=rand(-62,62),z=rand(-40,41)
    if(abs(x)<2.18||abs(abs(x)-30.5)<1.2||[26.9,8.43,-9,-23.8].some(k=>abs(z-k)<1.33))continue
    if(((x-14.1)/10.1)**2+((z-17.77)/7.2)**2<1||x<-3.5&&x>-29&&z>10&&z<25.5)continue
    card(x,.016,z,rand(.46,1.51),rand(.2,.46),rand(0,PI),pick([9,10,11]),rand(.49,1.12))
  }
  finish('阡陌交通',false)
  function fence(x,z,length,angle,h=.85){
    at(x,z,angle)
    const n=Math.ceil(length/.46)
    for(let i=0;i<=n;i++){
      const a=length*(i/n-.5)
      tube([a,.01,0],[a+rand(-.085,.085),rand(.91,1.12)*h,rand(-.032,.032)],.042,.033,pick([oak,rope,reed]),4)
    }
    for(const y of [.25,h*.76])tube([-length/2,y,.043],[length/2,y,.043],.036,.032,oak)
    at();block(x,z,length*abs(cos(angle))+.12,length*abs(sin(angle))+.12)
  }
  // Keep a compact lookup of the raised earth under the ox. Using the
  // actual triangles avoids a second analytic approximation of a furrow.
  const topsoil=new Map()
  function soilHeight(x,z){
    const cell=topsoil.get(128*floor(z)+floor(x))
    if(!cell)return .036
    let height=.036
    for(const facet of cell){
      const [u,v,h,ax,az,ah,bx,bz,bh]=facet
      const a=(x-u)*bz-(z-v)*bx,b=(z-v)*ax-(x-u)*az
      if(a>=0&&b>=0&&a+b<=1)height=max(height,h+a*ah+b*bh)
    }
    return height
  }
  function keepSoil(a,b,c){
    const [x,y,z]=a,ax=b[0]-x,az=b[2]-z,bx=c[0]-x,bz=c[2]-z
    const area=ax*bz-az*bx
    if(abs(area)<1e-8)return
    const facet=[x,z,y,ax/area,az/area,b[1]-y,bx/area,bz/area,c[1]-y]
    for(let u=floor(min(x,b[0],c[0]));u<=max(x,b[0],c[0]);u++)
      for(let v=floor(min(z,b[2],c[2]));v<=max(z,b[2],c[2]);v++){
        const key=128*v+u
        if(!topsoil.has(key))topsoil.set(key,[])
        topsoil.get(key).push(facet)
      }
  }
  // The same hand-shaped bank carries the water, furrows and seedlings.
  // Bend the entire bed, keeping the nearest two footpaths unobstructed.
  function field(x,z,w,d,type){
    const turf=type===0,wet=type===1
    at(x,z)
    const W=w*.5,D=d*.5
    function point(u,v,y){
      const bend=.27*sin(.4*v+x)+.12*sin(1.32*v-z)+.08*sin(v*2.17)
      const drift=.24*sin(.33*u+z)+.084*sin(.75*u+x)+.048*cos(u*2.18+v)
      return [u+bend,y,v+drift]
    }
    // Strips meet at shared points, so a small change to an end of a
    // paddy does not leave a straight, detached rectangle underneath.
    const pitch=abs(x)<30?1.45:2.15
    const cols=Math.ceil(w/pitch),rows=Math.ceil(d/pitch)
    for(let i=0;i<=cols;i++)for(let j=0;j<=rows;j++){
      const u=i*w/cols-W,v=j*d/rows-D
      const light=1+.16*sin(.67*u+.33*v+z)+.14*cos(v*.69+u*.14)
      const id=vertex(leaves,...point(u,v,.036),turf?0x66442e:wet?0x6e9781:0x879248,light,.755+.06*abs(i%8-4),.005+.06*abs(j%8-4))
      if(i&&j)leaves.idx.push(id-rows-2,id-rows-1,id,id-rows-2,id,id-1)
    }
    // Rough earthen bunds interspersed with low grass and tiny flowers.
    for(const side of [-1,1])for(const across of [false,true]){
      const L=across?W:D,steps=Math.ceil(L*(abs(x)<30?2.15:1.34))
      const bank=(a,r,h)=>across?point(a,side*(D+r),h):point(side*(W+r),a,h)
      let prior
      for(let i=0;i<=steps;i++){
        const a=L*(2*i/steps-1),f=a*2.773+x+side
        const h=.132+.033*sin(f)+.028*sin(f*2.7),k=.16+.055*cos(f*1.29)
        const row=[bank(a,-.23,.034),bank(a,-.07,h),bank(a,k,h-.02),bank(a,k+.18,.012)]
        if(prior)for(let j=0;j<3;j++)quad(prior[j],row[j],row[j+1],prior[j+1],
          [0x685537,0x98a44c,0x73843e][j],.9+.14*sin(f*.27))
        prior=row
        if(sin(f*.61)+cos(f*1.27)<-.82)continue
        const [X,Y,Z]=bank(a,k*.75,h-.051)
        const size=.44+.16*sin(f*.52)+.13*cos(f*.71)
        card(X,Y,Z,size*1.57,size*.67,f,9+i%3,.97+.23*cos(f),.36*sin(f))
        if(i%3===0)card(X,Y,Z,size*1.22,size*.71,f+1.46,11,1.16)
      }
    }
    for(let j=-D+.37;j<D;j+=turf ? .51 : .66){
      if(turf){
        const shade=rand(.89,1.1),segments=Math.ceil(w/2.1)*3
        let hue=shade,last
        for(let n=0;n<=segments;n++){
          const a=w*n/segments-W
          if(n%3===0&&n<segments)hue=shade*rand(.84,1.19)
          const grain=.07*sin(a*2.3+j*1.713)+.08*cos(a*4.3+j*2.48)
          const h=.121+.026*sin(j*2.12+a*.72)+grain*.24
          const v=j+.095*sin(a*.82+j*.52)+grain*.33
          // Shared vertices soften the rolled earth as it catches light.
          const ridge=[[-.08,.037,0x6d452b],[.065,h*.92,0x946b46],[.18,h,0xa07452],[.36,.037,0x654328]]
          const strip=[]
          for(let k=0;k<ridge.length;k++){
            const [dz,y,color]=ridge[k]
            const local=point(a,v+dz,y)
            const id=vertex(leaves,...local,color,(.94+grain)*hue,.755+.12*abs(n%4-2),.005+.08*k)
            strip.push([x+local[0],local[1],z+local[2]])
            if(n&&k){
              leaves.idx.push(id-5,id-4,id,id-5,id,id-1)
              keepSoil(last[k-1],last[k],strip[k])
              keepSoil(last[k-1],strip[k],strip[k-1])
            }
          }
          last=strip
        }
        continue
      }
      for(let a=-W+.35;a<W;a+=.83){
        const [X,Y,Z]=point(a+rand(-.21,.21),j+rand(-.22,.22),.036)
        const h=rand(.71,1.12)*(wet ? .45 : .65)*(.82+.25*sin(a*.46+j*.84))
        for(const k of [0,1]){
          card(X,Y,Z,1.13,h,k*1.57+rand(-.46,.46),7,rand(.74,1.27),rand(-.29,.29),wet?0xffffff:0xffeeb9)
        }
      }
    }
    at()
  }
  field(-16.3,17.58,24.8,14.8,0)
  for(const [x,z,w,d,type] of [[-16,34.4,24.5,11.1,1],[14,34.4,20,10,1],[-43,15.5,18,10,2],
    [-46,33,22,10,1],[45,19,20,11,1],[43,33,18,9,2],[-42,-16,17,9,1],[43,-15,17,9,1],[-12,-31.7,15,10,2],[14,-32,17,11,1]])field(x,z,w,d,type)
  finish('良田',false)

  // Walls sit back behind projecting eaves. Each slope has its own
  // tiled or thatched skin, exposed rafter ends and a timber fascia.
  function house(x,z,w,d,h,thatch,angle=0){
    at(x,z,angle)
    const fine=abs(x)<26&&z>-20
    const wall=pick([0xe2c28e,0xdec295,0xcfa976,0xddc8a4]),top=thatch?0xc09756:0x445758
    const W=w/2,D=d/2,rise=d*.325,H=h+rise
    block(x,z,abs(w*cs)+abs(d*ss)+.12,abs(w*ss)+abs(d*cs)+.12)
    shade(0,0,w*1.55,d*1.84)
    box(0,.014,0,w+.18,.32,d+.18,stone)
    box(0,.334,0,w,h-.334,d,wall)
    for(const s of [-1,1]){
      const f=s*D
      box(0,.39,f,w+.11,.15,.17,wood)
      box(0,h-.19,f,w+.24,.19,.2,wood)
      box(0,h-.35,f,w+.1,.05,.15,oak)
      for(const u of [-W,-w*.17,w*.17,W])box(u,.29,f,.16,h-.22,.19,wood)
      for(const u of [-1,1]){
        const X=u*.332*w
        box(X,1.1,f,w*.205,1.13,.24,wood)
        box(X,1.18,f+.116*s,w*.175,.94,.046,0x2c2723)
        const L=w*.175
        for(let i=-3;i<=3;i++)box(X+L*i/7,1.18,f+s*.156,.041,.95,.032,oak)
        for(const y of [1.29,1.9,2.04])box(X,y,f+s*.165,L,.04,.045,oak)
        if(fine&&s===1)box(X,1.04,f+.15,w*.24,.08,.34,wood)
      }
      const U=W+.63,B=D+(s===1?1.27:.77)
      for(let j=0;j<3;j++){
        const y=t=>H-rise*t-.26*sin(PI*t)-.08*t
        const a=j/3,b=(j+1)/3
        for(let i=0;i<3;i++){
          const l=-U+i*U*2/3,r=l+U*2/3
          const p=(u,t)=>[u,y(t)+.14*t*(u/U)**4,s*B*t]
          quad(p(l,b),p(r,b),p(r,a),p(l,a),top,rand(.91,1.08),thatch?14:13)
          quad([l,y(b)-.09,s*B*b],[r,y(b)-.09,s*B*b],[r,y(a)-.09,s*B*a],[l,y(a)-.09,s*B*a],wood)
        }
      }
      for(const u of [-1,1]){
        for(let i=0;i<3;i++){
          const p=t=>[u*U,H-rise*t-.26*sin(PI*t)+.06*t,s*B*t]
          const a=i/3,b=(i+1)/3
          tube(p(a),p(b),.092,.108,wood,6)
          quad(p(a),p(b),[u*U,h-.22,s*B*b],[u*U,h-.22,s*B*a],oak)
        }
        if(fine){
          const S=u*(W+.035)
          box(S,.09,0,.13,h-.07,.16,oak)
          for(let k=0;k<9;k++){
            const X=(k*.29-D+.12)
            box(S,.38,X,.035,.49,.284,stone,.88+.11*(k%2))
          }
        }
      }
      box(0,h-.211,s*B,U*2+.07,.29,.14,thatch?0x77542e:tile)
      box(0,h-.37,s*B,U*2+.01,.14,.12,wood)
      for(let i=-U+.12;i<U;i+=fine ? .31 : .66){
        box(i,h-.39,s*B,.105,.113,.31,oak)
        if(thatch&&fine)for(let j=0;j<4;j++)tri([i+j*.07,h-.12,s*(B+.079)],[i+.11+j*.07,h-.12,s*(B+.079)],[i+.09+j*.07,h-rand(.21,.37),s*(B+.13)],pick([reed,clay,0xa4723f]))
      }
      tri([s*W,h,-D],[s*W,h,D],[s*W,H-.05,0],wall)
      box(s*W,h,0,.19,.15,d,wood)
      box(s*W,h,0,.18,rise,.16,oak)
      for(const u of [-1,1])tube([s*(U-.055),H-.04,0],[s*(U-.055),h-.13,u*(D+(u===1?1.27:.77))],.102,.086,wood,5)
    }
    tube([-W-.91,H+.013,0],[W+.91,H+.013,0],.164,.164,thatch?0x806035:tile,7)
    box(0,.28,D+.146,1.68,2.17,.15,ink)
    for(const s of [-1,1]){
      box(s*.89,.28,D+.125,.14,2.25,.22,oak)
      box(s*.565,.33,D+.226,.49,2.01,.057,wood)
      for(let j=0;j<4;j++)box(s*(.367+j*.129),.36,D+.266,.108,1.94,.042,oak)
      box(s*.55,.77,D+.286,.53,.091,.052,wood)
      box(s*.55,2.01,D+.286,.53,.09,.052,wood)
      box(s*(W-.21),0,D+.87,.18,h-.18,.18,wood)
      box(s*(W-.21),0,D+.87,.34,.25,.32,stone)
    }
    box(0,2.43,D+.18,2.14,.17,.2,wood)
    box(0,0,D+.44,2.27,.21,.67,stone)
    box(0,0,D+.85,2.41,.105,.34,clay)
    if(fine){
      const X=-W*.65
      box(X,.39,D+.63,1.64,.086,.38,oak)
      for(const u of [-.69,.69])box(X+u,.03,D+.63,.115,.39,.29,wood)
      for(let i=0;i<8;i++)tube([W*.72,.1+.167*floor(i/3),D+.37+.19*(i%3)],[W*.45,.1+.167*floor(i/3),D+.37+.19*(i%3)],.091,.08,bark,6)
    }
    at()
  }
  for(const args of [[-10,1.1,9.4,5.7,3.08,true,.04],[12,.4,10,6.6,3.27,false,-.1],[-23,1,8,5,2.72,false,.16],
    [23,-.7,8.4,6.1,2.98,true,-.18],[11,-14.7,8.81,6,3,false,.16],[-12,-16,10,6.35,3.23,true,-.22],
    [-23,-15,8,5,2.78,true,.15],[24,-16,8.6,6,3.02,false,-.09],[-41,-1,9,5,2.72,false,.04],
    [-56,-4,9,5.7,2.8,true,.68],[52,1,11,6.3,3.2,true,-.64],[39,.9,8.75,6,2.81,false,-.2],
    [-39,-32.8,9,5.85,3.18,true,.41],[-54,-28,9,6,2.9,false,.3],[39,-33,10,6,3.16,false,-.15],[51,-31,8,6,2.7,true,-.32],
    [58,-22,7,5.5,2.7,true,-.61],[-60,17,6,4,2.3,true,.91],[59,31,6,4,2.32,true,-.83]])house(...args)
  for(const a of [[-15,6.65,5,.03],[-5.1,6.43,4,0],[7.2,6.3,5,.02],[18.65,6.57,7,0],
    [-4.03,-2,7,1.57],[4,-2,7,1.57],[-14,-11.3,6,.03],[15,-10.96,6,.01],
    [22.8,28.8,7,0],[-8,28.39,8,0],[-28,8.4,7,0],[-44,8,14,0],[39,10,12,0]])fence(...a)
  finish('屋舍俨然')
  const peachPlaces=[]
  function tree(x,z,h,pink=true){
    at(x,z)
    const hi=abs(x)<25&&z>-14
    const lean=rand(-.184,.17),tilt=rand(-.114,.122)
    const base=[0,-.06,0],ankle=[lean*h*.38,h*.146,tilt*h*.37],Y=[lean*h,h*.353,tilt*h]
    const thick=h*rand(.022,.035)
    const sprays=[]
    if(pink&&hi)peachPlaces.push([x,z,h,sprays])
    block(x,z,thick*2.2,thick*2.2)
    shade(0,0,h*.96,h*.91)
    tube(base,ankle,thick*1.51,thick,bark,8)
    tube(ankle,Y,thick*1.17,thick*.75,bark,7)
    if(hi)for(let j=0;j<6;j++){
      const l=sin(j*1.047),r=cos(j*1.047)
      tube([ankle[0]*.5,h*.09,ankle[2]*.5],[l*.51,.046,r*.53],thick*.63,.033,bark)
    }
    const branches=hi?7:5
    const forks=[Y]
    for(let k=0;k<2;k++){
      const p=forks[k],P=[p[0]+h*rand(-.129,.127),p[1]+h*.12,p[2]+h*rand(-.126,.117)]
      tube(p,P,thick*(.78-k*.16),thick*(.62-k*.17),bark,6);forks.push(P)
    }
    for(let i=0;i<branches;i++){
      const a=i*2.417+rand(-.27,.25),rad=h*(i<2 ? .21 : rand(.32,.49))
      const B=[Y[0]+rad*cos(a)*.54,h*rand(.43,.64),Y[2]+rad*sin(a)*.54]
      const end=[Y[0]+rad*cos(a),h*rand(.58,.84)+(i<2?h*.18:0),Y[2]+rad*sin(a)]
      const node=forks[(i+2)%3]
      const C=[(node[0]+B[0])*.5+rand(-.17,.155),(node[1]+B[1])*.51+.114,(node[2]+B[2])*.5+rand(-.23,.25)]
      tube(node,C,.60*thick,.41*thick,bark)
      tube(C,B,.44*thick,.35*thick,bark)
      tube(B,end,.47*thick,.029,bark)
      const count=hi?6:4
      for(let j=0;j<count;j++){
        const u=rand(.44,1.04),r=rand(.25,1.12)*h*.17,A=j*2.41
        const vel=(a,i)=>a[i]+u*(end[i]-a[i])
        const b=[vel(B,0),vel(B,1),vel(B,2)]
        const e=[b[0]+cos(A)*r,b[1]+rand(.01,.168)*h,b[2]+sin(A)*r]
        if(pink&&hi)sprays.push([x+e[0],e[1],z+e[2]])
        if(hi||j<2)tube(b,e,.037,.009,0x493327,4)
        const w=h*(hi?rand(.16,.29):rand(.27,.42)),phi=rand(.1,PI)
        const k=rand(.79,1.13)
        for(let m=0;m<(hi?4:3);m++){
          const a=phi+m*1.08
          const scale=pink ? .84+.14*cos(3.6*a+j) : 1
          card(e[0]+rand(-.19,.19),e[1]-w*.34+rand(-.12,.12),e[2]+rand(-.23,.23),
            w*1.18*scale,w*.92*scale,a,pink?floor(rand(0,4)):pick([4,5]),k,rand(-1.13,1.14))
        }
        if(hi&&pink&&j%2===0){
          for(let n=0;n<3;n++){
            const r=rand(0,1)
            card(b[0]+r*(e[0]-b[0]),b[1]+r*(e[1]-b[1])-.18,b[2]+r*(e[2]-b[2]),.39,.37,rand(0,PI),pick([0,1,2]))
          }
        }
      }
    }
    for(let i=0;i<18;i++){
      const r=rand(.21,1.33)
      card(cos(i*2.42)*r,.03,sin(i*2.42)*r,rand(.5,1.23),rand(.24,.6),rand(0,PI),i%2?11:9,.84)
    }
    at()
  }
  for(const [x,z,h,k] of [[-3.5,36.4,5.67],[3.85,33,6.29],[-3.1,29.8,5.64],[4,25.1,5.16],
    [-3.27,22.8,5.74],[3.36,17,5.02],[-3.38,12.21,5.21],[3.32,5.39,5.72],
    [-3.36,1.33,5.66],[-3,-6.16,4.8],[4.41,-11.24,6.2],[-5.5,-18,5.54],[4.33,-24.4,5.81],[-4.06,-31,5.48],
    [-17.53,5.43,6.63,0],[17.82,4.89,6.42,0],[-12.67,-7.09,6.32,0],[10.28,-5.92,5.53],[22.6,11.48,5.84],
    [27.3,24.09,5.32],[26.52,35.15,7.21,0],[28.08,2.1,5.24],[-27.21,4.26,5.73],
    [-27.19,-4.21,7.54,0],[27.21,-8.23,5.43],[-33.11,22.1,5.67],[-30.15,39.43,5.81,0]])tree(x,z,h,k!==0)
  finish('夹岸桃林')
  for(let j=0;j<32;j++){
    const s=j%2?1:-1
    if(j<16)tree(s*rand(33.4,60),pick([-38,-25,-8,6,25])+rand(-1,1),rand(5.4,8.1),j%4!==0)
    else tree((j-24)*7.52+rand(-1,1),-39+rand(-1,1),rand(5.1,9),j%4!==0)
  }
  finish('屋后花木',false)
  function bamboo(x,z,h,n){
    for(let j=0;j<n;j++){
      const X=x+rand(-1.22,1.24),Z=z+rand(-1.3,1.3),l=h*rand(.56,1.13)
      const dx=rand(-1.2,1.2),dz=rand(-1.3,1.1),r=rand(.034,.062)
      tube([X,0,Z],[X+dx,l,Z+dz],r,r*.62,pick([0x526634,0x697940,0x8b8542]),5)
      for(let k=0;k<9;k++){
        const q=(k+.4)/9,a=X+dx*q,b=Z+dz*q,y=q*l
        if(n<=13&&k<5)tube([a,y,b],[a,y+.031,b],r*1.18,r*1.2,0x34472e,4)
        if(k<3)continue
        const angle=j+k*2.4,u=cos(angle),v=sin(angle)
        tube([a,y,b],[a+.79*u,y+.55,b+.79*v],.019,.008,0x647842,3)
        for(const t of [0,1])card(a+.84*u,y-.13,b+.84*v,1.62,1.39,angle+t*1.57,6,rand(.56,1.02),rand(-.51,.51))
      }
    }
    block(x,z,1.94,2.12)
  }
  for(const [x,z,h] of [[-18,0,7],[17.8,-2,7.2],[25,17,7.7],[27,20,6.7],[-26,-7,5.2],
    [-28,28.76,6.2],[27,-22,6.59],[7,-19.8,7.4],[-55,6,6.6],[-37,-6.4,8.2],[44,5.86,8.7],[57,-9,9]])bamboo(x,z,h,11)
  finish('桑竹之属')
  // A curved bank, narrow landing, rushes, submerged shadows and leaves.
  const ox=14.1,oz=17.77,RX=9.59,RZ=6.68
  const radius=a=>1+.043*sin(5*a)+.044*cos(7*a)-.024*cos(3*a)
  function shore(a,k,y){const r=radius(a)*k;return [ox+r*RX*cos(a),y,oz+r*RZ*sin(a)]}
  for(let i=0;i<96;i++){
    const a=tau*i/96,b=tau*(i+1)/96
    tri([ox,.067,oz],shore(b,1,.067),shore(a,1,.067),0x39736b)
    quad(shore(a,.83,.068),shore(b,.83,.068),shore(b,1,.068),shore(a,1,.068),0x557f64)
    quad(shore(a,.997,.052),shore(b,.997,.052),shore(b,1.029,.146),shore(a,1.029,.146),0x635843)
    if(i>44&&i<51)continue
    const [x,_,z]=shore(a,1.027,0)
    oval(x,.109,z,rand(.23,.68),rand(.12,.38),rand(.33,.74),pick([0x877663,0x65705c,0x6d6851]),6)
    for(let j=0;j<4;j++)card(x+rand(-.52,.52),.063,z+rand(-.58,.58),rand(.66,1.16),rand(.28,.86),rand(0,PI),pick([7,9,11]),.86)
    if(i%7===0)for(let j=0;j<10;j++){
      const [u,_,v]=shore(a+rand(-.069,.08),rand(.89,.99),0),h=rand(.54,1.04)
      tube([u,.04,v],[u+.071,h,v],.011,.012,0x86913c,3)
      tube([u+.071,h,v],[u+.09,h+.162,v],.027,.026,0x6b4930,4)
    }
  }
  for(let i=0;i<13;i++){
    const z0=-1+2*i/13,z1=z0+2/13
    const w=RX*sqrt(max(0,1-((z0+z1)*.5)**2))*.98
    blocks.push([i>=5&&i<=7?8.05:ox-w,ox+w,oz+z0*RZ,oz+z1*RZ])
  }
  for(let i=0;i<18;i++)box(4.18+.21*i,.132,oz,.199,.082,1.66,rand()>.52?oak:0x966e42)
  for(const x of [4.24,5.64,7.65])for(const z of [-.75,.75])tube([x,0,oz+z],[x,.29,oz+z],.064,.063,wood)
  for(let j=0;j<190;j++){
    const [x,_,z]=shore(rand(-2.26,2.37),rand(.65,.96),0),r=rand(.06,.21),h=rand(.074,.126)
    const a=rand(0,PI),col=pick([0x416c41,0x496b37,0x63874d,0x83a256])
    for(let k=0;k<9;k++){
      const p=i=>[x+r*cos(a+i*.636),h+.022+.014*sin(i*3),z+r*sin(a+i*.636)]
      tri([x,h,z],p(k+1),p(k),col,k%2 ? .88 : 1)
    }
    if(j%17===1){
      tube([x,.063,z],[x,.314,z],.012,.009,0x425c2c)
      for(let m=0;m<7;m++){
        const a=tau*m/7
        oval(x+.044*cos(a),.335+.021*sin(2*a),z+.044*sin(a),.042,.088,.036,m%2?0xf19790:0xffc9ad,5)
      }
    }
  }
  for(let j=0;j<340;j++){
    const [x,_,z]=shore(j*2.4,sqrt(rand())*.96,0)
    const r=rand(.07,.53)
    tri([x-r,.072,z],[x+r,.072,z],[x,.072,z+.023],pick([0x82b9a0,0x73a995,0x518872]))
  }
  finish('美池',false)

  // A family welcomes the visitor by the lane. Articulated hands can
  // hold a tool or an offering without moving the whole figure.
  const living=group('黄发垂髫')
  const human=(x,z,a,role,color,spec={})=>{
    const item=window.cityActor({T,era:3},{role,color,seed:floor(rand(0,500000)),...spec})
    item.root.position.set(x,.052,z);item.root.rotation.y=a
    living.add(item.root)
    shade(x,z,1.2,1)
    return item
  }
  function grip(item,x,y,z){
    const v=item.mesh.skeleton.bones
    for(const s of [-1,1]){
      const id=s===1?12:6,dx=s*(x-.198),dy=1.343-y,d=hypot(dx,z),b=.286,l=.327
      const bend=Math.acos(max(-.999,min(.999,(dy*dy+d*d-l*l-b*b)/(2*l*b))))
      const lift=atan2(d,dy)-atan2(l*sin(bend),b+l*cos(bend))
      v[id].rotation.set(-lift,atan2(dx,z),0,'YXZ');v[id+1].rotation.set(-bend,0,0)
      v[id+2].rotation.set(0,0,0)
    }
  }
  const host=human(1.7,10.08,-.53,'scholar',0x49675c,{hat:'scarf',grey:true,beard:true,trim:0xd2b580})
  const bowl=group('奉茶',host.mesh.skeleton.bones[1])
  lathe(0,.021,.38,[[-.03,.04],[-.02,.064],[.039,.129],[.046,.121],[.019,.092],[.019,0]],0x9bb19b,16)
  lathe(0,.046,.38,[[0,0],[.002,.097]],0x6a4824,16)
  flush(paint,bowl,'茶盏')
  const companion=human(2.43,9.85,-.69,'lady',0xb35c45,{skirt:0x645847,scale:.94})
  block(2.04,9.98,1.19,.53)
  frames.push(t=>{
    host.gaze(.16*sin(t*.81),.075+.049*sin(1.34*t));host.pose(t)
    grip(host,.12,1.034,.388)
    companion.gaze(.21*sin(.64*t)-.08,.08);companion.pose(t+.71)
  })
  const child1=human(-2.72,7.3,.21,'hand',0xa53f2b,{scale:.641,hat:'scarf',trim:0xecd7ab})
  const child2=human(-1.8,7.24,.65,'lady',0xdd9760,{scale:.604,skirt:0x4c7270,trim:0xffd8a1})
  function young(item){
    const skull=item.mesh.skeleton.bones[2]
    skull.scale.set(1.25,1.21,1.23)
  }
  young(child1);young(child2)
  frames.push(t=>{
    child1.gaze(.19*sin(t),.19);child1.pose(t*1.16,0,.79*max(0,cos(t*1.88)))
    child2.root.position.z=7.8+.83*sin(t*1.04)
    child2.root.position.x=-1.98+.6*cos(t*1.04)
    child2.root.rotation.y=atan2(-.6*sin(t*1.04),.83*cos(t*1.04))
    child2.pose(1.12*t,1)
  })
  const weaver=human(-13.03,4.78,.12,'hand',0x866146,{hat:'scarf',seated:true,grey:true,beard:true})
  const angler=human(7,17.82,1.42,'hand',0x5e7469,{hat:'straw',skirt:0x655445})
  angler.root.position.y=.214
  tube([.152,.025,.384],[.07,1.05,2.74],.018,.009,0xa77942,6)
  tube([.07,1.05,2.74],[.154,.99,3.24],.011,.006,0xa77942,5)
  tube([.154,.99,3.24],[.154,-1.23,3.24],.002,.002,0xcbc396,4)
  oval(.154,-1.065,3.24,.026,.06,.026,0xa33e22)
  flush(paint,angler.mesh.skeleton.bones[1],'竹竿与浮子')
  frames.push(t=>{
    angler.gaze(.095,.09);angler.pose(t*.56);grip(angler,.155,1.038,.397)
    weaver.gaze(.15*cos(t),.06);weaver.pose(t)
  })
  function passer(x,z,w,h,speed,role,col,detail,opts={}){
    const person=human(x,z,0,role,col,{detail,...opts})
    const offset=rand(0,6.28)
    frames.push(t=>{
      const f=t*speed+offset
      person.root.position.x=x+w*sin(f);person.root.position.z=z+h*cos(f)
      person.root.rotation.y=atan2(w*cos(f),-h*sin(f))
      person.pose(t,min(1,hypot(w*cos(f),h*sin(f))*speed))
    })
  }
  passer(-30,8.39,.61,20,.061,'porter',0x735141,1,{hat:'straw'})
  passer(-16.69,27,11.57,.54,.095,'porter',0x527780,2,{hat:'straw'})
  passer(29.85,2.5,.39,18,.066,'hand',0x84432e,1,{hat:'scarf'})
  passer(-.9,-11,.38,13,.064,'vendor',0xab7655,1,{fruit:true})
  passer(17,-9.09,10,.72,.097,'lady',0xdb9666,1,{skirt:0x754637})
  passer(30,8.45,12,.4,.071,'porter',0x576d67,0)
  for(const [x,z,a,role,col] of [[-10.48,5.66,1.1,'lady',0x954533],[-9.55,5.37,-1.01,'vendor',0x778174],
    [11.13,5.08,.35,'lady',0x687345],[18.43,5.98,-1.41,'hand',0x5c6666],
    [-22.7,5.4,.1,'scholar',0xb59762],[24.5,4.16,-1.26,'hand',0x533742],
    [2.86,-11.86,1.27,'hand',0x763f28],[4,-11.47,-1.88,'lady',0x506a6a],
    [-44.4,6.17,.83,'hand',0xa45b34],[40.7,9.8,.71,'hand',0xb38d59],[27.2,-13,.44,'hand',0x4c6577]]){
    const a1=human(x,z,a,role,col,{detail:abs(x)<19?1:0,...(role==='hand'?{hat:'straw'}:{})})
    frames.push(t=>{a1.gaze(.24*sin(t*.73+x),.048);a1.pose(t)})
  }
  flush(shadow,root,'足下',false)

  // The plough beam runs back from a curved neck yoke. Each cloven hoof
  // lifts in turn. The handles and the farmer turn with the draught animal.
  const team=group('往来种作')
  const buffalo=group('水牛',team),hide=0x4a3933,muzzle=0x322b2c,horn=0xb9a584
  oval(0,.947,-.07,.404,.448,.874,hide,18)
  oval(0,1,.462,.348,.457,.462,hide,13)
  oval(0,.929,-.60,.368,.441,.421,hide,13)
  tube([0,1.28,-.66],[0,1.354,.496],.082,.093,hide,7)
  tube([0,1.096,.41],[0,1.10,.985],.327,.236,hide,12)
  oval(0,.816,.715,.143,.209,.312,0x513a2f,10)
  for(const s of [-1,1]){
    const X=s*.304
    tube([0,1.45,.619],[s*.383,1.31,.619],.053,.059,oak,7)
    tube([s*.37,1.32,.619],[s*.57,1.229,.619],.06,.046,oak,7)
    tube([s*.44,1.248,.617],[s*.456,1.04,.609],.026,.032,rope)
    tube([s*.456,1.03,.609],[s*.47,.92,-1.068],.021,.021,rope)
    tube([s*.47,.92,-1.068],[0,.206,-1.761],.022,.021,rope)
    tube([s*.364,1.35,.6],[s*.30,.768,.72],.013,.014,rope)
    oval(X,.93,-.65,.104,.247,.279,hide,10)
  }
  tube([0,1.4,.69],[0,1.387,.39],.084,.071,wood)
  tube([0,.269,-1.671],[0,.14,-2.15],.079,.064,oak,6)
  tube([0,.091,-1.74],[0,.978,-2.222],.063,.046,wood,7)
  tube([0,.169,-1.88],[0,.114,-1.424],.086,.032,ink,6)
  tube([-.31,.985,-2.228],[.31,.985,-2.228],.028,.028,oak,8)
  flush(paint,buffalo,'牛轭与犁')
  const head=group('俯首',buffalo)
  head.position.set(0,1.11,.888)
  oval(0,0,.204,.24,.269,.298,hide,14)
  tube([0,-.013,.245],[0,-.172,.568],.21,.154,hide,13)
  oval(0,-.161,.567,.181,.146,.129,muzzle,13)
  tube([-.109,-.218,.648],[.109,-.218,.648],.008,.009,ink)
  for(const s of [-1,1]){
    oval(.082*s,-.143,.675,.032,.018,.016,0x171317)
    oval(s*.202,.029,.344,.032,.035,.038,0x19171b,10)
    oval(s*.222,.04,.371,.008,.008,.008,0xfff1df)
    tube([s*.134,.132,.388],[s*.234,.058,.286],.032,.017,hide,6)
    tube([s*.19,.016,.114],[s*.411,-.04,.028],.052,.026,0x67463b,6)
    oval(s*.34,-.018,.062,.107,.065,.041,hide,9)
    const pts=[[.13,.171,.129],[.291,.23,.085],[.456,.27,-.052],[.575,.334,-.222],[.58,.408,-.318],[.548,.487,-.397]]
    for(let k=0;k<5;k++){
      const a=pts[k].slice(),b=pts[k+1].slice()
      a[0]*=s;b[0]*=s
      tube(a,b,(5-k)*.014+.007,(4-k)*.014+.006,k===4?ink:horn,8)
    }
    tube([s*.148,-.225,.49],[s*.139,-.039,.56],.016,.015,rope)
    tube([s*.141,-.05,.542],[s*.231,.033,.031],.013,.013,rope)
  }
  tube([-.151,-.058,.57],[.15,-.058,.57],.016,.016,rope)
  flush(paint,head,'角与缰绳')
  const tail=group('牛尾',buffalo)
  tail.position.set(0,1.212,-.908)
  tube([0,0,0],[0,-.44,-.14],.031,.017,hide)
  tube([0,-.44,-.14],[0,-.757,-.13],.022,.011,hide)
  oval(0,-.77,-.13,.032,.141,.048,ink)
  flush(paint,tail,'尾')
  const bodyBlocks=Array.from({length:4},()=>[0,0,0,0])
  blocks.push(...bodyBlocks)
  const legs=[]
  for(const f of [-1,1])for(const s of [-1,1]){
    const thigh=group('胫',buffalo);thigh.position.set(s*.238,.874,f*.608)
    const shin=group('蹄',thigh);shin.position.set(0,-.412,f*.042)
    oval(0,-.091,0,.116,.253,.182,hide,9)
    tube([0,0,0],[0,-.407,f*.04],.133,.076,hide,8)
    oval(0,-.417,f*.042,.084,.09,.087,hide)
    flush(paint,thigh,'胫')
    tube([0,0,0],[0,-.35,-f*.04],.067,.041,hide,8)
    for(const e of [-1,1])oval(.029*e,-.381,-f*.04+.04,.032,.05,.081,muzzle)
    flush(paint,shin,'蹄')
    legs.push({thigh,shin,s,f})
  }
  const plower=human(0,0,0,'hand',0x927349,{hat:'straw',beard:true,trim:0x47362c})
  team.add(plower.root)
  plower.root.position.set(0,.09,-2.667)
  shade(0,0,1.5,3.58,.135);shade(0,-2.67,.86,1,.136);flush(shadow,team,'耕牛地影',false)
  frames.push(t=>{
    const q=.083*t+.41,run=hypot(8*cos(q),2.82*sin(q))
    team.position.set(-15.32+8*sin(q),0,17.91+2.82*cos(q))
    team.rotation.y=atan2(8*cos(q),-2.82*sin(q))
    for(let i=0;i<bodyBlocks.length;i++){
      const b=bodyBlocks[i],l=.98-1.17*i
      const x=team.position.x+sin(team.rotation.y)*l,z=team.position.z+cos(team.rotation.y)*l
      b[0]=x-.47;b[1]=x+.47;b[2]=z-.47;b[3]=z+.47
    }
    const g=t*3.4
    head.rotation.x=.36+.17*sin(1.08*t)+.028*cos(g)
    head.rotation.y=.091*sin(1.34*t)
    tail.rotation.z=.34*sin(1.72*t)+.21*sin(3.17*t)
    for(const {thigh,shin,s,f} of legs){
      const u=g+(s===1?PI:0)+(f===1 ? .56 : 0),h=max(0,cos(u))
      const bend=f*.73*h*h
      thigh.rotation.x=.239*sin(u)-.48*bend
      shin.rotation.x=bend
      // The leg swings about X. Sample the sole after both rotations,
      // keeping a small heel lift during the swing part of the stride.
      const a=thigh.rotation.x,b=a+bend,d=.04-f*.04
      const dz=f*.608-.412*sin(a)+f*.042*cos(a)-.431*sin(b)+d*cos(b)
      const sy=-.412*cos(a)-f*.042*sin(a)-.431*cos(b)-d*sin(b)
      const c=cos(team.rotation.y),r=sin(team.rotation.y)
      const X=team.position.x+s*.238*c+dz*r,Z=team.position.z-s*.238*r+dz*c
      thigh.position.y=soilHeight(X,Z)-sy+.069*h*h
    }
    plower.pose(t*.827,.72)
    grip(plower,.198,.946,.391)
    plower.gaze(.08*sin(t),.08)
  })

  // Barnyard. The birds pause to peck, then catch up in short bursts.
  // The dog's ears follow the nod, while the tail sweeps on a separate arc.
  function hen(x,z,rooster,k){
    const g=group('庭鸡'),dark=rooster?0x283139:0x693f27
    const plumage=rooster?0xa14423:k%2?0xedcc94:0xbe783b
    const scale=rooster?1.24:rand(.81,.98)
    g.scale.setScalar(scale)
    oval(0,.264,-.019,.125,.153,.206,plumage,10)
    for(const s of [-1,1]){
      oval(s*.089,.272,-.029,.061,.112,.163,dark)
      for(let j=0;j<5;j++)tube([s*.144,.296-.014*j,-.01],[s*.116,.225,-.163+.013*j],.011,.006,plumage,4)
      tube([s*.043,.043,-.006],[s*.044,.181,.01],.01,.016,0xc78637)
      for(const l of [-1,1])tube([s*.043,.041,-.006],[s*.043+l*.03,.037,.057],.009,.002,0xc78637,4)
    }
    for(let j=0;j<7;j++){
      const x=(j-3)*.018
      const h=(rooster ? .568 : .414)-abs(x)*2
      tube([x,.32,-.12],[x*1.65,h,-.294],.036,.018,dark)
      if(rooster)tube([x*1.65,h,-.294],[x*2.02,h-.112,-.389],.021,.007,0x15534f,4)
    }
    flush(paint,g,'庭鸡')
    const h=group('啄食',g)
    h.position.set(0,.304,.066)
    tube([0,0,0],[0,.147,.07],.091,.044,plumage,7)
    oval(0,.167,.08,.059,.064,.071,plumage)
    for(const s of [-1,1])oval(s*.047,.183,.112,.009,.009,.009,ink)
    tube([0,.16,.12],[0,.141,.191],.021,.002,0xf1ab4d)
    for(let m=0;m<3;m++)oval(0,.224,.052+.033*m,.016,.029,.025,0xc8321f,5)
    oval(0,.115,.137,.016,.032,.019,0xc72d1b,5)
    flush(paint,h,'冠')
    shade(0,0,.71,.8,.06);flush(shadow,g,'投影',false)
    frames.push(t=>{
      const a=t*.64+k
      const p=a+.5*sin(2*a)
      const step=cos(a)**2
      g.position.set(x+.51*cos(p),.016+.013*step*abs(sin(t*13)),z+.35*sin(p))
      g.rotation.y=atan2(-.51*sin(p),.35*cos(p))
      h.rotation.x=.19+(1-step)*(1.95+.36*cos(15*t+k))
    })
  }
  for(const [i,p] of [[-4.28,8.33,true],[-4.97,9.35,false],[-3.12,9.73,false],[6.32,4.39,true],[7.25,4.93,false]].entries())hen(...p,i*1.42)
  const dog=group('黄犬'),fur=0xb7783c,white=0xf2d6a4
  dog.position.set(3.22,.044,2.49);dog.rotation.y=-.69
  oval(0,.389,0,.166,.171,.348,fur,12)
  oval(0,.403,.219,.14,.182,.137,white,11)
  for(const s of [-1,1])for(const q of [-1,1]){
    const x=.099*s,z=.231*q
    tube([x,.397,z],[x,.201,z-.041],.065,.037,fur,8)
    tube([x,.21,z-.041],[x,.051,z],.039,.026,white,7)
    oval(x,.036,z+.017,.038,.033,.065,white)
  }
  flush(paint,dog,'黄犬')
  const face=group('竖耳',dog)
  face.position.set(0,.521,.221)
  oval(0,.061,.054,.131,.15,.121,fur,11)
  oval(0,.034,.167,.095,.063,.083,white,10)
  oval(0,.055,.233,.039,.022,.025,ink)
  for(const s of [-1,1]){
    tube([s*.071,.153,.054],[s*.124,.291,.031],.055,.005,fur,6)
    tri([s*.055,.18,.104],[s*.122,.273,.049],[s*.119,.154,.083],0x733e2e)
    oval(s*.069,.104,.152,.016,.015,.015,ink)
    oval(s*.069,.109,.164,.004,.004,.005,0xffffff)
  }
  flush(paint,face,'竖耳')
  const wag=group('摆尾',dog)
  wag.position.set(0,.43,-.293)
  tube([0,0,0],[0,.093,-.133],.032,.054,fur,7)
  tube([0,.093,-.133],[0,.238,-.096],.056,.046,fur,7)
  tube([0,.238,-.096],[0,.264,.06],.047,.028,white,7)
  flush(paint,wag,'摆尾')
  shade(3.22,2.49,1.16,1.27,.06)
  frames.push(t=>{
    face.rotation.set(.04+.071*cos(t*2),.38*sin(t+1.1),.093*cos(t*.94))
    wag.rotation.z=.76*sin(6*t)
  })
  // Water jars, mats, split wood, drying racks and baskets bring the
  // front of each house down to a walker's scale.
  function vessel(x,y,z,h,r,col){
    lathe(x,y,z,[[0,0],[0,r*.7,r*.7,.6],[.22*h,r,r,.8],[h*.68,r],[h*.88,r*.66],[h*.94,r*.62],[h*.97,r*.74],[h,r*.74],[h,r*.62],[h*.94,r*.52],[h*.92,0,0,.16]],col,12)
  }
  function basket(x,y,z,s){
    lathe(x,y,z,[[.01,0],[.01,.208*s,.208*s,.61],[.26*s,.305*s],[.26*s,.281*s],[.148*s,.23*s,.23*s,.46],[.15*s,0]],0xb47a35,11)
    for(let k=0;k<4;k++){
      const r=(.24+.023*k)*s
      lathe(x,y,z,[[s*(.077+.056*k),r],[s*(.096+.056*k),r]],0x805125,11)
    }
    for(let k=0;k<14;k++){
      const u=cos(k*2.4)*sqrt(k)*.061*s,v=sin(k*2.4)*sqrt(k)*.061*s
      oval(x+u,y+(.305-k*.006)*s,z+v,.063*s,.069*s,.062*s,k%2?0xd19341:0x758939,6)
    }
  }
  function drying(x,z,a){
    at(x,z,a)
    for(const s of [-1,1]){
      tube([s*1.36,0,0],[s*1.36,1.96,0],.044,.034,oak)
      tube([s*1.36,0,.34],[s*1.36,1.6,0],.031,.028,wood)
    }
    tube([-1.61,1.87,0],[1.61,1.89,0],.03,.027,reed,6)
    for(let i=0;i<4;i++){
      const r=-1.18+i*.61,col=[0xc3ba98,0x537a7d,0x9b5541,0xd6d2af][i],L=rand(.77,1.4)
      for(let j=0;j<8;j++){
        const p=(u,y)=>[r+u*.066,y,.045+.023*sin(u*2.1)+.13*(1.89-y)**2]
        quad(p(j,1.89-L),p(j+1,1.89-L),p(j+1,1.89),p(j,1.89),col)
        quad(p(j,1.95-L),p(j+1,1.95-L),p(j+1,1.97-L),p(j,1.97-L),0x886844)
      }
    }
    at();block(x,z,2.74,.43)
  }
  for(const args of [[-16.1,4.41,.05],[20.3,4.58,.016],[-24.1,4.4,.18],[13.2,-11.42,.15],[-36,4.4,-.04]])drying(...args)
  for(const [x,z] of [[7.47,4.62],[-7.56,4.9],[-20.31,4.76],[22.56,3.88],[5.51,-11.42],[-10,-12.24],[4.68,17.51]]){
    const y=x===4.68 ? .214 : .044
    vessel(x,y,z,.611,.263,0x76503c);vessel(x+.41,y,z+.15,.39,.18,0x49685f)
    shade(x,z,1.92,1.04)
    basket(x+.779,y,z-.211,.81)
  }
  // A well by the trees; stone voussoirs around a dark water line.
  at(-5.44,-3.66)
  block(-5.44,-3.66,1.63,1.63)
  lathe(0,0,0,[[.1,0],[.1,.626]],0x192b2c,19)
  for(let j=0;j<4;j++)for(let i=0;i<14;i++){
    const a=(i+.5*(j%2))*tau/14,b=a+tau/14-.008
    const p=(q,r,h)=>[cos(q)*r,.038+j*.172+h,sin(q)*r]
    const col=pick([0x847765,0x726e62,0x96866c])
    for(const r of [.79,.57])quad(p(a,r,0),p(b,r,0),p(b,r,.17),p(a,r,.17),col)
    quad(p(a,.57,.17),p(b,.57,.17),p(b,.79,.17),p(a,.79,.17),col)
  }
  for(const x of [-.86,.86])box(x,0,0,.14,2.06,.14,wood)
  tube([-.99,1.67,0],[1.06,1.67,0],.078,.078,oak,8)
  tube([-.23,1.67,0],[.21,1.67,0],.112,.112,rope,8)
  tube([0,.25,.123],[0,1.67,.123],.013,.014,rope)
  at()
  finish('人家烟火')

  // Fallen petals lie under the trees in drifts, not on a second plane.
  const petals=[]
  for(const [x,z,h,sprays] of peachPlaces){
    for(let j=0;j<350;j++){
      const a=rand(0,tau),r=rand(.38,h*.83)
      const X=x+r*cos(a)+1.12,Z=z+r*sin(a)
      const l=rand(.011,.032),y=.051+rand(.001,.003)
      const color=pick([0xffc3b2,0xed8f89,0xffdbce,0xe47979])
      quad([X-l,y,Z],[X,y,Z-l*.54],[X+l,y,Z+.01],[X+.41*l,y,Z+l*.67],color)
      if(j%10===0)petals.push([...sprays[(j/10*17)%sprays.length],rand(),rand(.13,.224),rand(.57,1.24)])
    }
  }
  // Small drifts collect where the wind has crossed the fine grass.
  // Leave the centre of the lane open for the people carrying baskets.
  for(let i=0;i<35;i++){
    const x=(i%2?1:-1)*rand(1.17,2.03),z=rand(-8,37)
    for(let j=0;j<21;j++){
      const X=x+rand(-.32,.32),Z=z+rand(-.72,.72),l=rand(.009,.027)
      const y=.047+.004*rand()
      tri([X-l,y,Z-.014],[X+l,y,Z],[X,y+.006,Z+.017],pick([0xf6b9a7,0xffe5dd,0xf5d2c2]))
    }
  }
  for(let i=0;i<730;i++){
    const z=rand(-25,42),x=rand(-2.5,2.5),w=rand(.012,.054),d=w*rand(.22,.89)
    const y=.049+rand(0,.002)
    tri([x-w,y,z],[x+w,y,z-d],[x+.28*w,y,z+d],pick([0x946944,0xd1ab7a,0xaa8459,0xe0be8a]))
  }
  // Flat stepping stones lead to the thresholds, grouped field-stones
  // and rough moss break the ruler-straight edges of the rice beds.
  for(const [x,z] of [[-10,5.4],[11.67,4.65],[23,3.34],[-23,4.66]]){
    for(let j=0;j<6;j++){
      const X=x+rand(-.14,.19),Z=z+j*.551,r=rand(.43,.66),d=rand(.23,.34)
      oval(X,.029,Z,r,.04,d,pick([0xa48b69,0x978767,0x887360]))
      shade(X,Z,r*3,d*3,.054)
    }
  }
  for(let j=0;j<230;j++){
    const x=(j%2?1:-1)*rand(2.21,3.41),z=rand(-24,42)
    const r=rand(.032,.183)
    oval(x,.023,z,r,.59*r,r*rand(.64,1.49),pick([0x82715b,0x897e61,0x756d54]),5)
    for(let m=0;m<2;m++)card(x+rand(-.24,.25),.029,z+rand(-.42,.42),rand(.29,.83),rand(.19,.38),rand(0,PI),m?11:10)
  }
  // Close the meadow over the fading path and carry the orchard down
  // to the lower edge of the portrait view.
  for(let j=0;j<106;j++){
    const x=rand(-31,30),z=rand(39.8,42.63)
    if(abs(x)<1.7&&z<41.6)continue
    for(let i=0;i<5;i++){
      const X=x+rand(-.73,.73),Z=z+rand(-.29,.29)
      card(X,.018,Z,rand(.32,.83),rand(.21,.51),rand(0,PI),i===0?11:10,rand(.96,1.54),rand(.31,.98))
    }
  }
  finish('芳草鲜美',false)
  const petalShape=new T.BufferGeometry()
  petalShape.setAttribute('position',new T.Float32BufferAttribute([-.023,0,0,-.006,.007,-.016,.018,.006,-.013,.024,0,.003,.014,.003,.014,-.007,.005,.014],3))
  petalShape.setIndex([0,1,3,1,2,3,3,4,5,5,0,3]);petalShape.computeVertexNormals()
  const bloom=new T.InstancedMesh(petalShape,new T.MeshLambertMaterial({color:0xffc4be,emissive:0xa55246,side:T.DoubleSide}),petals.length)
  bloom.name='落英缤纷';bloom.instanceMatrix.setUsage(T.DynamicDrawUsage)
  bloom.boundingSphere=new T.Sphere(V(0,2,0),58);root.add(bloom)
  const obj=new T.Object3D()
  frames.push((t,dt,near)=>{
    bloom.visible=!!near
    if(!near)return
    for(let i=0;i<petals.length;i++){
      const [x,h,z,p,s,k]=petals[i],q=(p+t*s)%1,r=i+t*(2.4+s)
      const flutter=sin(PI*q),wind=sin(t*1.83-x*.61-z*.285)
      obj.position.set(x+q*(1.41+k)+flutter*(.24*wind+.32*sin(r*.7)),
        .064+(h-.064)*(1-q)+.112*flutter*sin(r*.9),z+.56*flutter*cos(r*.54))
      obj.rotation.set(r*.62,q*5,r);obj.scale.setScalar(k*min(1,(1-q)*18,q*16));obj.updateMatrix()
      bloom.setMatrixAt(i,obj.matrix)
    }
    bloom.instanceMatrix.needsUpdate=true
  })
  // Small fingerlings and narrow rings beneath the angler's float.
  const shoal=group('游鱼')
  for(let j=0;j<9;j++){
    const r=j*2.43,x=cos(r)*.78,z=sin(r)*.94
    oval(x,.077,z,.041,.009,.138,j%3?0x244e48:0xab6038,6)
    tri([x,.079,z-.06],[x-.06,.079,z-.158],[x+.06,.079,z-.168],0x33584f)
  }
  flush(paint,shoal,'鱼',false)
  const rings=[]
  for(let j=0;j<2;j++){
    for(let i=0;i<42;i++){
      const p=(k,r)=>[cos(k*tau/42)*r,.08,sin(k*tau/42)*r]
      quad(p(i,.98),p(i+1,.98),p(i+1,1),p(i,1),0x89b6a4)
    }
    const a=flush(paint,root,'水纹',false)
    a.position.set(10.3,0,18.12);rings.push(a)
  }
  frames.push(t=>{
    const q=t*.41
    shoal.position.set(12.3+2.44*sin(q),0,17+2.21*cos(q))
    shoal.rotation.y=q+PI/2
    rings.forEach((r,i)=>{
      const h=(.37*t+.36*i)%1
      r.scale.set(.12+h*.941,1,.12+h*.941)
      r.visible=h<.81
    })
  })

  let last=-Infinity
  function update(t,dt,near=true){
    if(!near&&t>=last&&t-last<.16){bloom.visible=false;return}
    last=t
    for(const f of frames)f(t,dt,near)
  }
  function floorAt(x,z){
    if(abs(x)>66||abs(z)>43)return null
    if(x>4.08&&x<8&&abs(z-oz)<.86)return .214
    if(abs(x)<2.19)return .046
    if(abs(x+16.3)<12.4&&abs(z-17.58)<7.4)return .105
    if(abs(abs(x)-30.5)<1.7)return .026
    return .033
  }
  update(0,0,true)
  return {blocks,update,floor:floorAt}
}
