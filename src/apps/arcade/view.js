import {Harbor} from './harbor.js'
import {CloudJump} from './jump.js'
import {StarPort} from './port.js'

export function showArcade(route,app,dialog,tone) {
  const jump=route==='jump', harbor=route==='harbor'
  const title=harbor?'雾港撤离':jump?'云间跃':'星港突围'
  const rules=harbor?'首次移动或发射后开始 60 秒倒计时。用 WASD、方向键或拖动画面移动。靠近金箱自动拾取，按住空格或脉冲键攻击附近的巡逻机。带物资进入绿色撤离区并停留 2 秒才计分。超时或护盾耗尽将失去本局物资。':jump?'按住画面或空格蓄力，松开起跳。金条到达白线时松手，落在中心得 2 分，落在平台其他位置得 1 分。':
    '左右方向键或 A、D 移动，空格跳跃，按住 J 连射。跳过红色光弹，击败星港守卫。左上角显示护盾，右上角显示进度。'
  document.title=title+' | 91games'
  document.body.className='playing arcade '+route
  app.innerHTML=`<section class="cabinet">
    <div class="scorebar"><h1>${title}</h1><span id="score" role="status"></span><button id="pause">暂停</button></div>
    ${harbor?`<div class="telemetry"><span>护盾 <b id="health"></b></span><span id="clock"></span><span>物资 <b id="cargo"></b></span></div>`:''}
    <div class="stage">
      <canvas width="${jump?640:800}" height="${jump?540:harbor?520:450}" aria-label="${title}"></canvas>
      ${harbor?'<div class="stick" hidden><i></i></div>':''}
      <div class="finish" hidden><h2></h2><button class="primary"></button></div>
    </div>
    ${harbor?`<div class="mission"><div><strong id="task"></strong>
      <small>拖动或 WASD 移动 · 长按脉冲或空格</small></div>
      <button data-key="fire">脉冲</button></div>`:jump?'<p>按住画面或空格蓄力 · 金条到白线时松手</p>':`
      <div class="pad"><button data-key="left" aria-label="左移">◀</button><button data-key="right" aria-label="右移">▶</button>
      <button data-key="jump">跳跃</button><button data-key="fire" class="primary">射击</button></div>
      <p>← → 移动 · 空格跳跃 · 按住 J 连射 · 击败星港守卫</p>`}
    </section>`
  const canvas=app.querySelector('canvas'), c=canvas.getContext('2d')
  const score=app.querySelector('#score'), pause=app.querySelector('#pause')
  const finish=app.querySelector('.finish'), resume=finish.querySelector('button')
  const key='91games.'+route+'.best'
  const create=()=>harbor?new Harbor():jump?new CloudJump():new StarPort()
  let game=create(), best=0, paused=false, keys={}, last=performance.now(), elapsed=0
  try {best=Number(localStorage.getItem(key))||0} catch {}
  function overlay() {
    keys={}
    pointer=null
    if(harbor) stick.hidden=true
    if(game.phase==='charging') {game.phase='ready';game.power=0}
    finish.hidden=!(paused || game.end)
    finish.querySelector('h2').textContent=game.end||'已暂停'
    resume.textContent=game.end?'再玩一局':'继续游戏'
    pause.disabled=!!game.end
    pause.textContent=paused?'继续':'暂停'
  }
  pause.onclick=()=>{paused=!paused;overlay()}
  resume.onclick=()=>{
    if(game.end) game=create()
    paused=false
    overlay()
  }
  function stop() {
    if(!game.end) {paused=true;overlay()}
  }
  window.addEventListener('blur',stop)
  document.getElementById('help').onclick=()=>{
    stop()
    dialog(title+'玩法','<p>'+rules+'</p>')
  }
  function input(k,down) {
    if(paused || game.end || !k || !!keys[k]===down) return
    keys[k]=down
    if(k==='jump') {
      if(down) game.press()
      else if(jump) game.release()
      if(down!==jump) tone(570)
    }
  }
  const codes=jump?{Space:'jump'}:{Space:'jump',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyJ:'fire'}
  const stick=app.querySelector('.stick')
  let pointer
  if(harbor) {
    Object.assign(codes,{Space:'fire',KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down'})
    canvas.onpointerdown=e=>{
      if(paused || game.end || pointer) return
      canvas.setPointerCapture(e.pointerId)
      pointer=e
      stick.hidden=false
      stick.style.left=e.offsetX+'px'
      stick.style.top=e.offsetY+'px'
      stick.firstChild.style.transform=''
    }
    canvas.onpointermove=e=>{
      if(pointer?.pointerId!==e.pointerId) return
      keys.dx=(e.clientX-pointer.clientX)/30
      keys.dy=(e.clientY-pointer.clientY)/30
      const scale=26/Math.max(1,Math.hypot(keys.dx,keys.dy))
      stick.firstChild.style.transform=`translate(${keys.dx*scale}px,${keys.dy*scale}px)`
    }
    canvas.onlostpointercapture=e=>{
      if(pointer?.pointerId!==e.pointerId) return
      pointer=null
      stick.hidden=true
      keys.dx=keys.dy=0
    }
  }
  for(const event of ['keydown','keyup']) window.addEventListener(event,e=>{
    if(!codes[e.code] || paused || game.end || e.target.closest('dialog')) return
    e.preventDefault()
    if(!e.repeat) input(codes[e.code],event==='keydown')
  })
  if(jump) canvas.dataset.key='jump'
  for(const el of app.querySelectorAll('[data-key]')) {
    el.oncontextmenu=e=>e.preventDefault()
    el.onpointerdown=e=>{
      el.setPointerCapture(e.pointerId)
      input(el.dataset.key,true)
    }
    el.onpointerup=()=>input(el.dataset.key,false)
    el.onpointercancel=stop
  }
  function frame(now) {
    elapsed+=Math.min(.1,(now-last)/1000)
    last=now
    const before=game.score, cargo=game.cargo, hp=game.hp
    while(elapsed>=1/120) {
      if(!paused && !game.end) game.tick(1/120,keys)
      elapsed-=1/120
    }
    if(game.score>before) {
      tone(880)
      if(game.score>best) {
        best=game.score
        try {localStorage.setItem(key,String(best))} catch {}
      }
    }
    if(game.end && finish.hidden) {tone(240);overlay()}
    if(harbor) {
      if(game.cargo>cargo) tone(760)
      if(game.hp<hp) tone(160)
      const info={
        health:'▰'.repeat(game.hp)+'▱'.repeat(4-game.hp),
        clock:game.time>59?'01:00':'00:'+String(Math.ceil(game.time)).padStart(2,'0'),
        cargo:game.cargo,
        task:game.end?(game.score?'带出物资 +'+game.score:'物资损失 '+game.cargo):
          game.hold?'正在撤离 · '+(2-game.hold).toFixed(1)+' 秒':
          game.cargo?'继续搜集或前往右上角撤离':game.inside?'空手无法撤离，先去收集金箱':'靠近金箱收集物资'
      }
      for(const [id,text] of Object.entries(info)) {
        const node=document.getElementById(id)
        if(node.textContent!==String(text)) node.textContent=text
      }
    }
    const label=(harbor?'':game.score+' 分 · ')+'最高 '+best
    if(score.textContent!==label) score.textContent=label
    if(!paused && (!game.end || !harbor)) game.draw(c)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
