const $=id=>document.getElementById(id),rub=n=>n.toLocaleString('ru-RU')+' ₽',duration=n=>Math.floor(n/60)+' ч '+n%60+' мин',date=s=>s.slice(8,10)+'.'+s.slice(5,7),local=s=>date(s)+' '+s.slice(11);
const countries={TR:'Турция',QA:'Катар',ET:'Эфиопия',AE:'ОАЭ',MA:'Марокко',CN:'Китай',RS:'Сербия',AZ:'Азербайджан',KZ:'Казахстан',BY:'Беларусь',UZ:'Узбекистан',EG:'Египет',BH:'Бахрейн',BE:'Бельгия',PT:'Португалия',ES:'Испания',DE:'Германия',FR:'Франция',IT:'Италия'};
let mode=0,day='',via='',selected,position=0,pool=[],ordered=[];
const days=[...new Set(routes.map(r=>r[3][0][2].slice(0,10)))].sort();
const all=routes.map(([base,time,self,legs,wait],idx)=>{
 const stops=legs.slice(0,-1).map((l,i)=>({code:geo[l[1]][2],minutes:wait[i],change:l[1]!==legs[i+1][0]}));
 return {idx,base,time,self,legs,stops,change:stops.some(s=>s.change),day:legs[0][2].slice(0,10)}
});
function prepare(){
 const target=+$('weight').value,rule=$('rule').value;
 setBagWeight(target);
 pool=all.filter(r=>{
  if($('petFilter').checked&&(r.legs.some(l=>/^(W4|W6|W9|U2|EK|QR) /.test(l[4]))||audit[r.idx][2].includes('Emirates')))return false;
  if(($('origin').value&&r.legs[0][0]!==$('origin').value)||($('single').checked&&r.change)||($('protectedOnly').checked&&r.self))return false;
  const fares=[[r.base,audit[r.idx][1]],...(alternatives[r.idx]||[])];
  const found=fares.find(([,bags])=>rule==='manual'||(bags.every(([n,w])=>n>=1&&w>=target)&&(rule!=='same'||bags.every(([n,w])=>n===bags[0][0]&&w===bags[0][1]))));
  if(!found)return false;
  [r.price,r.bags]=found;
  r.plus=r.bags.some(([n,w])=>!n||w<target);
  return true;
 });
}
function rank(d,c){
 let a=pool.filter(r=>(!d||r.day===d)&&(!c||r.stops.some(s=>s.code===c)));
 const quick=Math.min(...a.map(r=>r.time));
 return a.sort((x,y)=>(mode===0&&(Number(x.time>quick+720)-Number(y.time>quick+720)||x.change-y.change||x.legs.length-y.legs.length))||x.price-y.price||x.time-y.time)
}
function budget(){
 const values=['rate','nights','rides','pet'].map(id=>$(id).value);
 const [rate,nights,rides,pet]=values.map(Number),box=$('total');
 if(!selected){box.textContent='Выберите доступный вариант';return}
 const {extra,pending}=bagCost(selected.idx);
 if([rate,nights,rides,pet].some(x=>x<0||!Number.isFinite(x))||!Number.isInteger(nights)){box.textContent='Проверьте суммы и целое число ночей';return}
 const sum=selected.price+extra+rate*nights+rides+pet;
 const missing=[];
 if(pending)missing.push('багаж');
 if(!values[1]||(nights&&!values[0]))missing.push('ночёвки');
 if(!values[2])missing.push('переезды');
 if(!values[3])missing.push('питомец');
 box.innerHTML='<div>Билеты · '+rub(selected.price)+'</div><div>Доплата за багаж · '+(pending&&!extra?'уточнить':rub(extra)+(pending?' + уточнить':''))+'</div><h3>'+(missing.length?'Учтено ':'Итого ≈ ')+rub(sum)+'</h3>'+(missing.length?'Осталось уточнить — '+missing.join(', ')+'.':'');
}
function map(r){
 const codes=[...new Set(r.legs.flatMap(l=>l.slice(0,2)))];
 const point=k=>[geo[k][0],-geo[k][1]];
 let svg='<path fill="#388374" d="'+land+'"/>';
 for(let i=0;i<r.legs.length;i++){
 const [a,b]=r.legs[i], [x,y]=point(a),[u,v]=point(b);
 if(i&&r.legs[i-1][1]!==a)svg+='<path d="M'+point(r.legs[i-1][1])+' L'+point(a)+'" stroke="white" stroke-dasharray="1 1"/>';
 svg+='<path fill="none" stroke="#ffe079" stroke-width=".65" d="M'+[x,y]+' Q'+[(x+u)/2,(y+v)/2-Math.abs(x-u)*.13]+' '+[u,v]+'"/>'
 }
 for(let k of codes){let [x,y]=point(k);svg+='<circle cx="'+x+'" cy="'+y+'" r="1.25" fill="#ffe079"><title>'+k+'</title></circle>';if([r.legs[0][0],'FLN'].includes(k))svg+='<text x="'+(x-5)+'" y="'+(y+(k==='FLN'?6:-3))+'" fill="white" font-size="4">'+k+'</text>'}
 $('map').innerHTML=svg;$('caption').textContent=codes.map(code=>airportInfo(code).city).join(' · ')+'  /  '+fareText(r)
}
const fareText=r=>rub(r.price)+(r.plus?' +':'');
function legHTML(r,i,live=false){
 const [a,b,x,y,no]=r.legs[i],s=r.stops[i],operating=live?r.operators[i]:audit[r.idx][2][i];
 const stamp=(code,t)=>'<div class="point"><time>'+t.slice(11)+'<span>'+date(t)+'</span></time>'+airportHTML(code)+'</div>';
 const route='<div class="flight"><div class="flightline"><b>'+no+' · '+flightCarrier(no.split(' ')[0])+'</b><span>Багаж · '+(r.allowance?r.allowance[i]:live?'уточнить по участку':bagLeg(r.idx,i))+'</span></div>'+(operating&&operating!==flightCarrier(no.split(' ')[0])?'<p>Выполняет '+operating+'</p>':'')+stamp(a,x)+stamp(b,y)+'</div>';
 if(!s)return route;
 const next=r.legs[i+1][0];
 let warnings=[];
 if(s.change)warnings.push('Смена аэропорта');
 if(s.minutes<120)warnings.push('Меньше двух часов между рейсами');
 if(y.slice(0,10)!==r.legs[i+1][2].slice(0,10))warnings.push('Вылет в другой день');
 if(s.code!==geo[next][2])warnings.push('Переезд через границу');
 return route+'<div class="stop '+(warnings.length?'attention':'')+'"><b>Пересадка · '+airportInfo(b).city+' · '+duration(s.minutes)+'</b>'+(warnings.length?'<div>'+warnings.join(' · ')+'</div>':'')+transferHTML(b,next,s.minutes)+'</div>';
}
function contact(d,legs,weight){
 const parts=['#БразилПапай Хочу бесплатный разбор маршрута Москва → Флорианополис'];
 if(legs===best.legs)parts.push('Касабланка · 28 часов, четыре чемодана по 23 кг, собака 13 кг');
 if(d)parts.push('Вылет '+date(d)+'.2027');
 if(legs)parts.push('Рейсы '+legs.map(l=>l[4]).join(' / '));
 if(legs===best.legs)parts.push('Возраст детей — 4 и 5 лет','Бюджет — ');
 else parts.push('Возраст детей — ', 'Багаж — '+(weight?weight+' кг':''),'Питомец — ','Бюджет — ');
 $('contact').href='https://t.me/volbir_ai?text='+encodeURIComponent(parts.join('\n'));
}
function detail(){
 const r=selected=ordered[position];
 contact(day);
 $('pager').hidden=ordered.length<2;
 $('position').textContent=(position+1)+' / '+ordered.length;
 $('prev').disabled=!position;$('next').disabled=position>=ordered.length-1;
 $('count').textContent='Подходит вариантов · '+ordered.length;
 $('luggage').hidden=!r;
 if(!r){
  $('choice').innerHTML='Нет предложений по этим условиям. Уменьшите вес чемодана, измените дату или выберите варианты с доплатой.<p><button id="emptyReset">Сбросить фильтры</button></p>';
  $('emptyReset').onclick=clearFilters;
  $('luggage').innerHTML='';$('map').innerHTML='';$('caption').textContent='Нет данных';budget();return
 }
 map(r);
 const diff=r.price-Math.min(...ordered.map(v=>v.price));
 const delta=diff?'На '+rub(diff)+' дороже самого дешёвого тарифа в выборке.':'Минимальный тариф в этой выборке.';
 const more=r.price>r.base?'<p class="attention">Выбран другой тариф на те же рейсы. Разница с исходной ценой '+rub(r.base)+' составляет '+rub(r.price-r.base)+' за семью. Она уже включена в стоимость билетов.</p>':'';
 $('choice').innerHTML='<small>'+date(r.day)+'.2027 · '+(countries[via]||'Все страны')+' · 4 пассажира</small><h3>'+fareText(r)+' · '+duration(r.time)+'</h3><p>'+delta+' Время местное. '+(r.self?'Самостоятельная пересадка. Уточните повторную регистрацию и получение багажа.':'Проверьте, оформляются ли рейсы единым билетом.')+'</p>'+matched(r.idx)+more+(r.plus?'<p class="attention">Здесь только билеты. Сумма с вашими доплатами — в калькуляторе.</p>':'')+r.legs.map((_,i)=>legHTML(r,i)).join('')+'<div class="checks"><a target="_blank" rel="noopener" href="https://travel.yandex.ru/avia/search/result/?adult_seats=2&children_seats=2&fromId=c213&infant_seats=0&klass=economy&oneway=1&salesChannel=B2C&toId=c26402&when='+r.day+'">Проверить цену на Яндексе</a><a target="_blank" rel="noopener" href="https://www.aviasales.ru/search/MOW'+date(r.day).replace('.','')+'FLN22">Сравнить на Авиасейлс</a>'+tutuLink(r.day,'Поиск на Туту')+'<a href="#dates">К календарю</a></div>';
 $('luggage').innerHTML=bagsHTML(r.idx);
 routeHelp($('choice'));
 addHelp($('luggage').firstElementChild,'Багаж',':scope > p, [data-charges] > p:not(:has(input)),#animals > p:first-of-type');
 contact(r.day,r.legs,$('weight').value);
 budget()
}
function show(idx){
 document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',mode===i));
 $('method').textContent=['В пределах 12 часов от самого быстрого выбираю без смены аэропорта, затем по числу рейсов и цене.','Сначала самые дешёвые билеты.',][mode]+($('rule').value==='manual'?' Без доплат.':'');
 if($('petFilter').checked)$('method').textContent+=' Скрыты Wizz Air, easyJet, Emirates и Qatar Airways. У остальных перевозчиков проверьте ограничения и наличие мест для питомца.';
 prepare();ordered=rank(day,via);position=Math.max(0,ordered.findIndex(r=>r.idx===idx));detail();
 $('calendarMode').textContent='Режим «'+$('tabs').children[mode].textContent+'». Для каждой даты показана цена первого подходящего маршрута в этом режиме.';
 $('lowest').hidden=mode===1;
 $('dates').innerHTML=days.map(d=>{let v=rank(d,via)[0];return '<button data-day="'+d+'" aria-pressed="'+(day===d)+'">'+date(d)+'<b>'+(v?fareText(v):'Нет данных')+'</b></button>'}).join('');
}
document.querySelectorAll('#tabs button').forEach((b,i)=>b.onclick=()=>{mode=i;show()});
function reset(){$('through').value='';if(!$('pet').value)$('pet').value='0';day=via=$('origin').value='';mode=0;$('petFilter').checked=$('single').checked=$('protectedOnly').checked=false;$('rule').value='same';$('weight').value='23'}
function clearFilters(){reset();show();$('compare').scrollIntoView()}
$('clearFilters').onclick=$('reset').onclick=clearFilters;
$('lowest').onclick=()=>{mode=1;show();$('dates').scrollIntoView()};
$('prev').onclick=()=>{position--;detail()};$('next').onclick=()=>{position++;detail()};
document.querySelectorAll('.controls input,.controls select').forEach(i=>i.onchange=()=>show());
document.querySelectorAll('.budget input').forEach(i=>i.oninput=budget);
document.addEventListener('bagchange',budget);
$('petFilter').addEventListener('change',()=>{if($('petFilter').checked&&$('pet').value==='0')$('pet').value='';else if(!$('petFilter').checked&&!$('pet').value)$('pet').value='0';budget()});
document.querySelector('[href="#animals"]').onclick=e=>{e.preventDefault();if($('animals')){$('animals').open=true;$('animals').scrollIntoView()}else $('choice').scrollIntoView()};

