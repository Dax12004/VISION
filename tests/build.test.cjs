'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../dashboard'),esbuild=require(require.resolve('esbuild',{paths:[root]}));
const source=fs.readFileSync(path.join(root,'build.cjs'),'utf8');
async function check(env){
 const writes=new Map(),copies=[];let bundled=false;
 let complete;const done=new Promise(resolve=>complete=resolve);
 const fakeFs={rmSync(){},mkdirSync(){},cpSync(from,to){assert.ok(fs.existsSync(path.join(from,'fonts/geist-latin.woff2')));assert.equal(path.basename(to),'assets');},copyFileSync(from,to){assert.ok(fs.existsSync(from));copies.push(path.basename(to));},readFileSync:fs.readFileSync,writeFileSync(file,data){writes.set(path.basename(file),data);}};
 const sandbox={__dirname:root,URL,process:{env,exitCode:0},console:{log:()=>complete(),error:()=>complete()},require:name=>name==='node:fs'?fakeFs:name==='node:path'?path:name==='esbuild'?{build:async options=>{const result=await esbuild.build({...options,write:false});assert.ok(result.outputFiles[0].contents.length);bundled=true;}}:require(name)};
 vm.runInNewContext(source,sandbox);await done;return {writes,copies,bundled,code:sandbox.process.exitCode};
}
(async()=>{
 const invalid=await check({});assert.equal(invalid.code,1);assert.equal(invalid.writes.size,0);
 const result=await check({VISION_SUPABASE_URL:'https://validation.supabase.co',VISION_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test_validation_only'});
 assert.equal(result.code,0);assert.equal(result.bundled,true);assert.deepEqual(result.copies,['app.js','ui.js','style.css']);
 const html=result.writes.get('index.html');assert.match(html,/<html lang="en" data-cloud="true">/);assert.match(html,/<main id="workspace" hidden inert>/);assert.match(html,/<main id="authPanel">/);assert.match(html,/<script src="cloud.js"><\/script>/);assert.match(html,/ui.js\?v=6/);
 console.log('PASS: fail-closed build configuration, actual in-memory Supabase browser bundling, shared UI assets, hidden workspace and visible authentication. No build output written.');
})().catch(error=>{console.error(error);process.exitCode=1;});
