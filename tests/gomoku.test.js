import test from 'node:test'
import assert from 'node:assert/strict'
import {Gomoku} from '../src/apps/gomoku/game.js'

test('四向五连、长连、终局锁定与悔棋',()=>{
  for(const [start,step] of [[0,1],[0,15],[0,16],[14,14]]) {
    const g=new Gomoku([start,150,start+step,152,start+2*step,154,start+3*step,156])
    assert.ok(g.play(start+4*step))
    assert.equal(g.line.length,5)
    assert.equal(g.play(151),false)
    g.undo()
    assert.equal(g.over,false)
    assert.equal(g.turn,1)
  }
  assert.equal(new Gomoku([0,30,1,32,2,34,4,36,5,38,3]).line.length,6)
})
test('跨行不连，非法落子和损坏的存档不改变回合',()=>{
  const g=new Gomoku([12,60,13,62,14,64,15,66,16])
  assert.equal(g.over,false)
  for(const i of [-1,225,12,null,2.5]) assert.equal(g.play(i),false)
  assert.equal(g.turn,2)
  assert.equal(new Gomoku([1,1,2]).moves.length,0)
})
test('电脑优先取胜，其次堵四，人机悔棋撤回至黑方',()=>{
  const g=new Gomoku([0,30,1,32,2,34,3])
  assert.equal(g.best(),4)
  g.play(4)
  g.undo(true)
  assert.equal(g.moves.length,6)
  g.play(3)
  g.undo(true)
  assert.equal(g.moves.length,6)
  assert.equal(new Gomoku([0,30,1,31,2,32,3,33,80]).best(),34)
})
test('满盘无五连为平局',()=>{
  const groups=[[],[]]
  for(let i=0;i<225;i++) groups[(Math.floor(i/15)+Math.floor(i%15/2))%2].push(i)
  const g=new Gomoku(groups[0].flatMap((p,i)=>[p,groups[1][i]]).slice(0,225))
  assert.equal(g.moves.length,225)
  assert.equal(g.over,true)
  assert.equal(g.line.length,0)
})