function tutuLink(day,label){
 const code=date(day).replace('.','')+day.slice(0,4);
 return '<a target="_blank" rel="noopener" href="https://avia.tutu.ru/f/Moskva/Florianopolis/?class=Y&travelers=2.4-5&route%5B0%5D=491-'+code+'-1863">'+label+'</a>';
}
function matched(idx){
 const q=quotes.find(q=>q[3]===idx);
 return q?'<p class="match">Эти же рейсы на Туту 17 декабря · <b>'+rub(q[0])+'</b>. Багаж на взрослого '+q[1]+' кг. Условия тарифов могут различаться.</p>':'';
}
const quoteDay=q=>q[2][0][2].slice(0,10);
const liveDays=[...new Set(quotes.map(quoteDay))].sort();
function liveSearch(d){
 contact(d);
 const offers=quotes.filter(q=>quoteDay(q)===d);
 $('liveDays').innerHTML=liveDays.map(k=>{
  const price=quotes.find(q=>quoteDay(q)===k)[0];
  return '<button data-date="'+k+'" aria-pressed="'+(k===d)+'">'+date(k)+(price===quotes[0][0]?' ★':'')+'<b>'+rub(price)+'</b></button>';
 }).join('');
 $('liveQuotes').innerHTML='<div class="tools"><b>Вылет '+date(d)+'.2027 · '+offers.length+' предложени'+(offers.length<5?'я':'й')+'</b>'+tutuLink(d,'Проверить на Туту ↗')+'</div>'+offers.map(([price,bag,legs,idx,operators,time,gaps],i)=>{
  const stops=connections(legs,gaps),places=legs.slice(1).map(l=>airportInfo(l[0]).city);
  const same=idx>=0?'В архиве Яндекса те же рейсы стоили '+rub(all[idx].base)+'. Условия тарифов могут различаться.':'В архивной выборке с багажом точного совпадения нет.';
  return '<details class="offer" data-offer="'+quotes.indexOf(offers[i])+'"><summary><span>'+places.join(' → ')+'<small>'+airportInfo(legs[0][0]).name+' · '+duration(time)+' · '+bag+' кг на взрослого</small></span><b>'+rub(price)+'</b></summary><div class="inside"><p>'+same+'</p><p>Время местное. Уточните багаж по каждому участку, нормы для детей и условия перевозки животных у фактических перевозчиков.</p>'+petDetails(operators)+legs.map((_,j)=>legHTML({legs,stops,operators},j,true)).join('')+tutuLink(d,'Найти билеты на Туту')+' <a href="#liveDays">К датам Туту</a>'+(idx>=0?' <button data-archive="'+idx+'">Изучить тариф Яндекса ↓</button>':'')+'</div></details>';
 }).join('');
 $('liveQuotes').querySelectorAll('.inside').forEach(el=>routeHelp(el));
}
$('liveDays').onclick=e=>{const d=e.target.closest('button')?.dataset.date;if(d){liveSearch(d);if(matchMedia('(max-width:760px)').matches)$('liveQuotes').scrollIntoView()}};
$('liveQuotes').onclick=e=>{
 const offer=e.target.closest('.offer');
 if(offer){
  const q=quotes[offer.dataset.offer];
  contact(quoteDay(q),q[2])
 }
 const idx=e.target.dataset.archive;
 if(!idx)return;
 $('advanced').open=true;reset();day=all[idx].day;$('rule').value='manual';show(+idx);$('choice').scrollIntoView()
};
$('sourceNote').textContent='★ Минимум среди '+quotes.length+' предложений в просмотренных карточках. Для '+quotes.filter(q=>q[3]>=0).length+' предложений совпали все рейсы и время с архивом Яндекса. Нажмите на маршрут для сравнения.';

