// A seeded, layered landscape painted only when the viewport changes.
export function landscape() {
  const canvas=document.querySelector('#landscape'), ctx=canvas.getContext('2d')
  const w=innerWidth,h=innerHeight, scale=Math.min(devicePixelRatio,2)
  canvas.width=w*scale;canvas.height=h*scale
  ctx.scale(scale,scale)
  let seed=9281
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const sky=ctx.createLinearGradient(0,0,0,h)
  ;['#092426','#244747','#608079','#94a28a','#254948','#092524'].forEach((c,i)=>sky.addColorStop(i/5,c))
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h)
  const mx=w*.112,my=h*.245,r=Math.min(w*.042,h*.066)
  const glow=ctx.createRadialGradient(mx,my,0,mx,my,4*r)
  glow.addColorStop(0,'#ffdf9788');glow.addColorStop(1,'#ffe8af00')
  ctx.fillStyle=glow;ctx.fillRect(0,0,w,h)
  ctx.fillStyle='#fbe6b6';ctx.beginPath();ctx.arc(mx,my,r,0,Math.PI*2);ctx.fill()
  for(let i=0;i<210;i++){
    ctx.fillStyle='rgba(255,235,180,'+rand()*.62+')'
    ctx.fillRect(rand()*w,rand()*h*.36,rand()*1.6,1.1)
  }
  for(let i=0;i<90;i++){
    const x=rand()*w,y=h*(.25+rand()*.5)
    const mist=ctx.createLinearGradient(x-w*.18,0,x+w*.18,0)
    mist.addColorStop(0,'#f5deac00');mist.addColorStop(.5,'#f5deac10');mist.addColorStop(1,'#f5deac00')
    ctx.fillStyle=mist; ctx.fillRect(x-w*.18,y,w*.36,rand()*4)
  }
  function pine(x,y,size,color) {
    ctx.fillStyle=color
    ctx.fillRect(x-size*.02,y-size,size*.04,size+2)
    for(let j=0;j<10;j++){
      const t=j/12, width=(.05+t*.27)*size*(.6+rand()*.55)
      const top=y-size+size*t
      ctx.beginPath();ctx.moveTo(x,top-size*.07)
      for(let k=-5;k<=5;k++)ctx.lineTo(x+width*k/5,top+size*(.04+rand()*.08)+Math.abs(k)*width*.08)
      ctx.closePath();ctx.fill()
    }
  }
  const layers=[
    ['#496b6566','#98a18d',.37,.15],['#345655bb','#74938a',.46,.16],
    ['#224846','#567671',.57,.15],['#143937','#466866',.69,.1],
    ['#0d302e','#234946',.80,.13],['#072522','#071f20',.95,.12]]
  layers.forEach(([top,bottom,y,amplitude],i)=>{
    const phase=rand()*10
    const ridge=x=>h*(y+amplitude*(Math.sin(x*.011+phase)*.49+Math.cos(x*.019-i)*.23+Math.sin(x*.039+phase)*.13+Math.sin(x*.064)*.062+Math.cos(x*.135+i)*.035+Math.sin(x*.35)*.018)+.045*Math.sin(x/w*Math.PI))
    const g=ctx.createLinearGradient(0,h*(y-amplitude*.6),0,h*(y+.16))
    g.addColorStop(0,top);g.addColorStop(1,bottom)
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,h)
    for(let x=0;x<=w;x++)ctx.lineTo(x,ridge(x)+rand()*2)
    ctx.lineTo(w,h);ctx.fill()
    if(i>=2) for(let x=0;x<w;x+=1+rand()*i*1.6) pine(x,ridge(x)+4,3+rand()*i*i*.97,top)
    if(i===3) {
      const x=w*.927,base=ridge(x)+4,u=Math.min(w/1300,h/820)
      ctx.save();ctx.translate(x,base);ctx.scale(u,u)
      for(let j=0;j<5;j++){
        const t=-j*19,wide=20-j*2.4
        ctx.fillStyle=top;ctx.fillRect(-wide/2,t-21,wide,34)
        ctx.beginPath();ctx.moveTo(0,t-35)
        ctx.quadraticCurveTo(-wide,t-18,-wide*1.65,t-24)
        ctx.lineTo(-wide*1.2,t-17);ctx.lineTo(wide*1.2,t-17)
        ctx.lineTo(wide*1.65,t-24);ctx.quadraticCurveTo(wide,t-18,0,t-35);ctx.fill()
        ctx.fillStyle='#f8c578';ctx.fillRect(-1.6,t-13,3.2,5)
      }
      ctx.fillStyle=top;ctx.fillRect(-1,-127,2,22);ctx.restore()
    }
  })
  for (let i=0;i<6;i++){
    const x=mx+r*(.36+i*.33), y=my+r*(.76+Math.sin(i)*.29-i*.095)
    ctx.strokeStyle='#163031';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x-7,y-3);ctx.quadraticCurveTo(x-1,y-2,x,y+2);ctx.quadraticCurveTo(x+3,y-4,x+8,y-4);ctx.stroke()
  }
  for(let i=0;i<18;i++) pine(rand()<.5?rand()*w*.09:w-rand()*w*.09,h+15,h*(.07+rand()*.26),'#061e1f')
}
