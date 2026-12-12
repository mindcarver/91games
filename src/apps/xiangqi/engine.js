// Row 0 is Black's back rank. Uppercase pieces belong to Red.
export const red = p => !!p && p === p.toUpperCase()
export const at = (x,y) => y*9+x
export const col = i => i%9
export const row = i => Math.floor(i/9)
const orth = [[1,0],[-1,0],[0,1],[0,-1]]
const diag = [[1,1],[-1,1],[-1,-1],[1,-1]]
const horse = orth.flatMap(([x,y])=>[[2*x+y,2*y+x],[2*x-y,2*y-x]])
const inside = (x,y) => x>=0 && x<9 && y>=0 && y<10

export function position(pieces) {
  const b = Array(90).fill('')
  for (const [p,locations] of Object.entries(pieces))
    for (const square of locations) {
      if (b[square] || square<0 || square>89) throw Error('Invalid square')
      b[square]=p
    }
  return b
}

function targets(b,from) {
  const p=b[from], side=red(p), x=col(from), y=row(from), type=p.toLowerCase()
  const out=[]
  function add(a,d) {
    if (!inside(a,d)) return
    const to=at(a,d)
    if (!b[to] || red(b[to])!==side) out.push(to)
  }
  if (type==='r'||type==='c') {
    for (const [dx,dy] of orth) {
      let screen=false
      for(let a=x+dx,d=y+dy;inside(a,d);a+=dx,d+=dy) {
        const q=b[at(a,d)]
        if (!q) {
          if(!screen) add(a,d)
        } else if(type==='c' && !screen) screen=true
        else { add(a,d); break }
      }
    }
  } else if (type==='p') {
    add(x,y+(side?-1:1))
    if (side?y<=4:y>=5) {add(x+1,y);add(x-1,y)}
  } else if (type==='n') {
    for (const [a,d] of horse)
      if (!b[at(x+Math.trunc(a/2),y+Math.trunc(d/2))]) add(x+a,y+d)
  } else if (type==='b') {
    for (const [a,d] of diag)
      if ((side?y+2*d>=5:y+2*d<=4) && !b[at(x+a,y+d)]) add(x+2*a,y+2*d)
  } else if (type==='k'||type==='a') {
    for (const [a,d] of type==='k'?orth:diag)
      if (x+a>=3 && x+a<=5 && (side?y+d>=7:y+d<=2)) add(x+a,y+d)
    if (type==='k') {
      for (let r=y+(side?-1:1);r>=0 && r<10;r+=side?-1:1) {
        const q=b[at(x,r)]
        if(q) { if (q===(side?'k':'K')) add(x,r); break }
      }
    }
  }
  return out
}

export function checked(b,side) {
  const king=b.indexOf(side?'K':'k')
  if(king<0) return true
  for(let i=0;i<90;i++) if(b[i] && red(b[i])!==side && targets(b,i).includes(king)) return true
  return false
}

export function move(b,[from,to]) {
  const next=b.slice()
  next[to]=b[from]
  next[from]=''
  return next
}

export function legal(b,side) {
  const list=[]
  for(let i=0;i<90;i++) {
    if (!b[i] || red(b[i])!==side) continue
    for(const to of targets(b,i)) {
      if(b[to].toLowerCase()==='k') continue
      const m=[i,to]
      if(!checked(move(b,m),side)) list.push(m)
    }
  }
  return list
}

export const checks = b => legal(b,true).filter(m=>checked(move(b,m),false))

// A solution must work against *every* legal defense within the remaining checks.
export function solve(b,left,cache=new Map()) {
  if(!left) return null
  const key=left+':'+b.map(p=>p||'.').join('')
  if(cache.has(key)) return cache.get(key)
  for (const m of checks(b)) {
    const next=move(b,m)
    if(legal(next,false).every(d=>solve(move(next,d),left-1,cache))) {
      cache.set(key,m)
      return m
    }
  }
  cache.set(key,null)
  return null
}

// Escape the combination if possible, otherwise choose a line that lasts longest.
export function defend(b,left) {
  const replies=legal(b,false)
  const cache=new Map()
  const value={R:9,N:4,C:5,P:2,B:2,A:2}
  replies.sort((a,d)=>(value[b[d[1]]]||0)-(value[b[a[1]]]||0))
  let best=null, longest=-1
  for (const m of replies) {
    const next=move(b,m)
    let n=1
    while(n<=left && !solve(next,n,cache)) n++
    if(n>longest) {longest=n; best=m}
    if(n>left) break
  }
  return best
}
