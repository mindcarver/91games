import test from 'node:test'
import assert from 'node:assert/strict'
import {Puzzle,progress} from '../src/apps/xiangqi/game.js'
import {levels} from '../src/apps/xiangqi/levels.js'
import {checks,legal} from '../src/apps/xiangqi/engine.js'

test('非法走法和不将军的走法均不扣步',()=>{
  const p=new Puzzle(levels[0])
  assert.equal(p.play([0,1]),'illegal')
  const attacking=checks(p.board)
  const quiet=legal(p.board,true).find(([a,b])=>!attacking.some(([f,t])=>f===a&&t===b))
  assert.equal(p.play(quiet),'quiet')
  assert.equal(p.left,p.level.limit)
})
test('错误将军后黑方解围，悔棋恢复原盘',()=>{
  const p=new Puzzle(levels[4])
  const before=p.board
  const wrong=checks(p.board).find(m=>String(m)!==String(p.hint()))
  assert.equal(p.play(wrong),'lost')
  assert.equal(p.play(wrong),'illegal')
  p.undo()
  assert.deepEqual(p.board,before)
  assert(p.hint())
})
test('越级、损坏和过期的存档安全回退',()=>{
  assert.deepEqual(progress({index:11,done:2}),{index:2,done:2,moves:[]})
  assert.equal(progress(null).index,0)
  assert.equal(progress({done:90}).done,12)
  assert.deepEqual(new Puzzle(levels[1],[[99,100]]).moves,[])
})
test('每一关都可通过提示、撤回、再走和刷新续局通关',()=>{
  for(const level of levels) {
    let p=new Puzzle(level)
    while(p.left) {
      const hint=p.hint(), before=p.board
      const status=p.play(hint)
      p.undo()
      assert.deepEqual(p.board,before)
      assert.equal(p.play(hint),status)
      if(!p.left) break
      const restored=new Puzzle(level,JSON.parse(JSON.stringify(p.moves)))
      assert.deepEqual(restored.board,p.board)
      assert.equal(restored.left,p.left)
      p=restored
    }
    assert.equal(p.status,'won')
    p.reset()
    assert.equal(p.left,level.limit)
  }
})
