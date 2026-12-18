// 东晋漆耳杯拟制，参照与取舍见 art/流觞.md。长轴 X，水平溪面 Y=0。
// Dimensions below are in millimetres, converted to metres at the vertices.
window.ShanCup=function(T,root){
 'use strict'
 const {PI,cos,sin,sqrt,max}=Math,tau=2*PI
 const position=[],colour=[],wine=[],index=[],dye=new T.Color()
 const draught=26,samples=72
 const black=0x231a19,edge=0x39201d,red=0xaf341d
 // Join successive closed circuits, sharing vertices across the azimuthal
 // seam so a narrow highlight can travel continuously around the lip.
 function surface(rows,n,point,reverse=false,fluid=0){
   for(let j=0;j<rows.length;j++){
     const start=position.length/3
     for(let i=0;i<n;i++){
       const [x,h,z,c,value=1]=point(rows[j],i)
       position.push(x*.001,(h-draught)*.001,z*.001)
       dye.setHex(c)
       colour.push(dye.r*value,dye.g*value,dye.b*value)
       wine.push(fluid)
       if(!j)continue
       const a=start+i,b=start+(i+1)%n
       if(reverse)index.push(a-n,b-n,a,a,b-n,b)
       else index.push(a-n,a,b-n,a,b,b-n)
     }
   }
 }
 // One profile folds back over the rolled edge. Long ends lift gently.
 const shell=[
   [0,0,0,black],[0,34,18,black],[.46,35.5,19.5,black],[1.5,36,20,black],
   [3,38,21,black],[6,43,24,black],[10,49,27,black],[15,55,30,black],
   [21,61,33,black],[27,65.7,35.6,black],[33,69.5,37.6,black],
   [39,72.1,39,black],[45,74,39.7,black],[50,74.92,39.99,black],
   [51.2,75,40,black],[51.78,74.72,39.72,edge],[52,74.02,39.02,edge],
   [51.81,73.26,38.24,black],[51.19,72.91,37.91,black],[50.17,72.78,37.78,edge],
   [49.74,72.72,37.72,0x6e2117],[49.29,72.65,37.68,0x8b2619],
   [45,71.7,37.3,0xa9301b],[39,69.7,36.65,red],[33,67.2,35.25,0xae3019],
   [27,63,33.3,0x822018],[21,57.8,30.5,red],[15,51.4,27.2,red],
   [10,45,23.6,red],[6,38.3,20.6,red],[4.5,35.5,18.3,red],[3.6,31,15,red],[3.6,0,0,red]
 ]
 surface(shell,samples,([h,a,b,c],i)=>{
   const t=tau*i/samples,x=cos(t),z=sin(t)
   return [x*a,h+3*x*x*(max(h-28,0)/24)**2,z*b,c,.977+.023*cos(4*t)]
 })
 // Two short, low and nearly flat crescent grips. Their roots run into
 // the thicker wall below the mouth, with a rounded bevel above and below.
 const section=[
   [0,.6],[.18,.24],[.54,.05],[.89,.03],[.97,-.25],[1,-.85],
   [.985,-2.41],[.923,-3.2],[.84,-3.53],[.45,-3.83],[0,-4.88]
 ]
 const arc=Array.from({length:33},(_,i)=>PI*(i/32-.5))
 for(const side of [-1,1])surface(arc,section.length,(t,i)=>{
   const [r,y]=section[i],k=max(0,cos(t)),x=34*sin(t)
   const rootZ=38.5*sqrt(1-(x/74)**2),width=13.5*k**.68
   return [x,48.9+y*sqrt(k)+.24*k*k,side*(rootZ+r*width),black,.78+.21*k]
 },side>0)
 // A shallow meniscus overlaps the inner wall. Its middle stays level
 // under the small pitch and roll supplied by the stream.
 surface([
   [27.6,0,0,0x77340f],[27.6,40,21,0x873716],[27.6,56,29.6,0x7e2510],
   [27.61,61.3,32.3,0x621d11],[27.68,62.7,33,0x48180f],[27.97,63.6,33.55,0x6d2718],
   [28.6,64.85,34.22,0x6c2417]
 ],samples,([h,a,b,c],i)=>[a*cos(tau*i/samples),h,b*sin(tau*i/samples),c],true,1)

 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colour,3))
 geometry.setAttribute('liquid',new T.Float32BufferAttribute(wine,1))
 geometry.setIndex(index)
 geometry.computeVertexNormals()
 const glaze=new T.MeshPhongMaterial({vertexColors:true,specular:0x605554,shininess:69})
 glaze.customProgramCacheKey=()=>'shanEarCup'
 glaze.onBeforeCompile=shader=>{
   const vary='varying vec3 vessel; varying float pool;\n'
   shader.vertexShader='attribute float liquid;\n'+vary+shader.vertexShader
     .replace('#include <beginnormal_vertex>',`
       #include <beginnormal_vertex>
       vec3 vertical=vec3(modelMatrix[0].y,modelMatrix[1].y,modelMatrix[2].y);
       objectNormal.xz+=liquid*vertical.xz/max(.001,vertical.y);
     `).replace('#include <begin_vertex>',`
       #include <begin_vertex>
       transformed.y-=liquid*dot(position.xz,vertical.xz)/max(.001,vertical.y);
       vessel=position*1000.;
       pool=liquid;
     `)
   shader.fragmentShader=vary+`
     float leafMark(vec2 p){
       vec3 v=fract(p.xyx*vec3(.1301,.1383,.1987));
       v+=dot(v,v.yzx+22.731);
       return fract((v.x+v.y)*v.z);
     }
     float canopy(vec2 p){
       vec2 i=floor(p),q=smoothstep(vec2(0.),vec2(1.),fract(p));
       return mix(mix(leafMark(i),leafMark(i+vec2(1.,0.)),q.x),
                  mix(leafMark(i+vec2(0.,1.)),leafMark(i+1.),q.x),q.y);
     }
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
     // A wash of sky above darker foliage, reflected in the wet lacquer.
     vec3 eye=normalize(vViewPosition);
     vec3 reflected=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
     float rim=pow(1.-clamp(dot(eye,normal),.0,1.),3.);
     float line=.19+.15*sin(3.1*reflected.x+reflected.z)+.09*sin(10.*reflected.z-6.*reflected.x);
     float sky=smoothstep(line-.07,line+.07,reflected.y);
     vec2 direction=reflected.xz*6.+vec2(-.8,.47)*reflected.y;
     float branches=canopy(direction)*.68+.32*canopy(direction*2.41);
     float wide=smoothstep(.3,.93,length(fwidth(direction)));
     float glade=mix(smoothstep(.39,.69,branches),.46,wide);
     vec3 air=mix(vec3(.029,.042,.035),vec3(.27,.34,.39)*(.13+.87*glade),sky);
     float stream=1.-smoothstep(.0,.53,abs(reflected.y+.36));
     air+=vec3(.024,.068,.064)*stream*(.45+.55*glade);
     float sun=pow(max(0.,dot(reflected,normalize(vec3(-.63,.47,.25)))),51.);
     float radius=length(vessel.xz*vec2(.01576,.02977));
     float shade=1.-pool*smoothstep(.45,.99,radius)*.63;
     float brush=vessel.y*.84+sin(vessel.x*.21+vessel.z*.26);
     float stroke=sin(brush)*sin(brush*.67+vessel.z*.8);
     outgoingLight*=1.+.063*stroke*(1.-pool)*(1.-smoothstep(.54,2.,fwidth(brush)));
     outgoingLight+=shade*(air*(.129+rim*.74+pool*.103)+vec3(.83,.72,.51)*sun*.43);
     float glint=1.-smoothstep(.002,.014+fwidth(radius),abs(radius-.991));
     float flash=max(.0,dot(vessel.xz*vec2(.01576,.02977),normalize(vec2(-.77,.83))));
     outgoingLight+=pool*glint*vec3(.34,.31,.24)*glade*flash;
     #include <opaque_fragment>
   `)
 }
 const cup=new T.Mesh(geometry,glaze)
 cup.name='曲水流觞 · 参照东晋漆耳杯拟制'
 cup.castShadow=cup.receiveShadow=true
 root.add(cup)
 return cup
}
