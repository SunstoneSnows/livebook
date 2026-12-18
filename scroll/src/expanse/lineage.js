// Brushwork is local to a part of the landscape, including its depth.
// Each entry is a centre, two radii, slant in the xz plane and pressure.
// These are choices for this painting. The fields can overlap, recur or
// be left blank, without assigning a single medium to a dynasty.
window.ShanLineage=(()=>{
'use strict'
const strokes={
 earth:{
   '台地':[-1590,-33,592,670,-.34,1],
   '红岩':[-1220,262,471,336,.63,.79],
   '风蚀':[-806,-155,413,313,.47,.99],
   '旧道':[-464,-171,317,168,-.32,.54],
   '山脚':[-190,-22,274,149,-.5,.37]
 },
 colour:{
   '铜绿':[-1102,-87,322,536,-.36,.71],
   '苇岸':[-691,158,220,99,.8,.51],
   '云根':[-290,-385,505,422,-.38,.91],
   '峡口':[-81,-123,322,166,.56,.92],
   '丹阙':[61,-11,361,197,-.11,.97],
   '群峰':[302,-252,573,463,-.32,.94],
   '前坡':[-14,211,697,147,-.63,.8],
   '叠翠':[610,-93,200,145,-.36,1],
   '返青':[963,83,185,147,.51,.45],
   '松岸':[1452,368,241,161,-.42,.49]
 },
 wash:{
   '寒山':[-1382,-553,608,340,.37,.6],
   '水泽':[-854,190,491,252,-.58,.84],
   '林泉':[-421,68,331,163,.25,.68],
   '城后':[395,-114,159,235,.02,.52],
   '长汀':[592,274,454,179,.73,.79],
   '秋岭':[833,-245,433,492,.14,1],
   '野渡':[984,78,330,156,-.46,.91],
   '雪湖':[1165,49,247,473,-.22,.96],
   '山窗':[1544,-283,357,185,.66,.61],
   '岚口':[1630,323,261,197,-.47,.72]
 },
 cut:{
   '石脊':[-843,-44,354,294,.57,.48],
   '斜坡':[-622,-264,199,346,-.17,.34],
   '林外':[817,175,163,200,.25,.44],
   '屋瓦':[421,13,166,178,-.15,.35],
   '山口':[1362,-136,256,303,.36,.58],
   get '城与桥'(){return [(window.ShanPlaces?.scroll.bridge??1570)+31,-4,261,192,-.37,.91]}
 }
}
// Leave the light, the centre of an open lake and an interval of sky
// barely touched even as neighbouring passages receive more pigment.
const reserves={
 '朝光':[-770,-416,341,257,.19,.99],
 '湖心':[1160,36,143,184,-.22,.94],
 '高远':[490,-713,988,333,-.07,.93],
 '空水':[-148,404,397,189,-.23,.9]
}
const width=576,height=192,unit=8
function lay(a,stride,offset,band){
 const {floor,ceil,max,min,abs}=Math
 for(const [cx,cz,rx,rz,slope,strength] of Object.values(band)){
   const L=rx+abs(slope*rz)
   const left=max(0,floor((cx-L)/unit+width/2)),right=min(width,ceil((cx+L)/unit+width/2))
   const top=max(0,floor((cz-rz)/unit+120)),bottom=min(height,ceil((cz+rz)/unit+120))
   for(let j=top;j<bottom;j++){
     const dz=(j+.5-120)*unit-cz,z2=(dz/rz)**2
     for(let i=left;i<right;i++){
       const x=((i+.5-width/2)*unit-cx-dz*slope)/rx
       const t=max(0,1-x*x-z2),k=(j*width+i)*stride+offset
       a[k]=max(a[k],Math.round(255*strength*t*t*(3-2*t)))
     }
   }
 }
}
function fields(bands=strokes,blank=reserves){
 const data=new Uint8Array(4*width*height),paper=new Uint8Array(width*height)
 for(const [i,key] of ['earth','colour','wash','cut'].entries())lay(data,4,i,bands[key])
 lay(paper,1,0,blank)
 for(let k=0;k<paper.length;k++)if(paper[k])for(let i=0;i<4;i++)data[4*k+i]=Math.round(data[4*k+i]*(1-paper[k]/255))
 return data
}
function texture(T){
 const map=new T.DataTexture(fields(),width,height,T.RGBAFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}
// Take the paper grain from the world. Its finest cuts merge before
// reaching a pixel. A turn of the head cannot drag hatching across a roof.
const glsl=`
 uniform sampler2D passages;
 float slit(float x,float thickness){
   float foot=max(.012,fwidth(x)*.61);
   float d=abs(fract(x)-.5);
   return (1.-smoothstep(thickness-foot,thickness+foot,d))*(1.-smoothstep(.19,.59,foot));
 }
 vec3 inscribe(vec3 base,vec3 p,vec2 plane,float w,float mark,float drawn,float haze,float hill,float distanceInk){
   vec2 loc=p.xz+vec2(.24,-.17)*p.y;
   float flank=n(.009*plane),fan=n(.033*plane+.29*flank);
   vec2 uv=(loc+vec2(26.*(flank-.5),14.*(fan-.5)))*vec2(1./${width*unit}.,1./1536.)+vec2(.5,.625);
   vec4 field=texture2D(passages,uv);
   float ink=sat(distanceInk*(1.-.85*haze));
   float lum=lightness(base);
   float value=smoothstep(.065,.83,lum);
   float mid=4.*value*(1.-value);
   float crag=smoothstep(12.,47.,p.y);
   float feature=min(1.,.53*drawn+.72*mark);
   float steep=crag*(.37+.63*hill);
   vec3 tint=base;
   vec2 cut=vec2(.55*plane.x+.08*plane.y,.42*plane.y-.14*plane.x);
   cut.x+=3.8*flank+1.3*fan;
   cut.y+=1.4*fan+2.9*flank;
   // Horizontal incisions catching light on a bank of ochre.
   vec3 dust=texture2D(bristles,cut.yx*vec2(.058,.017)).rgb;
   float layer=slit(.153*cut.y+.035*cut.x,.08)*(.031+.96*crag);
   float worn=.51*fan+.49*flank;
   float gouge=layer*smoothstep(.43,.79,worn)*.54+.59*dust.r;
   vec3 oxide=mix(vec3(.228,.079,.047),vec3(.91,.51,.227),smoothstep(.14,.66,lum-.07*feature));
   oxide=mix(oxide,vec3(1.,.895,.657),smoothstep(.49,.83,lum+.074*worn));
   oxide+=vec3(.271,.179,.099)*(gouge+.28*dust.g-.32*feature);
   tint=mix(tint,oxide,field.r*ink*(.255+.28*mid));
   // Stone blue above, lighter greens in the folds. A gold thread
   // breaks into little flecks on the sun-facing crest of a rib.
   vec2 bank=vec2(plane.x+.27*plane.y+10.*flank,plane.y+.12*plane.x+4.1*fan);
   vec3 veins=texture2D(bristles,bank*vec2(.0143,.0089)).rgb;
   float steppe=smoothstep(.13,.67,lum+.147*worn);
   float high=smoothstep(26.,147.,p.y+58.*(flank-.49));
   vec3 rock=mix(vec3(.021,.153,.147),vec3(.079,.651,.494),steppe);
   rock=mix(rock,mix(vec3(.017,.127,.201),vec3(.068,.49,.567),steppe),high);
   rock=mix(rock,vec3(.949,.866,.576),smoothstep(.46,.86,lum+.12*worn));
   float ridge=slit(.029*bank.x+.006*bank.y,.028)*smoothstep(.31,.69,fan);
   float thread=sat(ridge*.47+veins.b+.7*veins.g+.49*mark)*(.19+.81*smoothstep(.08,.59,w+.22*fan));
   rock+=vec3(.828,.564,.263)*thread-vec3(.115,.144,.131)*veins.r;
   float jewel=ink*field.g*(.065+.625*steep)*(.39+.61*mid);
   tint=mix(tint,rock,jewel);
   tint+=ink*field.g*vec3(.224,.094,.009)*feature*(1.-crag)*smoothstep(.42,.88,w+fan*.27);
   // Pale paper, long split strokes and horizontal dots of moss.
   vec3 dry=texture2D(bristles,mat2(.0098,-.003,.0047,.0055)*bank).rgb;
   float speck=smoothstep(.537,.81,n(vec2(.127*plane.x,.43*plane.y)+fan));
   float wet=.35*dry.r+.4*dry.b+speck*smoothstep(.39,.73,fan)*.38;
   float grey=smoothstep(.13,.752,lum-.084*feature+.079*(worn-.42));
   vec3 paper=mix(vec3(.053,.148,.16),vec3(.93,.912,.819),grey);
   paper+=vec3(.063,.051,.032)*dry.g;
   paper=mix(paper,vec3(.013,.08,.089),min(.86,wet)*(.31+.66*mid));
   float wash=field.b*ink*(.16+.51*crag);
   tint=mix(tint,paper,wash);
   // A regular crosshatch stretches into a grid on steep rock. Cut on
   // the broken edge of each dry mark and darken the body of that mark.
   // Both channels already follow the face and filter with distance.
   float bevel=.58*dust.g+.27*veins.b;
   float blade=bevel*smoothstep(.21,.73,worn+.21*feature)-.49*dust.r;
   float key=smoothstep(.232,.646,lum+.116*blade-.075*feature+.066*(fan-.58));
   vec3 block=mix(vec3(.032,.079,.084),vec3(.952,.91,.765),key);
   float dark=field.a*ink*(.21+.48*mid);
   tint=mix(tint,block,dark);
   return tint;
 }
`
return {strokes,reserves,fields,texture,glsl}
})()
