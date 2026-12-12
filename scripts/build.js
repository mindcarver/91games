import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {Script} from 'node:vm'

// Standalone edition for file:// use. All project modules use named, single-line imports.
const modules=['scene','apps/xiangqi/levels','apps/xiangqi/engine','apps/xiangqi/game','apps/xiangqi/board','apps/gomoku/game','apps/gomoku/view','apps/arcade/jump','apps/arcade/port','apps/arcade/harbor','apps/arcade/view','main']
const read=path=>readFile(path,'utf8')
const scripts=await Promise.all(modules.map(name=>read('src/'+name+'.js')))
const code=scripts.join('\n').replace(/^import .* from .*$/gm,'').replace(/^export /gm,'')
new Script(code)
const html=(await read('index.html'))
  .replace('<link rel="stylesheet" href="./src/style.css">','<style>'+await read('src/style.css')+'</style>')
  .replace('<script type="module" src="./src/main.js"></script>',()=>'<script>\n"use strict";\n'+code+'\n</script>')
await mkdir('dist',{recursive:true})
await writeFile('dist/index.html',html)
console.log('Built dist/index.html')
