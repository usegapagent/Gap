#!/usr/bin/env node
import {spawnSync} from 'node:child_process'
import {createInterface} from 'node:readline/promises'
import {fileURLToPath} from 'node:url'
import {homedir} from 'node:os'
import {resolve} from 'node:path'
const engine=fileURLToPath(new URL('../skills/gap/scripts/gap.mjs',import.meta.url))
function call(args,read=false){
 const r=spawnSync(process.execPath,[engine,...args],{stdio:read?['ignore','pipe','inherit']:'inherit',encoding:'utf8'})
 if(r.error)throw r.error
 if(r.status!==0)throw Error('GAP could not finish '+args.join(' ')+'. Review the message above.')
 return r.stdout
}
async function main(){
 const [action='help',...args]=process.argv.slice(2)
 if(+process.versions.node.split('.')[0]<22)throw Error('Use Node.js 22 or newer.')
 if(['-v','--version'].includes(action)){console.log('2.4.0-pilot.1');return}
 if(['help','-h','--help'].includes(action)){
   console.log('GAP 2.4 · Smart · Seven skills\n  gap install [tool ...]  Choose tools, install and verify\n  gap check <tool ...>    Verify installed files\n  gap clients             List the 11 targets\n  gap doctor              Check your environment\nRun Replit setup from the project root. Other targets install under your home folder.')
   return
 }
 if(['doctor','clients'].includes(action)&&!args.length){call([action]);return}
 if(!['install','check'].includes(action))throw Error('Expected install, check, doctor or clients. See --help.')
 const {targets}=JSON.parse(call(['clients'],true))
 const keys=Object.keys(targets)
 const group=['claude','codex','gemini']
 let chosen=args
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
 for(const target of tools){
  const task=['setup',target,...(target==='replit'?['--project']:[])]
  if(action==='install')call(task)
  call([...task,'--check'])
  console.log('✓ '+targets[target][0]+' · files verified')
 }
 if(action==='install')console.log('Restart your coding assistant in your project. Ask it to use GAP in Smart mode.')
}
main().catch(error=>{console.error(error.message);process.exitCode=1})
