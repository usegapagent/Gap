// Run from the repository with: node --test tests/upgrade.mjs
// For a full upgrade pass set GAP_ORIGINAL_ENGINE to the engine from 75b2389.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join,dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {installTools} from '../bin/update.mjs'

const repo=fileURLToPath(new URL('../',import.meta.url))
const cli=join(repo,'bin/cli.mjs'),engine=join(repo,'skills/gap/scripts/gap.mjs')
const catalog=JSON.parse(fs.readFileSync(join(repo,'bin/original-2.4.json')))
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const original=process.env.GAP_ORIGINAL_ENGINE&&resolve(process.env.GAP_ORIGINAL_ENGINE)
if(original)assert.equal(digest(original),catalog.claude['.claude/skills/gap/scripts/gap.mjs'])
function fixture(t){
 const tmp=fs.mkdtempSync(join(tmpdir(),'gap-test-'))
 const home=join(tmp,'home'),cwd=join(tmp,'project')
 for(const dir of [home,cwd])fs.mkdirSync(dir)
 t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
 function run(file,...args){
  const env={...process.env,HOME:home,USERPROFILE:home,TMPDIR:tmp,CI:'true',GAP_NO_STATS:'1'}
  const r=spawnSync(process.execPath,[file,...args],{cwd,env,encoding:'utf8',stdio:['ignore','pipe','pipe']})
  if(r.error)throw r.error
  return r
 }
 return {home,cwd,run}
}
for(const [target,files] of Object.entries(catalog)){
 test(target+' install, repeat, preserve local edits',t=>{
  const {home,cwd,run}=fixture(t)
  const root=target==='replit'?cwd:home
  const path=join(root,Object.keys(files).find(p=>p.endsWith('/scripts/gap.mjs')))
  const state=()=>Object.keys(files).map(rel=>{
   const file=join(root,rel)
   return [digest(file),fs.statSync(file,{bigint:true}).mtimeNs]
  })
  const install=()=>run(cli,'install',target)
  if(original){
   const old=run(original,'setup',target,...(target==='replit'?['--project']:[]))
   assert.equal(old.status,0,old.stderr)
   assert.deepEqual(state().map(([d])=>d),Object.values(files))
  }
  const r=install()
  assert.equal(r.status,0,r.stderr)
  assert.equal(digest(path),digest(engine))
  const extra=join(dirname(path),'personal.txt')
  fs.writeFileSync(extra,'personal notes')
  const before=state()
  const again=install()
  assert.equal(again.status,0,again.stderr)
  assert.deepEqual(state(),before)
  fs.appendFileSync(path,'\n// my customization')
  const custom=state()
  assert.notEqual(install().status,0)
  assert.deepEqual(state(),custom)
  assert.equal(fs.readFileSync(extra,'utf8'),'personal notes')
  assert.equal(fs.existsSync(join(home,'.gap-usage')),false)
 })
}

test('a conflict in the last tool stops the entire selection',t=>{
 const {run,home}=fixture(t)
 const file=join(home,'.gemini/agents/gap-nori.md')
 fs.mkdirSync(dirname(file),{recursive:true})
 fs.writeFileSync(file,'custom')
 assert.notEqual(run(cli,'install','core').status,0)
 assert.equal(fs.readFileSync(file,'utf8'),'custom')
 assert.deepEqual(fs.readdirSync(home),['.gemini'])
})

test('a failed check rolls back all selected targets',t=>{
 const {home,run}=fixture(t)
 const prior={...process.env}
 try{
  Object.assign(process.env,{HOME:home,USERPROFILE:home})
  if(original)assert.equal(run(original,'setup','claude').status,0)
  const before=fs.readdirSync(home,{recursive:true}).sort()
  assert.throws(()=>installTools(engine,['claude','codex','gemini'],()=>{throw Error('failed check')}),/failed check/)
  assert.deepEqual(fs.readdirSync(home,{recursive:true}).sort(),before)
  if(original)for(const [path,sha] of Object.entries(catalog.claude))assert.equal(digest(join(home,path)),sha)
 }finally{
  for(const key of ['HOME','USERPROFILE'])if(prior[key]===undefined)delete process.env[key];else process.env[key]=prior[key]
 }
})
