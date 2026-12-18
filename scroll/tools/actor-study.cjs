// Run node scroll/tools/actor-study.cjs to rebuild. BLENDER=/path/to/blender is optional.
// Preserves the current runtime mesh, linear skinning and vertex colours.
// Study of a stylized walk only. No historical reconstruction or instrumental instruction.
'use strict'
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm')
const {execFileSync}=require('node:child_process')
const base=path.resolve(__dirname,'..')
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'actor-study-'))
const output=path.join(__dirname,'previews','人物行走研究.blend')
const blender=process.env.BLENDER||(process.platform==='darwin'?'/Applications/Blender.app/Contents/MacOS/Blender':'blender')
function read(){
 const ctx=vm.createContext({window:{}})
 for(const file of ['src/vendor/lake-three.js','src/city/lives.js'])vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),ctx,{filename:file})
 const options={role:'scholar',detail:2,pace:5,phase:0,seed:222}
 const T=ctx.THREE,actor=ctx.window.cityActor({T},options),m=actor.mesh,g=m.geometry
 const {bones,boneInverses}=m.skeleton
 const names=['骨盆','脊柱','头部',...['.R','.L'].flatMap(side=>['大腿','小腿','足','上臂','前臂','手'].map(s=>s+side)),'眼睑']
 if(bones.length!==names.length)throw Error('cityActor skeleton changed. Check joint names and ancestry.')
 const period=2*Math.PI/options.pace,frames=[],checks=[]
 const data={options,period,names,frames,checks,parent:bones.map(b=>bones.indexOf(b.parent)),bindInv:boneInverses.map(b=>b.toArray()),index:Array.from(g.index.array)}
 for(const k of ['position','color','skinIndex','skinWeight'])data[k]=Array.from(g.attributes[k].array)
 for(let i=0;i<=60;i++){
   // First cycle is unmodified. Ease the non-periodic breathing and gaze
   // back to their phase-matched values in the final 12 frames.
   const t=i*period/30
   actor.pose(t,true)
   if(i>48){
     const orig=bones.map(b=>[b.position.clone(),b.quaternion.clone(),b.scale.clone()])
     actor.pose(t-2*period,true)
     const f=(60-i)/12,u=f*f*(3-2*f)
     bones.forEach((b,j)=>{
       b.position.lerp(orig[j][0],u)
       b.quaternion.slerp(orig[j][1],u)
       b.scale.lerp(orig[j][2],u)
     })
   }
   actor.root.updateMatrixWorld(true)
   frames.push(bones.map(b=>b.matrixWorld.toArray()))
   {
     const pts=[],v=new T.Vector3()
     for(let j=0;j<g.attributes.position.count;j++){
       m.applyBoneTransform(j,v.fromBufferAttribute(g.attributes.position,j))
       pts.push([v.x,-v.z,v.y])
     }
     checks.push([i+1,pts])
   }
 }
 fs.writeFileSync(path.join(temp,'model.json'),JSON.stringify(data))
}
const build=String.raw`
import bpy,json,os
from mathutils import Matrix,Vector
here=os.path.dirname(__file__)
d=json.load(open(os.path.join(here,'model.json')))
names=d['names']
def vec(x,y,z):return (x,-z,y)
def chunks(a,n):
    return [a[j:j+n] for j in range(0,len(a),n)]
def mat(a):return Matrix(chunks(a,4)).transposed()
C=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
I=C.inverted()
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.name='书生 · 步态研究'
s.render.fps=24
s.render.fps_base=24*d['period']/30
s.frame_start=1
s.frame_end=60
s.render.resolution_x=900
s.render.resolution_y=1080
s.render.resolution_percentage=100
s.render.engine='BLENDER_EEVEE'
s.view_settings.view_transform='AgX'
def make(name,data):
    ob=bpy.data.objects.new(name,data)
    s.collection.objects.link(ob)
    return ob
geo=bpy.data.meshes.new('书生 · 运行时网格')
geo.from_pydata([vec(*p) for p in chunks(d['position'],3)],[],chunks(d['index'],3))
geo.update()
for face in geo.polygons:face.use_smooth=True
mesh=make('书生 · 着色与权重',geo)
attr=geo.color_attributes.new(name='衣色',type='FLOAT_COLOR',domain='POINT')
attr.data.foreach_set('color',[v for rgb in chunks(d['color'],3) for v in (*rgb,1)])
geo.color_attributes.active_color_index=0
matl=bpy.data.materials.new('顶点色 · 衣纹与面容')
if not matl.node_tree:matl.use_nodes=True
nt=matl.node_tree
vc=nt.nodes.new('ShaderNodeVertexColor')
vc.layer_name=attr.name
vc.location=(-480,230)
bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
nt.links.new(vc.outputs['Color'],bs.inputs['Base Color'])
bs.inputs['Roughness'].default_value=.83
mesh.data.materials.append(matl)
rig=make('步态 · 骨骼',bpy.data.armatures.new('书生 · 骨架'))
rig.data.display_type='STICK'
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
inv=[mat(m) for m in d['bindInv']]
heads=[(C@m.inverted()).translation for m in inv]
eb=rig.data.edit_bones
for j,n in enumerate(names):
    a=eb.new(n)
    a.head=heads[j]
    if j in [0,1,3,4,6,7,9,10,12,13]:a.tail=heads[j+1]
    else:
        delta=(0,-.165,-.04) if j in [5,11] else (0,0,-.11) if j in [8,14] else (0,0,.039) if j==15 else (0,0,.212)
        a.tail=a.head+Vector(delta)
    if d['parent'][j]>=0:a.parent=eb[names[d['parent'][j]]]
bpy.ops.object.mode_set(mode='OBJECT')
rest=[rig.data.bones[n].matrix_local.copy() for n in names]
groups=[mesh.vertex_groups.new(name=n) for n in names]
for i,(js,weights) in enumerate(zip(chunks(d['skinIndex'],4),chunks(d['skinWeight'],4))):
    for j,w in zip(js,weights):
        if w>0:groups[j].add([i],w,'ADD')
mesh.parent=rig
mesh.modifiers.new('线性蒙皮','ARMATURE').object=rig
# Map Three.js joint-space skinning transforms to oriented Blender
# bones. Basis conversion keeps rotations editable in local coordinates.
prev={}
for frame,sample in enumerate(d['frames'],1):
    target=[C@mat(x)@inv[j]@I@rest[j] for j,x in enumerate(sample)]
    for j,n in enumerate(names):
        b=rig.pose.bones[n]
        p=d['parent'][j]
        basis=rest[j].inverted()@(rest[p]@target[p].inverted() if p>=0 else Matrix.Identity(4))@target[j]
        b.matrix_basis=basis
        if j in prev and b.rotation_quaternion.dot(prev[j])<0:b.rotation_quaternion.negate()
        prev[j]=b.rotation_quaternion.copy()
        fields=['rotation_quaternion']
        if j==0:fields.append('location')
        if j==15:fields.append('scale')
        for f in fields:b.keyframe_insert(data_path=f,frame=frame,group=n)
rig.animation_data.action.name='书生 · 原地步行 · 两周期'
for f,n in [(1,'起步'),(16,'半周'),(31,'第二周'),(49,'呼吸与视线归位'),(61,'闭合帧')]:
    s.timeline_markers.new(n,frame=f)
def aim(o,at):o.rotation_euler=(Vector(at)-o.location).to_track_quat('-Z','Y').to_euler()
cam=make('步态观察',bpy.data.cameras.new('肖像'))
cam.location=(3.4,-6.5,1.6)
aim(cam,(0,0,.875))
cam.data.type='ORTHO'
cam.data.ortho_scale=2.06
s.camera=cam
s.world=bpy.data.worlds.new('素底')
s.world.color=(.32,.295,.265)
for n,p,power,size in [('左上柔光',(-2,-4,4),320,4),('轮廓光',(1,2,3),190,3),('补光',(2,-2,2),65,2)]:
    l=make(n,bpy.data.lights.new(n,'AREA'))
    l.location=p
    l.data.energy=power
    l.data.shape='DISK'
    l.data.size=size
    aim(l,(0,0,1))
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type!='VIEW_3D':continue
        v=area.spaces.active
        v.shading.color_type='VERTEX'
        v.shading.show_cavity=True
        v.shading.cavity_type='WORLD'
        v.overlay.show_overlays=False
        v.region_3d.view_location=(0,0,.86)
        v.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
        v.region_3d.view_distance=2.95
        v.region_3d.view_perspective='ORTHO'
bpy.data.texts.new('阅读与修正.txt').write("""书生 · 步态研究
空格播放两次连续原地步行。打开视图右上角「叠加层」后可选骨架，开启骨架的「在前面」并切到姿态模式修正关键帧。网格保留衣色属性与各骨骼权重，可切到权重绘制。
采自 city/lives.js 的 cityActor({T}, {role:'scholar', detail:2, pace:5, phase:0, seed:222})。每周期约 1.257 秒，外部路径位移未烘入。1–30 为原始周期，49–61 将呼吸与视线渐变回起点，61 是重复的闭合帧。
这是检查衣褶、步伐、头部动作的工作样本。人物为写意创作，不宜用作人体重建、历史考据或任何器乐技法示范。编辑后请另存，重建脚本会覆写本文件。""")
s.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(here,'study.blend'),compress=True)
`
const check=String.raw`
import os,json,bpy
from mathutils import Vector
d=json.load(open(os.path.join(os.path.dirname(__file__),'model.json')))
s=bpy.context.scene
rig=next(o for o in s.objects if o.type=='ARMATURE')
ob=next(o for o in s.objects if o.type=='MESH')
assert len(rig.data.bones)==len(ob.vertex_groups)==len(d['names'])
action=rig.animation_data.action
assert action and list(action.frame_range)==[1,61]
print('Readback:',action.name,len(rig.data.bones),'bones;',len(ob.vertex_groups),'skin groups;',len(ob.data.vertices),'vertices')
peak=0
for f,points in d['checks']:
    s.frame_set(f)
    verts=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices
    err=max((v.co-Vector(p)).length for v,p in zip(verts,points))
    peak=max(peak,err)
    assert err<.00002, f
print(len(d['checks']),'frames checked. Max vertex error in metres:',peak)
`
try{
 read()
 const run=(py,source,args=[])=>{
   const f=path.join(temp,py+'.py')
   fs.writeFileSync(f,source)
   execFileSync(blender,['-b','--factory-startup',...args,'--python-exit-code','1','--python',f],{stdio:'inherit'})
 }
 run('build',build)
 const model=path.join(temp,'study.blend')
 run('verify',check,[model])
 fs.mkdirSync(path.dirname(output),{recursive:true})
 fs.copyFileSync(model,output)
 console.log(output)
}finally{fs.rmSync(temp,{recursive:true,force:true})}
