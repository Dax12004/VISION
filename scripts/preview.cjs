// Local-only preview of the existing dashboard. No records are read from disk or uploaded.
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../dashboard'),port=Number(process.env.PORT||4173);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2'};
const securityPolicy=JSON.parse(fs.readFileSync(path.join(root,'vercel.json'),'utf8')).headers[0].headers.find(h=>h.key==='Content-Security-Policy').value;
const server=http.createServer((req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');let relative=decodeURIComponent(url.pathname);
  if(relative==='/')relative='/index.html';
  const login=relative==='/login';if(login)relative='/index.html';
  const file=path.resolve(root,'.'+relative);
  if(!file.startsWith(root+path.sep)||path.basename(file).startsWith('.')||!types[path.extname(file)]){res.writeHead(404);res.end('Not found');return;}
  let body=fs.readFileSync(file);
  if(login){body=Buffer.from(body.toString('utf8').replace('<html lang="en">','<html lang="en" data-cloud="true">').replace('<main id="workspace">','<main id="workspace" hidden inert>').replace('<main id="authPanel" hidden>','<main id="authPanel">'));}
  res.writeHead(200,{'Content-Type':types[path.extname(file)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':securityPolicy});res.end(body);
 }catch(error){res.writeHead(error.code==='ENOENT'?404:500);res.end('Preview resource unavailable');}
});
server.listen(port,'127.0.0.1',()=>console.log('VISION preview: http://127.0.0.1:'+port+' (login layout: /login; configure Supabase for live authentication)'));