function connections(legs,wait){
 return wait.map((minutes,i)=>({minutes,code:geo[legs[i][1]][2],change:legs[i][1]!==legs[i+1][0]}));
}
const cities=(legs,k)=>legs.slice(0,-1).map(([,code])=>{
 const city=airportInfo(code).city;
 return geo[code][2]===k?'<mark>'+city+'</mark>':city
}).join(' → ');
const flag=k=>String.fromCodePoint(...[...k].map(c=>127397+c.charCodeAt(0)));
const fresh=quotes.map(([price,bag,legs,idx,operators,time,wait])=>({price,bag,legs,idx,operators,time,stops:connections(legs,wait),day:legs[0][2].slice(0,10)}));
const best={day:'2027-02-24',legs:[
 ['SVO','CMN','2027-02-24T08:20','2027-02-24T11:35','AT 221'],
 ['CMN','GRU','2027-02-25T15:35','2027-02-25T22:25','AT 215'],
 ['GRU','FLN','2027-02-26T06:35','2027-02-26T07:55','LA 3300']
],operators:['Royal Air Maroc','Royal Air Maroc','LATAM Airlines'],allowance:['1 × 23 кг на взрослого','2 × 23 кг на взрослого','Full · 1 × 23 кг на пассажира']};
best.stops=connections(best.legs,[1680,490]);
const costs=[89117,332658],tickets=costs.reduce((sum,n)=>sum+n,0);
const itinerary=[['Moskva/Kasablanka','491','265'],['Kasablanka/San-paulu','265','397'],['San-paulu/Florianopolis','397','1863']];
const familyInputs=[
 ['Собака до Касабланки, €',60],['Собака до Сан-Паулу, €',180],['Собака до Флорианополиса, R$',600],
 ['Доплата за детский багаж на первых рейсах, ₽',0],
 ['Novotel за номер, €',72.13],['Собака в Novotel, MAD',400],['Прочие расходы и налоги, ₽',0]
];
function totalFamily(){
 const fields=[...$('inputs').querySelectorAll('input')];
 const [a,b,c,kids,room,pet,extra]=fields.map(i=>i.valueAsNumber);
 if(fields.some(i=>!i.validity.valid)||!$('fullPrice').validity.valid){
  $('bill').textContent='Проверьте суммы. Цену Full можно оставить пустой или указать больше нуля.';
  $('headline').classList.remove('partial');$('headline').textContent='Проверьте расчёт';$('coverage').textContent='';return
 }
 const eur=89.8602,brl=14.4687,pets=(a+b)*eur+c*brl,cmn=room*eur+pet*9;
 const money=n=>rub(Math.round(n));
 const full=$('fullPrice').valueAsNumber;
 const withFull=n=>Number.isFinite(full)?money(n+full):money(n)+' без Full';
 const air=tickets+pets+kids,final=withFull(air+cmn+extra);
 $('bill').innerHTML=[['Royal Air Maroc',money(tickets)],['LATAM Full',fullLabel()],['Багаж детей',money(kids)],['Перевозка собаки',money(pets)],['Итого за перелёты',withFull(air)],['Отель',money(cmn)],['Прочие расходы',money(extra)],['Всего',final]].map(([label,value])=>'<div class="line"><span>'+label+'</span><b>'+value+'</b></div>').join('');
 $('headline').textContent=money(air+cmn+extra+(full||0));
 $('headline').classList.toggle('partial',!full);
 $('coverage').textContent=full?'Три перелёта, собака и отель · с вашей ценой Full':'Два перелёта, перевозка собаки и отель.';
}
function fullLabel(){
 const input=$('fullPrice');
 return input.value && input.validity.valid ? rub(Math.round(input.valueAsNumber))+' по вашему вводу' : 'Цена не подтверждена';
}
function familyGuide(){
 $('fullPrice').value='';
 $('fullPrice').oninput=totalFamily;
 $('inputs').innerHTML=familyInputs.map(([label,val])=>'<label>'+label+'<input type="number" step="0.01" min="0" required value="'+val+'"></label>').join('');
 $('inputs').oninput=totalFamily;
 $('defaults').onclick=familyGuide;
 totalFamily();
 $('familyFares').innerHTML=itinerary.map(([path,a,z],i)=>{
  const l=best.legs[i],d=date(l[2]);
  if(i===2)return '<div class="line"><span>26.02 · LA 3300 · Full<small>'+best.allowance[i]+'</small></span><a href="#costs">К расчёту ↑</a></div>';
  return '<div class="line"><span>'+d+' · '+l[4]+' · Classic' +'<small>'+best.allowance[i]+'</small></span><b>'+rub(costs[i])+'</b><a href="https://avia.tutu.ru/f/'+path+'/?class=Y&travelers=2.4-5&route%5B0%5D='+a+'-'+d.replace('.','')+'2027-'+z+'" target="_blank" rel="noopener">Проверить ↗</a></div>';
 }).join('');
}
const bagLabel=([n,w])=>n===0?'без багажа':n&&w?n+' × '+w+' кг':'уточнить вес';
const alphabetical=Object.keys(countries).sort((a,b)=>countries[a].localeCompare(countries[b],'ru'));
for(const k of alphabetical)for(const id of ['through','findCountry'])$(id).add(new Option(countries[k],k));
$('through').onchange=e=>{via=e.target.value;show()};
$('dates').onclick=e=>{
 const d=e.target.closest('button')?.dataset.day;
 if(d){day=d===day?'':d;show();$('choice').scrollIntoView()}
};
function minimums(strict){
 const rows=strict?[]:[...fresh];
 for(const r of all){
  const found=[[r.base,audit[r.idx][1]],...(alternatives[r.idx]||[])].find(([,bags])=>!strict||bags.every(([n,w])=>n&&w>=23&&n===bags[0][0]&&w===bags[0][1]));
  if(found)rows.push({...r,price:found[0],bags:found[1]});
 }
 rows.sort((a,b)=>a.price-b.price||a.time-b.time);
 return alphabetical.map(k=>[k,rows.find(r=>r.stops.some(s=>s.code===k))]).sort((a,b)=>(a[1]?.price??Infinity)-(b[1]?.price??Infinity));
}
let minima=[];
function renderCountries(){
 minima=minimums($('equal').checked);
 const selectedCountry=$('findCountry').value;
 $('minima').innerHTML=minima.filter(([k])=>!selectedCountry||selectedCountry===k).map(([k,r])=>{
  const label='<b>'+flag(k)+' '+countries[k]+'</b>';
  if(!r)return '<div class="country missing">'+label+'<span>Нет подходящего тарифа</span></div>';
  const luggage=r.bag?r.bag+' кг на взрослого':new Set(r.bags.map(bagLabel)).size===1?bagLabel(r.bags[0]):'разные нормы';
  return '<button class="country" data-country="'+k+'">'+label+'<span>'+cities(r.legs,k)+'<small>'+date(r.day)+' · '+duration(r.time)+' · '+luggage+(r.change?' · смена аэропорта':'')+'</small></span><strong>'+rub(r.price)+' ›</strong></button>';
 }).join('');
}
$('equal').onchange=$('findCountry').onchange=renderCountries;
function openSheet(title,html){
 $('sheetTitle').textContent=title;
 $('sheetContent').innerHTML=html;
 if(!$('sheet').open)$('sheet').showModal();
 routeHelp($('sheetContent'));
 $('sheet').scrollTop=0;
}
$('close').onclick=()=>$('sheet').close();
$('sheet').onclick=e=>{if(e.target===$('sheet'))$('sheet').close()};
function openRoute(r,title){
 contact(r.day,r.legs);
 const live=!!r.bag;
 const info=live?'Туту · 17 декабря. Багаж на взрослого '+r.bag+' кг. Уточните нормы по участкам и для детей.':('Яндекс · 15 декабря. '+(r.self?'Самостоятельная пересадка. ':'')+'Доплаты за багаж и переезды не включены.');
 const route=live?r:{...r,operators:audit[r.idx][2],allowance:r.bags.map(bagLabel)};
 openSheet(title,'<h3>'+rub(r.price)+' · '+duration(r.time)+'</h3>'+(r.self?'<b>Самостоятельная пересадка</b>':'')+'<p>'+info+' Время местное.</p>'+(live?petDetails(r.operators):'')+r.legs.map((_,i)=>legHTML(route,i,true)).join('')+'<div class="rail">'+tutuLink(r.day,'Проверить дату на Туту')+(r.idx>=0?'<button id="inspect">Тариф Яндекса и бюджет</button>':'')+'</div>');
 if($('inspect'))$('inspect').onclick=()=>{
  $('sheet').close();$('advanced').open=true;reset();day=r.day;mode=1;
  $('rule').value=!live&&$('equal').checked?'same':'manual';show(r.idx);$('choice').scrollIntoView()
 };
}
$('minima').onclick=e=>{
 const k=e.target.closest('button')?.dataset.country;
 if(k)openRoute(minima.find(x=>x[0]===k)[1],'Пересадка · '+countries[k]);
};
function renderBest(){
 familyGuide();
 $('seeBest').onclick=()=>{
  contact(best.day,best.legs,23);
  openSheet('24–26 февраля · три отдельных билета',best.legs.map((_,i)=>'<h3>'+(i===2?'Full · '+fullLabel():rub(costs[i]))+'</h3>'+legHTML(best,i,true)).join('')+'<p>Для собаки нужен отдельный запрос на каждый рейс. Стоимость перевозки в эти суммы не входит.</p><a id="billLink" href="#costs">Расходы с багажом и собакой</a>');
  $('billLink').onclick=()=>$('sheet').close()
 };
 const lowest=minima[0][1];
 $('bargain').innerHTML='<small>СРАВНИТЬ СТРАНЫ ↗</small><b>'+rub(lowest.price)+' · '+lowest.stops.length+' пересадки</b>'+duration(lowest.time)+' в пути';
 const [k,v]=Object.entries(stays).sort((a,b)=>a[1][0].price-b[1][0].price)[0];
 $('holiday').innerHTML='<small>ОСТАНОВКА НА 2–4 ДНЯ ↗</small><b>'+countries[k]+' · от '+rub(v[0].price)+'</b>Билеты за четверых';
}
function renderMatrix(){
 $('matrix').innerHTML='<div class="cells headings"><b>Страна</b><b>≈ 2 дня</b><b>≈ 3 дня</b><b>≈ 4 дня</b></div>'+Object.entries(stays).sort((a,b)=>a[1][0].price-b[1][0].price).map(([k,offers])=>{
  const city=airportInfo(offers[0].legs[0][1]).city;
  return '<div class="cells"><span>'+flag(k)+' <b>'+countries[k]+'</b><small>'+city+'</small></span>'+[2,3,4].map(n=>{
   const r=offers.find(v=>v.days===n);
   return r?'<button data-trip="'+k+'" data-length="'+n+'" aria-label="'+countries[k]+', около '+n+' дней, '+rub(r.price)+'"><b>'+rub(r.price)+'</b><small>'+duration(r.wait[0])+'</small></button>':'<span class="dash">—</span>';
  }).join('')+'</div>'
 }).join('');
}
function trip(k,n,index=0){
 const variants=stays[k].filter(r=>r.days===n),r=variants[index],legs=r.legs;
 const time=duration(r.wait[0]),city=airportInfo(legs[0][1]).city;
 const pick=variants.map((v,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+date(v.legs[0][2])+' · '+rub(v.price)+' · '+duration(v.wait[0])+'</option>').join('');
 const route={...r,stops:connections(legs,r.wait),allowance:r.bags.map(bagLabel)};
 contact(legs[0][2],legs);
 const link=l=>'<a target="_blank" rel="noopener" href="https://www.aviasales.ru/search/'+l[0]+date(l[2]).replace('.','')+l[1]+'22">'+l[0]+' → '+l[1]+' ↗</a>';
 const lines=legs.map((l,i)=>'<div class="line"><span>'+airportInfo(l[0]).city+' → '+airportInfo(l[1]).city+'<small>'+date(l[2])+' · '+bagLabel(r.bags[i])+'</small></span><b>'+rub(r.cost[i])+'</b></div>').join('');
 openSheet(countries[k]+' · '+city,'<h3>'+time+' между рейсами</h3><div>Прилёт '+local(legs[0][3])+', вылет '+local(legs[1][2])+'</div><p>Время местное, включая контроль и дорогу до города.</p><label>Из Москвы <select id="departure">'+pick+'</select></label>'+lines+'<h3>Билеты · '+rub(r.price)+'</h3><b>Сан-Паулу · '+duration(r.wait[1])+' · отдельные билеты</b><p class="notice">Багаж до Флорианополиса отдельно. Пересадка в Сан-Паулу '+duration(r.wait[1])+'. Билеты раздельные.</p>'+(k==='CN'?'<p>У рейса CA 897 возможна <a href="https://info.flightmapper.net/flight/Air_China_CCA_897" target="_blank" rel="noopener">остановка в Мадриде</a>. Проверьте условия транзита.</p>':'')+'<div class="budget" id="extra"><b>Добавьте расходы за четверых в рублях</b>'+['Багаж за весь путь','Жильё за весь срок','Все переезды'].map(t=>'<label>'+t+'<input type="number" min="0" placeholder="₽"></label>').join('')+'<strong id="tripTotal"></strong></div><div class="rail">Проверить цены '+legs.map(link).join(' ')+'</div>'+legs.map((_,i)=>legHTML(route,i,true)).join(''));
 $('departure').onchange=e=>trip(k,n,+e.target.value);
 $('extra').oninput=()=>{
  const inputs=[...$('extra').querySelectorAll('input')];
  $('tripTotal').textContent=inputs.some(i=>!i.validity.valid)?'Проверьте суммы':(inputs.every(i=>i.value)?'С учётом оценок · ':'Пока учтено · ')+rub(r.price+inputs.reduce((s,i)=>s+Number(i.value),0))
 };
}
$('matrix').onclick=e=>{
 const b=e.target.closest('button');
 if(b)trip(b.dataset.trip,+b.dataset.length)
};
function switchView(id){
 if(!['cheap','stay','best'].includes(id))id='best';
 document.querySelectorAll('.view').forEach(el=>el.hidden=el.id!==id);
 document.querySelectorAll('#switch button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.view===id));
 $('advanced').open=false;
 contact(id==='best'?best.day:null,id==='best'?best.legs:null)
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
 const id=b.dataset.view;
 history.replaceState(null,'','#'+id);switchView(id);$('switch').scrollIntoView()
});
document.querySelector('[href="#fresh"]').onclick=()=>{switchView('best');$('other').open=true};
const help=$('help');
function routeHelp(host){
 const notes=Array.from(host.querySelectorAll(':scope > p,.pets > p:first-of-type,.bp-drive .bp-refs ~ div'));
 const hints=host.querySelectorAll('.bp-place details > div:last-child');
 if(hints.length)notes.push(hints[0]);
 Array.from(hints).slice(1).forEach(n=>n.remove());
 addHelp(host,'Условия маршрута',notes);
}
function addHelp(host,title,selector){
 const notes=typeof selector==='string'?host.querySelectorAll(selector):selector;
 if(!notes.length)return;
 const content=document.createElement('div'),button=document.createElement('button');
 content.hidden=true;
 content.append(...notes);
 button.className='question';
 button.type='button';
 button.textContent='?';
 button.setAttribute('aria-label','Справка · '+title);
 button.setAttribute('aria-haspopup','dialog');
 button.onclick=()=>{
  $('helpTitle').textContent=title;
  $('helpText').append(...content.childNodes);
  help.onclose=()=>content.append(...$('helpText').childNodes);
  help.showModal();
  help.scrollTop=0;
 };
 host.classList.add('explained');
 host.append(content);
 if(host.matches('details'))host.querySelector('summary').after(button);
 else host.prepend(button);
}
help.querySelector('button').onclick=()=>help.close();
help.onclick=e=>{if(e.target===help)help.close()};
show();liveSearch(best.day);renderCountries();renderBest();renderMatrix();
switchView(location.hash.slice(1));
if(location.hash==='#fresh')$('other').open=true;
if(['#compare','#dates','#choice'].includes(location.hash))$('advanced').open=true;

function revealGuide(hash){
 const guide=document.getElementById(hash.slice(1));
 if(!guide?.matches('details.guide'))return;
 if($('best').hidden)switchView('best');
 guide.open=true;
 guide.scrollIntoView();
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a)revealGuide(a.hash)
});
window.addEventListener('hashchange',()=>revealGuide(location.hash));
revealGuide(location.hash);

