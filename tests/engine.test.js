import test from 'node:test'
import assert from 'node:assert/strict'
import {position,legal,move,checks,checked,solve,defend} from '../src/apps/xiangqi/engine.js'
import {levels} from '../src/apps/xiangqi/levels.js'

const can=(b,f,t)=>legal(b,true).some(([i,j])=>i===f && j===t)
test('蹩马腿、塞象眼、象不过河、士不出宫',()=>{
  const b=position({K:[85],k:[3],N:[48],P:[39,57],B:[67,51],A:[66]})
  assert(!can(b,48,31))
  assert(can(b,48,37))
  assert(!can(b,67,47))
  assert(!can(b,51,31))
  assert(can(b,66,76))
  assert(!can(b,66,56))
})
test('炮只能隔一个子吃，兵过河才可横行且不能后退',()=>{
  const b=position({K:[85],k:[3],C:[81],P:[54,28],r:[36,9]})
  assert(can(b,81,63) && can(b,81,36))
  assert(!can(b,81,45) && !can(b,81,9))
  assert(!can(b,54,55) && can(b,28,29) && !can(b,28,37))
})
test('不得送将、将帅不能照面',()=>{
  const b=position({K:[85],k:[4],R:[40],r:[72]})
  assert(!can(b,40,41))
  assert(!can(b,85,76))
  assert(checked(move(b,[40,41]),true))
})
test('标准开局双方各有 44 种着法',()=>{
  const b=position({k:[4],a:[3,5],b:[2,6],n:[1,7],r:[0,8],c:[19,25],p:[27,29,31,33,35],K:[85],A:[84,86],B:[83,87],N:[82,88],R:[81,89],C:[64,70],P:[54,56,58,60,62]})
  for(const side of [true,false]) assert.equal(legal(b,side).length,44)
})
for(const {name,limit,pieces} of levels) test(name,()=>{
  let b=position(pieces)
  assert(!checked(b,true) && !checked(b,false))
  assert.equal(solve(b,limit-1),null)
  const wins=checks(b).filter(m=>{
    const after=move(b,m)
    return legal(after,false).every(d=>solve(move(after,d),limit-1))
  })
  assert.equal(wins.length,1)
  for(let n=limit;n>0;n--) {
    const hint=solve(b,n)
    assert(hint)
    b=move(b,hint)
    assert(checked(b,false))
    const d=defend(b,n-1)
    if(n===1) assert.equal(d,null)
    else {assert(d); b=move(b,d)}
  }
})
