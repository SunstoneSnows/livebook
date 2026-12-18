'use strict'
// A small flock passes the sun. The wrist trails the shoulder through each
// stroke. Once level, the wings lock into a glide for a few seconds.
const inkFlight=(()=>{
  const flock=[[0,0,1,0],[-.045,.036,.87,1.47],[-.089,.071,.72,2.78],[-.054,-.027,.78,4.21],[-.13,.073,.59,3.79]]
  function crane(c,t,x,y,size,opacity){
    const tau=t*1.04,stroke=5.9*t
    const power=clamp(.74+1.36*Math.sin(tau),0,1)
    const elbow=power*Math.sin(stroke)*.89+.18,tip=power*Math.sin(stroke-.72)*1.01+.18
    const ink='#2d3533',dark='#182c2d',warm='#fffbed'
    c.save();c.translate(x,y-elbow*size*.68);c.scale(size,size)
    c.globalAlpha=opacity;c.rotate(-.04+power*.023*Math.sin(stroke+.26))
    c.lineJoin='round';c.lineCap='round'
    function wing(side){
      const u=side,ex=1+4.2*u,ey=-6*elbow-u*1.85
      const wx=ex+3.5*u,wy=ey-6*tip-1.6*u
      c.fillStyle=u<0?'#e0d9c6':warm;c.lineWidth=.34;c.strokeStyle=ink
      c.beginPath();c.moveTo(2,0);c.quadraticCurveTo(ex+1,ey*.73,ex+.6,ey);c.lineTo(wx,wy)
      c.lineTo(wx-3.5,wy+.4);c.quadraticCurveTo(ex-3.1,ey,ex-4,ey+1)
      c.quadraticCurveTo(-3,1,-3.8,.4);c.closePath();c.fill();c.stroke()
      c.fillStyle=dark
      for(let j=0;j<6;j++){
        const fx=wx-.81*j-2.3+.37*j,fy=wy-3.3*tip+1.31*j*tip
        c.beginPath();c.moveTo(ex-2,ey+.35)
        c.quadraticCurveTo(wx-1-.54*j,wy-1.7*tip,fx,fy)
        c.quadraticCurveTo(wx-3-.65*j,wy,ex-3.4,ey+1.4);c.fill()
      }
    }
    wing(1)
    c.lineWidth=.53;c.strokeStyle=dark
    for(let j of [0,1]){
      c.beginPath();c.moveTo(-2,.4);c.lineTo(-13,1.75+j*.76);c.lineTo(-15,1.78+j*.83);c.stroke()
    }
    c.fillStyle=warm;c.strokeStyle=ink;c.lineWidth=.39
    c.beginPath();c.moveTo(-7,.75);c.quadraticCurveTo(-3,-2.5,3,-1)
    c.bezierCurveTo(7,-.58,9,-2.6,12,-1.96);c.lineTo(12,-1.25)
    c.bezierCurveTo(8,-1.5,5,.67,2,1.16);c.quadraticCurveTo(-2,2,-7,.75);c.fill();c.stroke()
    c.strokeStyle=ink;c.lineWidth=.78;c.beginPath();c.moveTo(5,.28);c.quadraticCurveTo(9,-1.8,12,-1.53);c.lineTo(14.8,-1.6);c.stroke()
    c.fillStyle='#b0341c';c.beginPath();c.ellipse(11.51,-2.03,1.13,.49,0,0,6.3);c.fill()
    wing(-1);c.restore()
  }
  return function(c,t,g){
    const {px,py,pw,ph,w,h,low}=g
    const flight=((t+15.8)%44)/44,lead=flight*1.31-.09
    const rise=.276+.06*Math.cos(lead*7)-.014*Math.sin(t*.74)
    for(const [dx,dy,scale,phase] of flock){
      let x=px+pw*(lead+dx),y=py+ph*(rise+dy+.012*Math.sin(t*.5+phase))
      if(x<-85||x>w+85||y<52||y>h)continue
      let alpha=clamp((x/w-.292)*8+(y/h-.28)*4,0,1)*clamp(1-1.83*low,0,1)
      if(w<780&&x<w*.76&&y<h*.3)alpha*=clamp((y/h-.26)*26,0,1)
      if(alpha)crane(c,t+phase,x,y,clamp(pw/1450,.67,2.25)*scale,alpha*.89)
    }
    c.globalAlpha=1
  }
})()
