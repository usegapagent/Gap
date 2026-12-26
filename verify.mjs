import {mkdtempSync,readFileSync,rmSync,readdirSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const home=mkdtempSync(join(tmpdir(),'gap-check-'))
const root=fileURLToPath(new URL('.',import.meta.url))
try {
 const cwd=join(home,'fixture')
 mkdirSync(cwd)
 for(const flags of [[],['--check']])
  execFileSync(process.execPath,[join(root,'skills/gap/scripts/gap.mjs'),'setup','codex',...flags],{cwd,env:{HOME:home,USERPROFILE:home,TMPDIR:home,PATH:process.env.PATH}})
 let n=0
 for(const [folder,target] of [['skills','.agents/skills'],['agents/codex','.codex/agents']]){
  const local=join(root,folder), installed=join(home,target)
  const files=base=>readdirSync(base,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>join(f.parentPath,f.name).slice(base.length+1)).sort()
  const list=files(local)
  assert.deepEqual(list,files(installed))
  for(const file of list){
   assert(readFileSync(join(local,file)).equals(readFileSync(join(installed,file))),file+' differs')
   n++
  }
 }
 assert.equal(n,24)
 console.log('Verified the coordinator, seven skills and seven agent profiles.')
} finally {rmSync(home,{recursive:true,force:true})}
