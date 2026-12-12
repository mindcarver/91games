const fiveLines=Array.from({length:225},()=>[])
for(let i=0;i<225;i++) {
  for(const step of [1,15,16,14]) {
    const end=i+4*step
    if(end>=225 || Math.abs(end%15-i%15)>4) continue
    const line=Array.from({length:5},(_,k)=>i+k*step)
    for(const p of line) fiveLines[p].push(line)
  }
}

export class Gomoku {
  moves=[]
  board=Array(225).fill(0)
  line=[]

  constructor(moves=[]) {
    if(Array.isArray(moves) && !moves.every(i=>this.play(i))) {
      this.board.fill(0)
      this.moves=[]
      this.line=[]
    }
  }
  get turn() {return this.moves.length%2+1}
  get over() {return this.line.length>0 || this.moves.length===225}

  play(i) {
    if(this.over || !Number.isInteger(i) || this.board[i]!==0) return false
    const color=this.turn
    this.board[i]=color
    this.moves.push(i)
    const wins=fiveLines[i].filter(line=>line.every(p=>this.board[p]===color))
    this.line=[...new Set(wins.flat())]
    return true
  }

  undo(solo=false) {
    const count=solo && this.turn===1?2:1
    for(const i of this.moves.splice(-count)) this.board[i]=0
    this.line=[]
  }

  best() {
    let pick, high=-Infinity
    for(let i=0;i<225;i++) {
      if(this.board[i]) continue
      let score=-Math.hypot(i%15-7,Math.floor(i/15)-7)
      for(const line of fiveLines[i]) {
        let own=0, other=0
        for(const p of line) {
          if(this.board[p]===this.turn) own++
          else if(this.board[p]) other++
        }
        if(own===4) return i
        if(!other) score+=[0,3,40,600][own]
        if(!own) score+=[0,2,30,450,20000][other]
      }
      if(score>high) {high=score;pick=i}
    }
    return pick
  }
}
