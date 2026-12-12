import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const port=Number(process.env.PORT||5173)
createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname
  const file=path==='/'?'/index.html':path
  const types={html:'text/html',js:'text/javascript',css:'text/css'}
  if(file==='/index.html' || /^\/src\/(?:[\w-]+\/)*[\w-]+\.(js|css)$/.test(file)) {
    try {
      const data=await readFile('.'+file)
      res.writeHead(200,{'Content-Type':types[file.split('.').pop()]+'; charset=utf-8'})
      return res.end(data)
    } catch {}
  }
  res.writeHead(404).end()
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
