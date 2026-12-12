export class CloudJump {
  phase='ready'
  score=0
  time=0
  power=0
  x=140
  y=360
  camera=0
  pads=[{x:140,r:76},{x:380,r:64}]

  press() {
    if(this.phase==='ready') this.phase='charging'
  }
  release() {
    if(this.phase!=='charging') return
    this.phase='flying'
    this.vx=this.power*400/.7
    this.vy=-560
    this.power=0
  }
  tick(dt) {
    if(this.end) return
    this.time+=dt
    this.camera+=(this.pads.at(-2).x-140-this.camera)*Math.min(1,dt*9)
    if(this.phase==='charging') this.power=Math.min(1,this.power+dt)
    if(this.phase!=='flying') return
    this.x+=this.vx*dt
    const before=this.y
    this.y+=this.vy*dt+800*dt*dt
    this.vy+=1600*dt
    if(before<360 && this.y>=360-1e-7 && this.vy>0) {
      const target=this.pads.at(-1), miss=Math.abs(this.x-target.x)
      if(miss<=target.r) {
        const center=miss<=14
        this.score+=center?2:1
        this.bonus=center?'正中 +2':'+1'
        this.landed=this.time
        this.pads.push({x:target.x+175+Math.random()*155,r:Math.max(40,64-this.score)})
        if(this.pads.length>3) this.pads.shift()
      } else if(Math.abs(this.x-this.pads.at(-2).x)>this.pads.at(-2).r) return
      this.y=360
      this.phase='ready'
    }
    if(this.y>610) this.end='落入云海'
  }

  draw(c) {
    const oval=(x,y,w,h,color)=>{
      c.fillStyle=color
      c.beginPath()
      c.ellipse(x,y,w,h,0,0,Math.PI*2)
      c.fill()
    }
    const sky=c.createLinearGradient(0,0,0,540)
    sky.addColorStop(0,'#163d4c')
    sky.addColorStop(.55,'#8cbab0')
    sky.addColorStop(1,'#ffdbad')
    c.fillStyle=sky
    c.fillRect(0,0,640,540)
    c.shadowBlur=50
    c.shadowColor='#ffeac2'
    oval(467,117,57,57,'#ffebc3')
    c.shadowBlur=0
    for(let layer=1;layer<=3;layer++) {
      c.fillStyle=['','#54868b','#37676e','#214e57'][layer]
      c.beginPath()
      c.moveTo(0,540)
      for(let x=0;x<=640;x+=2) {
        const t=x+this.camera*layer*.13+layer*143
        c.lineTo(x,172+layer*78+56*Math.sin(t*.018)+25*Math.cos(t*.039)+6*Math.sin(t*.19))
      }
      c.lineTo(640,540)
      c.fill()
      for(let i=0;i<14;i++) oval((i*137+this.time*5)%900-130,228+layer*78+14*Math.sin(i),125,12,'#d6f1dd24')
    }
    c.save()
    c.translate(-this.camera,0)
    for(const {x,r} of this.pads) {
      const rock=c.createLinearGradient(x-r,0,x+r,0)
      rock.addColorStop(0,'#18434a')
      rock.addColorStop(.6,'#387568')
      rock.addColorStop(1,'#102e39')
      c.fillStyle=rock
      c.beginPath()
      c.moveTo(x-r,360)
      c.lineTo(x-r*.7,430)
      c.lineTo(x-r*.15,466)
      c.lineTo(x+r*.7,418)
      c.lineTo(x+r,360)
      c.fill()
      oval(x,369,r,20,'#c39854')
      oval(x,364,r,20,'#20594f')
      oval(x,360,r,20,'#9de0bc')
      oval(x,359,r-5,17,'#509584')
      oval(x,359,16,7,'#ffdb80')
      oval(x,358,10,4,'#bc582c')
    }
    c.translate(this.x,this.y)
    if(this.time-this.landed<.8) {
      c.fillStyle='#fff0b6'
      c.font='bold 26px sans-serif'
      c.fillText(this.bonus,-32,-92-(this.time-this.landed)*34)
    }
    c.scale(1+this.power*.22,1-this.power*.36)
    oval(-20,-15,10,10,'#fff3de')
    oval(0,-18,21,20,'#ffead0')
    oval(0,-31,23,6,'#de583e')
    for(const x of [-8,8]) {
      oval(x,-57,7,22,'#fffaea')
      oval(x,-58,3,16,'#f4ad92')
    }
    oval(3,-44,22,18,'#fff9e8')
    oval(15,-47,3,4,'#19353a')
    oval(10,-40,4,2,'#ffac8d')
    oval(9,-4,12,5,'#fff8ed')
    c.restore()
    c.fillStyle='#0d303a'
    c.fillRect(120,495,400,10)
    c.fillStyle='#ffce71'
    c.fillRect(120,495,400*this.power,10)
    c.fillStyle='#fff4cf'
    if(this.phase!=='flying') c.fillRect(119+this.pads.at(-1).x-this.x,489,3,22)
  }
}
