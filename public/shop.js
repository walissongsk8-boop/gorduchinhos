import {startPanels} from './panels.js'
﻿import {productPhoto,menu,meats,extras,groups,money,amount,total,contact,deliveryFee,store,drinkSubs} from './menu.js'
const $=s=>document.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const wrap=gsap.utils.wrap(0,12)
const stage=$('.stage'),protein=$('#protein')
const opts=values=>values.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')
protein.innerHTML=opts(meats)
let index=3,locked=false
const slides=Array.from({length:5},(_,i)=>{
 const img=new Image()
 img.alt=''
 img.draggable=false
 img.dataset.place=i-2
 $('.track').append(img)
 return img
})
function pose(k){
 return {x:k*stage.clientWidth*.46,yPercent:-50,
 scale:k===0?1:.69,rotationY:k*-32,rotation:k*6,zIndex:5-Math.abs(k),opacity:k===0?1:Math.abs(k)===1?.55:0}
}
function position(){
 slides.forEach(img=>{
  const k=+img.dataset.place
  img.src='food/s'+wrap(index+k)+'.webp'
  gsap.set(img,pose(k))
 })
}
function price(){
 const p=menu[index]
 $('#custom').textContent='Personalizar · '+money(p.prices[protein.value]??p.prices[0])
}
function display(){
 const p=menu[index], title=$('.giant')
 title.textContent=p.name
 title.style.fontSize='160px'
 title.style.fontSize=Math.min(stage.clientWidth*.245,160*stage.clientWidth*.95/title.scrollWidth,stage.clientHeight*.63)+'px'
 $('.summary h2').textContent=p.name
 $('.position').textContent=String(index+1).padStart(2,'0')+'   /   12'
 $('.summary p').textContent=p.desc
 $('.variant').hidden=!p.options
 price()
}
const motion=gsap.timeline({paused:true,repeat:-1,yoyo:true})
;['milho','batata','milho-2','batata-2','milho','batata'].forEach((name,i)=>{
 const img=new Image()
 img.src='food/'+name+'-float.webp'
 $('.particles').append(img)
 motion.to(img,{y:i%2?14:-18,rotation:(i%2?-1:1)*34,ease:'sine.inOut',duration:2.4+i*.22},0)
})
new IntersectionObserver(([entry])=>motion.paused(reduced||!entry.isIntersecting)).observe(stage)
function move(dir){
 if(locked)return
 locked=true
 index=wrap(index+dir)
 const done=()=>{position();locked=false}
 if(reduced){
  slides.forEach(img=>img.dataset.place=gsap.utils.wrap(-2,3,+img.dataset.place-dir))
  display();done();return
 }
 const tl=gsap.timeline({onComplete:done,defaults:{duration:.71,ease:'power3.inOut'}})
 slides.forEach(img=>{
  const k=+img.dataset.place-dir
  img.dataset.place=gsap.utils.wrap(-2,3,k)
  tl.to(img,pose(k),0)
 })
 tl.fromTo('.giant',{xPercent:dir*12,opacity:0},{xPercent:0,opacity:1},0)
 .fromTo('#custom',{y:6,opacity:.7},{y:0,opacity:1,duration:.35},.1)
 .fromTo('.summary',{y:15,opacity:0},{y:0,opacity:1,duration:.42},.09)
 .to('.light',{xPercent:index%2?8:-8,opacity:.68+index%4*.1},0)
 .fromTo('.particles',{xPercent:dir*5},{xPercent:0},0)
 display()
}
$('.prev').onclick=()=>move(-1)
$('.next').onclick=()=>move(1)
stage.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
}
let start=null
stage.onpointerdown=e=>{
 if(e.target.closest('button')||!e.isPrimary)return
 start=[e.clientX,e.clientY]
 stage.setPointerCapture(e.pointerId)
}
stage.onpointercancel=()=>start=null
stage.onpointerup=e=>{
 if(!start)return
 const dx=e.clientX-start[0],dy=e.clientY-start[1]
 start=null
 if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1)
 else if(Math.abs(dx)<8){
  const x=(e.clientX-stage.getBoundingClientRect().left)/stage.clientWidth
  if(x<.2||x>.8)move(x<.2?-1:1)
  else customize(index,menu[index].options?+protein.value:0)
 }
}
protein.onchange=price
$('#custom').onclick=()=>customize(index,menu[index].options?+protein.value:0)
window.addEventListener('resize',()=>{if(!locked){position();display()}})
position();display()
document.fonts.ready.then(display)
$('#comboDesc').textContent=menu[12].desc
$('#comboBuy').textContent='Pedir barca · '+money(menu[12].prices[0])
$('#comboBuy').onclick=()=>quickAdd(12)


