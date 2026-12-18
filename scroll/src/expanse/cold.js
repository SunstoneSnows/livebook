// Frost on a little fishing boat. The observer can make the first sound.
window.ShanCold=function(T,root){
 'use strict'
 const {sin,cos,PI,min,max,hypot,sqrt}=Math,tau=2*PI
 const {group,batch,rand,any,mix,tween,light}=ShanBrush(T,root,918741)
 const ink=0x191c1d,black=0x252624,bark=0x473828,shade=0x312e26,brown=0x7a5d39,
   reed=0x936b36,gold=0xddb969,frost=0xe7e2d3,snow=0xfffbef,dusk=0x332b28
 const sides=[-1,1],boat=group(root,'一叶舟')
 const cabin=batch()
 // Double-ended skiff with a hollow, ribbed interior.
 function hull(t,v,s){
   const u=t*2-1
   return [3.64*u*(.922+.078*v),.487*v+.336*u**4+.076*u,
     s*.674*(1-.93*u**4)*(.74+.26*v)]
 }
 for(const s of sides){
   for(let j=-2;j<5;j++){
     const low=j/5,high=(j+1)/5
     cabin.cloth(38,1,(u,v)=>hull(u,mix(low,high,v),s),j%2?bark:shade)
     cabin.cord(Array.from({length:35},(_,i)=>hull(i/34,high,s)),.011,j===4?ink:0x392c1d)
   }
   cabin.cord(Array.from({length:38},(_,i)=>hull(i/37,1,s)),.052,black)
   cabin.cord(Array.from({length:38},(_,i)=>hull(i/37,1.095,s)),.028,frost)
   cabin.cord(Array.from({length:35},(_,i)=>hull(i/34,.79,s)),.019,brown)
 }
 for(const j of [0,1])cabin.plane(hull(j,-.28,-1),hull(j,-.28,1),hull(j,1,1),hull(j,1,-1),shade)
 for(let i=0;i<19;i++){
   cabin.cloth(2,1,(u,v)=>hull((i+u)/19,.357,v*2-1),i%2?shade:bark)
   if(i%2===1)for(const s of sides)cabin.branch(hull(i/19,.27,s*.81),hull(i/19,.988,s*.95),.032,brown)
 }
 for(const i of [1,3,7,12,16]){
   const p=i/18
   for(const k of [0,1])cabin.cloth(4,1,(u,v)=>hull(p+(u-.5)*.045,.94+k*.013,(2*v-1)*.99),k?frost:bark)
 }
 // Reed mat, bamboo paddle, woven creel and a line coiled by the thwart.
 cabin.box(-.67,.31,-.09,1.18,.04,.798,bark)
 for(let i=-6;i<7;i++)cabin.box(-.67+.084*i,.342,-.09,.073,.039,.817,i%3?brown:reed)
 for(const s of sides)cabin.box(-.67,.373,.219*s-.09,1.221,.032,.029,shade)
 const oara=[-3.41,.78,-.135],oarb=[.646,.599,-.538]
 cabin.branch(oara,oarb,.042,brown,.027,9)
 cabin.oval(-2.925,.767,-.181,.519,.026,.086,brown,16,-.042)
 cabin.oval(-2.925,.784,-.181,.47,.023,.057,frost,14,-.042)
 const creel=group(boat,'竹篓',-1.745,.272,.033),c=batch()
 c.rings([[0,0,0,.224],[0,.15,0,.311],[0,.382,0,.353],[0,.608,0,.21],[0,.665,0,.147],[0,.756,0,.167]],0x594021,22)
 for(let j=0;j<23;j++){
   const h=.014+j*.032,r=.216+.136*sin(PI*h/.61)
   c.cord(Array.from({length:25},(_,i)=>{
     const f=i*PI/12,R=r+.008*sin(i*PI+j)
     return [R*cos(f),h+.009*cos(f*3+j*.84),R*sin(f)]
   }),j%5?.009:.013,j%3?brown:gold)
 }
 for(let i=0;i<23;i++){
   const a=i*tau/23
   c.cord(Array.from({length:11},(_,j)=>[(.22+.135*sin(PI*j/8.25))*cos(a),.074*j,(.22+.135*sin(PI*j/8.25))*sin(a)]),.009,reed)
 }
 c.oval(0,.747,0,.164,.026,.167,frost,16);c.finish('篾',creel)
 for(let j=0;j<8;j++)cabin.cord(Array.from({length:27},(_,i)=>{
   const t=i*tau/26,r=.28+rand(-.021,.021)
   return [-.166+r*cos(t),.233+j*.019,.169+.21*sin(t)]
 }),.014,j%2?reed:brown)
 cabin.finish('舷木与舟中杂物',boat)
 // Seated, leaning forward beneath the weight of the cape. The straw is
 // formed from overlapping individual shafts, with snow on the upper ridges.
 const man=group(boat,'蓑笠翁',.85,.185,0)
 const base=batch()
 base.oval(.012,.136,-.04,.365,.124,.389,shade,16)
 for(const s of sides){
   base.oval(.25,.295,.151*s,.372,.128,.139,black,14,.55)
   base.oval(.56,.214,.172*s,.14,.268,.128,shade,12,.299)
   base.oval(.66,.054,.149*s,.224,.064,.087,ink,13)
 }
 base.finish('膝',man)
 const chest=group(man,'息',0,.269,0)
 const body=batch()
 body.rings([[-.04,-.07,0,.29,.31],[-.04,.18,0,.237,.271],[.051,.48,0,.238,.306],[.12,.637,0,.169,.242],[.157,.697,0,.109,.158]],shade,18)
 const face=group(chest,'垂首',.197,.761,0),f=batch()
 f.oval(.04,.043,0,.163,.206,.142,0xb08762,18,-.144)
 f.oval(.001,.093,0,.17,.162,.153,black,18)
 f.oval(.198,.012,0,.031,.044,.029,0xb88562,10,.28)
 for(const s of sides){
   f.oval(.141,.03,.092*s,.021,.009,.013,ink,7)
   f.oval(.024,.012,.129*s,.034,.062,.029,0xa47451,9)
   f.cord([[.162,.082,.082*s],[.146,.077,.118*s],[.093,.096,.132*s]],.009,0x776556,.013)
 }
 for(let j=0;j<53;j++){
   const z=rand(-.105,.105),len=rand(.085,.19)
   f.cord([[.154,-.039,z],[.191,-.116,z*.91],[.203,-.122-len,z*.458]],.007,any([0xa7a196,0xc2b594,0x62584e]),.001)
 }
 const cap=(u,v,lift=0)=>{
   const a=u*tau,r=(1-v)*.464
   return [r*cos(a),.374-.265*(1-v)**.739-.073*r*cos(a)+.014*sin(4*a)*(1-v)+lift,r*sin(a)*.955]
 }
 f.cloth(64,6,(u,v)=>cap(u,v),brown,(u,v,i)=>i%2?.81:1.14)
 for(let i=0;i<138;i++){
   const u=i/138
   f.cord(Array.from({length:6},(_,j)=>cap(u,j/5,.003)),.007,any([shade,reed,brown,gold]),.0021)
   f.cord(Array.from({length:5},(_,j)=>cap(u,j/4+.00,.011)),.005,any([snow,frost,0xc8bfaa]),.003)
 }
 for(const v of [0,.12,.76])f.cord(Array.from({length:69},(_,i)=>cap(i/68,v,.005)),v?.007:.014,v?bark:shade)
 f.oval(0,.37,0,.047,.027,.047,shade,12)
 f.finish('眉须与雪笠',face)
 for(let i=0;i<620;i++){
   const a=rand(.64,5.67),z=sin(a),x=cos(a),k=rand(0,1),s=rand(.73,1.04)
   const start=[.071+x*.138,.694-k*.358,z*.206]
   const mid=[.004+x*(.253+.106*k),.506-k*.479,z*(.312+k*.057)]
   const end=[-.036+x*(.41+k*.224)*s,.24-.49*k+rand(-.09,.033),z*(.369+.059*k)*s]
   body.cord([start,mid,end],rand(.008,.015),any([0x856338,0xa68041,0xb39b60,0x59462b,0x3a2f23]),.003,4)
   if(k<.51&&i%3===0)body.branch([start[0],start[1]+.022,start[2]],mid,.012,frost,.006)
 }
 body.finish('蓑衣',chest)
 const arm=group(chest,'持竿',.07,.483,0),sleeves=batch()
 // The shaft passes through both palms.
 const grasp=[.361,-.12,.117],hand=[.615,-.005,.043]
 for(const s of sides){
   const wrist=s===1?grasp:hand
   const elbow=[.207,-.248,s*.278]
   sleeves.branch([-.06,.043,s*.193],elbow,.118,0x383329,.108,11)
   sleeves.branch(elbow,wrist,.11,0x383329,.079,12)
   sleeves.oval(...wrist,.069,.047,.047,0x9a6740,11)
   for(let i=0;i<4;i++)sleeves.oval(wrist[0]-.042+i*.023,wrist[1]+i*.006,wrist[2]+.039,.012,.03,.014,0xb68b66,8,-.37)
 }
 const rod=t=>[grasp[0]+2.89*t,grasp[1]+1.434*t-.802*t*t,grasp[2]-.814*t]
 for(let i=-3;i<32;i++){
   sleeves.branch(rod(i/32),rod((i+1)/32),.019-i*.000467,i%3?reed:0x735829,.0185-i*.000467)
   if(i%5===2)sleeves.branch(rod(i/32),rod((i+.25)/32),.023-i*.00043,shade)
 }
 sleeves.finish('指尖与钓竿',arm)
 const vertex=Float32Array.from({length:39},()=>0)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(vertex,3).setUsage(T.DynamicDrawUsage))
 const line=new T.Line(geo,new T.LineBasicMaterial({color:0x38342b,opacity:.76,transparent:true}))
 line.frustumCulled=false;line.name='钓线';root.add(line)
 const buoy=batch();buoy.oval(0,.041,0,.017,.075,.017,0x982411,9)
 const float=buoy.finish('浮子')
 const tip=new T.Vector3(...rod(1)),a=new T.Vector3()
 const ripples=Array.from({length:5},(_,i)=>{
   const g=new T.RingGeometry(.979,1,97);g.rotateX(-PI*.5)
   const material=new T.MeshBasicMaterial({color:i%2?0xffffef:0x48605e,depthWrite:false,transparent:true,opacity:0,side:T.DoubleSide})
   const m=new T.Mesh(g,material)
   root.add(m);m.renderOrder=5;return m
 })
 const fall=ShanWeather.snow(T,root)
 let event=-20
 const at=[4.182,-.725]
 function ripple(t,x,z){
   event=t;at[0]=x;at[1]=z
 }
 function update(t,dt,near,camera,hush,ride,view){
   fall(t,view?.frost||0)
   const age=t-event,action=age>=0&&age<4?sin(age*3.4)*Math.exp(-age*1.7):0
   boat.rotation.x=.022*sin(1.322*t)+action*.021
   boat.rotation.z=.012*sin(.73*t)+action*.012
   boat.position.y=.022*sin(1.41*t)
   chest.rotation.z=-.176+.018*sin(t*.91)
   arm.rotation.z=.102+.033*sin(t*.711)+action*.107
   face.rotation.z=.034+.029*sin(t*.68)+action*.127
   a.copy(tip)
   arm.updateWorldMatrix(true,false)
   arm.localToWorld(a);root.worldToLocal(a)
   const p=geo.attributes.position
   const x=a.x+.09*sin(t*.71)+.068,z=a.z+.061*cos(.531*t)
   for(let i=0;i<=12;i++){
     const u=i/12
     p.setXYZ(i,mix(a.x,x,u)+.063*sin(PI*u),a.y*(1-u),mix(a.z,z,u)-.034*sin(PI*u))
   }
   p.needsUpdate=true
   float.position.set(x,.024*sin(t*1.92)+action*.113,z)
   for(const [i,m] of ripples.entries()){
     const clock=age<4.064?age-i*.187:(t+.295*i)%3.8
     const d=min(1,max(0,clock/3.25)),r=(.048+Math.sqrt(d)*1.665)*(age<4.064?1.197:1)
     m.visible=near&&clock>0&&d<1
     if(!m.visible)continue
     m.material.opacity=sin(PI*d**.59)*(i%2?.68:.264)
     m.position.set(age<4.064?at[0]:x,.009+.001*i,age<4.064?at[1]:z)
     m.scale.set(r,r,r*.911)
   }
 }
 return {update,ripple,boat}
}
