const containers=[
  [166,370,148,55],[140,152,61,132],[276,168,145,56],
  [380,309,60,132],[507,132,58,110],[525,306,152,56],[678,202,70,54]
]

export class Harbor {
  x=70
  y=450
  hp=4
  time=60
  cargo=0
  score=0
  hold=0
  cooldown=0
  shield=0
  angle=-Math.PI/2
  loot=[[70,216,100],[338,115,200],[297,285,400],[509,434,500],[718,405,300]]
  drones=[[92,140],[355,266],[463,423],[621,160],[702,323]].map(([x,y])=>({x,y,hp:3,home:x}))
  effects=[]

  move(p,dx,dy,r) {
    const clear=(x,y)=>x>26+r && x<774-r && y>36+r && y<492-r &&
      !containers.some(([a,b,w,h])=>x>a-r && x<a+w+r && y>b-r && y<b+h+r)
    if(clear(p.x+dx,p.y)) p.x+=dx
    if(clear(p.x,p.y+dy)) p.y+=dy
  }
  tick(dt,k) {
    if(this.end) return
    const dx=k.dx||Number(!!k.right)-Number(!!k.left)
    const dy=k.dy||Number(!!k.down)-Number(!!k.up)
    if(!this.started && !dx && !dy && !k.fire) return
    this.started=true
    this.time=Math.max(0,this.time-dt)
    this.shield-=dt
    this.cooldown-=dt
    this.effects=this.effects.filter(e=>(e.life-=dt)>0)
    if(!this.time) {this.end='撤离超时';return}
    const speed=200*dt/Math.max(1,Math.hypot(dx,dy))
    this.move(this,dx*speed,dy*speed,13)
    if(dx || dy) this.angle=Math.atan2(dy,dx)
    const dist=(x,y)=>Math.hypot(x-this.x,y-this.y)
    this.loot=this.loot.filter(([x,y,value])=>{
      if(dist(x,y)>29) return true
      this.cargo+=value
      this.effects.push({x,y,text:'+'+value,life:.8})
      return false
    })
    let target, nearest=195
    for(const d of this.drones) {
      const range=dist(d.x,d.y)
      if(range<24 && this.shield<=0) {
        this.hp--
        this.shield=1
        if(!this.hp) {this.end='信号丢失';return}
      }
      if(range<nearest) {target=d;nearest=range}
      if(range<210 && range>18) {
        const v=dt*78/range
        this.move(d,(this.x-d.x)*v,(this.y-d.y)*v,12)
      } else if(range>=210) {
        this.move(d,Math.sign(d.home+46*Math.sin(this.time*1.6)-d.x)*dt*58,0,12)
      }
    }
    if(target && k.fire) {
      this.angle=Math.atan2(target.y-this.y,target.x-this.x)
      if(this.cooldown<=0) {
        this.cooldown=.22
        this.effects.push({x:target.x,y:target.y,life:.12})
        if(!--target.hp) {
          this.drones=this.drones.filter(d=>d!==target)
          this.effects.push({x:target.x,y:target.y,text:'✧',life:.4})
        }
      }
    }
    this.inside=dist(730,100)<41
    this.hold=this.inside && this.cargo?this.hold+dt:0
    if(this.hold>=2) {
      this.score=this.cargo
      this.end='撤离成功'
    }
  }