// Aberto agora? Usa o horário de Iporá (Brasília), qualquer que seja o fuso do visitante.
function storeStatus(){
 const hour=+new Intl.DateTimeFormat('pt-BR',{hour:'numeric',hourCycle:'h23',timeZone:'America/Sao_Paulo'}).format(new Date())
 const open=hour>=store.opens||hour<store.closes
 const el=$('.status')
 el.hidden=false
 el.dataset.open=open
 el.textContent=open?'Aberto agora · fecha às '+store.closes+'h':'Fechado agora · abre às '+store.opens+'h'
}
storeStatus();setInterval(storeStatus,60000)
$('.contact-whatsapp').href=contact+encodeURIComponent('Olá, Gorduchinhos! Gostaria de falar com a loja.')
groups.forEach((name,i)=>{
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=()=>{category(i); document.querySelector('#cardapio').scrollIntoView({block:'start'})}
 $('.filters').append(b)
})
const imageOf=(p,option)=>p.id<12?'food/s'+p.id+'.webp':productPhoto(p,option)
function category(group){
 Array.from($('.filters').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===group))
 $('#items').replaceChildren()
 const items=menu.filter(p=>p.group===group)
 if(group===4)items.sort((a,b)=>drinkSubs.indexOf(a.sub)-drinkSubs.indexOf(b.sub))
 let currentSub=null
 items.forEach(p=>{
  if(group===4&&p.sub!==currentSub){currentSub=p.sub;const h=document.createElement('h3');h.className='subhead';h.textContent=currentSub;$('#items').append(h)}
  const row=document.createElement('button')
  row.className='row'
  row.style.setProperty('--i',p.id%8)
  row.dataset.product=p.id
  row.innerHTML='<img loading="lazy" alt="" src="'+imageOf(p)+'"><span><b>'+p.name+'</b><span>'+p.desc+'</span></span><b>'+(p.prices[0]?(p.prices.length>1?'<small>A partir de</small>':'')+money(p.prices[0]):'Consultar')+'</b><i>+</i>'
  row.onclick=()=>customize(p.id)
  $('#items').append(row)
 })
}
category(0)

