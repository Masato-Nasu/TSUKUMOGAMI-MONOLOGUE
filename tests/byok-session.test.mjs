import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readKey,saveKey} from '../public/byok-session.mjs';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
function store(values={}){const m=new Map(Object.entries(values));return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}}
const name='tsukumogami_api_key';
test('legacy key migrates, records remain unchanged',()=>{
 const scope={localStorage:store({[name]:'fixture',tsukumoroku:'records'}),sessionStorage:store()};
 assert.deepEqual(readKey(scope),{key:'fixture',ok:true});
 assert.equal(scope.localStorage.getItem(name),null);
 assert.equal(scope.localStorage.getItem('tsukumoroku'),'records');
 assert.equal(scope.sessionStorage.getItem(name),'fixture');
 assert.equal(saveKey(scope,''),true);assert.equal(readKey(scope).key,'');
});
test('blocked session storage does not retain legacy key or crash',()=>{
 const scope={localStorage:store({[name]:'fixture'}),get sessionStorage(){throw Error('blocked')}};
 assert.deepEqual(readKey(scope),{key:'fixture',ok:false});assert.equal(scope.localStorage.getItem(name),null);
 assert.equal(saveKey(scope,'new'),false);
});
test('worker only caches public static assets, excludes credentials and APIs',()=>{
 const code=readFileSync(new URL('../public/sw.js',import.meta.url),'utf8');
 const context={URL,location:{origin:'https://test.example'},self:{addEventListener(){}}};
 const is=vm.runInNewContext(code+'\ncacheable',context),ok=vm.runInNewContext(code+'\nsafeResponse',context);
 for(const path of ['/','/manifest.webmanifest','/_next/static/a.js']){const r=new Request('https://test.example'+path);assert.equal(is(r,new URL(r.url)),true);}
 for(const path of ['/api/test','/secret','/?token=fixture','/shared-ai/client.mjs']){const r=new Request('https://test.example'+path);assert.equal(is(r,new URL(r.url)),false);}
 const r=new Request('https://test.example/',{headers:{Authorization:'Bearer fixture'}});assert.equal(is(r,new URL(r.url)),false);
 assert.equal(ok(new Response('x',{headers:{'Cache-Control':'private, no-store'}})),false);
});
