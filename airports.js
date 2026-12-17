(() => {
  const regions = {
    UZ:'Узбекистан',BH:'Бахрейн',EG:'Египет',CN:'Китай',AE:'ОАЭ', AM:'Армения', AT:'Австрия', AZ:'Азербайджан', BE:'Бельгия', BR:'Бразилия',
    BY:'Беларусь', CH:'Швейцария', DE:'Германия', ES:'Испания', ET:'Эфиопия', FR:'Франция',
    GB:'Великобритания', GE:'Грузия', GR:'Греция', HU:'Венгрия', IT:'Италия', KZ:'Казахстан',
    MA:'Марокко', MD:'Молдова', NL:'Нидерланды', PL:'Польша', PT:'Португалия', QA:'Катар',
    RO:'Румыния', RS:'Сербия', RU:'Россия', TR:'Турция'
  };
  const names = {
    AGP:['Малага','Коста-дель-Соль'], ALC:['Аликанте','Аликанте — Эльче'], BAH:['Манама','Бахрейн'],
    BER:['Берлин','Бранденбург'], CAI:['Каир','Каир'], CIT:['Шымкент','Шымкент'], PEK:['Пекин','Шоуду'],
    SKD:['Самарканд','Самарканд'], SVQ:['Севилья','Сан-Пабло'], TAS:['Ташкент','Ислам Каримов'],
    TRN:['Турин','Казелле'], ZIA:['Жуковский','Жуковский, Московская область'],
    ADB:['Измир','Аднан Мендерес'], ADD:['Аддис-Абеба','Боле'], AER:['Сочи','Сочи — Адлер'],
    ALA:['Алматы','Международный аэропорт Алматы'], AMS:['Амстердам','Схипхол'],
    ATH:['Афины','Элефтериос Венизелос'], AUH:['Абу-Даби','Зайед'], AYT:['Анталья','Анталья'],
    BCN:['Барселона','Эль-Прат'], BEG:['Белград','Никола Тесла'], BGY:['Бергамо','Орио-аль-Серио'],
    BRI:['Бари','Кароль Войтыла'], BRU:['Брюссель','Завентем'], BSB:['Бразилиа','Жуселину Кубичек'],
    BSL:['Базель / Мюлуз','Евроаэропорт Базель — Мюлуз — Фрайбург'], BUD:['Будапешт','Ференц Лист'],
    BUS:['Батуми','Александр Картвели'], CDG:['Париж','Шарль-де-Голль'], CGH:['Сан-Паулу','Конгоньяс'],
    CMN:['Касабланка','Мухаммед V'], CNF:['Белу-Оризонти','Конфинс'], DME:['Москва','Домодедово'],
    DOH:['Доха','Хамад'], DWC:['Дубай','Аль-Мактум'], DXB:['Дубай','Международный аэропорт Дубая'],
    ESB:['Анкара','Эсенбога'], EVN:['Ереван','Звартноц'], FCO:['Рим','Фьюмичино — Леонардо да Винчи'],
    FLN:['Флорианополис','Эрсилиу Лус'], FRA:['Франкфурт-на-Майне','Франкфурт'],
    GIG:['Рио-де-Жанейро','Галеан'], GRU:['Сан-Паулу','Гуарульюс'], GVA:['Женева','Куантрен'],
    GYD:['Баку','Гейдар Алиев'], HAM:['Гамбург','Гельмут Шмидт'], IST:['Стамбул','Аэропорт Стамбул'],
    KRR:['Краснодар','Пашковский'], KUF:['Самара','Курумоч'], KUT:['Кутаиси','Давид Строитель'],
    KZN:['Казань','Габдулла Тукай'], LED:['Санкт-Петербург','Пулково'], LGW:['Лондон','Гатвик'],
    LHR:['Лондон','Хитроу'], LIN:['Милан','Линате'], LIS:['Лиссабон','Умберту Делгаду'],
    LTN:['Лондон','Лутон'], LYS:['Лион','Сент-Экзюпери'], MAD:['Мадрид','Барахас — Адольфо Суарес'],
    MCX:['Махачкала','Уйташ'], MSQ:['Минск','Национальный аэропорт Минск'], MUC:['Мюнхен','Франц-Йозеф Штраус'],
    MXP:['Милан','Мальпенса'], ORY:['Париж','Орли'], OTP:['Бухарест','Анри Коандэ'],
    OVB:['Новосибирск','Толмачёво'], RMO:['Кишинёв','Международный аэропорт Кишинёва'],
    SAW:['Стамбул','Сабиха Гёкчен'], SGC:['Сургут','Сургут'], STN:['Лондон','Станстед'],
    SVO:['Москва','Шереметьево'], TBS:['Тбилиси','Шота Руставели'],
    VCP:['Кампинас','Виракопус'], VIE:['Вена','Швехат'], VKO:['Москва','Внуково'],
    WAW:['Варшава','Фредерик Шопен'], ZRH:['Цюрих','Клотен']
  };
  const english = new Intl.DisplayNames(['en'],{type:'region'});
  const slug = {AE:'united-arab-emirates',TR:'turkey',BY:'belarus',NL:'netherlands'};
  const advice = iso => iso==='GB' ? 'https://www.gov.uk/alerts/current-alerts' :
    'https://www.gov.uk/foreign-travel-advice/'+(slug[iso] || english.of(iso).toLowerCase());
  const link = (url,text) => '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+text+'</a>';
  const spot = k => encodeURIComponent(k+' Airport '+geo[k][2]);
  const map = 'https://www.google.com/maps/';
  const sites = {
    IST:'www.istairport.com', LIS:'www.lisbonairport.pt', FLN:'floripa-airport.com',
    GRU:'www.gru.com.br', VCP:'www.viracopos.com', SVO:'www.svo.aero', VKO:'www.vnukovo.ru', DME:'www.dme.ru',
    SAW:'www.sabihagokcen.aero', LHR:'www.heathrow.com', LGW:'www.gatwickairport.com', LTN:'www.london-luton.co.uk',
    STN:'www.stanstedairport.com', DXB:'www.dubaiairports.ae', DWC:'dwc.dubaiairports.ae',
    BSL:'www.euroairport.com', ZRH:'www.flughafen-zuerich.ch', LYS:'www.lyonaeroports.com', GVA:'www.gva.ch',
    CDG:'www.parisaeroport.fr', ORY:'www.parisaeroport.fr', KUT:'kutaisi.aero', BUS:'www.batumiairport.com',
    BGY:'www.milanbergamoairport.it', MXP:'www.milanomalpensa-airport.com', LIN:'www.milanolinate-airport.com',
    DOH:'dohahamadairport.com', FCO:'www.adr.it', MAD:'www.aena.es', EVN:'www.zvartnots.aero'
  };
  window.airportInfo = code => {
    const [city,name] = names[code];
    return {city,name,country:regions[geo[code][2]]};
  };
  window.airportHTML = code => {
    const {city,name,country}=airportInfo(code), iso=geo[code][2];
    return '<div class="bp-place"><strong>'+city+', '+country+'</strong><div>'+name+' · '+code+'</div><details><summary>Проверить страну и аэропорт</summary>'+
      '<div class="bp-refs">'+link(advice(iso),iso==='GB'?'Экстренные оповещения':'Риски в стране')+
      link(map+'search/?api=1&query='+spot(code),'Аэропорт на карте')+
      (sites[code]?link('https://'+sites[code]+'/','Сайт аэропорта'):'')+
      '</div><div>Сведения правительства Великобритании на английском. Уточните ограничения на въезд и транзит для вашего паспорта и статус рейса у перевозчика.</div></details></div>';
  };
  const roads = {'TRN-MXP':142,
    'BUS-KUT':133,'GRU-VCP':111,'GRU-CGH':36,'VKO-DME':60,'SVO-DME':86,'DME-VKO':59,'SVO-VKO':55,
    'DME-SVO':87,'VKO-SVO':57,'IST-SAW':87,'BSL-ZRH':102,'LGW-LTN':125,'CDG-ORY':43,'LGW-LHR':74,
    'DWC-DXB':63,'BGY-MXP':93,'STN-LHR':109,'LYS-GVA':158,'SAW-IST':93,'LTN-LGW':125,'MXP-LIN':55
  };
  const ways = {
    'TRN-MXP':['Между Турином и Миланом планируйте отдельный трансфер. Сравните такси с поездкой через вокзал Турина и автобусом в Мальпенсу. Уточните, успеете ли к закрытию регистрации.'],
    'GRU-CGH':['Проверьте автобус Airport Bus Service № 258 до Конгоньяса или закажите такси.','www.gru.com.br/pt/passageiro/como-chegar-sair/onibus'],
    'GRU-VCP':['Виракопус находится в другом городе, Кампинасе. Сравните заказной трансфер с поездкой на такси.'],
    'IST-SAW':['Переезд между европейским и азиатским берегами. Проверьте междугороднее такси или трансфер с подтверждённым временем подачи.'],
    'BSL-ZRH':['Из швейцарского сектора автобус № 50 до вокзала Базель SBB, затем поезд до станции аэропорта Цюриха. Уточните пересадки на железной дороге.','www.euroairport.com/en/transport'],
    'LGW-LHR':['Между аэропортами ходит прямой автобус National Express. Уточните терминал остановки.','www.heathrow.com/transport-and-directions/travel-between-airports'],
    'LGW-LTN':['Проверьте рейсы National Express на нужную дату и наличие пересадок.','www.nationalexpress.com/en/airports/gatwick/luton-to-gatwick'],
    'CDG-ORY':['Поезд RER B до станции Антони, затем шаттл Orlyval. Сверьте расписание обоих участков.','www.ratp.fr/visiter-paris/accedez-aux-gares-et-aeroports'],
    'DWC-DXB':['После паспортного контроля и получения багажа возьмите такси до терминала вылета в DXB.','dwc.dubaiairports.ae/information/transfers'],
    'LYS-GVA':['Поездка из Франции в Швейцарию. Закажите трансфер с правом пересечения границы и уточните сектор высадки в Женеве.'],
    'BUS-KUT':['Закажите машину из аэропорта Батуми до терминала Кутаиси. Для поездки автобусом проверьте место посадки в городе.','kutaisi.aero/en/transport/bus-transfer'],
    'BGY-MXP':['Бергамо и Мальпенса по разные стороны Милана. Сравните трансфер с автобусами через центральный вокзал Милана.'],
    'MXP-LIN':['Проверьте такси до Линате либо железную дорогу и метро с пересадкой в Милане.']
  };
  ways['STN-LHR']=ways['LGW-LHR'];
  window.transferHTML=(a,b,minutes)=>{
    if(a===b)return '';
    const key=a+'-'+b, distance=roads[key], reverse=b+'-'+a;
    const [plan,source]=ways[key]||ways[reverse]||['Сравните такси с поездкой через Москву на метро и пригородных поездах. Уточните терминал, ночное расписание и пробки на МКАД.'];
    const route=map+'dir/?api=1&origin='+spot(a)+'&destination='+spot(b)+'&travelmode=';
    return '<details class="bp-drive"><summary>Переезд '+a+' → '+b+(distance?' · около '+distance+' км':'')+'</summary>'+
      '<div>'+plan+'</div><div class="bp-refs">'+link(route+'driving','На машине')+link(route+'transit','Транспорт')+
      (source?link('https://'+source,'Источник'):'')+'</div><div>Между рейсами '+Math.floor(minutes/60)+' ч '+minutes%60+' мин. Вычтите время на выход из аэропорта, получение багажа, контроль и регистрацию. Точное время в дороге проверьте для дня и часа поездки. С животным заранее согласуйте перевозку.</div>'+
      (distance?'<div>Ориентир по автодорогам между точками аэропортов, без привязки к терминалам. '+link('https://project-osrm.org/','OSRM')+' · '+link('https://www.openstreetmap.org/copyright','© OpenStreetMap')+'</div>':'')+'</details>';
  };
  const style=document.createElement('style');
  style.textContent='.bp-place,.bp-drive{font-size:15px;line-height:1.5;overflow-wrap:anywhere}.bp-place summary{font-weight:500;text-decoration:underline;text-underline-offset:3px}.bp-drive{background:#fff1d2;color:#583c06;padding:10px;border-radius:10px;margin:6px 0}.bp-refs{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}#choice .bp-refs a{padding:7px 10px;margin:0;border:1px solid currentColor;border-radius:8px;text-decoration:none}.bp-place details[open] summary,.bp-drive[open] summary{margin-bottom:8px}';
  document.head.append(style);
})();
