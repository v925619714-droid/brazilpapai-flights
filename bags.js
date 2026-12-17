(()=>{
const names={"JU":"Air Serbia","DV":"SCAT","GF":"Gulf Air","B2":"Белавиа","EY":"Etihad Airways","HY":"Uzbekistan Airways","CA":"Air China","MS":"EgyptAir","WZ": "Red Wings", "W6": "Wizz Air", "UX": "Air Europa", "AD": "Azul Brazilian Airlines", "G3": "Gol", "J2": "Азербайджан Хава Йоллары", "VY": "Vueling airlines", "TP": "Tap", "TK": "Turkish Airlines", "LA": "LATAM Airlines", "V7": "Volotea", "AZ": "ITA Airways", "DP": "Победа", "SU": "Аэрофлот", "BA": "British Airways", "ET": "Ethiopian Airlines", "IB": "Iberia", "U6": "Уральские авиалинии", "FV": "Россия", "EK": "Emirates", "QR": "Qatar Airways", "PC": "Pegasus", "TO": "Transavia France", "2S": "Southwind Airlines", "VF": "Ajet", "5N": "Smartavia", "AT": "Royal Air Maroc", "XQ": "SunExpress", "R3": "Якутия", "LO": "Lot", "A3": "Aegean Airlines", "AF": "Air France", "UT": "ЮТэйр", "FZ": "Flydubai", "U2": "Easyjet", "W4": "Wizz Air Malta", "S7": "S7 Airlines", "A4": "Азимут", "N4": "Nordwind", "B2": "Белавиа", "3F": "FLYONE Armenia", "RO": "Tarom", "JU": "Air Serbia", "LH": "Lufthansa", "OS": "Austrian", "KL": "KLM", "EY": "Etihad Airways", "W9": "Wizz Air UK"};
window.flightCarrier=code=>names[code]||code;
const rules={
U2:['Обычных питомцев не перевозят. Исключения для признанных собак-помощников.','www.easyjet.com/en/help/baggage/restricted-and-unusual-items'],
SU:['Проверьте ограничения по породе и направлению. На вылетах из Москвы в Дубай и Абу-Даби действуют запреты.','www.aeroflot.ru/additional-service/animals/'],
AD:['Перевозка в салоне недоступна на рейсах Azul Conecta и в поездках с авиакомпаниями-партнёрами.','www.voeazul.com.br/pt/pt/sua-viagem/planeje/bagagens'],
VY:['До 10 кг в мягкой переноске до 45 × 39 × 21 см, один питомец на человека.','help.vueling.com/hc/en-gb/articles/19798818168337-Fly-with-my-Pet'],
VF:['Уточните ограничения для пород с особенностями дыхания.','ajet.com/tr/kurumsal/kurallar-ve-kosullar/evcil-hayvan'],
IB:['Запросите подтверждение услуги у перевозчика с указанием веса и габаритов переноски.','agencias.iberia.com/content/iberia-agencias/language-masters/es/informacion-viaje/viajeros/viajar-con-animales.html'],
U6:['До 8 кг в мягкой переноске 45 × 35 × 25 см. До 15 кг в жёсткой переноске на отдельном кресле по согласованию.','www.uralairlines.ru/rules/zhivotnye/','www.uralairlines.ru/baggage_detail/sverkhnormativnyy-bagazh/'],
TK:['До 8 кг, переноска до 40 × 30 × 23 см.','www.turkishairlines.com/en-us/any-questions/traveling-with-pets','www.turkishairlines.com/en-us/any-questions/checked-baggage/'],
TP:['До 8 кг, переноска до 45 × 30 × 23 см. TAP запрещает перевозку при стыковке с внутренними рейсами GOL или Azul в Бразилии.','www.flytap.com/en-ie/information/traveling-with-animals/pets','www.flytap.com/en-fr/information/baggage/hold-baggage'],
QR:['Для обычных питомцев уточните перевозку в багажном отсеке. Qatar не принимает животных как багаж при пересадке с другой авиакомпании.','www.qatarairways.com/en/baggage/animals.html'],
J2:['До 8 кг. Заявите перевозку минимум за 24 часа.','www.azal.az/en/information/baggage/pets/'],
G3:['До 12 кг для кошки или собаки, отдельная услуга.','www.voegol.com.br/pt/servicos-gol/viajando-com-animais'],
LA:['Нужно предварительное подтверждение LATAM и проверка документов на местах пересадок.','www.latamairlines.com/br/pt/experiencia/prepare-sua-viagem/transporte-de-animais-de-estimacao/cabine'],
UX:['До 10 кг вместе с переноской. Проверьте также лимит самого питомца и направление.','www.aireuropa.com/es/en/aea/travel-information/passengers/pets.html'],
ET:['До 8 кг. Тариф зависит от участка.','www.ethiopianairlines.com/KR/information/baggage-information/special-baggage'],
AT:['До 8 кг. Тариф зависит от направления.','www.royalairmaroc.com/qa-en/information/travel-with-animals'],
PC:['До 8 кг. Нужна проверка ограничений по стране.','www.flypgs.com/en/useful-info/other-info/extra-services-price-table'],
EK:['Обычных собак и кошек в салон не принимают. Уточните условия перевозки в отсеке.','www.emirates.com/us/english/before-you-fly/baggage/unusual-baggage-and-special-allowances/']
};
for(const code of ['W6','W4','W9'])rules[code]=['Обычных питомцев на борт не принимают. Для собак-помощников действуют отдельные правила.','www.wizzair.com/en-gb/help-centre/booking-information-and-services/baggage/special-baggage'];
const raw=idx=>all[idx].bags;
const allowances=window.bagAllowances=idx=>raw(idx).map(([p,w,b])=>p&&w&&!b?[p,w]:null);
const info=window.bagInfo=idx=>{
 const a=allowances(idx),unknown=a.includes(null);
 return {unknown,same:!unknown&&new Set(raw(idx).map(v=>v.join())).size===1,min:unknown?null:Math.min(...a.map(v=>v[1]))}
};
const leg=window.bagLeg=(idx,i)=>{
 const [p,w,b]=raw(idx)[i];
 return b?'Данные противоречивы':!p?'Норма неизвестна':w?p+' × '+w+' кг':p+(p===1?' место':' места')+', вес неизвестен'
};
window.bagSummary=idx=>{
 const {unknown,same,min}=info(idx);
 return unknown?'Не все нормы подтверждены':same?'Везде '+leg(idx,0):'Нормы различаются · общий предел одного чемодана '+min+' кг'
};
const link=(url,title)=>'<a target="_blank" rel="noopener noreferrer" href="https://'+url+'">'+title+'</a>';
const fees=new Map();
let target=23;
window.setBagWeight=weight=>{target=Number(weight)>0?Number(weight):23};
const key=(idx,i)=>idx+'/'+target+'/'+i;
const needs=(idx)=>allowances(idx).map(a=>!a||a[1]<target);
window.bagCost=idx=>{
 let extra=0,pending=false;
 needs(idx).forEach((required,i)=>{
  if(!required)return;
  if(fees.has(key(idx,i)))extra+=fees.get(key(idx,i));else pending=true
 });
 return {extra,pending}
};
window.petDetails=operators=>{
 const codes={'Ethiopian Airlines':'ET','GOL Linhas Aereas Inteligentes':'G3','Qatar Airways':'QR','LATAM Airlines Brasil':'LA','Emirates':'EK'};
 return '<details class="pets"><summary>С питомцем · правила на этих рейсах</summary><p>Для кошек и собак в салоне. Вес с переноской. Подтвердите место и стоимость на каждом участке до покупки.</p>'+[...new Set(operators)].map(name=>{
  const rule=rules[codes[name]];
  return '<p><b>'+name+'</b><br>'+(rule?rule[0]+' '+link(rule[1],'Условия перевозчика'):'Запросите условия у перевозчика.')+'</p>'
 }).join('')+link('www.gov.br/agricultura/pt-br/assuntos/vigilancia-agropecuaria/animais-estimacao/entrar-no-brasil','Ввоз питомца в Бразилию')+'</details>'
};
const carrier=l=>l[4].split(' ')[0];
function charges(idx){
 const cost=window.bagCost(idx);
 return needs(idx).map((required,i)=>{
  if(!required)return '';
  const l=routes[idx][3][i],url=rules[carrier(l)]?.[2];
  return '<p><label>'+l[4]+' · '+leg(idx,i)+'<br>Доплата за семью, ₽ <input type="number" min="0" step="1" inputmode="numeric" placeholder="₽" data-fee="'+i+'" value="'+(fees.get(key(idx,i))??'')+'"></label> '+(url?link(url,'Правила багажа'):'')+'</p>'
 }).join('')+(cost.pending||needs(idx).some(Boolean)?'<p>Уточните у продавца стоимость доведения нормы до '+target+' кг. Введите полную сумму за всех пассажиров один раз за каждый платный участок. Если услуга покрывает несколько рейсов, на остальных введите 0 только после подтверждения.</p>':'<p>По данным тарифа один чемодан до '+target+' кг проходит на всех участках.</p>')
}
window.bagsHTML=idx=>{
 const airlines=[...new Set(routes[idx][3].map(carrier).concat(audit[idx][2].filter(Boolean).map(n=>({Emirates:'EK',Gol:'G3',Flydubai:'FZ'})[n]||n)))];
 return '<div data-luggage="'+idx+'"><h3>Один чемодан на весь путь</h3><p>'+window.bagSummary(idx)+'. Сравниваем одно место на пассажира. Размеры, ручную кладь и нормы для детей уточните в билете.</p><div data-charges>'+charges(idx)+'</div><details id="animals"><summary>С кошкой или собакой · условия перевозчиков</summary><p>Условия для салона, вес вместе с переноской. Это общие правила на 17 декабря 2026 года. Место для питомца не подтверждено, стоимость его перевозки можно внести в бюджет отдельно. До покупки согласуйте каждый рейс с фактическим перевозчиком, уточните породу, документы и право на въезд в странах пересадки.</p>'+airlines.map(k=>{
 const r=rules[k];
 return '<p><b>'+(names[k]||k)+' · '+k+'</b><br>'+(r?r[0]+' '+link(r[1],'Правила перевозчика'):'Условия не проверены. Запросите письменное подтверждение до покупки.')+'</p>'
 }).join('')+'<p>Для въезда в Бразилию нужен международный ветеринарный сертификат либо подходящий официальный ветеринарный паспорт. '+link('www.gov.br/agricultura/pt-br/assuntos/vigilancia-agropecuaria/animais-estimacao/entrar-no-brasil','Требования Бразилии')+'</p></details></div>'
};
document.addEventListener('input',e=>{
 const root=e.target.closest('[data-luggage]');
 if(!root)return;
 const idx=Number(root.dataset.luggage);
 if(e.target.matches('[data-fee]')){
  const k=key(idx,e.target.dataset.fee);
  if(e.target.value!==''&&e.target.validity.valid)fees.set(k,e.target.valueAsNumber);else fees.delete(k)
 }else return;
 document.dispatchEvent(new Event('bagchange'))
})
})();
