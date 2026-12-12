import {Harbor} from './apps/arcade/harbor.js'
import {CloudJump} from './apps/arcade/jump.js'
import {StarPort} from './apps/arcade/port.js'
import {showArcade} from './apps/arcade/view.js'
import {showGomoku} from './apps/gomoku/view.js'
import {landscape} from './scene.js'
import {levels} from './apps/xiangqi/levels.js'
import {red,legal,checked} from './apps/xiangqi/engine.js'
import {Puzzle,progress} from './apps/xiangqi/game.js'
import {boardFrame,paint,notation} from './apps/xiangqi/board.js'

const $=id=>document.getElementById(id)
const app=$('app'), modal=$('modal')
const icons={
  back:'M20 12H4m7-7-7 7 7 7', arrow:'M4 12h16m-7-7 7 7-7 7',
  help:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2m0 3h.01',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q6 7 0 14',
  muted:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  undo:'M9 4 3 10l6 6M3 10h11q7 0 7 7v2',
  reset:'M4 10a8.5 8.5 0 1 1 2 8M4 4v6h6',
  hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
  close:'M5 5l14 14M5 19 19 5', check:'M4 13l5 5L20 6',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3'
}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${icons[k]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const key='91games.xiangqi.v1'
let saved
try {saved=JSON.parse(localStorage.getItem(key))} catch {}
let {done,index,moves}=progress(saved)
let game=new Puzzle(levels[index],moves)
let muted=saved?.muted===true, audioContext, selected=-1, hint=-1, timer=0
const route=new URLSearchParams(location.search).get('app')
const inGame=route==='xiangqi'
const num=i=>String(i+1).padStart(2,'0')
const goal=n=>'一二三四'[n-1]+'步杀'
function save() {
  try {
    const resume=game.status==='won'?Math.min(index+1,levels.length-1):index
    localStorage.setItem(key,JSON.stringify({done,index:resume,muted,moves:game.status==='playing'?game.moves:[]}))
  } catch {}
}
function tone(hz=480) {
  if(muted || !window.AudioContext) return
  audioContext??=new AudioContext()
  const ctx=audioContext, osc=ctx.createOscillator(), gain=ctx.createGain()
  osc.frequency.value=hz
  osc.frequency.exponentialRampToValueAtTime(hz*.65,ctx.currentTime+.08)
  gain.gain.value=.11
  gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18)
  osc.connect(gain).connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime+.2)
}
function audioIcon() {
  $('audio').innerHTML=icon(muted?'muted':'sound')
  $('audio').ariaLabel=$('audio').title=muted?'开启音效':'关闭音效'
}
$('audio').onclick=()=>{muted=!muted;audioIcon();save();tone()}
function dialog(title,body) {
  modal.innerHTML=`<button class="close" aria-label="关闭">${icon('close')}</button><h2 id="dialog-title">${title}</h2>${body}`
  modal.setAttribute('aria-labelledby','dialog-title')
  if(!modal.open) modal.showModal()
  modal.querySelector('.close').onclick=()=>modal.close()
}
$('help').onclick=()=>{
  dialog('象棋残局玩法',`<ol>
    <li>你执红先行，黑方自动应战。每一步都要将军，在规定步数内将死黑将。</li>
    <li>先点红子，再点标记的落点。圆点可走，圆圈可吃子。再次点选可取消。</li>
    <li>只有红方落子计步。提示会标出推荐着法，悔棋会撤回一整个回合。</li>
    <li>过关后解锁下一关。进度保存在当前浏览器，清除网站数据会重置进度。</li>
  </ol><button class="primary" id="ok">知道了</button>`)
  $('ok').onclick=()=>modal.close()
}
function choose() {
  dialog('选择关卡',`<p>已通关 ${done} / ${levels.length}</p><div class="levels">${levels.map((l,i)=>
    `<button data-level="${i}" ${i>done?'disabled':''} class="${i===index?'current':''}">
    <small>${num(i)} · ${goal(l.limit)} ${i<done?icon('check'):i>done?icon('lock'):''}</small>${l.name}</button>`
  ).join('')}</div>`)
  modal.querySelector('.levels').onclick=e=>{
    const target=e.target.closest('[data-level]')
    if(!target || target.disabled) return
    modal.close()
    const n=Number(target.dataset.level)
    if(n!==index || game.status!=='playing') start(n)
  }
}
function lobby() {
  document.body.className='lobby'
  const games=[
    ['xiangqi','中国象棋','十二道残局闯关','执红先行，每一步都要将军，在限定步数内将死黑将。',boardFrame()],
    ['gomoku','五子棋','人机对战 · 同屏双人','黑先白后，点击交叉点落子，横、竖或斜向连成五子及以上即胜。',
      `<div class="wood">${[10,11,15,16,17,18,23,24,25,26,30,31,32,38].map((n,i)=>
        `<i class="stone ${i%2?'white':'black'}" style="grid-area:${1+Math.floor(n/7)}/${1+n%7}"></i>`).join('')}</div>`],
    ['jump','云间跃','蓄力跳跃 · 挑战高分','长按画面或空格蓄力，金条到达白线时松手起跳。落在中心得双分。'],
    ['port','星港突围','横版射击 · 关底挑战','方向键移动，空格跳跃，按住 J 连射。也可使用屏幕按钮。'],
    ['harbor','雾港撤离','搜集物资 · 限时撤离','用 WASD 或拖动画面移动，按住空格或脉冲键对抗巡逻机。带物资在绿色区域停留两秒。']
  ]
  app.innerHTML=`<h1>游戏大厅</h1><nav class="library" aria-label="选择游戏">
    ${games.map(([id,title,detail,,art])=>`<a href="?app=${id}">
      <div class="cover art-${id}" aria-hidden="true">${art||'<canvas width="460" height="400"></canvas>'}</div>
      <div class="caption"><h2>${title}</h2><p>${detail}</p>${icon('arrow')}</div>
    </a>`).join('')}
  </nav>`
  paint(app,new Puzzle(levels[0]).board,{preview:true})
  const rabbit=new CloudJump()
  rabbit.x=245
  rabbit.y=268
  const clouds=app.querySelector('.art-jump canvas').getContext('2d')
  clouds.translate(-69,-34)
  rabbit.draw(clouds)
  const port=new StarPort()
  port.x=345
  port.y=304
  const city=app.querySelector('.art-port canvas').getContext('2d')
  city.translate(-90,-50)
  port.draw(city)
  const harbor=new Harbor()
  harbor.x=578
  harbor.y=270
  harbor.angle=-.7
  const dock=app.querySelector('.art-harbor canvas').getContext('2d')
  dock.translate(-330,-40)
  harbor.draw(dock)
  $('help').onclick=()=>{
    dialog('游戏玩法',`<dl>${games.map(([,title,,rules])=>`<dt>${title}</dt><dd>${rules}</dd>`).join('')}</dl>
      <button class="primary" id="ok">知道了</button>`)
    $('ok').onclick=()=>modal.close()
  }
}
function start(n) {
  clearTimeout(timer)
  timer=0
  selected=hint=-1
  index=n
  game=new Puzzle(levels[n])
  save()
  if(inGame) playScreen()
}
function playScreen() {
  document.title=game.level.name+' · 中国象棋 | 91games'
  document.body.className='playing'
  app.innerHTML=`<section class="table" aria-label="象棋棋盘">${boardFrame()}</section>
    <section class="side">
      <div class="titleline"><span>第 ${num(index)} 关 / ${levels.length}</span><button id="choose">${icon('grid')}选关</button></div>
      <h1>${game.level.name}</h1>
      <div class="objective"><b>${goal(game.level.limit)}</b> <span id="counter"></span></div>
      <div class="record"><h3>行棋记录</h3><div id="log"></div></div>
      <div class="status" role="status" id="status"></div>
      <div class="controls"><button id="undo">${icon('undo')}悔棋</button><button id="reset">${icon('reset')}重来</button>
      <button id="hint" class="primary">${icon('hint')}提示</button></div>
    </section>`
  $('choose').onclick=choose
  $('reset').onclick=()=>start(index)
  $('undo').onclick=()=>{
    game.undo()
    selected=hint=-1
    save()
    render()
  }
  $('hint').onclick=()=>{
    if(game.status!=='playing') return outcome()
    const best=game.hint()
    if(!best) return
    ;[selected,hint]=best
    render('提示 · '+notation(game.board,best)+'，请点金色标记')
  }
  app.querySelector('.cells').onclick=e=>{
    const cell=e.target.closest('[data-i]')
    if(cell && !timer) pick(Number(cell.dataset.i))
  }
  render()
}
function render(message) {
  const last=game.turns.at(-1)
  const waiting=!!timer
  const board=waiting?last.after:game.board
  const targets=selected<0?[]:legal(board,true).filter(([f])=>f===selected).map(([,t])=>t)
  paint(app,board,{selected,targets,hint,last:waiting?last.attack:last?.reply||last?.attack})
  $('counter').textContent='剩余 '+game.left+' 步'
  $('log').innerHTML=game.turns.map((turn,i)=>
    `<div><small>${num(i)}</small><span>${notation(turn.before,turn.attack)}</span><span>${turn.reply && !(waiting&&last===turn)?notation(turn.after,turn.reply):'—'}</span></div>`
  ).join('') || '<p>红方先行</p>'
  const ended=!waiting && game.status!=='playing'
  $('undo').disabled=waiting||!last
  $('hint').disabled=waiting
  $('hint').innerHTML=ended?'查看结果':icon('hint')+'提示'
  $('status').textContent=message || (waiting?'将军！黑方应将中…':ended?
    (game.status==='won'?'将死黑方，挑战成功':'黑方已解围，请悔棋或重来'):
    checked(board,true)?'红帅被将，需应将并反将':selected>=0?'请选择落点':'轮到红方，请走棋')
}
function pick(i) {
  if(game.status!=='playing') return outcome()
  hint=-1
  if(red(game.board[i])) {
    selected=selected===i?-1:i
    tone(640)
    render()
    return
  }
  if(selected<0) return render('请先选择一枚红子')
  const result=game.play([selected,i])
  if(result==='illegal') return render('此处不能落子，请选择标记处')
  if(result==='quiet') return render('这步没有将军，请换一着')
  selected=-1
  tone(380)
  if(result==='won') {
    done=Math.max(done,index+1)
    save()
    render()
    return outcome()
  }
  save()
  timer=setTimeout(()=>{
    timer=0
    tone(270)
    render()
    if(result==='lost') outcome()
  },420)
  render()
}
function outcome() {
  const won=game.status==='won', final=index===levels.length-1
  dialog(won?final?'十二关全破':'闯关成功':'黑方已解围',
    `<p>${won?`${game.level.name} · ${game.turns.length} 步将死黑方`:game.left?'剩余步数内无法连将取胜。':'步数已用完，再试一种走法。'}</p>
    <div class="actions"><button id="retry">重来</button><button class="primary" id="next">
    ${won?final?'返回大厅':'下一关':'悔棋'}${icon(won?'arrow':'undo')}</button></div>`)
  $('retry').onclick=()=>{modal.close();start(index)}
  $('next').onclick=()=>{
    modal.close()
    if(!won) $('undo').click()
    else if(final) location.search='?'
    else start(index+1)
  }
}

landscape()
window.addEventListener('resize',landscape)
window.addEventListener('pageshow',e=>{if(e.persisted) location.reload()})
audioIcon()
if(inGame) playScreen()
else if(route==='gomoku') showGomoku(app,icon,tone,dialog)
else if(route==='jump' || route==='port' || route==='harbor') showArcade(route,app,dialog,tone)
else lobby()
