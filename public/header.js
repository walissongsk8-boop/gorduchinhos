// Cabeçalho: aberto/fechado, seção atual, progresso da rolagem e contador do carrinho.
const $=s=>document.querySelector(s)
const nav=$('.dock')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches

// Aberto todos os dias das 19h às 3h, no horário de Iporá (GO).
const status=$('.status'),statusText=$('.status-text')
const hourIn=()=>+new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',hourCycle:'h23'}).format(new Date())
function updateStatus(){
 const h=hourIn(),open=h>=19||h<3
 status.classList.toggle('open',open)
 statusText.textContent=open?'Aberto agora · até 3h':'Fechado · abre às 19h'
 status.title=open?'Aberto agora, até as 3h':'Fechado, abre às 19h'
}
updateStatus()
setInterval(updateStatus,60000)

// Marca no menu a seção que está no meio da tela.
const links=[...document.querySelectorAll('.dock-links a')]
const sections=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean)
const visible=new Map()
const spy=new IntersectionObserver(entries=>{
 entries.forEach(e=>visible.set(e.target,e.isIntersecting))
 const current=sections.find(s=>visible.get(s))
 links.forEach(a=>{
  if(current&&a.getAttribute('href')==='#'+current.id)a.setAttribute('aria-current','true')
  else a.removeAttribute('aria-current')
 })
},{rootMargin:'-45% 0px -50% 0px'})
sections.forEach(s=>spy.observe(s))

// Barra de progresso da rolagem.
let ticking=false
function progress(){
 ticking=false
 const max=document.documentElement.scrollHeight-innerHeight
 nav.style.setProperty('--progress',max>0?Math.min(1,scrollY/max).toFixed(4):0)
}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(progress)}},{passive:true})
addEventListener('resize',progress)
progress()

// Pulo no contador quando um item entra no carrinho.
const count=$('.count')
let last=count.textContent
new MutationObserver(()=>{
 if(reduced||+count.textContent<=+last){last=count.textContent;return}
 last=count.textContent
 count.classList.remove('bump');void count.offsetWidth;count.classList.add('bump')
}).observe(count,{childList:true,characterData:true,subtree:true})
