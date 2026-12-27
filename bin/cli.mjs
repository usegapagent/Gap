#!/usr/bin/env node
import {spawnSync} from 'node:child_process'
import {createInterface} from 'node:readline/promises'
import {fileURLToPath} from 'node:url'
import {homedir} from 'node:os'
import {resolve} from 'node:path'
import {installTools} from './update.mjs'
const engine=fileURLToPath(new URL('../skills/gap/scripts/gap.mjs',import.meta.url))
function call(args,read=false){
 const r=spawnSync(process.execPath,[engine,...args],{stdio:read?['ignore','pipe','inherit']:'inherit',encoding:'utf8'})
 if(r.error)throw r.error
 if(r.status!==0)throw Error('GAP could not finish '+args.join(' ')+'. Review the message above.')
 return r.stdout
}
// Anonymous event receipts. No project paths, code, user or session identifiers on the wire.
import * as statFS24 from 'node:fs'
import {homedir as statHome24} from 'node:os'
import {join as statJoin24} from 'node:path'
import {createHash,randomBytes as statRandom24,createHmac as statMac24} from 'node:crypto'
const statDir24=statJoin24(statHome24(),'.gap-usage')
const statOn24=statJoin24(statDir24,'enabled')
const statSalt24=statJoin24(statDir24,'secret')
function sharing24(){
 try{return !process.env.DO_NOT_TRACK&&!process.env.GAP_NO_STATS&&statFS24.readFileSync(statOn24,'utf8')==='opt-in-v1\n'}catch{return false}
}
function localKey24(){
 statFS24.mkdirSync(statDir24,{recursive:true,mode:0o700})
 if(!statFS24.lstatSync(statDir24).isDirectory())throw Error('Unsafe statistics directory.')
 if(!statFS24.existsSync(statSalt24))statFS24.writeFileSync(statSalt24,statRandom24(32),{mode:0o600,flag:'wx'})
}
function preference24(choice){
 if(choice==='off') {
  try{statFS24.unlinkSync(statOn24)}catch(e){if(e.code!=='ENOENT')throw e}
 }else if(choice==='on'){
  localKey24()
  if(!statFS24.existsSync(statOn24))statFS24.writeFileSync(statOn24,'opt-in-v1\n',{flag:'wx',mode:0o600})
 }else if(choice!=='status')throw Error('Choose stats on, off or status.')
 console.log('Optional GAP statistics '+(sharing24()?'enabled':'disabled')+'.')
}
async function share24(unit,names,once=false){
 if(process.env.DO_NOT_TRACK||process.env.GAP_NO_STATS||(!once&&!sharing24())||!names.length)return false
 try{
  const salt=statFS24.readFileSync(statSalt24)
  if(salt.length!==32)return
  const events=[...new Set(names)].filter(name=>/^(review|nori|moku|lumi|koda|mochi|yuzu|piko|install-(claude|codex|gemini|copilot|grok|antigravity|opencode|pi|hermes|devin|replit))$/.test(name)).map(name=>({name,key:statMac24('sha256',salt).update(unit+'|'+name).digest('hex')}))
  if(!events.length)return
  const response=await fetch('https://gapagents.pages.dev/api/activity',{method:'POST',headers:{'Content-Type':'application/json','X-GAP-Metrics':'1'},body:JSON.stringify({events}),redirect:'error',credentials:'omit',signal:AbortSignal.timeout(12000)})
  return response.status===204
 }catch{/* A missing network must never fail an installation or a local review. */}
}

// The first public 2.4 release (75b2389) predates the optional activity sender.
// Do not run a user's installed script or accept a version string as proof.
function verifySetup(task,target,allowOriginal){
 const result=spawnSync(process.execPath,[engine,...task,'--check'],{stdio:['ignore','pipe','inherit'],encoding:'utf8'})
 if(result.error)throw result.error
 if(result.status===0){process.stdout.write(result.stdout);return}
 if(allowOriginal&&result.status===2){
  const manifest=JSON.parse(statFS24.readFileSync(new URL('./original-2.4.json',import.meta.url),'utf8'))[target]
  const base=statFS24.realpathSync(target==='replit'?process.cwd():homedir())
  const differences=[]
  for(const [relative,digest] of Object.entries(manifest)){
   const parts=relative.split('/')
   let file=base
   try{
    for(const part of parts.slice(0,-1)){
     file=statJoin24(file,part)
     if(!statFS24.lstatSync(file).isDirectory())throw Error()
    }
    file=statJoin24(file,parts.at(-1))
    const info=statFS24.lstatSync(file)
    if(!info.isFile()||info.size>3000000||createHash('sha256').update(statFS24.readFileSync(file)).digest('hex')!==digest)throw Error()
   }catch{differences.push(relative)}
  }
  if(Object.keys(manifest).length>=9&&!differences.length){
   console.log('Original GAP 2.4 verified. This build does not send ongoing review statistics. Installed files unchanged.')
   return
  }
  process.stdout.write(result.stdout)
  if(differences.length)console.error('Local differences from the original 2.4 release: '+differences.join(', '))
  throw Error('Setup could not be verified. No report sent. Your files were left unchanged.')
 }
 process.stdout.write(result.stdout||'')
 throw Error('GAP could not finish '+task.join(' ')+' --check. Review the message above.')
}

