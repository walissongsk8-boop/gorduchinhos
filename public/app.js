import {compileTimeline} from './timeline.mjs'
const {count}=await fetch('manifest.json').then(r=>r.json())
const starts=[0,.10,.24,.35,.58,.79]
const frames=[0,8,27,37,96,140,191]
const sample=compileTimeline(starts,count)
const $=s=>document.querySelector(s)
const canvas=$('canvas'), ctx=canvas.getContext('2d',{alpha:false})
const panels=[...document.querySelectorAll('article div')]
const button=$('footer>button'), stage=$('section')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=gsap.utils.clamp(0,1)
const smooth=x=>x*x*(3-2*x)
let lastScene=-1,lastLabel
function compose({p,scene,local,finish}){
 if(lastScene!==scene){
  panels.forEach((panel,i)=>{
   panel.style.visibility=i===scene?'visible':'hidden'

  })
  lastScene=scene
 }
 const label=p===1?'Escolher lanche':p===0?'Role para montar':scene===5?'Ver o final':'Próxima camada'
 if(lastLabel!==label){
  button.textContent=label
  
  lastLabel=label
 }
 const enter=scene?smooth(clamp(local/.19)):1
 const leave=scene===5?0:smooth(clamp((local-.81)/.19))
 const style=panels[scene].style
 // Só escreve no DOM quando o valor muda: cada escrita custa um recálculo de estilo.
 const opacity=reduced?'1':String(.1+.9*(enter-leave))
 if(style.opacity!==opacity)style.opacity=opacity
 if(blur){
  const filter='blur('+((1-enter+leave)*3).toFixed(2)+'px)'
  if(style.filter!==filter)style.filter=filter
 }
 style.transform='translateY('+((1-enter-leave)*38).toFixed(1)+'px)'
 const end=reduced?Math.round(finish):Math.round(finish*1000)/1000
 if(end!==lastFinish){stage.style.setProperty('--finish',end);lastFinish=end}
}
// O desfoque dos títulos grandes pesa na GPU de celular: fica só em telas com mouse.
const blur=!reduced&&matchMedia('(pointer:fine)').matches
let lastFinish
const picture=$('picture')
// Quadros decodificados (pesados na memória) ficam só perto da posição atual;
// os arquivos comprimidos (blobs, ~50 KB cada) ficam guardados para redecodificar sem rede.
const cache=new Map(),pending=new Map(),failed=new Set(),blobs=new Map(),downloads=new Map()
let mode,target=-1,direction=1,queue=[],raf,state,drawn=-1,zoom
function invalidate(){
 if(!ticking&&!raf)raf=requestAnimationFrame(paint)
}
// Se o quadro exato ainda não chegou, mostra o mais próximo já pronto em vez de congelar.
function nearest(){
 if(cache.has(target))return target
 for(let n=1;n<count;n++){
  const behind=target-n*direction, ahead=target+n*direction
  if(cache.has(behind))return behind
  if(cache.has(ahead))return ahead
 }
 return -1
}
function paint(){
 raf=0
 if(state)compose(state)
 const index=nearest()
 if(index<0||index===drawn)return
 const bitmap=cache.get(index)
 if(canvas.width!==bitmap.width){
  canvas.width=bitmap.width
  canvas.height=bitmap.height
 }
 if(mode==='mobile'){
  // Abra o enquadramento antes de as batatas alcançarem as bordas do quadro.
  // Usa scale (só composição) em vez de width, que forçaria novo layout a cada quadro.
  const scale=(1.32+.42*(1-smooth(clamp((index-18)/23)))).toFixed(3)
  if(scale!==zoom)canvas.style.scale=zoom=scale
 }else if(zoom){canvas.style.scale='';zoom=undefined}
 ctx.drawImage(bitmap,0,0)
 canvas.dataset.frame=drawn=index
 if(!picture.hidden)picture.hidden=true
}
function url(index){return mode+'/'+String(index).padStart(3,'0')+'.webp'}
function download(index,priority){
 if(blobs.has(index))return Promise.resolve(blobs.get(index))
 const address=url(index), forMode=mode
 if(downloads.has(address))return downloads.get(address)
 const job=fetch(address,{priority})
  .then(r=>{if(!r.ok)throw Error(r.status);return r.blob()})
  .then(blob=>{if(forMode===mode)blobs.set(index,blob);return blob})
  .finally(()=>downloads.delete(address))
 downloads.set(address,job)
 return job
}
function pump(){
 while(queue.length&&pending.size<4&&!document.hidden){
  const index=queue.shift()
  if(cache.has(index)||pending.has(index)||failed.has(index))continue
  const token={aborted:false}
  pending.set(index,token)
  download(index,'high')
   .then(blob=>createImageBitmap(blob))
   .then(bitmap=>{
    if(token.aborted){bitmap.close();return}
    cache.set(index,bitmap)
    if(drawn!==target)invalidate()
   }).catch(()=>{if(!token.aborted)failed.add(index)})
   .finally(()=>{if(pending.get(index)===token)pending.delete(index);pump();prefetch()})
 }
}
// Em segundo plano, baixa todos os quadros (sem decodificar) para a rolagem
// não depender da rede. Respeita economia de dados e conexões lentas.
const connection=navigator.connection
const frugal=()=>connection&&(connection.saveData||/(^|-)2g$/.test(connection.effectiveType))
let prefetching=0,cursor=0
function prefetch(){
 if(frugal()||document.hidden)return
 while(prefetching<2&&pending.size<2&&cursor<count){
  const index=cursor++
  if(blobs.has(index)||downloads.has(url(index)))continue
  prefetching++
  download(index,'low').catch(()=>{}).finally(()=>{prefetching--;prefetch()})
 }
}
function present(p,force=false){
 if(document.hidden)return
 // A montagem termina aos 88% da rolagem e o quadro final fica travado:
// os últimos quadros da sequência ainda se mexem (o pão "respira"), e sem a
// trava esse micro-movimento vira tremida quando a rolagem desacelera no fim.
 const {scene,local}=sample(Math.min(1,p/.88))
 const frame=frames[scene]+Math.min(frames[scene+1]-frames[scene]-1,Math.floor(local*(frames[scene+1]-frames[scene])))
 const next=p>=.88?191:frame
 state={p,scene,local,finish:smooth(clamp((p-.88)/.12))}
 invalidate()
 const variant=innerWidth<=800?'mobile':'desktop'
 if(!force&&next===target&&variant===mode)return
 if(next!==target)direction=next>target?1:-1
 target=next
 const wanted=new Set([target])
 for(let n=1;n<=(variant==='mobile'?10:12);n++){
  for(const i of [target+n*direction,target-n*direction]){
   if(i>=0&&i<count&&(n<=6||i===target+n*direction))wanted.add(i)
  }
 }
 for(const [i,b] of cache)if(mode!==variant||!wanted.has(i)){b.close();cache.delete(i)}
 for(const [i,t] of pending)if(mode!==variant||!wanted.has(i)){t.aborted=true;pending.delete(i)}
 if(mode!==variant){failed.clear();blobs.clear();cursor=0;drawn=-1}
 mode=variant
 queue=[...wanted]
 pump()
}
gsap.registerPlugin(ScrollTrigger)
const clock={p:0}
let goal=0, ticking=false
function step(time,ms){
 const delta=goal-clock.p
 clock.p=reduced||Math.abs(delta)<.00015?goal:clock.p+delta*(1-Math.exp(-ms/85))
 present(clock.p)
 paint()
 if(clock.p===goal){
  gsap.ticker.remove(step)
  ticking=false
 }
}
function follow(t){
 goal=t.progress
 if(!ticking){
  ticking=true
  gsap.ticker.add(step)
 }
}
const trigger=ScrollTrigger.create({trigger:'main',start:'top top',end:'bottom bottom',
 onUpdate:follow,onRefresh:t=>{follow(t);present(clock.p,true)}})
function jump(t){scrollTo(0,Math.ceil(t*.88*trigger.end))}
button.onclick=()=>{
 if(clock.p===1)document.querySelector('#vitrine').scrollIntoView()
 else if(state.scene===5)scrollTo(0,trigger.end)
 else jump(starts[state.scene+1]+.035)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  queue=[]
  pending.forEach(t=>t.aborted=true);pending.clear()
  cache.forEach(b=>b.close());cache.clear();drawn=-1
 }else present(clock.p,true)
})
window.addEventListener('online',()=>{failed.clear();present(clock.p,true)})
clock.p=goal=trigger.progress;present(clock.p,true)





