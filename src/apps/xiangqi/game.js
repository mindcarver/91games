import {position, checked, legal, move, solve, defend} from './engine.js'
import {levels} from './levels.js'

// Only persist the red moves. Replaying them validates the save against today's puzzles.
export class Puzzle {
  constructor(level, moves=[]) {
    this.level=level
    this.reset()
    if (Array.isArray(moves)) for (const m of moves.slice(0,level.limit)) {
      if (!Array.isArray(m) || this.play(m)!=='playing') {
        this.reset()
        break
      }
    }
  }
  reset() {
    this.board=position(this.level.pieces)
    this.turns=[]
    this.status='playing'
  }
  get left() { return this.level.limit-this.turns.length }
  get moves() { return this.turns.map(t=>t.attack) }
  hint() { return this.status==='playing' ? solve(this.board,this.left) : null }
  play([from,to]) {
    if(this.status!=='playing' || !legal(this.board,true).some(([f,t])=>f===from && t===to)) return 'illegal'
    const attack=[from,to], after=move(this.board,attack)
    if(!checked(after,false)) return 'quiet'
    const reply=defend(after,this.left-1)
    this.turns.push({before:this.board,attack,after,reply})
    this.board=reply ? move(after,reply) : after
    if(!reply) this.status='won'
    else if(!this.left || !this.hint()) this.status='lost'
    return this.status
  }
  undo() {
    const previous=this.turns.pop()
    if(previous) this.board=previous.before
    this.status='playing'
  }
}

export function progress(value) {
  const done=Number.isInteger(value?.done) ? Math.max(0,Math.min(levels.length,value.done)) : 0
  const next=Math.min(levels.length-1,done)
  const index=Number.isInteger(value?.index) && value.index>=0 && value.index<=next ? value.index : next
  return {done,index,moves:Array.isArray(value?.moves)?value.moves:[]}
}
