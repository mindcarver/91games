import test from 'node:test'
import assert from 'node:assert/strict'
import {CloudJump} from '../src/apps/arcade/jump.js'
import {StarPort} from '../src/apps/arcade/port.js'

function run(game,n,keys={}) {
  for(let i=0;i<n;i++) game.tick(1/120,keys)
}
test('蓄力命中中心、空中禁止二次跳，短跳落空后结算',()=>{
  const g=new CloudJump()
  g.press()
  run(g,72)
  g.release()
  g.press()
  g.release()
  run(g,100)
  assert.equal(g.score,2)
  assert.equal(g.phase,'ready')
  g.press()
  run(g,30)
  g.release()
  run(g,180)
  assert.ok(g.end)
})
test('跳跃受重力影响，能落上平台，持续射击可清除巡逻机',()=>{
  const g=new StarPort()
  run(g,90,{fire:true})
  assert.ok(g.score>0)
  g.press()
  run(g,90,{right:true})
  assert.ok(g.y<g.floor)
  assert.equal(g.vy,0)
})
test('星港受伤保护、失败和终点胜利',()=>{
  const g=new StarPort()
  g.hit()
  g.hit()
  assert.equal(g.hp,2)
  run(g,3600)
  assert.ok(g.end)
  const win=new StarPort()
  for(let i=0;i<3600 && !win.end;i++) {
    if(win.shots.some(s=>s.enemy && s.x>win.x && s.x-win.x<90)) win.press()
    win.tick(1/120,{right:true,fire:true})
  }
  assert.equal(win.hp,3)
  assert.equal(win.end,'星港已解放')
})