addHelp(document.querySelector('.estimate'),'Состав бюджета и LATAM Full','#coverage,.fare p');
addHelp(document.querySelector('.dogNote'),'Согласование с LATAM','span');
addHelp($('costs'),'Билеты и доплаты','.breakdown,:scope > details:not(:has(input)),:scope > p,:scope > details:has(input) > p,.priceform p');
addHelp($('walk'),'План поездки',[$('walk').querySelector('.climate'),$('walk').querySelector('p:not(.planNotes p)'),$('walk').querySelector('.planNotes')]);
addHelp($('dog'),'Перевозка и документы','.petgrid,:scope > p,.notice,:scope > details');
addHelp($('kids'),'Детские тарифы и багаж',':scope > p');
addHelp($('cheap'),'Цены по странам','.hint');
addHelp($('stay'),'Остановки',':scope > p');
addHelp($('fresh'),'Календарь Туту',':scope > p');
addHelp($('compare'),'Порядок сортировки','#method');
addHelp($('calendar'),'Цены по датам',':scope > p');
addHelp(document.querySelector('#compare .budget'),'Доплаты',':scope > p');
addHelp(document.querySelector('#apply section'),'Что написать в заявке','.instructions');
$('example').onclick=()=>switchView('best');
addHelp($('pick'),'Источники и проверка цен',Array.from($('accuracy').children).slice(1));
$('accuracy').remove();
