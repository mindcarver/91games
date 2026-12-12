import {Gomoku} from './game.js'

export function showGomoku(app,icon,tone,dialog) {
  document.title='五子棋 | 91games'
  document.body.className='playing gomoku'
  const key='91games.gomoku.v1'
  let saved
  try {saved=JSON.parse(localStorage.getItem(key))} catch {}
  const games=[new Gomoku(saved?.solo),new Gomoku(saved?.pair)]
  let mode=saved?.mode===1?1:0, pending
  const grid=Array.from({length:15},(_,i)=>`M${i} 0v14M0 ${i}h14`).join('')
  const stars=[[3,3],[11,3],[7,7],[3,11],[11,11]]
  app.innerHTML=`<section class="table" aria-label="五子棋棋盘">
    <div class="frame"><div class="wood">
      <svg class="ink" viewBox="-1 -1 16 16" aria-hidden="true">
        <path d="${grid}" fill="none" stroke="#673711" stroke-width=".032"/>
        ${stars.map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".105" fill="#48240e"/>`).join('')}
      </svg>
      <div class="points">${games[0].board.map((_,i)=>`<button class="cell" data-i="${i}"></button>`).join('')}</div>
    </div></div></section>
    <section class="side">
      <div class="titleline">十五路 · 自由规则<span id="count"></span></div>
      <h1>五子棋<span class="seal">对弈</span></h1>
      <div class="modes"><button>人机对战</button><button>同屏双人</button></div>
      <div class="players"><span><i class="stone black"></i>黑方</span>对<span><i class="stone white"></i>白方</span></div>
      <div class="status" role="status"></div>
      <div class="controls"><button id="undo">${icon('undo')}悔棋</button>
      <button id="reset" class="primary">${icon('reset')}重新开局</button></div>
    </section>`
  const points=app.querySelector('.points')
  const modes=app.querySelectorAll('.modes button')
  const undo=app.querySelector('#undo')
  const colors=['空位','黑方','白方']
  function play(i) {
    if(!games[mode].play(i)) return
    tone(games[mode].turn===1?320:470)
    render()
  }
  function render() {
    clearTimeout(pending)
    const g=games[mode]
    const waiting=!mode && g.turn===2 && !g.over
    try {localStorage.setItem(key,JSON.stringify({mode,solo:games[0].moves,pair:games[1].moves}))} catch {}
    modes.forEach((button,i)=>button.setAttribute('aria-pressed',i===mode))
    app.querySelector('#count').textContent=g.moves.length+' 手'
    app.querySelector('.status').textContent=g.over?
      (g.line.length?colors[3-g.turn]+'获胜！':'满盘和棋'):
      waiting?'电脑思考中…':mode?'轮到'+colors[g.turn]+'落子':'你执黑，请落子'
    undo.disabled=!g.moves.length
    points.dataset.turn=g.turn
    g.board.forEach((color,i)=>{
      const cell=points.children[i]
      cell.disabled=!!color || waiting || g.over
      cell.ariaLabel=`第${Math.floor(i/15)+1}行第${i%15+1}列，${colors[color]}`
      const mark=g.line.includes(i)?'win':g.moves.at(-1)===i?'recent':''
      cell.innerHTML=color?`<i class="stone ${color===1?'black':'white'} ${mark}"></i>`:''
    })
    if(waiting) pending=setTimeout(()=>play(g.best()),350)
  }
  points.onclick=e=>{
    const cell=e.target.closest('button')
    if(cell && !cell.disabled) play(Number(cell.dataset.i))
  }
  modes.forEach((button,i)=>button.onclick=()=>{mode=i;render()})
  undo.onclick=()=>{games[mode].undo(!mode);render()}
  app.querySelector('#reset').onclick=()=>{games[mode]=new Gomoku();render()}
  document.getElementById('help').onclick=()=>{
    dialog('五子棋玩法',`<ol>
      <li>黑先白后，点击空交叉点落子。红点标记上一手。</li>
      <li>横、竖或斜线连续五子及以上即胜，无禁手。满盘无人获胜则和棋。</li>
      <li>人机对战中你执黑，悔棋退回到你落子前。同屏双人每次撤回一手。两种模式独立保存。</li>
    </ol>`)
  }
  render()
}
