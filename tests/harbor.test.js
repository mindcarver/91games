import test from 'node:test'
import assert from 'node:assert/strict'
import {Harbor} from '../src/apps/arcade/harbor.js'

function move(g,keys,steps) {
  for(let i=0;i<steps;i++) g.tick(1/120,keys)
}
test('移动前不计时，集装箱不可穿越，超时无收益',()=>{
  const g=new Harbor()
  move(g,{},120)
  assert.equal(g.time,60)
  move(g,{up:true},30)
  move(g,{right:true},100)
  assert.ok(g.x<180)
  move(g,{fire:true},7200)
  assert.equal(g.end,'撤离超时')
  assert.equal(g.score,0)
})
test('空手不能撤离，离开区域中断读秒，成功才结算',()=>{
  const g=new Harbor()
  g.x=730
  g.y=100
  move(g,{fire:true},260)
  assert.equal(g.score,0)
  assert.ok(!g.end)
  g.cargo=200
  move(g,{},120)
  g.x=630
  move(g,{},10)
  assert.equal(g.hold,0)
  g.x=730
  move(g,{},260)
  assert.equal(g.score,200)
  assert.ok(g.end)
})
test('从出生点搜集物资，对抗机器人并撤离',()=>{
  const g=new Harbor()
  move(g,{up:true,fire:true},225)
  move(g,{right:true,fire:true},390)
  move(g,{fire:true},300)
  assert.ok(g.cargo>0)
  assert.ok(g.drones.length<5)
  assert.equal(g.score,g.cargo)
  assert.ok(g.end)
})
test('携带物资时护盾耗尽不会计分',()=>{
  const g=new Harbor()
  move(g,{up:true},140)
  move(g,{},1200)
  assert.equal(g.cargo,100)
  assert.equal(g.end,'信号丢失')
  assert.equal(g.score,0)
})
