// A skein over the Hexi pass. All seven geese share one draw and one
// world clock, including the second perspective in the upper wash.
// Coordinates in metres. The local x-axis runs from tail to bill.
window.ShanGeese=function(T,scene,land){
 'use strict'
 const {sin,cos,atan2,hypot,min,max,abs,PI,tanh}=Math
 const tau=2*PI,sides=[1,-1]
 const ease=x=>{const u=min(1,max(0,x));return u*u*(3-2*u)}
 const blend=(a,b,t)=>a+(b-a)*t
 const smooth=(a,b,x)=>ease((x-a)/(b-a))
 const {height}=land
 // The neck and back are one surface. Dark crown, pale throat, a white
 // tail edge and the barred scapulars remain legible in the closer view.
 const rest=[],tints=[],faces=[],dyes=new Map()
 function point(x,y,z,dye,v=1){
   if(!dyes.has(dye))dyes.set(dye,new T.Color(dye))
   const {r,g,b}=dyes.get(dye)
   tints.push(r*v,g*v,b*v)
   return rest.push([x,y,z])-1
 }
 function quad(a,b,c,d){faces.push(a,b,d,b,c,d)}
 function mantle(rows,n=8){
   const start=rest.length
   for(let k=0;k<rows.length;k++){
     const [x,y,z,ry,rz,top,base=top]=rows[k]
     for(let i=0;i<n;i++){
       const a=tau*i/n,c=cos(a)
       const j=point(x,y+ry*c,z+rz*sin(a),c>-.08?top:base,.87+.13*c)
       if(k){
         const next=i+1===n?j+1-n:j+1
         quad(j-n,j,next,next-n)
       }
     }
   }
   const end=rest.length-n
   for(let i=1;i<n-1;i++)faces.push(start,start+i+1,start+i,end,end+i,end+i+1)
 }
 const umber=0x503d32,ash=0x766461,cream=0xf0dfb7,grey=0xaa9785
 const primary=0x261f23,ink=0x1e1a1b
 mantle([
   [-.423,.003,0,.004,.073,cream,cream],
   [-.404,.005,0,.012,.091,primary,cream],
   [-.337,.012,0,.021,.071,umber,cream],
   [-.292,.003,0,.035,.069,cream,cream],
   [-.242,.002,0,.055,.08,umber,cream],
   [-.172,-.008,0,.086,.107,ash,cream],
   [-.049,-.009,0,.109,.122,umber,grey],
   [.042,-.008,0,.104,.11,ash,grey],
   [.131,.005,0,.087,.089,umber,grey],
   [.171,.012,0,.059,.054,umber,grey],
   [.244,.026,0,.041,.04,ash,cream],
   [.346,.036,0,.035,.033,umber,cream],
   [.424,.047,0,.038,.033,umber,cream],
   [.466,.063,0,.053,.044,umber,cream],
   [.495,.064,0,.052,.042,umber,grey],
   [.516,.058,0,.038,.032,primary,grey],
   [.531,.056,0,.025,.021,ink,ink],
   [.547,.054,0,.021,.019,0xc07949],
   [.594,.042,0,.014,.017,0xe7924b],
   [.613,.041,0,.011,.014,ink],
   [.619,.04,0,.002,.005,ink]
 ])
 for(const s of sides){
   mantle([[.485,.076,s*.042,.002,.002,ink],[.493,.076,s*.042,.009,.004,ink],
     [.502,.076,s*.039,.001,.001,ink]],5)
   // Feet trail tightly under the tail in flight.
   mantle([[-.388,-.026,s*.037,.002,.009,0x9e6641],
     [-.355,-.026,s*.039,.008,.021,0xd67e3c],
     [-.261,-.033,s*.038,.008,.007,0xb97135]],5)
 }
 const wingStart=rest.length
 for(const sign of sides){
   // Shoulder, bent elbow, projecting wrist, then the long primary fan.
   // Each row holds the leading and trailing edge of an airfoil section.
   const stations=[
     [.068,.134,-.226,.061,ash,umber],[.139,.125,-.216,.065,umber,ash],
     [.246,.102,-.214,.066,ash,umber],[.324,.113,-.179,.059,grey,ash],
     [.46,.149,-.149,.042,grey,ash],[.521,.154,-.137,.038,cream,ash],
     [.62,.131,-.131,.031,grey,primary],[.716,.093,-.061,.018,ash,primary],
     [.792,.034,-.04,.004,umber,ink]
   ]
   for(let i=0;i<stations.length;i++){
     const [z,front,back,y,a,b]=stations[i]
     const l=point(front,y-.012,z*sign,a)
     point(front*.69+back*.31,y,z*sign,b)
     point(front*.36+back*.64,y-.011,z*sign,grey)
     point(back,y-.026,z*sign,primary)
     if(i)for(let k=l;k<l+3;k++)quad(k-4,k,k+1,k-3)
   }
   // Overlapping, individually tapered remiges. The outermost tips
   // separate on upstroke and each pen has its own dark edge.
   for(let i=0;i<16;i++){
     const f=i/15,u=smooth(.39,1,f)
     const start=.096+.551*f
     const x=-.024+.12*u,len=.205+.051*u
     const z=.12+.75*f+.055*sin(PI*f),dst=z+.052*u-.018*smooth(.926,1,f)
     const y=.052-.036*f
     const width=.052-.017*u
     const shade=i%3===0?.83:1
     const tail=point(x,y,sign*(start-width),ash,shade)
     point(x+.022,y,sign*(start+width),umber,shade)
     const end=x-len+.095*u*u
     point(end+.047,y-.021,sign*(dst+width*.65),primary,shade)
     point(end+.036,y-.024,sign*(dst-width*.64),i<8?umber:primary,shade)
     point(end,y-.026,sign*(dst-width*.44),primary)
     point(end+.004,y-.026,sign*(dst+width*.214),primary)
     quad(tail,tail+1,tail+2,tail+3)
     quad(tail+3,tail+2,tail+5,tail+4)
   }
 }
 // Followers ride the rising air just aft of a neighbour's wingtip.
 // Longer longitudinal gaps stop the silhouettes merging on turns.
 const pattern=[
   [0,0,0,1.036,0],[1.96,-1.55,.32,.924,1.74],[2.8,1.92,-.29,1.01,2.8],
   [4.19,-3.12,.17,1.03,4.67],[5.44,3.94,.488,.92,5.94],
   [6.22,-5.06,-.142,.89,4.08],[9.24,-6.42,.31,.945,.78]
 ]
 // Map each vertex to fixed lengths of upper arm, forearm and hand.
 // The wing bends along the anatomical hinges, with no mesh allocation
 // or repeated trigonometry when a second fold is open.
 const shape=new Float32Array(rest.length*7)
 for(let i=0;i<rest.length;i++){
   const [x,y,z]=rest[i],reach=abs(z)
   const upper=min(.255,max(0,reach-.068))/.255
   const fore=min(.23,max(0,reach-.323))/.23
   const tip=max(0,reach-.553)
   shape.set([x,y,z,upper,fore,tip,fore*.38+tip*1.8],7*i)
 }
 const positions=new T.BufferAttribute(new Float32Array(3*rest.length*pattern.length),3)
 positions.setUsage(T.DynamicDrawUsage)
 const indices=[],colors=[]
 for(let i=0;i<pattern.length;i++){
   for(const j of faces)indices.push(j+rest.length*i)
   colors.push(...tints)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',positions)
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geometry.setIndex(indices)
 geometry.boundingSphere=new T.Sphere(new T.Vector3(),1)
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const flock=new T.Mesh(geometry,mat)
 flock.name='归雁';flock.userData.noTouch=true;flock.visible=false
 scene.add(flock)
 let pass=0
 // No periodic jumps in view: both ends of the route disappear into
 // a mountain bank before a new party approaches the plain.
 function call(t){
   // A reader may point just as the flock is passing. Let those same
   // wings continue across the parapet instead of jumping back on cue.
   const age=(t-pass)%74
   if(age>=0&&age<3.6)return
   pass=t
 }
 function update(t,view){
   const {span,x,z}=view
   // The two valleys are not adjacent. Only the flock in the present
   // view needs vertices. On the full scroll keep the broad Hexi arc.
   const tang=view.border>.12&&span<153
   const dt=t-pass,u=tang?(dt+14)%38-17.5:(dt+21.5)%74-25
   const retreat=tang?smooth(-7,-10,u)+smooth(6,10,u):smooth(-13,-20,u)+smooth(37,47,u)
   if(span<5||retreat>=.9999||view.night>.1||view.piece||view.frost>.45||
      !tang&&(x>max(-297,-608+span*1.3)||x<min(-1680,-1280-span*1.3))){
     flock.visible=false;return
   }
   // At handscroll scale the distant flock becomes an enlarged ink mark
   // like the towers. At river scale its true span is roughly 1.8 m.
   const far=smooth(80,2016,span),spread=1-retreat
   const radius=(1+far*29.8)*spread
   const x0=tang?45-12.63*u:-738-13.21*u+2.38*sin(.317*u)-far*117
   const z0=tang?-232-3.84*u:-100.1-far*8.9-30*tanh(.117*u)-8*sin(.376*u)-far*(9.5*u-17*sin(.219*u))
   const vx=tang?-12.63:-13.21+.754*cos(.317*u)
   const vz=tang?-3.84:-3.51*(1-tanh(.117*u)**2)-3.008*cos(.376*u)-far*(9.5-3.723*cos(.219*u))
   const heading=atan2(vz,vx)+far*.386
   const nearX=hypot(x-x0,z-z0)
   if(nearX>max(380,span*1.58)+radius*12){flock.visible=false;return}
   const pulse=.46*sin(t*.92)+.68*sin(.41*t)
   const path=tang?24+1.38*sin(.7*u)+pulse:23.8+2.08*sin(.23*u)+pulse+71*smooth(10,19,u)+21*smooth(-5,-16,u)
   const lifted=tang?0:far*(454+24*sin(.18*t)-141*retreat+(z0+109)*.726)
   const y0=path+lifted
   const headingLift=.037*sin(.34*u+.44)
   const scaleShot=.93*smooth(205,1660,span)
   mat.color.setRGB(1-.933*scaleShot,1-.899*scaleShot,1-.852*scaleShot)
   flock.visible=true
   flock.position.set(x0,y0,z0)
   const spring=.15*sin(.32*t+.9)
   const distanceScale=(1.52+28.98*far)*spread
   const out=positions.array
   let cursor=0
   for(let i=0;i<pattern.length;i++){
     const [gap,side,lift,size,seed]=pattern[i]
     const g=gap*(1+(side<0?.123:0)*(1-far))+.207*sin(t*.713+seed)
     const lane=side*blend(side<0?.81:1.13,1.51,far)+.211*sin(.683*t+seed)
     const a=heading+.093*sin(.713*t+seed)-.051*sin(.372*u)*gap*.28
     const b=heading+spring*.55+far*.339
     const px=distanceScale*(-g*cos(b)-lane*sin(b))
     const pz=distanceScale*(-g*sin(b)+lane*cos(b))
     const py=distanceScale*(lift+.21*sin(.627*t+seed)-.059*gap+(.103*lane+.286*gap)*far)
     const dia=radius*size
     const yawX=cos(a),yawZ=sin(a)
     const bank=.078*sin(.63*t+seed)+.209*sin(.377*u-.15*gap)+far*(.35+.246*sin(.351*u+.493*gap))
     const pitch=headingLift+.043*sin(.69*t+seed)
     const bankC=cos(bank),bankS=sin(bank),pitchC=cos(pitch),pitchS=sin(pitch)
     // Glide intervals propagate back along the skein, then an upstroke
     // folds the outer wing a moment after the shoulder starts lifting.
     const flap=smooth(-.85,.19,sin(t*.996-g*.244+seed*.14)+.307*sin(1.704*t+seed*.29))
     const fast=13.58*t+seed+.33*sin(2.1*t+seed)
     const slow=3.83*t+seed+.22*sin(.91*t+seed)
     const wave=delay=>blend(sin(fast-delay),sin(slow-delay),smooth(93,845,span))
     const inner=.239+(.591*wave(0)-.012)*flap
     const middle=.037+.73*wave(.37)*flap
     const outer=-.265+.98*wave(.91)*flap
     const e=.255*cos(inner),k=.23*cos(middle),p=cos(outer)
     const h=.255*sin(inner),m=.23*sin(middle),r=sin(outer)
     const sweep=flap*(.057+.061*wave(-PI*.5))
     const tail=-.024*flap*wave(.65),twist=.19*flap*wave(.44)
     const floor=height(x0+px,z0+pz)+2+dia*.91
     const pyBase=max(floor-y0,py+dia*tail)
     const xx=dia*yawX*pitchC,xz=dia*yawZ*pitchC,xy=dia*pitchS
     for(let j=0;j<shape.length;j+=7){
       let lx=shape[j],ly=shape[j+1],lz=shape[j+2]
       if(j>=wingStart*7){
         const upper=shape[j+3],fore=shape[j+4],tip=shape[j+5]
         lz=(lz>0?1:-1)*(.068+upper*e+fore*k+tip*p)
         ly+=upper*h+fore*m+tip*r+twist*lx*fore
         lx-=sweep*shape[j+6]
       }
       const by=dia*(ly*bankC-lz*bankS),bz=dia*(lz*bankC+ly*bankS)
       out[cursor++]=px+xx*lx-yawX*by*pitchS-yawZ*bz
       out[cursor++]=pyBase+by*pitchC+xy*lx
       out[cursor++]=pz+xz*lx-yawZ*by*pitchS+yawX*bz
     }
   }
   positions.needsUpdate=true
   geometry.boundingSphere.radius=16*distanceScale+radius
 }
 return {update,call}
}
