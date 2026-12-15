const el = id => document.getElementById(id);
const money = value => value.toLocaleString('en-US',{style:'currency',currency:'USD'});
function compute() {
  const live=el('venue').value==='live',ja=document.documentElement.lang==='ja';
  const rate=live ? .10 : .05, cap=live?6:2.75;
  const mix={base:[25,50,25],high:[10,40,50],low:[50,40,10]};
  const pots=[20,40,80];
  const fee=weights=>weights.reduce((total,w,i)=>total+w/100*Math.min(cap,pots[i]*rate),0);
  const speed=+el('speed').value, raked=+el('eligible').value/100;
  const weights=mix[el('mix').value];
  const standard=speed*raked*fee(mix.base);
  const bluff=speed*(1+el('pace').value/100)*raked*fee(weights);
  const values=[standard,bluff,bluff*300];
  const labels=ja?['通常 / 時','新形式 / 時','新形式 / 月']:['Standard / hour','Bluff / hour','Bluff / month'];
  const valid=[...document.querySelectorAll('input')].every(i=>i.value!==''&&i.validity.valid);
  el('money').innerHTML=valid?values.map((v,i)=>'<div>'+labels[i]+'<strong>'+money(v)+'</strong></div>').join(''):(ja?'入力値を確認してください。':'Check the input values.');
  const matchSpeed=(speed*fee(mix.base)/fee(mix.high)).toFixed(1);
  el('threshold').textContent=valid && raked>0
    ? (ja?'「大きめ」のポット分布なら、通常の毎時'+speed+'ハンドに対し、新形式は毎時約'+matchSpeed+'ハンドで同額のレーキ収入になります。'
         :'With the larger pot mix, Bluff needs about '+matchSpeed+' hands per hour to match the rake from '+speed+' standard hands per hour.')
    : '';
  const benchmark=live?(ja?'Red Hawk　$9超のポットの10%、上限$6。':'Red Hawk charges 10% on pots above $9, capped at $6. '):(ja?'PokerStars　フロップ到達時5%、上限$2.75。':'PokerStars charges 5% on eligible pots, capped at $2.75. No flop, no rake. ');
  const mixLabel=weights.join(' / ')+'%';
  el('explain').textContent=benchmark+(ja?'対象ポットは$20・$40・$80。構成比は通常25 / 50 / 25%、新形式は':'Eligible pots of $20, $40 and $80 have weights of 25 / 50 / 25% in standard play and ')+mixLabel+(ja?'です。':' in Bluff play.');
}
el('venue').onchange=()=>{
  const live=el('venue').value==='live';
  el('speed').value=live?30:80;
  el('eligible').value=live?75:60;
  compute();
};
document.querySelector('.settings').addEventListener('input',compute);
new MutationObserver(compute).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
compute();
