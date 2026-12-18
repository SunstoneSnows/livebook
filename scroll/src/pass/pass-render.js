'use strict'
// Project each painted view onto a relief mesh. Changing focus is a camera
// movement, not a deformation of the texture. The original artwork at the end
// of a walk never enters this renderer.
function PassageRenderer(container,redraw){
 const canvas=make('canvas','pass-relief'),cache=new Map()
 const load=key=>{
   if(cache.has(key))return cache.get(key)
   const img=new Image(),item={key,img,ok:false,touch:0}
   cache.set(key,item);img.decoding='async'
   img.onload=()=>{item.ok=true;redraw()}
   img.onerror=()=>console.warn('无法载入情境插图',key)
   img.src='assets/pass/'+key+'.jpg'
   return item
 }
 const survey=document.createElement('script')
 survey.src='assets/pass/survey.js'
 survey.onload=()=>redraw()
 document.head.appendChild(survey)
 container.replaceChildren(canvas)
 let gl,renderer,stamp=0
 if(location.protocol!=='file:')try{
    gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,preserveDrawingBuffer:false})
    if(gl)renderer=createGPU()
 }catch(error){console.warn('使用平面景深模式',error)}
 canvas.addEventListener('webglcontextlost',()=>{renderer=null;redraw()})
 const flat=[make('div','pass-still'),make('div','pass-still')]
 container.append(...flat)
 function createGPU(){
   const program=gl.createProgram()
   function shader(type,code){
     const s=gl.createShader(type)
     gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+code)
     gl.compileShader(s)
     if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
     gl.attachShader(program,s);gl.deleteShader(s)
   }
   shader(gl.VERTEX_SHADER,`
    uniform vec4 border;
    uniform vec2 dims,focus,drift;
    uniform float push;
    uniform sampler2D field;
    out vec2 uv;
    out float nearPlane;
    void main(){
      int w=int(dims.x);
      vec2 st=vec2(gl_VertexID%w,gl_VertexID/w)/(dims-1.);
      uv=st;
      // Reconstruct the point along its original camera ray. The virtual eye
      // can slide on a dolly in front of it. Lock the point of interest.
      float d=textureLod(field,st,0.).r;
      nearPlane=d;
      float z=1./(.65+1.42*d);
      float key=textureLod(field,focus,0.).r;
      float ref=1./(.65+1.42*key);
      float range=z-push;
      vec2 axis=border.xy+focus*border.zw;
      vec2 point=(st-focus)*border.zw*z;
      point=(point-drift*border.zw)*(ref-push)/ref;
      point+=drift*border.zw*range/ref;
      vec2 dest=axis*range+point;
      gl_Position=vec4(2.*dest.x-range,range-2.*dest.y,(z-.9)*.4,range);
    }`)
   shader(gl.FRAGMENT_SHADER,`
    uniform sampler2D view;
    uniform vec2 seed,screen;
    uniform float enter,defocus;
    in vec2 uv;
    in float nearPlane;
    out vec4 color;
    float hash(vec2 p){
       vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+31.32);return fract((q.x+q.y)*q.z);
    }
    float cloud(vec2 p){
       vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
       return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
    }
    void main(){
       vec3 rgb=texture(view,uv).rgb;
       if(defocus>.002){
         // Brief rack focus at a doorway; the incoming layer clears first.
         float lod=defocus*2.6;
         vec2 px=vec2(1.)/vec2(textureSize(view,0))*defocus;
         vec3 soft=textureLod(view,uv,lod).rgb*2.;
         for(int j=0;j<6;j++){
           float t=float(j)*1.047198;
           soft+=textureLod(view,uv+vec2(cos(t),sin(t))*px*4.,lod).rgb;
         }
         rgb=mix(rgb,soft*.125,min(1.,defocus*2.));
       }
       float a=1.;
       if(enter<1.){
         vec2 s=gl_FragCoord.xy/screen;s.y=1.-s.y;
         vec2 p=s*vec2(7.6,13.6);
         float v=cloud(p)*.65+cloud(2.11*p)*.24+cloud(7.71*p)*.11;
         vec2 r=(s-seed)*vec2(1.09,.9);
         float k=length(r)*.62+v*.24+nearPlane*.184;
         float u=enter*1.48-k;
         a=smoothstep(-.01,.235,u);
         rgb+=vec3(.082,.071,.044)*a*(1.-a)*3.;
       }
       color=vec4(rgb,a);
    }`)
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
   gl.useProgram(program)
   const loc=name=>gl.getUniformLocation(program,name)
   const u=Object.fromEntries(['defocus','screen','focus','dims','drift','border','seed','push','enter'].map(k=>[k,loc(k)]))
   gl.uniform1i(loc('view'),0);gl.uniform1i(loc('field'),1)
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
   const elements=gl.createBuffer()
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements)
   let count=0,oldW=0
   function mesh(w,h){
     if(w===oldW)return
     oldW=w;gl.uniform2f(u.dims,w,h)
     count=(w-1)*(h-1)*6
     const index=new Uint32Array(count)
     let n=0
     for(let j=1;j<h;j++)for(let i=1;i<w;i++){
       const a=(j-1)*w+i-1,b=a+w
       index[n++]=a;index[n++]=b;index[n++]=a+1;index[n++]=b;index[n++]=b+1;index[n++]=a+1
     }
     gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,index,gl.STATIC_DRAW)
   }
   function texture(channel){
     const tex=gl.createTexture()
     gl.activeTexture(gl.TEXTURE0+channel);gl.bindTexture(gl.TEXTURE_2D,tex)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
     gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,channel?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR)
     return tex
   }
   function paint(item,rect,step){
     const {x,y,w,h,focus,drift,push,seed}=rect
     const grid=window.passageSurvey,d=grid?.grid[item.key]
     if(!item.tex){
       item.tex=texture(0)
       gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,item.img)
       gl.generateMipmap(gl.TEXTURE_2D)
     }
     if(!item.dist||(!item.mesh&&d)){
       if(item.dist)gl.deleteTexture(item.dist)
       item.dist=texture(1)
       if(d){
         const data=atob(d),raw=new Uint8Array(data.length)
         for(let i=0;i<raw.length;i++)raw[i]=data.charCodeAt(i)
         gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,grid.width,grid.height,0,gl.RED,gl.UNSIGNED_BYTE,raw)
         item.mesh=true
       }else gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([0]))
     }
     mesh(d?grid.width:2,d?grid.height:2)
     gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,item.tex)
     gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,item.dist)
     gl.uniform2f(u.screen,canvas.width,canvas.height)
     gl.uniform2fv(u.focus,focus);gl.uniform2fv(u.drift,drift)
     gl.uniform2fv(u.seed,seed);gl.uniform1f(u.push,push)
     gl.uniform1f(u.enter,step);gl.uniform1f(u.defocus,rect.blur||0)
     gl.uniform4f(u.border,x/innerWidth,y/innerHeight,w/innerWidth,h/innerHeight)
     gl.clear(gl.DEPTH_BUFFER_BIT)
     gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0)
   }
   return layers=>{
     const r=Math.min(1.7,devicePixelRatio,Math.sqrt(3200000/(innerWidth*innerHeight)))
     const w=Math.round(innerWidth*r),h=Math.round(innerHeight*r)
     if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
     gl.viewport(0,0,w,h)
     gl.clearColor(.082,.091,.088,1);gl.clear(gl.COLOR_BUFFER_BIT)
     layers.forEach(([item,rect,t])=>paint(item,rect,t))
     const used=[...cache.values()].filter(v=>v.tex)
     if(used.length>6)for(const item of used.sort((a,b)=>a.touch-b.touch).slice(0,-6)){
       gl.deleteTexture(item.tex);gl.deleteTexture(item.dist)
       item.tex=item.dist=item.mesh=null
     }
   }
 }
 function draw(layers){
   stamp++
   const live=[]
   for(const [key,rect,t] of layers){
     const item=load(key)
     if(!item.ok)continue
     item.touch=stamp;live.push([item,rect,live.length?t:1])
   }
   if(!live.length)return
   if(renderer){
     try{renderer(live);return}catch(err){renderer=null;console.warn('使用平面模式',err)}
   }
   canvas.hidden=true
   flat.forEach((el,k)=>{
     const l=live[k];el.hidden=!l
     if(!l)return
     const [item,r,t]=l
     Object.assign(el.style,{width:r.w+'px',height:r.h+'px',transform:'translate3d('+r.x+'px,'+r.y+'px,0)',backgroundImage:'url('+item.img.src+')',opacity:t*t*(3-2*t)})
   })
 }
 return {draw,load,get gpu(){return !!renderer}}
}
