const http=require('node:http')
const fs=require('node:fs')
const files=new Map([['/','text/html; charset=utf-8'],['/index.html','text/html; charset=utf-8'],
  ['/poster.jpg','image/jpeg'],['/assets/logo.png','image/png'],['/Vintra-Nordic.mp4','video/mp4']])
const port=Number(process.env.PORT||3000)
http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost').pathname
  if(!files.has(url)){res.writeHead(404);res.end();return}
  const file=url==='/'?'index.html':url.slice(1)
  const size=fs.statSync(file).size
  const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
  const start=range?Number(range[1]):0,end=range&&range[2]?Math.min(Number(range[2]),size-1):size-1
  if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}
  if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
  res.writeHead(range?206:200,{'Content-Type':files.get(url),'Accept-Ranges':'bytes','Content-Length':end-start+1})
  if(req.method==='HEAD'){res.end();return}
  const stream=fs.createReadStream(file,{start,end})
  res.on('close',()=>stream.destroy())
  stream.pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
