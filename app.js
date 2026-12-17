const $=id=>document.getElementById(id),rub=n=>n.toLocaleString('ru-RU')+' ₽',duration=n=>Math.floor(n/60)+' ч '+n%60+' мин',date=s=>s.slice(8,10)+'.'+s.slice(5,7),local=s=>date(s)+' '+s.slice(11);
const countries={TR:'Турция',QA:'Катар',ET:'Эфиопия',AE:'ОАЭ',MA:'Марокко',CN:'Китай',GB:'Великобритания',PT:'Португалия',ES:'Испания',DE:'Германия',FR:'Франция',IT:'Италия'};
let mode=0,day='',via='',selected;
const days=[...new Set(routes.map(r=>r[3][0][2].slice(0,10)))].sort();
const all=routes.map(([price,time,self,legs,wait])=>{
 const stops=legs.slice(0,-1).map((l,i)=>({code:geo[l[1]][2],minutes:wait[i],change:l[1]!==legs[i+1][0]}));
 return {price,time,self,legs,stops,change:stops.some(s=>s.change),day:legs[0][2].slice(0,10)}
});
function choose(d,c){
 let a=all.filter(r=>(!d||r.day===d)&&(!c||r.stops.some(s=>s.code===c)));
 if(mode===2)a=a.filter(r=>r.stops.some(s=>(c?s.code===c:!!countries[s.code])&&s.minutes>=720));
 if(!a.length)return null;
 if(!mode){
 const quick=Math.min(...a.map(r=>r.time));
 a=a.filter(r=>r.time<=quick+720);
 if(a.some(r=>!r.change))a=a.filter(r=>!r.change)
 const fewest=Math.min(...a.map(r=>r.legs.length))
 a=a.filter(r=>r.legs.length===fewest)
 }
 return a.sort((x,y)=>x.price-y.price||x.time-y.time)[0]
}
function budget(){
 const values=['rate','nights','rides'].map(id=>$(id).value);
 let [r,n,t]=values.map(Number);
 $('total').textContent=!selected?'Выберите доступный вариант':values.includes('')?'Только билеты · '+rub(selected.price):[r,n,t].some(x=>x<0||!Number.isFinite(x))||!Number.isInteger(n)?'Введите неотрицательные суммы и целое число ночей':'С вашими расходами ≈ '+rub(selected.price+r*n+t)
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
 for(let k of codes){let [x,y]=point(k);svg+='<circle cx="'+x+'" cy="'+y+'" r="1.25" fill="#ffe079"><title>'+k+'</title></circle>';if(['SVX','FLN'].includes(k))svg+='<text x="'+(x-5)+'" y="'+(y+(k==='FLN'?6:-3))+'" fill="white" font-size="4">'+k+'</text>'}
 $('map').innerHTML=svg;$('caption').textContent=codes.join(' · ')+'  /  '+rub(r.price)
}
function show(){
 document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',mode===i));
 $('method').textContent=['Для каждого выбора беру рейсы в пределах 12 часов от самого быстрого. Если возможно, исключаю смену аэропорта, затем выбираю меньше пересадок и сравниваю цены.','Минимальная цена с багажом, даже если дорога займёт несколько дней.','Остановка от 12 часов в выбранной стране. Это время между рейсами, часть его уйдёт на формальности и дорогу.'][mode];
 selected=choose(day,via);budget();
 const r=selected;
 if(r){
 map(r);
 const diff=r.price-Math.min(...all.filter(v=>(!day||v.day===day)&&(!via||v.stops.some(s=>s.code===via))).map(v=>v.price));
 const delta=diff?'На '+rub(diff)+' дороже минимума при тех же фильтрах страны и даты.':'Минимум для выбранных страны и даты.';
 $('choice').innerHTML='<small>'+date(r.day)+' · '+(countries[via]||'Все страны')+'</small><h3>'+rub(r.price)+' · '+duration(r.time)+'</h3><p>'+delta+'</p>'+r.legs.map(([a,b,x,y,no],i)=>'<div class="leg"><b>'+a+' → '+b+'</b> · '+no+'<br>'+local(x)+' — '+local(y)+(r.stops[i]?'<br>Пересадка '+duration(r.stops[i].minutes)+(r.stops[i].change?' · смена аэропорта':''):'')+'</div>').join('')+'<p>Местное время.'+(r.self?' Самостоятельная пересадка.':'')+'</p><a href="https://travel.yandex.ru/avia/search/result/?adult_seats=2&children_seats=2&fromId=c54&infant_seats=0&klass=economy&oneway=1&salesChannel=B2C&toId=s9624788&when='+r.day+'">Проверить цену на Яндексе</a><a href="#dates">К календарю</a>';
 }else{$('choice').textContent='Подходящих рейсов в выборке нет. Смените режим или сбросьте фильтры.';$('map').innerHTML='';$('caption').textContent='Нет данных'}
 $('dates').innerHTML=days.map(d=>{let v=choose(d,via);return '<button data-day="'+d+'" aria-pressed="'+(day===d)+'">'+date(d)+'<b>'+(v?rub(v.price):'Нет данных')+'</b></button>'}).join('');
 $('list').innerHTML=Object.entries(countries).map(([k,name])=>({k,name,v:choose(day,k)})).sort((a,b)=>(a.v?.price??Infinity)-(b.v?.price??Infinity)).map(({k,name,v})=>'<button class="row" data-via="'+k+'" aria-pressed="'+(via===k)+'" '+(!v&&via!==k?'disabled':'')+'><b>'+name+'</b><span>'+(v?date(v.day)+' · '+duration(v.time)+(v.change?' · смена аэропорта':''):'Нет данных в этом режиме')+'</span><b>'+(v?rub(v.price):'—')+'</b></button>').join('');
}
document.querySelectorAll('#tabs button').forEach((b,i)=>b.onclick=()=>{mode=i;show()});
for(const key of ['day','via'])$(key==='day'?'dates':'list').onclick=e=>{let v=e.target.closest('button')?.dataset[key];if(!v)return;if(key==='day')day=v===day?'':v;else via=v===via?'':v;show();$('choice').scrollIntoView({block:'start'})};
$('reset').onclick=()=>{day=via='';show()};
document.querySelectorAll('input').forEach(i=>i.oninput=budget);
$('contact').href+='?text='+encodeURIComponent('#БразилПапай Хочу бесплатный разбор маршрута.\nОткуда и куда — \nДаты — \nВзрослые и возраст детей — \nБагаж — \nБюджет — ');
show();
