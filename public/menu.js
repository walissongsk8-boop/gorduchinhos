export const meats=['Hambúrguer','Frango','Lombo','Filé mignon','Picanha']
export const extras={'Cebola':2,'Abacaxi':3,'Salsicha':4,'Ovo':4,'Cheddar':4,'Catupiry':4,'Hambúrguer':6,'Bacon':6,'Lombo':7,'Presunto':4,'Queijo':4,'Filé':7,'Picanha':8,'Filé de frango':7}
export const flavors=['Abacaxi','Acerola','Caju','Maracujá','Morango','Tamarindo','Cupuaçu','Goiaba','Laranja','Uva']
export const groups=['Sanduíches','Linha leve','Barca','Batatas','Bebidas','Sobremesas']
export const menu=[]
function add(group,name,price,img,desc='',options=null){
 const prices=[price].flat()
 menu.push({id:menu.length,group,name,prices,img:'food/'+img+'.webp',desc,options:options|| (prices.length>1?meats:null)})
}
add(0,'X-Simples',[21,23,23,24,25],0,'Pão, queijo, alface, tomate, milho, batata.')
add(0,'X-Salada',[24,26,26,27,28],1,'Pão, queijo, ovo, alface, tomate, batata.')
add(0,'X-Milho',[25,27,27,28,29],2,'Pão, milho, queijo, ovo, alface, tomate, batata.')
add(0,'X-Bacon',[29,30,30,31,32],3,'Pão, queijo, bacon, ovo, alface, batata, milho, tomate.')
add(0,'X-Bagunça',[30,31,31,32,33],4,'Pão, queijo, ovo, bacon, salsicha, alface, tomate, batata, milho.')
add(0,'X-Tudo',[31,32,32,33,34],5,'Pão, queijo, bacon, salsicha, presunto, ovo, alface, tomate, batata, milho.')
add(0,'X-Gorduchinhos',[35,36,36,37,38],6,'Pão, duas carnes, salsicha, bacon, presunto, queijo, ovo, alface, tomate, batata, milho.')
add(0,'Super Gorduchinhos',50,7,'Pão picado, hambúrguer, filé, lombo, frango, salsicha, bacon, presunto, queijo, ovo, alface, tomate, batata, milho.')
add(1,'X-Misto',18,8,'Pão, presunto, queijo, tomate.')
add(1,'X-Hot Dog',20,9,'Pão, salsicha, queijo, tomate, batata.')
add(1,'X-Vegetariano',20,10,'Pão, queijo, ovo, alface, tomate, batata, milho.')
add(1,'X-Americano',23,11,'Pão, presunto, queijo, ovo, alface, tomate, milho, batata.')
add(2,'Barca',89.99,'barca','2 X-Tudo hambúrguer, 2 porções de batatas completas e 1 Coca 1 L. Sem alterações nos sanduíches. Não servimos no prato.')
add(3,'Batata simples',15,12)
add(3,'Batata com cheddar',18,13)
add(3,'Batata com cheddar e bacon',20,14)
add(3,'Batata com bacon',18,'batata')
// Bebidas organizadas por tipo: cada item carrega a sua subseção (sub) e o cardápio exibe os grupos nesta ordem.
export const drinkSubs=['Águas','Refrigerantes lata','Refrigerantes garrafa','Sucos','Cervejas']
;[['Refrigerante lata',7,'b0','Refrigerantes lata'],['Refrigerante 600 ml',8,'b1','Refrigerantes garrafa'],['Refrigerante 1 L',10,'b2','Refrigerantes garrafa'],['Refrigerante 2 L sabores',13,'b3','Refrigerantes garrafa'],['Coca 2 L',15,'b4','Refrigerantes garrafa'],['Água 500 ml sem gás',3,'b5','Águas'],['Água 500 ml com gás',4,'b6','Águas'],['Aquarius Fresh 500 ml',6,'b6','Águas'],['Antarctica',4,'b7','Cervejas'],['Long neck',10,'b8','Cervejas'],['Sucos',12,'suco','Sucos']].forEach(([name,price,img,sub],i)=>{add(4,name,price,img,'',i===10?flavors:null);menu[menu.length-1].sub=sub})
// Keep the existing IDs for saved carts.
// Não existe creme de laranja: só o suco tem esse sabor.
add(5,'Cremes',16,'creme','',flavors.filter(f=>f!=='Laranja'))
add(5,'Milk-shake Ovomaltine',23,'catalog/ovomaltine')
add(5,'Casquinha',6,'catalog/casquinha','Sorvete na casquinha com canudo de biscoito.')
add(5,'Cone',8,'catalog/cone','Sorvete no cone com cobertura.')
add(5,'Taça de sorvete',15,'catalog/taca','Sorvete na taça com cobertura e canudo de biscoito.')
export const money=value=>value.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
export function unit(line){
 const p=menu[line.id]
 if(p.prices[0]===null)return null
 return (p.prices[line.option]??p.prices[0])+line.adds.reduce((sum,key)=>sum+extras[key],0)
}
export const amount=line=>unit(line)===null?null:Math.round(unit(line)*100)*line.qty/100
export const total=cart=>cart.reduce((sum,line)=>sum+Math.round((amount(line)??0)*100),0)/100
export const contact='https://wa.me/5564993348307?text='
// Valores de demonstração: confirmar com a loja antes de publicar.
export const deliveryFee=5
export const store={street:'Av. Pará, 1452',city:'Iporá – GO, 76200-000',opens:19,closes:3}


// IDs 12–26 follow the existing menu. The two bacon filenames in the ZIP are reversed.
// Nenhuma foto do ZIP tinha cheddar com bacon: batatas-cheddar-e-bacon é montada (cheddar + bacon).
const photos = [
  "combos-barca",
  "batatas-tradicional",
  "batatas-cheddar",
  "batatas-cheddar-e-bacon",
  "batatas-cheddar-bacon",
  "refrigerantes-coca-lata",
  "refrigerantes-guarana-garrafa-b",
  "refrigerantes-coca-garrafa",
  "refrigerantes-fanta-garrafa-b",
  "refrigerantes-coca-2l",
  "bebidas-agua-sem-gas",
  "bebidas-agua-com-gas",
  "bebidas-aquarius",
  "bebidas-antarctica",
  "bebidas-long-neck"
]
const catalog = key => 'food/catalog/'+key+'.webp'
photos.forEach((name,i)=>menu[12+i].img=catalog(name))
menu[27].img=catalog('sucos-abacaxi')

export function productPhoto(p,option=0){
 if(p.id!==27 && p.id!==28)return p.img
 const flavor=p.options[option]
 if(!flavor)return p.img
 const slug=flavor.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
 return catalog((p.id===27?'sucos-':'cremes-')+slug)
}
