import {col,row,red} from './engine.js'

const chars={K:'帅',A:'仕',B:'相',R:'车',N:'马',C:'炮',P:'兵',k:'将',a:'士',b:'象',r:'車',n:'馬',c:'砲',p:'卒'}
const digits='〇一二三四五六七八九'
export function notation(b,[f,t]) {
  const p=b[f], side=red(p), number=n=>side?digits[n]:n
  const file=i=>number(side?9-col(i):col(i)+1)
  const distance=row(f)-row(t)
  const direction=!distance?'平':(distance>0)===side?'进':'退'
  const same=b.flatMap((q,i)=>q===p && col(i)===col(f)?[i]:[])
  if(!side) same.reverse()
  const start=same.length===1?chars[p]+file(f):
    (f===same[0]?'前':f===same.at(-1)?'后':'中')+chars[p]
  return start+direction+(col(f)===col(t)?number(Math.abs(distance)):file(t))
}

function ink() {
  let path='M0 0H800V900H0Z M300 0L500 200M500 0L300 200 M300 700L500 900M500 700L300 900'
  for(let n=100;n<900;n+=100) {
    path+='M0 '+n+'h800'
    if(n<800) path+='M'+n+' 0v400m0 100v400'
  }
  for(const y of [2,3,6,7]) for(const x of (y===2||y===7)?[1,7]:[0,2,4,6,8])
    for(const dx of [-1,1]) for(const dy of [-1,1]) {
      if(x+dx<0||x+dx>8) continue
      path+='M'+(100*x+dx*20)+' '+(100*y+dy*7)+'h'+(-dx*13)+'v'+(dy*13)
    }
  return `<svg class="ink" viewBox="-60 -60 920 1020" aria-hidden="true">
    <g stroke="#643315" fill="none"><rect x="-9" y="-9" width="818" height="918" stroke-width="4"/>
    <path d="${path}" stroke-width="2.4"/></g>
    <g fill="#73411f" font-size="52" text-anchor="middle"><text x="150 250 550 650" y="468">楚河汉界</text></g>
    </svg>`
}
export function boardFrame() {
  return `<div class="frame"><div class="wood">${ink()}<div class="cells"></div></div></div>`
}

export function paint(container,b,{selected=-1,targets=[],last=[],hint=-1,preview=false}={}) {
  const cells=container.querySelector('.cells')
  if (!cells.childElementCount) {
    const tag=preview?'div':'button'
    cells.innerHTML=b.map((_,i)=>`<${tag} data-i="${i}"></${tag}>`).join('')
  }
  b.forEach((p,i)=>{
    const el=cells.children[i]
    const target=targets.includes(i)
    el.className=['cell',selected===i?'selected':'',target?'target':'',
      last.includes(i)?'last':'',hint===i?'suggest':''].join(' ')
    if(el.dataset.p!==p) {
      el.dataset.p=p
      el.innerHTML=p?`<span class="piece ${red(p)?'red':''}">${chars[p]}</span>`:''
    }
    if(preview) return
    const name=p?(red(p)?'红':'黑')+chars[p]:'空位'
    el.setAttribute('aria-label',name+'，'+digits[9-col(i)]+'路，第'+(row(i)+1)+'行'+(target?'，可落子':''))
    el.tabIndex=red(p)||target?0:-1
    el.setAttribute('aria-pressed',String(i===selected))
  })
}