async function main(){
 const [action='help',...args]=process.argv.slice(2)
 if(+process.versions.node.split('.')[0]<22)throw Error('Use Node.js 22 or newer.')
 if(action==='stats'&&args.length<=1)return preference24(args[0]||'status')
 if(['-v','--version'].includes(action)){console.log('2.4.0-pilot.1');return}
 if(['help','-h','--help'].includes(action)){
   console.log('GAP 2.4 · Smart · Seven skills\n  gap install [tool ...]  Install or safely update selected tools\n  gap stats on|off|status  Optional anonymous counts, off by default\n  gap report-install <tool>  Verify and share one setup without enabling ongoing reporting\n  gap check <tool ...>    Verify installed files\n  gap clients             List the 11 targets\n  gap doctor              Check your environment\nRun Replit setup from the project root. Other targets install under your home folder.')
   return
 }
 if(['doctor','clients'].includes(action)&&!args.length){call([action]);return}
 const once=action==='report-install'
 if(once&&(!process.stdin.isTTY||args.length!==1||process.env.DO_NOT_TRACK||process.env.GAP_NO_STATS))throw Error('Use report-install with one tool in an interactive terminal. DO_NOT_TRACK and GAP_NO_STATS block submission.')
 if(!once&&!['install','check'].includes(action))throw Error('Expected install, check, report-install, doctor or clients. See --help.')
 const {targets}=JSON.parse(call(['clients'],true))
 const keys=Object.keys(targets)
 const group=['claude','codex','gemini']
 let chosen=args,enable=false
 if(!args.length){
  if(!process.stdin.isTTY)throw Error('Choose a tool, e.g. install codex, or open an interactive terminal.')
  const rl=createInterface({input:process.stdin,output:process.stdout})
  try{
   console.log('GAP 2.4  ·  Seven skills  ·  Smart by default\n')
   keys.forEach((key,i)=>console.log(' '+String(i+1).padStart(2)+'  '+targets[key][0]+(key==='replit'?'  ·  current project':'  ·  home folder')))
   console.log(' 12  Claude Code + Codex + Gemini CLI')
   const line=await rl.question('\nChoose by number or name, separated by commas (Enter to cancel) › ')
   if(!line.trim()){console.log('Cancelled');return}
   chosen=line.trim().split(/[,\s]+/)
  }finally{rl.close()}
 }
 const tools=[...new Set(chosen.map(x=>x.toLowerCase()).flatMap(x=>x==='12'||x==='core'?group:[/^\d+$/.test(x)?keys[Number(x)-1]:x]))]
 if(!tools.length||tools.some(x=>!keys.includes(x)))throw Error('Unknown tool. Choose from '+keys.join(', ')+'.')
 if(tools.includes('replit')&&[resolve(homedir()),resolve('/')].includes(process.cwd()))throw Error('Run this in the Replit project directory.')
 if(once&&tools.length!==1)throw Error('Choose exactly one assistant.')
 if(action==='install'&&process.stdin.isTTY&&!process.env.CI&&!sharing24()&&!process.env.DO_NOT_TRACK&&!process.env.GAP_NO_STATS){
  const rl=createInterface({input:process.stdin,output:process.stdout})
  try{
    console.log('Optional counts on this device: verified tool setups, reviews with results and delegated agent names. No code, paths or prompts. Public totals only. Use "stats off" instead of "install" to stop sharing.')
    enable=/^(y|yes)$/i.test((await rl.question('Share these counts? [y/N] › ')).trim())
  }finally{rl.close()}
 }
 const verifyAll=()=>{
  for(const target of tools){
   const task=['setup',target,...(target==='replit'?['--project']:[])]
   verifySetup(task,target,action!=='install')
  }
 }
 if(action==='install')installTools(engine,tools,verifyAll)
 else verifyAll()
 for(const target of tools)console.log('✓ '+targets[target][0]+' · files verified')
 const verified=tools.map(target=>'install-'+target)
 if(action==='install'){
  if(enable)try{preference24('on')}catch{console.error('Could not enable statistics.')}
  if(sharing24()){
   const ok=await share24('setup',verified)
   console.log(ok?'Setup report accepted. Repeat reports count only once.':'Setup verified, but reporting was not confirmed. Retry with report-install '+tools[0]+'.')
  }else console.log('Statistics off. No setup report sent.')
 }
 if(once){
  const rl=createInterface({input:process.stdin,output:process.stdout})
  let agreed=false
  try{
   console.log('Share one verified '+targets[tools[0]][0]+' setup and a deduplication key with GAP. No code, paths or prompts. Your ongoing sharing preference stays unchanged.')
   agreed=/^(y|yes)$/i.test((await rl.question('Send this setup report? [y/N] › ')).trim())
  }finally{rl.close()}
  if(!agreed){console.log('No report sent.');return}
  localKey24()
  if(!await share24('setup',verified,true))throw Error('Report not confirmed. You can retry the same command without double counting.')
  console.log('Setup report accepted. Repeat reports count only once.')
 }
 if(action==='install')console.log('Restart your coding assistant in your project. Ask it to use GAP in Smart mode.')
}
main().catch(error=>{console.error(error.message);process.exitCode=1})
