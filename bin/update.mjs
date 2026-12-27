// Plan all selected tools in a disposable home. Only the bundled installer runs.
// A file in the user's skill directory is always data, never the installer.
import * as fs from 'node:fs'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {homedir,tmpdir} from 'node:os'
import {dirname,join,parse} from 'node:path'

const original=JSON.parse(fs.readFileSync(new URL('./original-2.4.json',import.meta.url),'utf8'))
const stat=path=>fs.lstatSync(path,{throwIfNoEntry:false})
const hash=data=>createHash('sha256').update(data).digest('hex')
const conflict=path=>Error('Local changes or an unsafe path at '+path+'. Keep a copy and review this file before retrying.')
const same=(a,b)=>a===b||!!(a&&b&&a.equals(b))

function inspect(job,created){
 let dir=job.root
 for(const part of job.rel.split('/').slice(0,-1)){
  dir=join(dir,part)
  if(!stat(dir)){
   if(!created)return null
   fs.mkdirSync(dir,{mode:0o700})
   created.push(dir)
  }
  if(!stat(dir)?.isDirectory())throw conflict(dir)
 }
 const s=stat(job.path)
 if(!s)return null
 if(!s.isFile()||s.size>3000000)throw conflict(job.path)
 return fs.readFileSync(job.path)
}

function plan(engine,tools,scratch){
 const home=fs.realpathSync(homedir()), project=fs.realpathSync(process.cwd())
 if(tools.includes('replit')&&[home,parse(project).root,join(home,'Downloads')].includes(project))
  throw Error('Choose a Replit project folder, not your home, Downloads or filesystem root.')
 const jobs=new Map()
 const bundled=fs.readFileSync(engine)
 for(const tool of tools){
  const local=tool==='replit',root=local?project:home
  const stagedHome=join(scratch,tool,'home'),cwd=join(scratch,tool,'project')
  const base=local?cwd:stagedHome
  for(const dir of [stagedHome,cwd])fs.mkdirSync(dir,{recursive:true,mode:0o700})
  const batch=[]
  for(const [rel,fingerprint] of Object.entries(original[tool])){
   const path=join(root,rel),file=join(base,rel),job={root,rel,path}
   job.before=inspect(job)
   if(job.before){
    fs.mkdirSync(dirname(file),{recursive:true,mode:0o700})
    // The first public 2.4 engine is absent from its successor's older upgrade lists.
    const replace=rel.endsWith('/skills/gap/scripts/gap.mjs')&&hash(job.before)===fingerprint
    fs.writeFileSync(file,replace?bundled:job.before,{flag:'wx',mode:0o600})
   }
   batch.push(job)
  }
  // Let the engine apply its built-in, per-release checks to the staged files.
  const result=spawnSync(process.execPath,[engine,'setup',tool,...(local?['--project']:[])],{
   cwd,encoding:'utf8',stdio:['ignore','pipe','pipe'],
   env:{...process.env,HOME:stagedHome,USERPROFILE:stagedHome,GAP_NO_STATS:'1'}
  })
  if(result.error)throw result.error
  if(result.status!==0)throw Error(tool+' setup stopped before writing any files. '+
   (result.stderr||'Check the existing setup.').trim().replaceAll(base,root))
  for(const job of batch){
   job.after=fs.readFileSync(join(base,job.rel))
   const shared=jobs.get(job.path)
   if(shared&&(!same(job.before,shared.before)||!same(job.after,shared.after)))throw conflict(job.path)
   jobs.set(job.path,job)
  }
 }
 return [...jobs.values()].filter(j=>!same(j.before,j.after))
}

// Publish by creating an exclusive link. Never replace a file that appeared
// after inspection. Retain originals until every selected tool passes --check.
function commit(changes,verify){
 const pending=[],retained=[],created=[]
 let complete=false
 try{
  for(const j of changes){
   if(!same(inspect(j,created),j.before))throw conflict(j.path)
   j.temp=fs.mkdtempSync(join(dirname(j.path),'.gap-update-'))
   pending.push(j)
   j.next=join(j.temp,'new')
   fs.writeFileSync(j.next,j.after,{flag:'wx',mode:0o600})
   if(!same(inspect(j),j.before))throw conflict(j.path)
   if(j.before){
    const backup=join(j.temp,'original')
    fs.renameSync(j.path,backup)
    j.backup=backup
    if(!stat(backup)?.isFile()||!same(fs.readFileSync(backup),j.before))throw conflict(j.path)
   }
   fs.linkSync(j.next,j.path)
   j.published=true
  }
  verify()
  complete=true
 }catch(err){
  for(const j of pending.reverse()){
   try{
    if(j.published){
     const file=stat(j.path),staged=stat(j.next)
     if(file&&(!same(inspect(j),j.after)||file.dev!==staged.dev||file.ino!==staged.ino))throw conflict(j.path)
     if(file)fs.unlinkSync(j.path)
    }
    if(j.backup)fs.linkSync(j.backup,j.path)
   }catch{retained.push(j.temp)}
  }
  if(retained.length)throw Error(err.message+' Check recovery files in '+retained.join(', '))
  throw err
 }finally{
  for(const j of pending)if(!retained.includes(j.temp))fs.rmSync(j.temp,{recursive:true,force:true})
  if(!complete)for(const dir of created.reverse()){
   // Remove only directories created by this transaction, and only if still empty.
   try{fs.rmdirSync(dir)}catch{}
  }
 }
}

export function installTools(engine,tools,verify){
 const scratch=fs.mkdtempSync(join(fs.realpathSync(tmpdir()),'gap-install-'))
 try{
  const changes=plan(engine,tools,scratch)
  commit(changes,verify)
  const updated=changes.filter(j=>j.before).length
  console.log(changes.length?'GAP 2.4 · '+updated+(updated===1?' file updated · ':' files updated · ')+(changes.length-updated)+' added':'GAP 2.4 · already up to date')
 }finally{fs.rmSync(scratch,{recursive:true,force:true})}
}
