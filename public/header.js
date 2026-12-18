// Cabeçalho: aberto/fechado, progresso da rolagem e "pulo" do contador do carrinho.
// A seção atual no menu é marcada por motion.js.
import {store} from './menu.js'
const $=s=>document.querySelector(s)
const nav=$('.dock')
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches

// Aberto todos os dias das 19h às 3h, no horário de Iporá (GO).
const status=$('.dock-status'),statusText=status.querySelector('.status-text')
const hourIn=()=>+new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',hourCycle:'h23'}).format(new Date())
function updateStatus(){
 const h=hourIn(),open=h>=store.opens||h<store.closes
 status.classList.toggle('open',open)
 statusText.textContent=open?'Aberto agora · até '+store.closes+'h':'Fechado · abre às '+store.opens+'h'
}
updateStatus()
setInterval(updateStatus,60000)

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

// Menu mobile: hambúrguer abre o painel de navegação; fecha ao escolher, tocar fora ou Esc.
const toggle=$('.menu-toggle')
if(toggle){
 const links=nav.querySelector('.nav-links')
 const setMenu=open=>{
  nav.classList.toggle('menu-open',open)
  toggle.setAttribute('aria-expanded',open)
  toggle.setAttribute('aria-label',open?'Fechar menu':'Abrir menu')
 }
 toggle.addEventListener('click',()=>setMenu(!nav.classList.contains('menu-open')))
 links.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)})
 document.addEventListener('click',e=>{if(nav.classList.contains('menu-open')&&!nav.contains(e.target))setMenu(false)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('menu-open')){setMenu(false);toggle.focus()}})
}
