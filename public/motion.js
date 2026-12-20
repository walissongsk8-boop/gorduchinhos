gsap.registerPlugin(ScrollTrigger)
const $=s=>document.querySelector(s)
const nav=$('.dock')
const navLinks=[...nav.querySelectorAll('.nav-links a')]
const sections=[
 [$('#inicio'),'#inicio'], [$('#vitrine'),'#cardapio'], [$('#barca'),'#barca'],
 [$('#acompanhamentos'),'#cardapio'], [$('#cardapio'),'#cardapio'], [$('#loja'),'#loja']
]
let stops=[],activeLink,navHeight,pageEnd
function navigation(){
 const marker=scrollY+navHeight+12
 const current=scrollY>=pageEnd-2?'#loja':stops.findLast(stop=>stop.top<=marker)?.href || '#inicio'
 if(current===activeLink)return
 activeLink=current
 for(const link of navLinks){
  if(link.hash===current)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 }
}
function measureSections(){
 navHeight=nav.offsetHeight
 pageEnd=document.documentElement.scrollHeight-innerHeight
 stops=sections.map(([element,href])=>({top:element.getBoundingClientRect().top+scrollY,href}))
 navigation()
}
ScrollTrigger.addEventListener('refresh',measureSections)
new ResizeObserver(measureSections).observe(document.body)
measureSections()
window.addEventListener('scroll',navigation,{passive:true})
const mm=gsap.matchMedia()
mm.add('(prefers-reduced-motion:no-preference)',()=>{
 const link=(trigger,start,end)=>({trigger,start,end,scrub:.28,invalidateOnRefresh:true})
 const intro=gsap.timeline({scrollTrigger:link('#vitrine','top 98%','top 8%')})
 intro.to('main section',{opacity:.12,scale:.94,duration:.9,ease:'none'},0)
 .from('.shop',{clipPath:'polygon(0 10%,100% 0,100% 100%,0 100%)',duration:.6},0)
 .from('.stage',{y:80,rotation:-3,scale:.86,opacity:.4,duration:.83},.06)
 .from('.counter',{y:36,opacity:0,duration:.36},.57)
 gsap.fromTo('.stage',{yPercent:0,scale:1,opacity:1},{yPercent:10,scale:.9,opacity:.28,scrollTrigger:link('#vitrine','bottom 65%','bottom top')})
 gsap.fromTo('.combo>img',{scale:.84,yPercent:5,rotation:-2},{scale:1,yPercent:0,rotation:0,ease:'sine.inOut',scrollTrigger:link('#barca','top bottom','bottom 40%')})
 gsap.from('.comboCopy h2',{xPercent:-14,opacity:0,scrollTrigger:link('#barca','top 82%','top 22%')})
 gsap.from('.comboCopy p, #comboBuy',{y:44,opacity:.05,stagger:.13,scrollTrigger:link('#comboDesc','top 102%','top 80%')})
 gsap.to('.comboCopy',{opacity:.18,scrollTrigger:link('#barca','bottom 36%','bottom top')})
 gsap.from('.directory h2, .filters',{y:36,opacity:.1,stagger:.16,scrollTrigger:link('#cardapio','top 94%','top 36%')})
 gsap.from('#items',{y:64,scrollTrigger:link('#cardapio','top 95%','top 32%')})


 gsap.from('.contact-info h2',{y:16,opacity:.65,scrollTrigger:link('.contact-info','top bottom','clamp(top 72%)')})
 const stage=$('.stage')
 const pan=gsap.quickTo('.track','x',{duration:.6,ease:'power2.out'})
 const lift=gsap.quickTo('.track','y',{duration:.6,ease:'power2.out'})
 const tilt=e=>{
  if(e.pointerType!=='mouse')return
  const rect=stage.getBoundingClientRect()
  pan(((e.clientX-rect.left)/rect.width-.5)*30)
  lift(((e.clientY-rect.top)/rect.height-.5)*14)
 }
 const reset=()=>{pan(0);lift(0)}
 stage.addEventListener('pointermove',tilt)
 stage.addEventListener('pointerleave',reset)
 return ()=>{stage.removeEventListener('pointermove',tilt);stage.removeEventListener('pointerleave',reset)}
})
new ResizeObserver(()=>ScrollTrigger.refresh()).observe($('#items'))

