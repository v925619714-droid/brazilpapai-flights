(()=>{
 if(!['brazilpapai.github.io','v925619714-droid.github.io'].includes(location.hostname))return;
 const endpoint='https://script.google.com/macros/s/AKfycbxmDbJuC4LdYKAcMQRQtv3xg2NLzHEtsZlLE3CaPc-7JMWoD0YfPxUlusyp3tuqD-4Wng/exec';
 const send=event=>fetch(endpoint,{method:'POST',body:event,mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{});
 const key='brazilpapai-last',timeout=30*60*1000;
 let last=0;
 function activity(opening=false){
  const now=Date.now();
  if(!opening&&now-last<15000)return;
  try{
   last=Number(localStorage.getItem(key))||last;
   localStorage.setItem(key,String(now));
  }catch{}
  if(now-last>=timeout)send('start');
  else if(opening)send('view');
  last=now;
 }
 function init(){
  activity(true);
  for(const name of ['scroll','keydown','pointerdown'])window.addEventListener(name,()=>activity(),{passive:true});
  document.addEventListener('click',e=>{
   const a=e.target.closest('a');
   if(!a)return;
   const event=a.matches('.order')?'offer':a.id==='contact'?'request':a.matches('#apply .actions a')?'channel':null;
   if(event){activity();send(event)}
  });
 }
 if(document.prerendering)document.addEventListener('prerenderingchange',init,{once:true});
 else init();
})();
