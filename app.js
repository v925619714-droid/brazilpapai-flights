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
 if(mode===2)a=a.filter(r=>r.stops.some(s=>(c?s.code===c:!!countries[s.code])&&s.minutes>=720));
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
 box.innerHTML='<div>Билеты · '+rub(selected.price)+'</div><div>Доплата за багаж · '+(pending&&!extra?'уточнить':rub(extra)+(pending?' + уточнить':''))+'</div><h3>'+(missing.length?'Учтено ':'Итого ≈ ')+rub(sum)+'</h3>'+(missing.length?'Осталось уточнить — '+missing.join(', ')+'. Если расходов нет, введите 0.':'По вашим оценкам на всю семью.');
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
 const route='<div class="flight"><div class="flightline"><b>'+no+' · '+flightCarrier(no.split(' ')[0])+'</b><span>Багаж · '+(live?'уточнить по участку':bagLeg(r.idx,i))+'</span></div>'+(operating?'<p>Выполняет '+operating+'</p>':'')+stamp(a,x)+stamp(b,y)+'</div>';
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
 if(d)parts.push('Вылет '+date(d)+'.2027');
 if(legs)parts.push('Рейсы '+legs.map(l=>l[4]).join(' / '));
 parts.push('Возраст детей — ', 'Багаж — '+(weight?weight+' кг':''),'Питомец — ','Бюджет — ');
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
 contact(r.day,r.legs,$('weight').value);
 budget()
}
function show(idx){
 document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',mode===i));
 $('method').textContent=['Сначала варианты в пределах 12 часов от самого быстрого. Среди них я предпочитаю один аэропорт на пересадке, меньше рейсов и затем меньшую цену.','От меньшей цены билетов к большей, даже если дорога займёт несколько дней.','Остановка от 12 часов в выбранной стране. Часть времени уйдёт на формальности и дорогу.'][mode]+($('rule').value==='manual'?' Сравнение по цене билетов до индивидуальных доплат.':'');
 if($('petFilter').checked)$('method').textContent+=' Скрыты Wizz Air, easyJet, Emirates и Qatar Airways. У остальных перевозчиков проверьте ограничения и наличие мест для питомца.';
 prepare();ordered=rank(day,via);position=Math.max(0,ordered.findIndex(r=>r.idx===idx));detail();
 $('calendarMode').textContent='Режим «'+$('tabs').children[mode].textContent+'». Для каждой даты и страны показана цена первого подходящего маршрута в этом режиме.';
 $('lowest').hidden=mode===1;
 $('dates').innerHTML=days.map(d=>{let v=rank(d,via)[0];return '<button data-day="'+d+'" aria-pressed="'+(day===d)+'">'+date(d)+'<b>'+(v?fareText(v):'Нет данных')+'</b></button>'}).join('');
 $('list').innerHTML=Object.entries(countries).map(([k,name])=>({k,name,v:rank(day,k)[0]})).sort((a,b)=>(a.v?.price??Infinity)-(b.v?.price??Infinity)).map(({k,name,v})=>'<button class="row" data-via="'+k+'" aria-pressed="'+(via===k)+'" '+(!v&&via!==k?'disabled':'')+'><b>'+name+'</b><span>'+(v?date(v.day)+' · '+duration(v.time)+(v.change?' · смена аэропорта':''):'Нет данных в этом режиме')+'</span><b>'+(v?fareText(v):'—')+'</b></button>').join('');
}
document.querySelectorAll('#tabs button').forEach((b,i)=>b.onclick=()=>{mode=i;show()});
for(const key of ['day','via'])$(key==='day'?'dates':'list').onclick=e=>{let v=e.target.closest('button')?.dataset[key];if(!v)return;if(key==='day')day=v===day?'':v;else via=v===via?'':v;show();$('choice').scrollIntoView({block:'start'})};
function reset(){if(!$('pet').value)$('pet').value='0';day=via=$('origin').value='';mode=0;$('petFilter').checked=$('single').checked=$('protectedOnly').checked=false;$('rule').value='same';$('weight').value='23'}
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
  const stops=gaps.map(minutes=>({minutes})),places=legs.slice(1).map(l=>airportInfo(l[0]).city);
  const same=idx>=0?'В архиве Яндекса те же рейсы стоили '+rub(all[idx].base)+'. Условия тарифов могут различаться.':'В архивной выборке с багажом точного совпадения нет.';
  return '<details class="offer" data-offer="'+quotes.indexOf(offers[i])+'"><summary><span>'+places.join(' → ')+'<small>'+airportInfo(legs[0][0]).name+' · '+duration(time)+' · '+bag+' кг на взрослого</small></span><b>'+rub(price)+'</b></summary><div class="inside"><p>'+same+'</p><p>Время местное. Уточните багаж по каждому участку, нормы для детей и условия перевозки животных у фактических перевозчиков.</p>'+petDetails(operators)+legs.map((_,j)=>legHTML({legs,stops,operators},j,true)).join('')+tutuLink(d,'Найти билеты на Туту')+' <a href="#liveDays">К датам Туту</a>'+(idx>=0?' <button data-archive="'+idx+'">Изучить тариф Яндекса ↓</button>':'')+'</div></details>';
 }).join('');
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
 reset();day=all[idx].day;$('rule').value='manual';show(+idx);$('choice').scrollIntoView()
};
$('sourceNote').textContent='★ Минимум среди '+quotes.length+' предложений в просмотренных карточках. Для '+quotes.filter(q=>q[3]>=0).length+' предложений совпали все рейсы и время с архивом Яндекса. Нажмите на маршрут для сравнения.';
show();
liveSearch(quoteDay(quotes[0]));
contact();
