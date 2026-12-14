import {productPhoto,menu,money,contact} from './menu.js'

const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const copy=[
 'Batatas fritas, na versão simples.',
 'Batatas com cobertura de cheddar.',
 'Cheddar sobre as batatas e bacon por cima.',
 'Porção de batatas com bacon.',
 'Refrigerante em lata para acompanhar o lanche.',
 'Garrafa de 600 ml.',
 'Um litro de refrigerante para dividir.',
 'Garrafa de dois litros. Indique o sabor nas observações.',
 'Coca em garrafa de dois litros.',
 'Garrafa individual de água sem gás.',
 'Água com gás em garrafa de 500 ml.',
 'Aquarius Fresh em garrafa de 500 ml.',
 'Cerveja Antarctica.',
 'Cerveja em garrafa long neck.',
 'Escolha uma das dez opções de sabor.',
 'Escolha o sabor do seu creme.',
 'Milk-shake de Ovomaltine.'
]
const titles=['Batatas','Bebidas','Sobremesas']
const signs=['Para acompanhar','Para beber','Para fechar']
const $=s=>document.querySelector(s)
function tear(node,seed){
 // Two independent contours give the edge a narrow strip of exposed paper.
 const points=[]
 let y=9
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<=210;i++){
  y=Math.max(2,Math.min(18,y+random()*6-3))
  points.push((100*i/210).toFixed(2)+'% '+(y+random()*5).toFixed(1)+'px')
 }
 node.style.setProperty('--edge','polygon('+points.join(',')+',100% 100%,0 100%)')
}
function decorate(node,type){
 const particles=node.querySelector('.garnish')
 particles.replaceChildren()
 const kinds=type==='fries'?['batata','batata-2','batata','batata-2','batata']:type==='feast'?['milho','batata','milho-2','batata-2','milho']:Array(5).fill(type)
 for(const kind of kinds){
  const piece=document.createElement('i')
  piece.className=kind
  if(kind.startsWith('batata')||kind.startsWith('milho'))piece.style.backgroundImage='url(food/'+kind+'-float.webp)'
  particles.append(piece)
 }
}
function animatePanel(panel){
 const pieces=panel.querySelector('.garnish')
 const float=gsap.timeline({paused:true,repeat:-1,yoyo:true})
 Array.from(pieces.children).forEach((el,i)=>{
  float.to(el,{y:i%2?17:-19,x:i%2?-7:9,rotation:(i%2?1:-1)*22,duration:2.6+i*.28,ease:'sine.inOut'},0)
 })
 const watcher=new IntersectionObserver(([entry])=>float.paused(!entry.isIntersecting))
 watcher.observe(panel)
 const scroll={trigger:panel,start:'top bottom',end:'bottom top',scrub:.32}
 gsap.fromTo(pieces,{yPercent:9},{yPercent:-9,ease:'none',scrollTrigger:scroll})
 if(panel.id==='sobremesas'){
  gsap.fromTo(panel.querySelector('.visual'),{backgroundPosition:'50% 25%'},{backgroundPosition:'50% 75%',ease:'none',scrollTrigger:scroll})
 }
 if(panel.classList.contains('feature')){
  gsap.fromTo(panel.querySelector('.frame'),{scale:.88,rotation:-2,yPercent:5},{scale:1,rotation:1,yPercent:-3,ease:'sine.inOut',scrollTrigger:scroll})
  gsap.from(panel.querySelector('.info'),{y:48,opacity:.08,scrollTrigger:{trigger:panel,start:'top 94%',end:'top 30%',scrub:.27}})
  gsap.to(panel.querySelector('.info'),{y:-30,scrollTrigger:{trigger:panel,start:'bottom 32%',end:'bottom top',scrub:.27}})
 }
 return ()=>watcher.disconnect()
}
function build(panel,i,quickAdd,customize){
 const products=menu.filter(p=>p.group===i+3)
 const desserts=panel.id==='sobremesas'
 const q=s=>panel.querySelector(s)
 panel.tabIndex=0
 panel.setAttribute('role','region')
 panel.setAttribute('aria-label',titles[i])
 panel.innerHTML='<div class="visual"><div class="frame"></div></div><div class="garnish" aria-hidden="true"></div>'+
 '<div class="info"><div class="kicker">'+signs[i]+'</div><h2>'+titles[i]+'</h2>'+
 '<div class="swap"><button aria-label="Produto anterior">←</button><span></span><button aria-label="Próximo produto">→</button></div>'+
 '<div class="details" aria-live="polite"><h3></h3><p></p><label hidden>Sabor <select></select></label><div class="buy"><b></b><button class="cta">Adicionar ao carrinho</button></div></div>'+
 '<button class="edit">Personalizar pedido ↗</button><a class="ask" hidden target="_blank" rel="noopener">Consultar pelo WhatsApp ↗</a></div>'
 let current=[2,0,0][i]
 if(desserts){
  products.push(...products.splice(0,2))
  const strip=document.createElement('div')
  strip.className='flavors'
  strip.setAttribute('role','group')
  strip.setAttribute('aria-label','Escolher sobremesa')
  products.forEach((p,index)=>{
   const button=document.createElement('button')
   button.setAttribute('aria-label',p.name)
   button.title=p.name
   const thumb=new Image()
   thumb.src=productPhoto(p)
   thumb.alt=''
   button.append(thumb)
   button.onclick=()=>{if(index!==current)render(index-current)}
   strip.append(button)
  })
  q('.details').before(strip)
 }
 const flavor=q('select')
 let revision=0
 async function showPhoto(p,option,direction){
  const request=++revision
  const photo=new Image()
  photo.alt=[p.name,p.options?.[option]].filter(Boolean).join(' · ')
  photo.draggable=false
  photo.src=productPhoto(p,option)
  const frame=q('.frame')
  try { await photo.decode() }
  catch {
   if(request===revision)frame.replaceChildren(document.createTextNode(photo.alt))
   return
  }
  if(request!==revision)return
  const prior=frame.lastElementChild
  if(!prior||reduce.matches){
   frame.replaceChildren(photo)
   return
  }
  gsap.killTweensOf(frame.children)
  frame.replaceChildren(prior,photo)
  gsap.to(prior,{opacity:0,scale:.92,duration:.28,onComplete:()=>prior.remove()})
  gsap.fromTo(photo,{xPercent:direction*5,scale:.87,rotation:direction*3,opacity:0},
   {opacity:1,xPercent:0,scale:1,rotation:0,duration:.55,ease:'power3.out'})
 }
 function render(step=0){
  current=(current+step+products.length)%products.length
  const p=products[current],unknown=p.prices[0]===null
  showPhoto(p,0,Math.sign(step))
  if(desserts)Array.from(q('.flavors').children).forEach((b,n)=>b.setAttribute('aria-pressed',n===current))
  flavor.onchange=()=>showPhoto(p,flavor.selectedIndex,1)
  panel.dataset.item=p.id
  q('.swap span').textContent=String(current+1).padStart(2,'0')+' / '+String(products.length).padStart(2,'0')
  q('h3').textContent=p.name
  q('p').textContent=p.desc||copy[p.id-13]
  q('.buy b').textContent=unknown?'A consultar':money(p.prices[0])
  q('label').hidden=!p.options
  flavor.replaceChildren(...(p.options||[]).map(name=>new Option(name)))
  q('.ask').hidden=!unknown
  q('.edit').hidden=unknown
  q('.ask').href=contact+encodeURIComponent('Olá! Gostaria de saber o preço e a disponibilidade de '+p.name+'.')
  q('.cta').onclick=()=>quickAdd(p.id,Math.max(0,flavor.selectedIndex))
  q('.edit').onclick=()=>customize(p.id,Math.max(0,flavor.selectedIndex))
  if(!step)decorate(panel,['fries','ice','sugar'][i])
  const parts=q('.garnish')
  parts.dataset.kind=p.id===29?'chocolate':p.id===16?'bacon':p.id%2?'odd':'even'
  if(step&&!reduce.matches){

   gsap.fromTo(q('.details'),{x:Math.sign(step)*24,opacity:.15},{x:0,opacity:1,duration:.34,overwrite:true})
   gsap.fromTo(parts,{xPercent:Math.sign(step)*6,opacity:0},{xPercent:0,opacity:1,duration:.62,overwrite:'auto'})
  }
  const next=new Image()
  next.src=productPhoto(products[(current+1)%products.length])
 }
 render()
 q('.swap button:first-child').onclick=()=>render(-1)
 q('.swap button:last-child').onclick=()=>render(1)
 panel.onkeydown=e=>{
  if(e.target===flavor)return
  if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();render(e.key==='ArrowRight'?1:-1)}
 }
 let down
 panel.onpointerdown=e=>{
  if(!e.isPrimary||e.target.closest('a,button,label'))return
  down=[e.clientX,e.clientY]
  panel.setPointerCapture(e.pointerId)
 }
 panel.onpointercancel=()=>down=null
 panel.onpointerup=e=>{
  if(!down)return
  const dx=e.clientX-down[0],dy=e.clientY-down[1]
  down=null
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))render(dx<0?1:-1)
 }
}
export function startPanels(quickAdd,customize){
 document.querySelectorAll('.torn').forEach((el,i)=>tear(el,172+i*713))
 document.querySelectorAll('.feature').forEach((el,i)=>build(el,i,quickAdd,customize))
 decorate($('#barca'),'feast')
 const mm=gsap.matchMedia()
 mm.add('(prefers-reduced-motion:no-preference)',()=>{
  document.querySelectorAll('.torn').forEach(panel=>gsap.fromTo(panel,{'--curl':'-13px'},{'--curl':'3px',ease:'none',scrollTrigger:{trigger:panel,start:'top bottom',end:'top 25%',scrub:.25}}))
  const stop=Array.from(document.querySelectorAll('.feature,#barca'),animatePanel)
  return ()=>stop.forEach(fn=>fn())
 })
 ScrollTrigger.refresh()
}

