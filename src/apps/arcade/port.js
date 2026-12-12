export class StarPort {
  x=80
  floor=376
  y=this.floor
  vy=0
  facing=1
  hp=3
  shield=0
  score=0
  time=0
  cooldown=0
  shots=[]
  platforms=[210,590,960,1330,1720,2110,2490,2860].map((x,i)=>({x,y:i%3===1?276:304}))
  boss={x:3350,y:327,hp:40,delay:.6}
  foes=[445,805,1170,1530,1930,2310,2690,3070].map(x=>({x,y:350,hp:2,delay:.9})).concat(this.boss)

  press() {
    if(this.vy===0) this.vy=-620
  }
  hit() {
    if(this.shield>0) return
    this.shield=1.35
    if(--this.hp===0) this.end='护盾耗尽'
  }
  tick(dt,keys) {
    if(this.end) return
    this.time+=dt
    this.shield-=dt
    this.cooldown-=dt
    const dir=Number(!!keys.right)-Number(!!keys.left)
    if(dir) this.facing=dir
    this.x=Math.max(24,Math.min(3280,this.x+dir*265*dt))
    const last=this.y
    this.vy+=1550*dt
    this.y+=this.vy*dt
    for(const p of this.platforms) {
      if(this.x>=p.x && this.x<=p.x+155 && last<=p.y && this.y>=p.y) {
        this.y=p.y
        this.vy=0
      }
    }
    if(this.y>=this.floor) {this.y=this.floor;this.vy=0}
    if(keys.fire && this.cooldown<=0) {
      this.shots.push({x:this.x+this.facing*20,y:this.y-25,v:this.facing*670})
      this.cooldown=.14
    }
    for(const f of this.foes) {
      const boss=f===this.boss
      const dx=this.x-f.x
      if(Math.abs(dx)>565) continue
      if(!boss) f.y=345+Math.sin(this.time*3+f.x)*9
      if(Math.abs(dx)<(boss?55:30) && Math.abs(this.y-24-f.y)<(boss?58:35)) this.hit()
      f.delay-=dt
      if(f.delay<=0) {
        this.shots.push({x:f.x,y:boss?348:f.y,v:Math.sign(dx||-1)*(boss?335:230),enemy:true})
        f.delay=boss ? .95 : 2.2
      }
    }
    this.shots=this.shots.filter(s=>{
      s.x+=dt*s.v
      if(Math.abs(s.x-this.x)>820) return false
      if(s.enemy) {
        if(Math.abs(s.x-this.x)<18 && Math.abs(s.y-this.y+24)<26) {
          this.hit()
          return false
        }
        return true
      }
      const target=this.foes.find(f=>f.hp && Math.abs(this.x-f.x)<565 && Math.abs(s.x-f.x)<(f===this.boss?48:23) && Math.abs(s.y-f.y)<(f===this.boss?48:19))
      if(!target) return true
      if(--target.hp===0) {
        this.score+=target===this.boss?500:100
        if(target===this.boss && this.hp) this.end='星港已解放'
      }
      return false
    })
    this.foes=this.foes.filter(f=>f.hp)
  }

  draw(c) {
    const box=(x,y,w,h,color)=>{
      c.fillStyle=color
      c.fillRect(Math.round(x),Math.round(y),w,h)
    }
    const cam=Math.max(0,Math.min(2680,this.x-220))
    const sky=c.createLinearGradient(0,0,0,390)
    sky.addColorStop(0,'#141630')
    sky.addColorStop(.56,'#804075')
    sky.addColorStop(1,'#f99065')
    box(0,0,800,450,sky)
    for(let i=0;i<85;i++) box(i*379%800,i*i*53%214,2,2,'#ffeddb99')
    for(let i=-64;i<64;i+=4) {
      const w=Math.round(Math.sqrt(4096-i*i))
      box(543-w,155+i,2*w,i>0?2:4,'#ffc583')
    }
    for(let layer=1;layer<=2;layer++) {
      for(let i=0;i<22;i++) {
        const x=i*47-(cam*layer*.16)%1000
        const left=x< -65?x+1000:x
        const y=160+layer*54+Math.sin(i*17+layer)*64
        box(left,y,46,400-y,layer===1?'#48305c':'#252348')
        box(left+12,y-20,3,20,'#332445')
        box(left+12,y-22,3,3,'#ff9474')
        for(let j=0;j<5;j++) box(left+7,y+9+j*13,18,3,j%2?'#f9977966':'#6ddff066')
      }
    }
    c.save()
    c.translate(-Math.round(cam),0)
    const cyan='#79fff2', dark='#101930', coral='#ff5862'
    box(0,376,3480,74,dark)
    for(let x=0;x<3480;x+=80) {
      box(x,376,78,5,cyan)
      box(x,384,76,18,'#344968')
      box(x+6,388,38,4,'#6683a1')
      box(x+15,407,54,43,'#1d2d49')
      box(x+24,420,13,4,'#fcb666')
    }
    for(const {x,y} of this.platforms) {
      box(x,y,155,15,dark)
      box(x,y,155,4,'#ffe398')
      for(let j=0;j<7;j++) box(x+6+j*22,y+7,12,4,'#da7148')
    }
    for(const f of this.foes) {
      c.save()
      c.translate(Math.round(f.x),Math.round(f.y))
      if(f===this.boss) {
        box(-48,-68,96,6,dark)
        box(-48,-68,2.4*f.hp,6,coral)
        c.scale(2,2)
      }
      box(-23,-10,46,21,dark)
      box(-15,-16,30,31,'#b84263')
      box(-11,-13,22,23,'#522447')
      box(-7,-7,14,12,coral)
      box(-5,-5,7,6,'#fff6b1')
      for(const side of [-1,1]) {
        box(side*21-4,-18,8,29,'#ed735e')
        box(side*21-3,13,6,4+Math.floor(4*Math.sin(this.time*30)),'#ffc67e')
      }
      c.restore()
    }
    c.save()
    c.translate(Math.round(this.x),Math.round(this.y))
    c.scale(this.facing,1)
    if(this.shield>0 && Math.floor(this.time*12)%2) c.globalAlpha=.38
    const stride=this.vy?6:Math.round(Math.sin(this.x*.09)*6)
    box(-11-stride,-13,10,13,'#497d98')
    box(3+stride,-13,10,13,'#a3dae0')
    box(-12,-32,24,22,'#307895')
    box(-17,-47,32,18,'#f5ead1')
    box(-12,-52,20,6,'#fff')
    box(-6,-44,24,11,dark)
    box(6,-41,10,4,cyan)
    box(-16,-31,27,5,'#ff985b')
    box(-30,-28,16,5,'#ff7045')
    box(3,-29,25,9,'#b8d4e4')
    box(20,-28,8,6,cyan)
    c.restore()
    for(const s of this.shots) {
      box(s.x-7,s.y-5,14,10,s.enemy?coral:cyan)
      box(s.x-4,s.y-2,8,4,'#fffac5')
    }
    c.restore()
    for(let i=0;i<3;i++) box(24+i*37,25,31,11,i<this.hp?cyan:'#484463')
    box(562,27,210,6,'#494364')
    box(562,27,210*this.x/3350,6,'#ffb760')
    c.fillStyle='#fff0d0'
    c.font='bold 16px monospace'
    c.fillText(this.x>2785?'BOSS':'01 / 星港',462,36)
  }
}
