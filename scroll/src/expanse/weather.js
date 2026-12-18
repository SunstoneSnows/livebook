// Local climate follows the gaze, including both halves of a fold. Material
// and sound use the same fields. The year of a poem need not match its image.
window.ShanWeather=(()=>{
  'use strict'
  const {max,min,sqrt,hypot}=Math
  function range(x,z,cx,cz,w,h){
    const r=max(0,min(1,(1-hypot((x-cx)/w,(z-cz)/h))*1.83))
    return r*r*(3-2*r)
  }
  function volume(x,z,span){
    const s=1-max(0,min(1,(span-19)/109))
    const scale=s*s*(3-2*s)
    // Adjacent parts of the same era can be in different seasons. Follow
    // the physical gaze, including unscripted walks and each half of a fold.
    const approach=(far,near=far*.28)=>{
      const u=max(0,min(1,(far-span)/(far-near)))
      return u*u*(3-2*u)
    }
    return {
      lantern:range(x,z,1724,-117,51,46)*approach(98,22),
      border:range(x,z,49,-238,108,114)*approach(219,56),
      // Crossing the ridge into the other poem takes the valley into moonlight.
      passMoon:range(x,z,8,-238,32,91)*approach(105,37),
      pasture:range(x,z,-455,-130,139,92)*approach(263),
      blossom:max(range(x,z,-385,15,113,89)*approach(233),range(x,z,-302,139,46,51)*approach(99,18)),
      // A hint at the regional bearings (215 and 168). Save the full
      // colour of each work for the descent into the road or the lake.
      sunset:range(x,z,803,2,120,94)*approach(242),
      // The wide view of “上下一白” (110) is already inside the essay.
      pavilion:range(x,z,1170,0,131,119)*approach(198,100),
      gusu:range(x,z,1336,8,98,82)*approach(194),
      crag:range(x,z,-1312.5,-50,49,43)*approach(115),
      xiao:range(x,z,-109.375,243.75,103,105)*approach(213),
      bian:range(x,z,410,-6,112,96)*approach(214),
      gorge:range(x,z,-112,max(-214,min(-56,z)),84,85)*max(0,min(1,(258-span)/115)),
      banquet:.87*range(x,z,218,6,44,34)*scale,
      lake:range(x,z,301,347,80,70)*scale,
      bore:range(x,z,419,272,116,74)*scale,
      bareInk:range(x,z,782,218,24,22)*(1-Math.max(0,Math.min(1,(span-8)/27))),
      shore:range(x,z,-820,265,119,106)*scale,
      dew:range(x,z,-960,131,85,62)*scale,
      springMoon:range(x,z,32,315,114,82)*scale,
      showers:range(x,z,12,-82,46,36)*scale,
      frost:range(x,z,302,153,57,49)*scale,
      cliff:range(x,z,585,107,88,74)*scale,
      midnight:range(x,z,181,116,73,85)*scale,
      grove:range(x,z,267,51,42,47)*scale,
      tai:range(x,z,558,24,129,144)*max(.0,min(1,(320-span)/153))
    }
  }
  // Particle positions are in the world rather than on the screen. The fall
  // speed is seeded per flake. Camera motion and perspective create parallax.
  function snow(T,root,radius=38,height=22,count=2600){
    const data=new Float32Array(count*4)
    let seed=92817
    const rand=()=>(seed=seed*48271%2147483647)/2147483647
    for(let i=0;i<count;i++)data.set([(rand()-.5)*2*radius,rand()*height,(rand()-.5)*2*radius,rand()],i*4)
    const geom=new T.BufferGeometry(),inter=new T.InterleavedBuffer(data,4)
    geom.setAttribute('position',new T.InterleavedBufferAttribute(inter,3,0))
    geom.setAttribute('size',new T.InterleavedBufferAttribute(inter,1,3))
    const uniforms={time:{value:0},weight:{value:1},depth:{value:height}}
    const mat=new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,
      vertexShader:`
       attribute float size;uniform float time,weight,depth;varying float strength;
       void main(){
         vec3 p=position;
         float t=time*(.58+size*.63);
         p.y=mod(p.y-.72*t,depth)-.12;
         p.x+=.49*sin(t+size*297.)+.22*p.y+.34*sin(time*.67+p.z*.13);
         p.z+=.24*sin(t*1.6);
         vec4 mv=modelViewMatrix*vec4(p,1.);
         strength=weight*smoothstep(0.,.34,p.y)*(.38+.56*size)*(1.-smoothstep(11.,53.,-mv.z));
         gl_Position=projectionMatrix*mv;
         gl_PointSize=clamp((23.+31.*size)/max(.14,-mv.z),.93,7.2);
       }`,
      fragmentShader:`
       varying float strength;
       void main(){
         vec2 v=gl_PointCoord-.5;
         gl_FragColor=vec4(.99,.996,1.,strength*(1.-smoothstep(.11,.49,length(v))));
       }`
    })
    const snow=new T.Points(geom,mat)
    snow.frustumCulled=false;snow.name='落雪';snow.renderOrder=8
    root.add(snow)
    return (t,amount)=>{
      snow.visible=amount>.012;uniforms.time.value=t;uniforms.weight.value=amount
    }
  }
  // A volume of slanting drops around the observer. Wrap each world-space
  // line at the boundary, so turning and walking reveal different drops.
  function shower(T,scene){
    const geometry=new T.BufferGeometry(),count=3700
    const data=new Float32Array(count*6)
    let seed=923
    const rnd=()=>(seed=seed*48271%2147483647)/2147483647
    for(let i=0;i<count;i++){
      const x=rnd(),y=rnd(),z=rnd()
      data.set([x,y,z,x,y+1,z],6*i)
    }
    geometry.setAttribute('position',new T.BufferAttribute(data,3))
    const uniforms={seconds:{value:0},density:{value:0}}
    const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
      vertexShader:`
        uniform float seconds,density;
        varying float alpha;
        void main(){
          float head=floor(position.y),seed=fract(position.x*2073.+position.z*887.);
          vec3 p=position*vec3(26.,15.,26.);
          float d=mod(p.y-seconds*(9.2+seed*3.1),15.);
          p.x+=.174*d+.35*sin(.73*seconds)+seconds*.21;
          p.xz=cameraPosition.xz+mod(p.xz-cameraPosition.xz+13.,26.)-13.;
          p.y=d+max(0.,cameraPosition.y-4.);
          float r=distance(p,cameraPosition);
          p+=vec3(.174,1.,0.)*(.09+.18*seed)*head;
          alpha=(.041+.19*seed)*(1.-head*.92)*density*smoothstep(.6,2.2,r)*(1.-smoothstep(7.,12.,r));
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.78,.90,.94,alpha);}`
    })
    const rain=new T.LineSegments(geometry,material)
    rain.frustumCulled=false;rain.visible=false;rain.name='湖上雨';rain.renderOrder=11
    scene.add(rain)
    return (t,w)=>{rain.visible=w>.003;uniforms.seconds.value=t;uniforms.density.value=w}
  }
  return {volume,snow,shower}
})()
