// A fixed draw makes each comparison paired and reproducible.
function normalDraws(n) {
  let seed = 7122026;
  const draw = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)+0.5)/4294967296;
  return Float64Array.from({length:n}, () => Math.sqrt(-2*Math.log(draw())) * Math.cos(2*Math.PI*draw()));
}
const draws=normalDraws(40000);
// Shifted lognormal parameters fitted at $1/$2 using a $5 preflop mean,
// matching both the all-deal mean and the $0.73 / $1.26 rake per deal.
const games=[
  {mean:30.30, flop:.4861, pots:sample(3.0587743223,1.3689468745)},
  {mean:55.17, flop:.7242, pots:sample(3.4255505353,1.3073567484)}
];
function sample(mu,sigma) {
  return draws.map(z=>Math.min(1200,4+Math.exp(mu+sigma*z)));
}

// Use the same post-flop pot draws for the standard game and its ante variant.
// For an override, the input is the final share of deals raked across all deals.
function scenario(game,ante,live,bb,rate,cap,override,collect) {
  let fees=0, count=0;
  for (const draw of game.pots) {
    const pot=draw*bb/2+ante;
    if (live && pot<=9) continue;
    count++;
    fees+=Math.min(pot*rate/100,cap);
  }
  const share=override ?? game.flop*count/game.pots.length;
  if (!count && share>0) return null;
  const deals=live?30:80;
  const rake=(count ? fees/count : 0)*share*deals;
  // Only uncontested preflop deals can pay the house the combined ante.
  const foldShare=live && collect ? Math.min(1-game.flop,1-share) : 0;
  const preflop=ante*foldShare*deals;
  const hourly=rake+preflop;
  return {start:1.5*bb+ante, mean:game.mean*bb/2+ante, rake, foldShare,
          preflop, perhand:hourly/deals, hourly, month:hourly*300};
}

