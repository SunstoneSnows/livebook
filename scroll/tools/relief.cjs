// Bake distant 3D landmarks from the original architecture. Run against the
// local preview after changing a roof line or a riverbank. No screenshots,
// third-party models or runtime simplifier are required by the viewer.
const fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const base=path.resolve(__dirname,'..')
const moduleFile=require.resolve('three/examples/jsm/libs/meshopt_simplifier.module.js')
async function bake(){
 const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
 try{
   const page=await browser.newPage({viewport:{width:900,height:540},reducedMotion:'reduce'})
   await page.addInitScript(()=>{
     let w
     Object.defineProperty(window,'ShanWorld',{get:()=>w,set:fn=>{
       // Preserve the staged loader's .steps generator and the prepared
       // world it passes through the second argument at the end of opening.
       w=new Proxy(fn,{apply(target,receiver,args){
         return window.realm=Reflect.apply(target,receiver,args)
       }})
     }})
   })
   page.on('console',m=>{if(m.type()==='log')console.log(m.text())})
   await page.goto('http://127.0.0.1:8763/index.html?source=1#shan/all')
   await page.waitForFunction(()=>window.realm?.vision)
   // A new landmark can be baked without touching the other mesh packs.
   const only=process.argv[2]
   const data=await page.evaluate(async ([source,only])=>{
     const {MeshoptSimplifier:S}=await import(source)
     await S.ready
     const {zones,vision:{camera}}=realm,T=THREE
     const settings={
       '贾湖':[2600,125],'兰亭':[4300,134],'橘林':[4800,146],'影戏':[1850,112],'汴京':[34000,277],'鹤楼':[12000,226],'火塘':[2600,198],
       '武陵':[7500,205],'金石':[1900,197],'河西':[5000,228],
       '驿站':[3300,213],'夜泊':[3150,95],'西湖':[1960,183],
       '姑苏':[8900,192],'浔阳':[2100,88],'莲塘':[1500,78],'寒江':[390,57]
     }
     const v=()=>new T.Vector3(),point=v(),A=v(),B=v(),C=v(),I=new T.Matrix4()
     const data={}
     // Preserve each lobe of a tree in the far scroll. Spatial clustering
     // across a whole wood used to join unrelated branches into triangles
     // and remove the isolated trees beside the quays altogether.
     const crown=new T.BufferGeometry()
     crown.setAttribute('position',new T.Float32BufferAttribute([
       .1,1.13,-.04, -.08,-.92,-.08, -1.17,-.21,.08, -.29,.18,1.14, .92,-.18,.72, .87,.13,-.83, -.53,-.27,-1.04
     ],3))
     crown.setAttribute('color',new T.Float32BufferAttribute([1.85,.43,.66,1.24,.91,1.18,.64].flatMap(k=>[k,k,k]),3))
     const faces=[]
     for(let i=2;i<=6;i++){
       const j=i===6?2:i+1
       faces.push(0,i,j,1,j,i)
     }
     crown.setIndex(faces)
     function surface(zone){
       const inverse=zone.root.matrixWorld.clone().invert(),parts=[]
       zone.root.traverseVisible(o=>{
         if(!o.isMesh||o.material.transparent||o.material.isShaderMaterial||!o.geometry.attributes.position)return
         if(/杂叶|穗毛|烟火|芳草鲜美/.test(o.name))return
         const willow=o.userData.willowTips
         const canopy=!!willow||o.name==='四季林冠'&&o.isInstancedMesh
         const city=zone.name==='汴京',tiles=o.name==='汴河街市 · 瓦顶'
         const {index,attributes:g}=canopy?crown:o.geometry
         const mat=o.material,ink=new T.Color(),base=mat.color||new T.Color()
         const m=new T.Matrix4(),from=m.clone().multiplyMatrices(inverse,o.matrixWorld)
         const instances=willow?willow.length:o.isInstancedMesh?o.count:1
         if(instances===0)return
         const vertices=g.position.count,num=index?.count??vertices
         const xyz=new Float32Array(vertices*3*instances),rgb=new Uint8Array(xyz.length)
         const triangles=new Uint32Array(num*instances)
         let area=0
         const color=new T.Color()
         for(let j=0;j<instances;j++){
           if(o.isInstancedMesh){o.getMatrixAt(j,I);m.multiplyMatrices(from,I)}else m.copy(from)
           ink.copy(base)
           if(willow){
             const [x,y,z,k,a,u,w]=willow[j]
             if(a===undefined){
               m.makeScale(.29*k,2.06*k,.3*k).setPosition(x,y,z)
               ink.set(0x544338)
             }else{
               m.makeRotationY(-a).scale(v().set(1.51*k,1.62*k,1.09*k))
                 .setPosition(.78*x+.22*u,y-.84*k,.78*z+.22*w)
               ink.set(j%3===0?0xa0a259:0x74894f)
             }
           }
           if(o.instanceColor){o.getColorAt(j,color);ink.multiply(color)}
           // These roofs already have pigment in their vertices. The
           // neutral glaze in the atlas should not dye them brown again.
           if(mat.map)ink.multiplyScalar(mat.alphaTest>.1?.62:.69)
           if(mat.map&&ink.r>.64&&ink.g>.64&&ink.b>.64)ink.multiply(new T.Color(city?0xebd8bd:0xd6bc8c))
           if(!canopy&&/林冠|成荫/.test(o.name))ink.multiply(new T.Color(0xa9cb9d))
           for(let i=0;i<vertices;i++){
             const at=3*(vertices*j+i)
             point.fromBufferAttribute(g.position,i).applyMatrix4(m).toArray(xyz,at)
             color.copy(ink)
             if(g.color){
               color.r*=g.color.getX(i);color.g*=g.color.getY(i);color.b*=g.color.getZ(i)
             }
             if(tiles)color.multiplyScalar(1.87)
             color.convertLinearToSRGB()
             for(let k=0;k<3;k++)rgb[at+k]=Math.max(0,Math.min(255,Math.round(color['rgb'[k]]*255)))
           }
           for(let i=0;i<num;i++)triangles[j*num+i]=vertices*j+(index?index.array[i]:i)
         }
         for(let i=0;i<triangles.length;i+=3){
           A.fromArray(xyz,3*triangles[i]);B.fromArray(xyz,3*triangles[i+1]);C.fromArray(xyz,3*triangles[i+2])
           area+=B.sub(A).cross(C.sub(A)).length()*.5
         }
         if(area<.04)return
         const score=Math.pow(area,.57)*Math.pow(triangles.length,.21)
         parts.push({xyz,rgb,triangles,score,name:o.name,canopy,tiles})
       })
       return parts
     }
     for(const zone of zones){
       const config=settings[zone.name]
       if(!config||only&&zone.name!==only)continue
       zone.build()
       zone.root.visible=true
       zone.root.scale.set(1,1,1)
       const view=realm.pose({x:0,z:40,span:700,yaw:0,pitch:0},0,900,540)
       zone.model.update?.(0,.016,false,camera,0,null,view)
       zone.root.updateMatrixWorld(true)
       const parts=surface(zone)
       const total=parts.reduce((n,p)=>n+p.score,0)
       const points=[],indices=[]
       for(const {xyz,rgb,triangles,score,name,canopy,tiles} of parts){
         const budget=Math.max(12,Math.round(config[0]*score/total))
         let small=triangles
         if(!canopy&&triangles.length>budget*3){
           // Rectilinear roofs and river embankments must retain crisp
           // corners. A looser clustering pass suffices for foliage.
           if(!/林冠|笔触|枝干|树|花|草|树影/.test(name)){
             // Each Suzhou shop is a small island in a street-long mesh.
             // At .061 pruning left only two roof triangles in the whole
             // street. Keep the eaves until the budgeted clustering pass.
             const error=/^姑苏 · (瓦垄|粉墙与铺面)$/.test(name)?.006:.061
             small=S.simplify(triangles,xyz,3,budget*3,error,tiles?['Permissive']:['Prune','Permissive'])[0]
           }
           if(small.length>budget*3*1.65)
             small=S.simplifySloppy(small,xyz,3,null,budget*3,.29)[0]
         }
         const map=new Map()
         for(const i of small){
           if(!map.has(i)){
             map.set(i,points.length/4)
             const k=3*i
             for(let a=k;a<k+3;a++)points.push(Math.round(96*xyz[a])&65535)
             points.push(((rgb[k]>>3)<<11)|((rgb[k+1]>>2)<<5)|(rgb[k+2]>>3))
           }
           indices.push(map.get(i))
         }
       }
       if(points.length/4>65535||!indices.length)throw Error(zone.name+' '+points.length+' '+indices.length)
       const pack=arr=>{
         let bytes=new Uint8Array(new Uint16Array(arr).buffer),s=''
         for(let j=0;j<bytes.length;j+=8192)s+=String.fromCharCode(...bytes.subarray(j,j+8192))
         return btoa(s)
       }
       data[zone.name]=[config[1],pack(points),pack(indices)]
       console.log(zone.name,points.length/4,'vertices',indices.length/3,'faces')
     }
     return data
   },['data:text/javascript;base64,'+fs.readFileSync(moduleFile).toString('base64'),only])
   if(only){
     if(!data[only])throw Error('未找到远景 '+only)
     const file=path.join(base,'src/expanse/reliefs.js')
     const previous=JSON.parse(fs.readFileSync(file,'utf8').split('window.ShanReliefs=')[1])
     Object.assign(data,{...previous,...data})
   }
   require('./relief-codec.cjs').write(path.join(base,'src/expanse/reliefs.js'),data)
 }finally{await browser.close()}
}
bake().catch(e=>{console.error(e);process.exitCode=1})
