import {CloudJump} from './jump.js'
import {StarPort} from './port.js'

export function showArcade(route,app,dialog,tone) {
  const jump=route==='jump'
  const title=jump?'云间跃':'星港突围'
  const rules=jump?'按住画面或空格蓄力，松开起跳。金条到达白线时松手，落在中心得 2 分，落在平台其他位置得 1 分。':
    '左右方向键或 A、D 移动，空格跳跃，按住 J 连射。跳过红色光弹，击败星港守卫。左上角显示护盾，右上角显示进度。'
  document.title=title+' | 91games'
  document.body.className='playing arcade '+route
  app.innerHTML=`<section class="cabinet">
    <div class="scorebar"><h1>${title}</h1><span id="score" role="status"></span><button id="pause">暂停</button></div>
    <div class="stage">
      <canvas width="${jump?640:800}" height="${jump?540:450}" aria-label="${title}"></canvas>
      <div class="finish" hidden><h2></h2><button class="primary"></button></div>
    </div>
    ${jump?'<p>按住画面或空格蓄力 · 金条到白线时松手</p>':`
      <div class="pad"><button data-key="left" aria-label="左移">◀</button><button data-key="right" aria-label="右移">▶</button>
      <button data-key="jump">跳跃</button><button data-key="fire" class="primary">射击</button></div>
      <p>← → 移动 · 空格跳跃 · 按住 J 连射 · 击败星港守卫</p>`}
    </section>`
  const canvas=app.querySelector('canvas'), c=canvas.getContext('2d')
  const score=app.querySelector('#score'), pause=app.querySelector('#pause')
  const finish=app.querySelector('.finish'), resume=finish.querySelector('button')
  const key='91games.'+route+'.best'
  const create=()=>jump?new CloudJump():new StarPort()
  let game=create(), best=0, paused=false, keys={}, last=performance.now(), elapsed=0
  try {best=Number(localStorage.getItem(key))||0} catch {}
  function overlay() {
    keys={}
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
    const before=game.score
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
    const label=game.score+' 分 · 最高 '+best
    if(score.textContent!==label) score.textContent=label
    if(!paused) game.draw(c)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