const el=id=>document.getElementById(id);
const money=(v,d=2)=>v.toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:d,maximumFractionDigits:d});
const ja=()=>document.documentElement.lang==='ja';
const fields=[...document.querySelectorAll('.settings input')];
let live=true;
const presets={live:['10','6','2','0.25',''],online:['5','2.75','2','0.50','']};
const choose=(a,b,first)=>{
  el(a).setAttribute('aria-pressed',String(first));
  el(b).setAttribute('aria-pressed',String(!first));
};
function render(){
  const jp=ja(),bb=+el('bb').value,rate=+el('rate').value,cap=+el('cap').value;
  const override=el('share').value===''?null:+el('share').value/100;
  el('share').placeholder=jp?'ゲーム別':'By game';
  const ante=+el('ante').value;
  const ok=fields.every(input=>input.validity.valid && (input.value===''||Number.isFinite(+input.value*1e6)));
  const collect=live && el('collect').checked;
  el('fold-rule').hidden=!live;
  const results=ok?games.flatMap(game=>[0,6*ante].map(extra=>scenario(game,extra,live,bb,rate,cap,override,collect))):[];
  const valid=ok && results.every(Boolean);
  el('warning').hidden=valid;
  el('revenue').hidden=el('terms').hidden=el('stakes').hidden=!valid;
  el('fold-note').hidden=!valid || !collect || !ante;
  if(!valid)return;
  for(const row of el('revenue').querySelectorAll('.rake,.preflop')) row.hidden=!collect || !ante;
  const folds=results.filter((v,i)=>i%2).map(v=>(100*v.foldShare).toFixed(2)+'%');
  el('fold-note').textContent=jp
    ? 'フロップ前に決着すると仮定した割合はBluff NLHEで'+folds[0]+'、Bluff PLOで'+folds[1]+'。この場合は通常のレーキを徴収しません。'
    : 'Estimated preflop folds to one player · Bluff NLHE '+folds[0]+' · Bluff PLO '+folds[1]+'. Those deals pay no regular rake.';
  const usd=x=>money(x,Math.abs(x*100-Math.round(x*100))>1e-8?4:2);
  const venue=live?(jp?'カジノ':'Casino'):(jp?'オンライン':'Online');
  el('stakes').textContent=venue+' · '+usd(bb/2)+' / '+usd(bb)+(jp?'　NLHE・PLOはアンティなし。Bluffは1人':' · NLHE and PLO have no ante. Bluff only · ')+usd(ante)+(jp?'。6人で毎回合計':' × 6 seats = ')+usd(ante*6)+(jp?'を追加。':' added per deal.');
  el('terms').textContent=(jp?'毎時':'')+(live?30:80)+(jp?'ハンド、月間300時間稼働を仮定。経費控除前の試算。':' hands/hour · 300 hours/month · Gross estimates before costs. ')+(live?(jp?'通常のレーキはフロップ到達後、$9超のポットに適用。':'Regular rake applies to flop pots over $9.'):(jp?'フロップ前は徴収なし。':'No flop, no rake.'));
  results.forEach((v,i)=>{
    const delta=v.hourly-results[i-i%2].hourly;
    const values=[usd(v.start),money(v.mean),money(v.rake),money(v.preflop),money(v.perhand),money(v.hourly),i%2?(delta>0?'+':'')+money(delta):'—',money(v.month,0)];
    values.forEach((text,row)=>el('revenue').tBodies[0].rows[row].cells[i+1].textContent=text);
  });
}
function changeVenue(next){
  if(live===next)return;
  presets[live?'live':'online']=fields.map(f=>f.value);
  live=next;
  fields.forEach((f,i)=>f.value=presets[live?'live':'online'][i]);
  choose('live','online',live);
  render();
}
let scale='all';
let perPlayer=false;
// Use unrounded values, including frequencies displayed as <0.001%.
function colorFrequencies(cells, bySeat) {
  const values = cells.map(td => Number(bySeat ? td.dataset.player : td.dataset.table));
  const sorted = [...values].sort((a,b) => a-b);
  const n = sorted.length;
  const low = sorted[0], high = sorted[n-1];
  const mid = (sorted[Math.floor((n-1)/2)] + sorted[Math.floor(n/2)]) / 2;
  const red = [255,172,171], yellow = [255,239,163], green = [155,229,180];
  function blend(a,b,t) {
    return 'rgb(' + a.map((v,i) => Math.round(v + (b[i]-v)*t)).join(',') + ')';
  }
  cells.forEach((td,i) => {
    const v = values[i];
    td.style.setProperty('--heat', v < mid ? blend(red,yellow,(v-low)/(mid-low))
      : blend(yellow,green,high===mid ? 0 : (v-mid)/(high-mid)));
  });
  if (scale==='all') [low,mid,high].forEach((v,i) => {
    el(['heat-low','heat-mid','heat-high'][i]).textContent = v.toFixed(v===0 ? 0 : v<1 ? 3 : 2)+'%';
  });
}
function ranks(bySeat){
  choose('best','seat',!bySeat);
  const cells = Array.from(el('ranks').querySelectorAll('td'));
  perPlayer=bySeat;
  const rows=Array.from(el('ranks').tBodies[0].rows, tr=>Array.from(tr.querySelectorAll('td')));
  const groups=scale==='hand' ? rows : scale==='game' ?
    rows[0].map((_,col)=>rows.map(row=>row[col])) : [cells];
  el('heat-key').querySelectorAll('b').forEach(n=>n.hidden=scale!=='all');
  for(const group of groups) colorFrequencies(group,bySeat);
  const messages={
    all:['One color scale across all 44 frequencies.','全44件の出現率を同じ色の基準で比較。'],
    hand:['Each row compares the same hand across four games.','各行で同じ役の出現率を4つのゲーム間で比較。'],
    game:['Each column compares all 11 hand ranks within one game.','各列で同じゲームの11種類の役の出現率を比較。']
  };
  el('scale-note').textContent=messages[scale][ja()?1:0];
  for(const td of cells){
    td.children[0].hidden=bySeat;
    td.children[1].hidden=!bySeat;
  }
  el('scope').textContent=bySeat
    ? (ja()?'各形式6,000万件の個人の手札（1,000万回 × 6人）。全員がリバーに到達し、チャレンジ前に集計。':'One player’s best hand across 60 million seats per format (10 million deals × six players). No folds or challenges.')
    : (ja()?'各形式1,000万回のシミュレーション。全6人がリバーまで残り、チャレンジ前の最強の手を1回ずつ集計。':'Best hand among six players in 10 million simulated deals per format, before any river challenges. Nobody folds.');
}
el('collect').onchange=render;
for (const id of ['all','hand','game']) {
  el(id+'-scale').onclick=()=>{
    scale=id;
    for (const btn of el('scale-tabs').children) btn.setAttribute('aria-pressed',String(btn.id===scale+'-scale'));
    ranks(perPlayer);
  };
}
el('live').onclick=()=>changeVenue(true);
el('online').onclick=()=>changeVenue(false);
el('best').onclick=()=>ranks(false);
el('seat').onclick=()=>ranks(true);
document.querySelector('.settings').addEventListener('input',render);
new MutationObserver(()=>{render();ranks(perPlayer)})
  .observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
render();
ranks(false);
