// Local calendar for choosing an initial card. Merchants can override the sale dates.
const FestivalCalendar=(()=>{
  const cache=new Map();
  const day=86400000;
  const lunar=new Intl.DateTimeFormat('en-u-ca-chinese',{month:'numeric',day:'numeric',timeZone:'UTC'});
  function spring(year){
    for(let t=Date.UTC(year,0,20);t<=Date.UTC(year,1,22);t+=day){
      const parts=lunar.formatToParts(t);
      if(['month','day'].every(k=>parts.find(p=>p.type===k)?.value==='1'))return t;
    }
  }
  function period(year){
    if(cache.has(year))return cache.get(year);
    const list=[];
    function add(id,from,to,focus=from,y=year){list.push({id,from,to,focus,year:y})}
    const jan=spring(year);
    if(jan)add('春节',jan-8*day,jan+14*day,jan);
    add('圣诞',Date.UTC(year,11,20),Date.UTC(year,11,25),Date.UTC(year,11,25));
    add('元旦跨年',Date.UTC(year,11,29),Date.UTC(year+1,0,3),Date.UTC(year+1,0,1),year+1);
    // Approximate solar-term windows for suggestions only.
    for(const [month,d] of [[0,20],[11,22]]){
      const t=Date.UTC(year,month,d);
      add('冬至大寒',t-3*day,t+3*day,t);
    }
    add('秋日',Date.UTC(year,9,1),Date.UTC(year,10,30),Date.UTC(year,9,1));
    add('情人节',Date.UTC(year,1,14),Date.UTC(year,1,14));
    add('期末周',Date.UTC(year,0,5),Date.UTC(year,0,11));
    add('开学季',Date.UTC(year,8,1),Date.UTC(year,8,7));
    cache.set(year,list);return list;
  }
  function choices(shop){
    const shared=['圣诞','元旦跨年','春节','情人节','冬至大寒','秋日'];
    return shop==='campus'?['期末周','开学季',...shared]:shared;
  }
  function suggestions(shop){
    const all=choices(shop), nearest=pick(shop).festival;
    return [nearest,...all.filter(name=>name!==nearest)].slice(0,4);
  }
  function known(name){return choices('campus').includes(name)}
  function pick(shop,id,now=new Date()){
    const year=now.getFullYear(),today=Date.UTC(year,now.getMonth(),now.getDate());
    const options=id&&known(id)?[id]:choices(shop);
    const distance=e=>[Math.max(e.from-today,today-e.to,0),Math.abs(e.focus-today)];
    const [best]=[year-1,year,year+1].flatMap(period).filter(e=>options.includes(e.id)&&(!options.includes(id)||id===e.id))
      .sort((a,b)=>distance(a)[0]-distance(b)[0]||distance(a)[1]-distance(b)[1]);
    const start=new Date(best.from),end=new Date(best.to);
    const month=d=>d.getUTCMonth()+1+'月';
    return {festival:best.id,festivalYear:best.year,festivalDate:best.from===best.to?month(start)+start.getUTCDate()+'日':month(start)+start.getUTCDate()+'日–'+
      (month(start)===month(end)?'':month(end))+end.getUTCDate()+'日'};
  }
  return {pick,choices,suggestions,known};
})();