const drawer=$('#drawer'), content=$('#content')
// v2: a lista de sabores dos cremes mudou (sem laranja); carrinhos antigos apontariam para o sabor errado.
const key='gorduchinhos-cart-v2'
let cart=[]
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(Array.isArray(saved)&&saved.every(l=>Number.isInteger(l.qty)&&l.qty>0&&menu[l.id]&&(!menu[l.id].options||l.option<menu[l.id].options.length)&&(Number.isFinite(amount(l))||menu[l.id].group===5)))cart=saved
}catch{}
const cost=l=>amount(l)===null?'A consultar':money(amount(l))
const pendingPrice=()=>cart.some(l=>amount(l)===null)
const subtotal=()=>cart.some(l=>amount(l)!==null)?money(total(cart)):'A consultar'
const notice=()=>pendingPrice()?'<p class="quote">Sobremesas sob consulta. A loja confirma a disponibilidade e o preço pelo WhatsApp. O subtotal inclui apenas os itens com preço informado.</p>':''
function quickAdd(id,option=0){
 cart.push({id,option,qty:1,adds:[],note:''})
 persist();basket()
}
function persist(){
 $('.count').textContent=cart.reduce((s,l)=>s+l.qty,0)
 $('[data-cart]').setAttribute('aria-label','Meu carrinho, quantidade de itens '+$('.count').textContent)
 try{localStorage.setItem(key,JSON.stringify(cart))}catch{}
}
persist()
function open(title,html){
 $('#drawerTitle').textContent=title
 content.innerHTML=html
 if(!drawer.open)drawer.showModal()

 drawer.scrollTop=0
 if(!reduced)gsap.fromTo(content,{opacity:0,y:14},{opacity:1,y:0,overwrite:true,duration:.32})
}
$('#close').onclick=()=>drawer.close()
drawer.onclick=e=>{if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)drawer.close()}
$('[data-cart]').onclick=basket
const stepper=qty=>'<div class="step"><button type="button" aria-label="Diminuir">−</button><b>'+qty+'</b><button type="button" aria-label="Aumentar">+</button></div>'
function bindStep(node,line,update){
 node.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
  line.qty=Math.max(1,Math.min(99,line.qty+(i?1:-1)))
  node.querySelector('b').textContent=line.qty;update()
 })
}
function customize(id,option=0){
 const p=menu[id],line={id,option,qty:1,adds:[],note:''}
 open(p.name,'<img class="detail" src="'+imageOf(p,option)+'" alt=""><p>'+p.desc+'</p>'+
 (p.options?'<label>'+(p.group===0?'Tipo de carne':'Sabor')+'<select id="choice">'+opts(p.options.map((name,i)=>name+(p.prices.length>1?' · '+money(p.prices[i]):'')))+'</select></label>':'')+
 (p.group<=1?'<details><summary>Adicionais</summary>'+Object.entries(extras).map(([name,cost])=>'<label class="extra"><input type="checkbox" value="'+name+'">'+name+'<span>+ '+money(cost)+'</span></label>').join('')+'</details>':'')+
 (p.group===2?'':'<label>Observações<textarea maxlength="180" placeholder="Escreva aqui, se precisar"></textarea></label>')+
 '<div class="actions">'+stepper(1)+'<button class="cta" id="add"></button></div>')
 function update(){
  line.adds=Array.from(content.querySelectorAll('input:checked'),el=>el.value)
  $('#add').textContent='Adicionar · '+cost(line)
 }
 if(p.options){
  $('#choice').value=option
  $('#choice').onchange=e=>{line.option=+e.target.value
   if(p.group>=4) $('.detail').src=imageOf(p,line.option)
   update()}
 }
 content.querySelectorAll('input').forEach(el=>el.onchange=update)
 bindStep($('.step'),line,update)
 update()
 $('#add').onclick=()=>{
  line.note=content.querySelector('textarea')?.value.trim()||''
  cart.push(line);persist();basket()
 }
}
function description(l){
 return [menu[l.id].options?.[l.option],...l.adds.map(a=>'+ '+a),l.note?'Obs.: '+l.note:''].filter(Boolean).join(' · ')
}
function basket(){
 open('Meu carrinho','<div id="lines"></div>')
 if(!cart.length){
  content.innerHTML='<p>Seu carrinho está vazio.</p><button class="cta" id="continue">Escolher um lanche</button>'
 }else{
  cart.forEach((line,i)=>{
   const p=menu[line.id],item=document.createElement('div')
   item.className='line'
   item.innerHTML='<img src="'+imageOf(p,line.option)+'" alt=""><div><b>'+p.name+'</b><p></p>'+stepper(line.qty)+'</div><div><b>'+cost(line)+'</b><button>Remover</button></div>'
   item.querySelector('p').textContent=description(line)
   item.lastElementChild.querySelector('button').onclick=()=>{cart.splice(i,1);persist();basket()}
   bindStep(item.querySelector('.step'),line,()=>{persist();item.lastElementChild.querySelector('b').textContent=cost(line);$('#subtotal').textContent=subtotal()})
   $('#lines').append(item)
  })
  $('#lines').insertAdjacentHTML('afterend',notice()+'<h3 class="between">Subtotal <span id="subtotal">'+subtotal()+'</span></h3><button id="checkout" class="cta full">Continuar pedido →</button><button id="continue" class="full">Adicionar mais itens</button>')
  $('#checkout').onclick=checkout
 }
 $('#continue').onclick=()=>{drawer.close();$('#cardapio').scrollIntoView()}
}
let draft={}
const pixKey='pix@exemplo.invalid'
const cents=value=>Math.round(value*100)/100
// Aceita "100", "100,00", "R$ 1.000,50"...
function parseMoney(text){
 let clean=String(text).replace(/[^\d,.]/g,'')
 if(clean.includes(','))clean=clean.replace(/\./g,'').replace(',','.')
 const value=parseFloat(clean)
 return Number.isFinite(value)?value:NaN
}
function checkout(){
 open('Finalizar pedido',notice()+'<form id="order">'+
 '<label>Seu nome<input required maxlength="65" name="nome" autocomplete="name"></label>'+
 '<label>Como receber<select name="modo"><option>Entrega</option><option>Retirada</option></select></label>'+
 '<fieldset id="address"><label>Rua e número<input name="rua" required maxlength="110" autocomplete="street-address"></label><label>Bairro<input name="bairro" required maxlength="90"></label><label>Complemento ou referência<input maxlength="100" name="ref"></label></fieldset>'+
 '<p id="fee"></p>'+
 '<label>Pagamento<select name="pagamento"><option>Pix</option><option>Dinheiro</option><option>Cartão</option></select></label>'+
 '<div id="pix" class="pay"><b>Pix · Demonstração</b><h3 id="pixTotal"></h3>Chave de exemplo · '+pixKey+'<br><button type="button" id="copyPix">Copiar chave</button><p>Sem cobrança. Aguarde a confirmação do valor e a chave oficial da loja pelo WhatsApp.</p><label class="extra"><input type="checkbox" name="pago">Já fiz o Pix e vou enviar o comprovante</label></div>'+
 '<div id="cash" class="pay"><label>Precisa de troco?<select name="troco"><option value="nao">Não, vou pagar o valor certo</option><option value="sim">Sim, preciso de troco</option></select></label><label id="changeFor">Troco para quanto?<input name="trocoPara" inputmode="decimal" maxlength="12" placeholder="Ex.: 100,00"></label></div>'+
 '<div id="card" class="pay"><label>Tipo de cartão<select name="cartao"><option>Crédito</option><option>Débito</option></select></label><p id="cardNote"></p></div>'+
 '<div class="totals"><p>Itens <span id="tItems"></span></p><p id="tFeeRow">Taxa de entrega <span id="tFee"></span></p><h3 class="between">Total <span id="tTotal"></span></h3></div>'+
 '<p>O WhatsApp abrirá com o resumo do pedido para você conferir e enviar. A loja confirma o pedido e o horário.</p>'+
 '<button class="cta full">Enviar pedido pelo WhatsApp ↗</button><button type="button" class="full" id="back">Voltar ao carrinho</button></form>')
 const form=$('#order'),fields=form.elements
 for(const el of fields){
  if(!el.name||!(el.name in draft))continue
  if(el.type==='checkbox')el.checked=!!draft[el.name]
  else el.value=draft[el.name]
 }
 const delivery=()=>fields.modo.value==='Entrega'
 const fee=()=>delivery()?deliveryFee:0
 const grand=()=>cents(total(cart)+fee())
 const grandText=()=>cart.some(l=>amount(l)!==null)?money(grand())+(pendingPrice()?' + itens a consultar':''):'A consultar'
 function sync(){
  const box=$('#address')
  box.disabled=box.hidden=!delivery()
  const pay=fields.pagamento.value
  $('#pix').hidden=pay!=='Pix'
  $('#cash').hidden=pay!=='Dinheiro'
  $('#card').hidden=pay!=='Cartão'
  const needChange=pay==='Dinheiro'&&fields.troco.value==='sim'
  $('#changeFor').hidden=!needChange
  fields.trocoPara.disabled=!needChange
  fields.trocoPara.required=needChange
  $('#fee').textContent=delivery()?'Taxa de entrega em Iporá: '+money(deliveryFee)+'.':'Retirada no balcão: '+store.street+', Iporá. Sem taxa de entrega.'
  $('#cardNote').textContent=delivery()?'O entregador leva a maquininha.':'Pague no balcão, na retirada.'
  $('#tItems').textContent=subtotal()
  $('#tFee').textContent=money(fee())
  $('#tFeeRow').hidden=!delivery()
  $('#tTotal').textContent=$('#pixTotal').textContent=grandText()
  draft=Object.fromEntries(new FormData(form))
  draft.pago=fields.pago.checked
 }
 form.oninput=sync;sync()
 fields.trocoPara.addEventListener('input',()=>fields.trocoPara.setCustomValidity(''))
 $('#copyPix').onclick=e=>{
  navigator.clipboard?.writeText(pixKey).then(()=>e.target.textContent='Chave copiada ✓',()=>{})
 }
 $('#back').onclick=basket
 form.onsubmit=e=>{
  e.preventDefault();sync()
  for(const el of form.querySelectorAll('input[required]:enabled'))if(!el.value.trim()){el.value='';el.reportValidity();return}
  const due=grand()
  let change
  if(!fields.trocoPara.disabled){
   change=parseMoney(fields.trocoPara.value)
   if(!(change>due)){
    fields.trocoPara.setCustomValidity('Informe um valor maior que o total de '+money(due)+'.')
    fields.trocoPara.reportValidity();return
   }
  }
  const items=cart.map(l=>{
   const detail=description(l)
   return '• '+l.qty+'x '+menu[l.id].name+(detail?' ('+detail+')':'')+' — '+cost(l)
  })
  let payment
  if(draft.pagamento==='Pix')payment=draft.pago?'Pix — pagamento já realizado. Envio o comprovante nesta conversa.':'Pix — vou pagar quando a loja confirmar o pedido.'
  else if(draft.pagamento==='Dinheiro')payment=change?'Dinheiro — troco para '+money(change)+' (troco de '+money(cents(change-due))+').':'Dinheiro — não preciso de troco.'
  else payment='Cartão de '+draft.cartao.toLowerCase()+(delivery()?' — levar a maquininha.':' — pago na retirada.')
  const text=[
   '*Novo pedido — Gorduchinhos*',
   'Cliente: '+draft.nome.trim(),
   '',
   '*Itens*',
   ...items,
   '',
   'Subtotal: '+subtotal(),
   ...(delivery()?['Taxa de entrega: '+money(deliveryFee)]:[]),
   '*Total: '+grandText()+'*',
   '',
   ...(delivery()
    ?['*Entrega*','Endereço: '+draft.rua.trim()+' — '+draft.bairro.trim(),...(draft.ref?.trim()?['Referência: '+draft.ref.trim()]:[])]
    :['*Retirada no balcão*',store.street+' — Iporá']),
   '',
   '*Pagamento*',
   payment
  ].join('\n')
  window.open(contact+encodeURIComponent(text),'_blank','noopener,noreferrer')
 }
}


startPanels(quickAdd,customize)