  draw(c) {
    const box=(x,y,w,h,color)=>{
      c.fillStyle=color
      c.fillRect(x,y,w,h)
    }
    const ring=(x,y,r,color,width=0,part=1)=>{
      c.beginPath()
      c.arc(x,y,r,-Math.PI/2,Math.PI*(2*part-.5))
      if(width) {c.lineWidth=width;c.strokeStyle=color;c.stroke()}
      else {c.fillStyle=color;c.fill()}
    }
    const glow=(x,y,r,color)=>{
      const light=c.createRadialGradient(x,y,0,x,y,r)
      light.addColorStop(0,color)
      light.addColorStop(1,color.slice(0,7)+'00')
      box(x-r,y-r,r*2,r*2,light)
    }
    const label=(text,x,y,color,size=16)=>{
      c.font='bold '+size+'px monospace'
      c.fillStyle=color
      c.textAlign='center'
      c.fillText(text,x,y)
    }
    const gold='#ffce62',green='#64ffc0',red='#ff6653',blue='#7ce9ff',black='#091921'
    const t=60-this.time
    box(0,0,800,520,'#09242f')
    for(let i=0;i<500;i++) box((i*73+t*12)%830-30,i*197%520,6+i%24,2,'#64c2cf30')
    box(18,28,764,472,'#5f7172')
    box(24,34,752,460,'#283c42')
    for(let i=0;i<13;i++) for(let j=0;j<8;j++) {
      box(25+i*58,35+j*57,57,56,(i*17+j*3)%5?'#374b50':'#3d5155')
      box(29+i*58,39+j*57,2,2,'#192e34')
    }
    for(let i=0;i<23;i++) {
      box(32+i*33,31,17,5,'#d7ae63')
      box(32+i*33,490,17,5,'#d7ae63')
      box(32+i*33,255,16,2,'#a5b7ac55')
    }
    for(const x of [32,768]) for(const y of [45,260,482]) {
      box(x-4,y-10,8,20,'#fff2c0')
      glow(x,y,80,'#ffe49370')
    }
    label('01',230,339,'#b6c9ba33',60)
    label('02',617,427,'#b6c9ba33',60)
    for(const [i,[x,y,w,h]] of containers.entries()) {
      box(x+9,y+15,w+4,h,'#04141888')
      box(x,y,w,h,black)
      box(x+2,y-6,w-4,h,i%3?'#426470':'#9d5239')
      for(let n=9;n<Math.max(w,h)-4;n+=10) {
        if(w>h) box(x+n,y,4,h-13,'#081e2955')
        else box(x+8,y+n-7,w-16,4,'#081e2955')
      }
      box(x+2,y-6,w-4,3,'#ffffff44')
      box(x+6,y+h-16,14,5,'#eedbb8')
      box(x+w-13,y-2,7,6,'#0a20288c')
    }
    const fog=c.createRadialGradient(this.x,this.y,40,this.x,this.y,540)
    fog.addColorStop(0,'#87deff10')
    fog.addColorStop(1,'#05131f77')
    box(0,0,800,520,fog)
    glow(730,100,84,'#1cff9988')
    ring(730,100,41,green,2)
    ring(730,100,35,green,5,this.hold/2)
    label(this.hold?(2-this.hold).toFixed(1)+'s':'撤离',730,107,green,20)
    if(this.inside) ring(730,100,46,green,3)
    for(const [x,y,value] of this.loot) {
      glow(x,y,42+4*Math.sin(t*4),'#ffbd3066')
      box(x-16,y-12,32,28,black)
      box(x-15,y-13,30,24,gold)
      box(x-12,y-10,24,18,'#885827')
      box(x-14,y-3,28,4,gold)
      box(x-3,y-7,6,12,gold)
      box(x-19,y+16,38,17,'#122025cc')
      label(value,x,y+30,gold,15)
    }
    for(const {x,y,hp} of this.drones) {
      glow(x,y,36,'#ff3f3666')
      ring(x,y,16,black)
      ring(x,y,13,red,3,hp/3)
      for(const a of [-10,10]) for(const b of [-10,10]) {
        ring(x+a,y+b,6,black)
        ring(x+a,y+b,4,red,2)
      }
      ring(x,y,6,red)
      ring(x,y,3,'#ffefd4')
    }
    c.save()
    c.translate(this.x,this.y)
    c.rotate(this.angle)
    const beam=c.createLinearGradient(0,0,140,0)
    beam.addColorStop(0,'#b0f8ff66')
    beam.addColorStop(1,'#b0f8ff00')
    c.fillStyle=beam
    c.beginPath()
    c.moveTo(0,0)
    c.arc(0,0,140,-.46,.46)
    c.fill()
    ring(0,0,22,this.shield>0?red:blue,2)
    ring(0,0,16,black)
    box(-8,-15,15,30,'#648893')
    box(7,-4,20,8,blue)
    ring(0,0,12,'#e7f7ee')
    box(3,-8,7,16,'#163745')
    box(6,-6,3,12,blue)
    c.restore()
    for(const e of this.effects) {
      if(e.text) label(e.text,e.x,e.y-40+e.life*30,gold,28)
      else {
        c.beginPath()
        c.moveTo(this.x,this.y)
        c.lineTo(e.x,e.y)
        c.strokeStyle=blue
        c.lineWidth=4
        c.stroke()
        ring(e.x,e.y,23-e.life*110,'#ffffff',2)
      }
    }
  }
}
