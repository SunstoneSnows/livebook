/* A few small movements within the painted view. The caller owns the clock,
 * camera and canvas size. Coordinates are fractions of the original painting. */
window.PassAir = function PassAir(canvas){
  'use strict'
  const c=canvas.getContext('2d')
  if(!c)return {frame(){},clear(){}}
  const {sin,cos,min,max,floor,abs,PI}=Math,turn=PI*2
  const clamp=n=>min(1,max(0,n)),cycle=n=>n-floor(n)
  function ease(a,b,n){const v=clamp((n-a)/(b-a));return v*v*(3-2*v)}
  const keys=['qin','han','jin','tang','song','yuan','ming']
  let seed=20261212
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const rhythm=Array.from({length:180},()=>[rand(),rand(),rand(),rand()])
  // The washes have torn, translucent edges. Pre-paint them once; no blur
  // filter, pixel reads, full-screen gradient, or random reseeding during play.
  function wash(rgb,rough){
    const el=document.createElement('canvas')
    const n=96,g=el.getContext('2d')
    el.width=el.height=n
    const img=g.createImageData(n,n)
    for(let i=0;i<n*n;i++){
      const x=(i%n-48)/48,y=(floor(i/n)-48)/48
      const f=sin(x*6+y*7)+.57*cos(x*14-y*9)+.42*sin(17*x+19*y)+.33*(rand()-.5)
      const k=clamp(1-Math.hypot(x,y)+rough*f)
      img.data[i*4]=rgb[0];img.data[i*4+1]=rgb[1];img.data[i*4+2]=rgb[2]
      img.data[i*4+3]=255*k*k
    }
    g.putImageData(img,0,0)
    return el
  }
  const mist=wash([255,249,231],.116),sand=wash([255,201,127],.096)
  const flame=wash([255,170,65],0),flake=wash([244,250,255],.039)
  const petal=new Path2D('M0 1 Q-1.75 -.1 -.56 -1 L-.1 -.73 Q.61 -1.49 .79 -.56 Q1 -.01 0 1')
  const maple=new Path2D('M.03 .51 L-.76 .64 -.54 .31 -1 -.07 -.57 -.12 -.81 -.61 -.23 -.35 .01 -1.22 .24 -.3 .83 -.74 .66 -.18 1 -.14 .54 .24 .73 .51 .11 .51 .08 1.08 .01 1.08 Z')
  let width,height,rect,strength,clock,scale,wind,px,py
  let layer,depth,reference
  const fields=new Map()
  // Share the relief renderer's ray projection if the caller supplies that
  // camera data. A plain {x,y,w,h} rect works for the flat fallback too.
  function depthAt(u,v){
    const grid=window.passageSurvey,w=grid.width,h=grid.height
    const x=max(0,min(w-1,u*w-.5)),y=max(0,min(h-1,v*h-.5)),i=floor(y)*w+floor(x)
    const a=x%1,b=y%1
    const near=depth.charCodeAt(i),right=depth.charCodeAt(i+1)
    if(y===h-1||x===w-1)return 1/(.65+1.42*near/255)
    const low=depth.charCodeAt(i+w),last=depth.charCodeAt(i+w+1)
    return 1/(.65+1.42*((near*(1-a)+right*a)*(1-b)+(low*(1-a)+last*a)*b)/255)
  }
  function pin(u,v){
    if(depth){
      const z=depthAt(u,v),s=rect.push||0,k=(z-reference)/(reference*(z-s))
      const f=rect.focus,d=rect.drift
      u+=(d[0]-(u-f[0])*s)*k
      v+=(d[1]-(v-f[1])*s)*k
    }
    return [rect.x+u*rect.w,rect.y+v*rect.h]
  }
  function dab(img,x,y,w,h,a){
    if(a<.004||x+w*.5<0||y+h*.5<0||x-w*.5>width||y-h*.5>height)return
    c.globalAlpha=strength*a
    c.drawImage(img,x-w*.5,y-h*.5,w,h)
  }
  function coal(x,y,r,power=.26){
    const [u,v]=pin(x,y),p=clock*2.16+x*44,w=r*scale
    const beam=power*(.82+.11*sin(p)+.07*cos(p*3.67)+.06*sin(p*5.68))
    dab(flame,u,v,w,w*1.16,beam)
    dab(flame,u,v,w*.49,w*.73,beam*1.4)
  }
  function smoke(x,y,h,lean=.3,opacity=.16){
    const [u,v]=pin(x,y),r=h*rect.h
    if(u+r<0||u-r>width||v-r>height)return
    for(let j=0;j<10;j++){
      const f=cycle(clock*.197+j*.1+x*7),t=clock*1.46-f*6+x*97
      const drift=f*(lean*f+.09*sin(t)+wind*.12)+.033*sin(t*1.64)
      const d=r*(.2+.64*f)
      dab(mist,u+r*drift,v-f*r,d,d*.98,opacity*(1-f)*ease(0,.154,f))
    }
  }
  // Long horizontal eddies behind a ridge, or dust in the wake of the caravan.
  function veil(x,y,w,h,dust=false){
    const [u,v]=pin(x,y),a=w*rect.w,b=h*rect.h
    for(let j=0;j<5;j++){
      const phase=cycle(clock*(dust?.083:.031)+j*.2+x*3)
      const f=sin(PI*phase)
      dab(dust?sand:mist,u+a*(phase-.5),v+.23*b*sin(j+phase*7),a*.83,b*(.77+.36*f),(dust?.154:.11)*f)
    }
  }
  // Broken, tapered reflections stay in small patches of actual water.
  function glitter(x,y,w,h,power=.53,cool=false){
    const [u,v]=pin(x,y),a=w*rect.w,b=h*rect.h
    if(u+a<0||u-a>width||v+b<0||v-b>height)return
    const count=min(58,max(12,b*.44))
    const touch=abs(px-u)<a*1.43&&abs(py-v)<b*1.67
    c.fillStyle=cool?'#eefbff':'#fff2c1'
    for(let j=0;j<count;j++){
      const [r,q,l,k]=rhythm[j],p=clock*(1.55+k*1.52)+l*19
      const crest=sin(p+1.45*sin(4*q+clock*.93))*.5+.5
      if(crest<.28)continue
      const s=(2*q-1),row=v+b*s+scale*sin(p)*1.04
      let col=u+a*((r-.5)*1.92+.07*sin(p*.66))*(1-.57*s*s)
      const len=min(29,scale*(2+l*8))*crest*(1+.55*s)
      if(touch)col+=3.6*sin((row-py)*.43-clock*5)*max(0,1-abs(row-py)/62)
      c.globalAlpha=strength*power*crest*crest*(1-.86*s*s)
      c.beginPath()
      c.moveTo(col-len,row);c.lineTo(col+len*.11,row-.68*scale)
      c.lineTo(col+len,row+sin(j)*.77);c.lineTo(col-len*.3,row+.77*scale)
      c.fill()
    }
  }
  function ring(x,y,r,period,offset,light=.56){
    const [u,v]=pin(x,y),age=cycle(clock/period+offset)
    if(age>.76)return
    const size=r*scale*(.16+age)
    c.strokeStyle='#fff5db';c.lineWidth=.93*scale
    c.globalAlpha=strength*light*ease(0,.07,age)*ease(.76,.14,age)
    c.beginPath();c.ellipse(u,v,size,size*.22,0,.16,3.11);c.stroke()
    if(age>.17){
      c.globalAlpha*=.52*ease(.17,.28,age)
      c.beginPath();c.ellipse(u,v,size*.71,size*.136,0,2.35,5.8);c.stroke()
    }
  }
  // Each leaf turns about its stem in the same slow gust. Folds catch a
  // different colour on the reverse. Spawning follows the actual branches.
  function drift(x,y,w,h,count,red=false,small=1){
    const [u,v]=pin(x,y),a=rect.w*w,b=rect.h*h
    for(let j=0;j<count;j++){
      const [r,q,l,k]=rhythm[j+43]
      const f=cycle(clock*(.065+.065*q)+r+x*7)
      const flutter=clock*(1.76+q)+12*r
      const fall=v+b*f+7*scale*sin(flutter)
      let side=u+a*(l-.5)+b*f*(.223+.24*wind)+b*(.059*sin(6*f+q*9)+.036*sin(flutter*.64))
      const brush=clamp(1-Math.hypot(px-side,py-fall)/89)
      side+=brush*max(-11,min(11,(side-px)*.56))
      if(side<-20||side>width+20||fall<-20||fall>height+20)continue
      const angle=.47*sin(flutter*1.21)+r*turn+f*5.1,spin=sin(flutter*1.37)
      const length=(red?7.1:3.42)*scale*(.66+k*1.09)*small
      c.save()
      c.translate(side,fall);c.rotate(angle);c.scale(length*(.15+abs(spin)*.78),length)
      c.globalAlpha=strength*(.61+.28*l)*ease(0,.125,f)*ease(1,.76,f)
      c.fillStyle=red?(spin>.13?'#bc5527':'#80321d'):(spin>.24?'#ffddd0':'#d77976')
      c.fill(red?maple:petal)
      if(red){
        c.lineWidth=.08;c.strokeStyle='#efb16f';c.beginPath();c.moveTo(.04,.49);c.lineTo(0,-.75);c.stroke()
      }
      c.restore()
    }
  }
  function rain(){
    c.save()
    // The roof keeps the painting and brush dry. Only the view beyond them is wet.
    if(layer===3){
      c.beginPath()
      for(const [u,v] of [[.39,.01],[.915,0],[.924,.263],[.856,.283],[.81,.449],[.622,.444],[.524,.376],[.49,.189]])c.lineTo(...pin(u,v))
      c.clip()
    }
    c.strokeStyle='#f7efd7'
    for(let n=0;n<3;n++){
      c.globalAlpha=strength*(.14+n*.029)
      c.lineWidth=.61+n*.14
      c.beginPath()
      for(let j=n;j<168;j+=3){
        const [a,b,d,e]=rhythm[j]
        const f=cycle(b+clock*(.56+n*.37+e*.52))
        const x=cycle(a-f*.076+clock*.007)*width,y=f*(height+41)-35
        const length=scale*(7+n*6+d*13)
        c.moveTo(x,y);c.lineTo(x-length*(.077+.032*wind),y+length)
      }
      c.stroke()
    }
    c.restore()
    if(layer===1){
      glitter(.56,.923,.034,.07,.46)
      veil(.48,.34,.53,.12)
      for(let j=0;j<5;j++)ring(.66+.055*rhythm[j][0],.635+.11*rhythm[j][2],14,3.43+j*.43,.17*j,.38)
    }else if(layer===2){
      glitter(.737,.663,.04,.063,.49)
      for(let j=0;j<7;j++)ring(.417+.241*rhythm[j][1],.912+.076*rhythm[j][0],23,2.16+j*.3,j*.139)
    }else glitter(.847,.361,.023,.062,.48)
  }
  function snow(){
    // Melt the nearest few flakes into the lens, retain crisp flecks beyond.
    for(let j=0;j<131;j++){
      const [a,b,z,d]=rhythm[j],size=z*z*z
      const t=clock*(.73+d*.48)
      const h=cycle(b+clock*(.024+.104*size+d*.034)+.007*cos(t+17*a))
      const w=cycle(a+clock*(.008+.026*size)+.022*sin(4*b+t)+.017*wind*size)
      const x=w*(width+26)-13,y=h*(height+28)-14
      const cam=j%19===0
      const r=(cam?10+z*9:2.56+5.9*size)*scale
      dab(flake,x,y,r,r*(1.15+d*.23),(.64+.23*d+.07*sin(t+z*5))*(cam?.44:1))
    }
    if(layer===1){
      coal(.277,.577,86);coal(.721,.797,106);smoke(.197,.684,.11,.19)
      glitter(.794,.395,.019,.054,.49);veil(.676,.351,.36,.046)
    }else if(layer===2){
      glitter(.594,.529,.022,.085,.45,true)
      coal(.548,.651,58,.35);smoke(.551,.644,.082,.458)
      coal(.231,.214,64)
    }else{
      coal(.812,.706,153,.39);smoke(.812,.687,.162,.28,.19)
      glitter(.758,.418,.032,.099,.51,true)
    }
  }
  function scene(i){
    if(!layer){
      smoke(.154,.616,.087,-.42,.24);smoke(.644,.56,.078,.36,.13)
      veil(.378,.422,.286,.084);veil(.802,.233,.362,.086)
      glitter(.379,.786,.048,.114,.74)
      glitter(.356,.94,.06,.041,.54)
      glitter(.353,.61,.024,.063,.45)
      glitter(.797,.788,.064,.041,.36)
      drift(.136,.562,.146,.207,6,false,.69)
      return
    }
    if(i===0){
      if(layer===1){
        glitter(.382,.818,.058,.057,.65);glitter(.73,.933,.064,.035,.42,true)
        veil(.579,.316,.324,.119)
        smoke(.103,.538,.093,.56)
      }else if(layer===2){
        smoke(.804,.596,.297,.158,.136);glitter(.353,.852,.054,.089,.46)
        ring(.357,.907,36,5.82,.2);ring(.271,.873,21,4.07,.34)
      }else{
        glitter(.167,.573,.039,.024,.48)
        dab(flame,...pin(.734,.456),scale*187,scale*275,.062+.035*sin(clock*1.8))
      }
    }else if(i===1){
      if(layer===1){
        veil(.74,.72,.364,.087,true);veil(.731,.348,.472,.087,true)
        glitter(.362,.785,.025,.038,.48,true)
      }else if(layer===2)veil(.64,.574,.307,.113,true)
      else veil(.791,.698,.452,.202,true)
    }else if(i===2){
      if(layer===1){
        drift(.138,.044,.24,.698,17);drift(.712,.315,.328,.514,12)
        glitter(.804,.855,.094,.055,.44);veil(.48,.309,.279,.117)
      }else if(layer===2){
        drift(.223,.017,.448,.92,18)
        glitter(.206,.71,.075,.127,.57,true)
      }else{
        drift(.306,.046,.134,.482,4,false,.9)
        ring(.468,.657,39,6.27,.35,.62)
        glitter(.462,.657,.045,.007,.62,true)
      }
    }else if(i===3){
      if(layer===1){
        drift(.109,.05,.16,.749,5,true,.74)
        glitter(.268,.504,.043,.123,.76);glitter(.291,.819,.044,.094,.69)
        coal(.846,.313,124)
      }else if(layer===2){
        coal(.176,.339,172,.24)
        glitter(.754,.564,.036,.136,.66,true);glitter(.62,.618,.014,.047,.81)
        drift(.345,.062,.452,.816,6,true)
      }else{
        coal(.264,.602,196);glitter(.756,.39,.044,.11,.63,true)
        drift(.727,.005,.085,.621,2,true,.77)
      }
    }else if(i===4){
      if(layer===1){
        glitter(.567,.512,.051,.066,.73);glitter(.492,.908,.101,.056,.64)
        smoke(.341,.315,.11,.48,.12);coal(.881,.294,102)
      }else if(layer===2){
        smoke(.971,.385,.274,-.36,.248);smoke(.939,.389,.217,-.24,.163)
        glitter(.589,.473,.043,.039,.67)
      }else{
        glitter(.897,.905,.089,.057,.76)
        glitter(.592,.883,.042,.032,.68,true)
      }
    }else if(i===5)rain()
    else if(i===6)snow()
  }
  function clear(){c.clearRect(0,0,canvas.width,canvas.height)}
  function frame(i,q,t,rects,x,y){
    clear()
    if(q>=3.15||!rects)return
    width=canvas.width;height=canvas.height
    if(!width||!height)return
    clock=t;px=x??-999;py=y??-999
    wind=.66*sin(.568*t)+.314*cos(1.24*t)
    c.save()
    for(layer=0;layer<=3;layer++){
      rect=rects[layer]
      if(!rect||!rect.w||!rect.h)continue
      strength=ease(layer-.656,layer-.16,q)*(layer===3?ease(3.15,3.005,q):ease(layer+.678,layer+.169,q))
      if(strength<.005)continue
      scale=max(.65,min(1.87,rect.h/842))
      const key=layer?keys[i]+'-'+['','view','lane','near'][layer]:'scroll'
      const raw=window.passageSurvey?.grid?.[key]
      depth=null
      if(raw&&rect.focus&&rect.drift){
        if(!fields.has(key))fields.set(key,atob(raw))
        depth=fields.get(key)
        reference=depthAt(...rect.focus)
      }
      scene(i)
    }
    c.restore()
  }
  return {frame,clear}
}
