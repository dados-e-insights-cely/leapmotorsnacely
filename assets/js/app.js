(() => {
const P = DATA.posts, C = DATA.comments, INF = DATA.infl, CAMPS = DATA.camps;
const ORDER = ['squad','embaixadores','ooh','concessionarias','patrocinio','resenha','ativacao','varejo','b10reev'];
const GROUPS = [
  {k:'squad', nome:'Squad de Sustentação', cor:'#12472D', c:['squad']},
  {k:'ativacoes', nome:'OOH, Concessionárias e Varejo', cor:'#D6DE8C', c:['ooh','concessionarias','varejo']},
  {k:'embaixadores', nome:'Embaixadores', cor:'#0E0E10', c:['embaixadores']},
  {k:'palmeiras', nome:'Frentes Palmeiras', cor:'#B49A64', c:['patrocinio','resenha','ativacao','b10reev']},
];
const COLOR = {}; GROUPS.forEach(g=>g.c.forEach(c=>COLOR[c]=g.cor));
const LINE = '#3F7FC1', INK = '#0E0E10', CELY = '#B5832A', GRID = '#ECECE8', MUTED = '#6E7078';
const MES = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const FMT_LABEL = {stories:'Stories', reels:'Reels', feed:'Feed (carrossel)', tiktok:'TikTok', shorts:'YouTube Shorts'};
const FMTS = ['stories','reels','feed','tiktok','shorts'];
const SQUAD = ['@romuloarantesneto','@sarah.aline','@camilacoutinho','@caiobraz','@marielimallmann'];
const STAR = '@camilacoutinho';

// ---------- formatting (pt-BR, ponto no milhar) ----------
const nf0 = new Intl.NumberFormat('pt-BR',{maximumFractionDigits:0});
const nf1 = new Intl.NumberFormat('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
const n0 = v => v==null||isNaN(v) ? '–' : nf0.format(v);
const pct = (v,d=1) => v==null||isNaN(v) ? '–' : new Intl.NumberFormat('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}).format(v*100)+'%';
const big = v => { if(v==null) return '–'; if(v>=1e6) return nf1.format(v/1e6)+' mi'; if(v>=1e4) return nf1.format(v/1e3)+' mil'; return nf0.format(v); };
const mlab = ym => { const [y,m]=ym.split('-'); return MES[+m-1]+'/'+y.slice(2); };
const name = i => (INF[i]||{}).nome || i;

// ---------- aggregation ----------
function agg(ps){
  const o={n:ps.length,v:0,it:0,r:0,rn:0,l:0,cm:0,s:0,sv:0,rp:0,creators:new Set()};
  const errs=[], tax=[];
  ps.forEach(p=>{o.v+=p.v||0;o.it+=p.it;o.l+=p.l;o.cm+=p.cm;o.s+=p.s;o.sv+=p.sv;o.rp+=p.rp;o.creators.add(p.i);
    if(p.r){o.r+=p.r;o.rn++;errs.push(p.it/p.r); if(p.fo) tax.push(p.r/p.fo);} });
  o.err = errs.length? errs.reduce((a,b)=>a+b,0)/errs.length : null;
  o.tax = tax.length? tax.reduce((a,b)=>a+b,0)/tax.length : null;
  o.nc = o.creators.size;
  o.ra = o.rn? o.r/o.rn : null;
  return o;
}
const months = [...new Set(P.map(p=>p.d.slice(0,7)))].sort();
function monthRange(a,b){ const out=[]; let [y,m]=a.split('-').map(Number); const [yb,mb]=b.split('-').map(Number);
  while(y<yb||(y===yb&&m<=mb)){ out.push(y+'-'+String(m).padStart(2,'0')); m++; if(m>12){m=1;y++;} } return out; }
const allMonths = monthRange(months[0], months[months.length-1]);

// ---------- filters ----------
const F = {camp:'', inf:'', plat:'', fmt:'', de:allMonths[0], ate:allMonths[allMonths.length-1]};
const $ = id => document.getElementById(id);
function opt(sel, items, val){ sel.innerHTML = items.map(([v,l])=>`<option value="${v}"${v===val?' selected':''}>${l}</option>`).join(''); }
function fillFilters(){
  opt($('fCamp'), [['','todas as campanhas'], ...ORDER.map(c=>[c,CAMPS[c].nome])], F.camp);
  const infs = [...new Set(P.filter(p=>!F.camp||p.c===F.camp).map(p=>p.i))].sort((a,b)=>name(a).localeCompare(name(b)));
  if(F.inf && !infs.includes(F.inf)) F.inf='';
  opt($('fInf'), [['','todos os creators'], ...infs.map(i=>[i,name(i)])], F.inf);
  opt($('fPlat'), [['','todas as plataformas'], ...[...new Set(P.map(p=>p.p))].map(p=>[p,p])], F.plat);
  opt($('fFmt'), [['','todos os formatos'], ...FMTS.filter(f=>P.some(p=>p.f===f)).map(f=>[f,FMT_LABEL[f]])], F.fmt);
  opt($('fDe'), allMonths.map(m=>[m,mlab(m)]), F.de);
  opt($('fAte'), allMonths.map(m=>[m,mlab(m)]), F.ate);
}
function pass(p, skip={}){
  const ym=p.d.slice(0,7);
  return (skip.camp||!F.camp||p.c===F.camp) && (skip.inf||!F.inf||p.i===F.inf) && (!F.plat||p.p===F.plat)
    && (skip.fmt||!F.fmt||p.f===F.fmt) && ym>=F.de && ym<=F.ate;
}
const fp = (skip) => P.filter(p=>pass(p,skip));
function comPass(c){ return (!F.camp||c.c===F.camp) && (!F.inf||!c.i||c.i===F.inf) && (!F.inf||c.i===F.inf); }
function filterText(){
  const parts=[]; if(F.camp) parts.push(CAMPS[F.camp].curto); if(F.inf) parts.push(name(F.inf)); if(F.plat) parts.push(F.plat);
  if(F.fmt) parts.push(FMT_LABEL[F.fmt]); if(F.de!==allMonths[0]||F.ate!==allMonths[allMonths.length-1]) parts.push(mlab(F.de)+'–'+mlab(F.ate));
  return parts.length? 'filtrando: <b>'+parts.join(' · ')+'</b>' : 'mostrando <b>tudo</b>';
}

// ---------- chart helpers ----------
Chart.defaults.font.family = "'Fira Sans', system-ui, sans-serif";
Chart.defaults.font.size = 12; Chart.defaults.color = MUTED;
Chart.defaults.plugins.legend.display = false;
Chart.defaults.plugins.tooltip.backgroundColor = '#0E0E10';
Chart.defaults.plugins.tooltip.padding = 12; Chart.defaults.plugins.tooltip.cornerRadius = 10;
Chart.defaults.plugins.tooltip.titleFont = {weight:'500'};
const charts = {};
function draw(id, cfg){ if(charts[id]) charts[id].destroy(); charts[id] = new Chart($(id), cfg); }
const axisNum = {grid:{color:GRID,drawTicks:false},border:{display:false},ticks:{padding:8,callback:v=>big(v)}};
const axisPct = {grid:{display:false},border:{display:false},ticks:{padding:8,callback:v=>pct(v,v<0.2?1:0)},position:'right',beginAtZero:true};
const axisX = {grid:{display:false},border:{color:'#0E0E10'},ticks:{padding:6}};

function comboCreators(id, rows, volKey, volLabel, rateKey, rateLabel){
  const many = rows.length>6;
  const labels = rows.map(r=>many? r.i : name(r.i));
  $(id).parentNode.style.height = many? '400px' : '';
  draw(id,{type:'bar',data:{labels,datasets:[
    {type:'line',label:rateLabel,data:rows.map(r=>r[rateKey]),yAxisID:'y1',borderColor:LINE,backgroundColor:LINE,borderWidth:2,pointRadius:5,pointHoverRadius:7,pointBackgroundColor:'#fff',pointBorderWidth:2,tension:0,order:0},
    {type:'bar',label:volLabel,data:rows.map(r=>r[volKey]),yAxisID:'y',backgroundColor:rows.map(r=>r.i===STAR?CELY:INK),borderRadius:{topLeft:4,topRight:4},borderSkipped:'bottom',maxBarThickness:46,order:5}
  ]},options:{maintainAspectRatio:false,interaction:{mode:'index',intersect:false},
    scales:{x:{...axisX,ticks:{...axisX.ticks,maxRotation:many?55:0,minRotation:many?55:0,autoSkip:false,font:{size:11}}},y:axisNum,y1:axisPct},
    plugins:{tooltip:{callbacks:{label:c=>' '+c.dataset.label+': '+(c.dataset.yAxisID==='y1'?pct(c.raw,2):n0(c.raw))}}}}});
}
function byCreator(ps){
  const g={}; ps.forEach(p=>{(g[p.i]=g[p.i]||[]).push(p);});
  return Object.entries(g).map(([i,arr])=>({i,...agg(arr),fo:Math.max(...arr.map(p=>p.fo||0)),c:arr[0].c,o:[...new Set(arr.map(p=>p.o).filter(Boolean))].join(' + ')}));
}

// ---------- 01 ano ----------
function kpis(el, items){ $(el).innerHTML = items.map(k=>`<div class="kpi ${k.cls||''}"><div class="l">${k.l}</div><div class="v">${k.v}</div><div class="s">${k.s||''}</div></div>`).join(''); }
function renderAno(){
  const ps=fp(), a=agg(ps), camps=new Set(ps.map(p=>p.c));
  const cs=C.filter(comPass), ct=cs.reduce((s,c)=>s+c.n,0), cp=cs.filter(c=>c.s==='positivo').reduce((s,c)=>s+c.n,0);
  kpis('kpiAll',[
    {l:'visualizações',v:big(a.v),s:n0(a.v)+' no total',cls:'accent'},
    {l:'interações',v:big(a.it),s:n0(a.it)+' no total'},
    {l:'alcance médio',v:big(a.ra),s:'pessoas alcançadas por conteúdo, em média'},
    {l:'ERR médio',v:pct(a.err),s:'média por conteúdo'},
    {l:'conteúdos',v:n0(a.n),s:`em ${camps.size} campanha${camps.size===1?'':'s'}`},
    {l:'creators',v:n0(a.nc),s:'perfis ativados'},
    {l:'comentários analisados',v:n0(ct),s:'base classificada nos relatórios'},
    {l:'sentimento positivo',v:ct?pct(cp/ct):'–',s:'dos comentários classificados',cls:'cely'},
  ]);
  const ms = monthRange(F.de,F.ate);
  const present = GROUPS.filter(g=>ps.some(p=>g.c.includes(p.c)));
  const mk = key => present.map(g=>({label:g.nome,data:ms.map(m=>ps.filter(p=>g.c.includes(p.c)&&p.d.startsWith(m)).reduce((s,p)=>s+(key==='v'?(p.v||0):p.it),0)),
    backgroundColor:g.cor,borderColor:'#fff',borderWidth:{top:2,bottom:0,left:0,right:0},borderRadius:3,borderSkipped:false,maxBarThickness:42}));
  const opts = {maintainAspectRatio:false,interaction:{mode:'index',intersect:false},scales:{x:{...axisX,stacked:true,ticks:{...axisX.ticks,maxRotation:0}},y:{...axisNum,stacked:true}},
    plugins:{tooltip:{filter:i=>i.raw>0,callbacks:{label:c=>' '+c.dataset.label+': '+n0(c.raw),footer:items=>'total: '+n0(items.reduce((s,i)=>s+i.raw,0))}}}};
  draw('chMonthViews',{type:'bar',data:{labels:ms.map(mlab),datasets:mk('v')},options:opts});
  draw('chMonthInter',{type:'bar',data:{labels:ms.map(mlab),datasets:mk('it')},options:opts});
  const lg = present.map(g=>`<span><i style="background:${g.cor}"></i>${g.nome}${g.c.length>1?' <small style="opacity:.7">('+g.c.map(c=>CAMPS[c].curto).join(', ')+')</small>':''}</span>`).join('');
  $('lgMonth').innerHTML=lg; $('lgMonth2').innerHTML=lg;
  // share
  const tv=a.v||1, ti=a.it||1;
  draw('chShare',{type:'bar',data:{labels:['visualizações','interações'],datasets:present.map(g=>{const x=agg(ps.filter(p=>g.c.includes(p.c)));
      return {label:g.nome,data:[x.v/tv,x.it/ti],backgroundColor:g.cor,borderColor:'#fff',borderWidth:{right:2},borderSkipped:false,barThickness:38};})},
    options:{indexAxis:'y',maintainAspectRatio:false,scales:{x:{stacked:true,max:1,grid:{color:GRID},border:{display:false},ticks:{callback:v=>pct(v,0)}},y:{stacked:true,grid:{display:false},border:{display:false}}},
      plugins:{legend:{display:true,position:'bottom',labels:{boxWidth:11,boxHeight:11,useBorderRadius:true,borderRadius:3,padding:14,color:'#3A3B40'}},tooltip:{callbacks:{label:c=>' '+c.dataset.label+': '+pct(c.raw)}}}}});
  // format mix
  const fks=FMTS.filter(f=>ps.some(p=>p.f===f)); const fm=fks.map(f=>agg(ps.filter(p=>p.f===f)));
  draw('chFmtMix',{type:'bar',data:{labels:fks.map(f=>FMT_LABEL[f].replace(' (carrossel)','')),datasets:[{label:'conteúdos',data:fm.map(x=>x.n),backgroundColor:INK,borderRadius:4,maxBarThickness:60}]},
    options:{maintainAspectRatio:false,scales:{x:axisX,y:{...axisNum,ticks:{callback:v=>n0(v)}}},
      plugins:{tooltip:{callbacks:{label:c=>' conteúdos: '+n0(c.raw),afterLabel:c=>' visualizações: '+n0(fm[c.dataIndex].v)+'\n interações: '+n0(fm[c.dataIndex].it)+'\n ERR médio: '+pct(fm[c.dataIndex].err,2)}}}}});
}

// ---------- 02 narrativa ----------
const CHAPTERS = [
  {de:'2025-11',ate:'2025-12',t:'A chegada',star:false,
   p:'A Leapmotor desembarca no Brasil e o C10 ganha rosto: Ísis Valverde e Humberto Carrão como embaixadores, com mídia robusta para awareness. Um LED voador ocupa o céu de São Paulo e sete creators registram a ativação. Em dezembro, o Squad de Sustentação entra em cena com Rômulo Arantes Neto e Sarah Aline, e cinco creators levam o público às concessionárias para o test drive.',
   hl:'O reels de Humberto sobre a confiança na marca dentro da Stellantis passou de 4 mil compartilhamentos.'},
  {de:'2026-01',ate:'2026-02',t:'O C10 na vida real',star:false,
   p:'A segunda entrega do squad troca a apresentação pela rotina. Sarah fala do medo de dirigir e gera identificação imediata entre mulheres; Rômulo vira o apresentador das tecnologias do C10.',
   hl:'O vídeo de Sarah concentrou 82% dos salvos e 68% dos compartilhamentos do período.'},
  {de:'2026-04',ate:'2026-04',t:'A Leap veste verde',star:false,
   p:'A marca vira patrocinadora oficial do Palmeiras, com a camisa gigante no gramado do Allianz Parque amplificada por páginas de futebol.',
   hl:'@oledobrasil conectou a parceria ao bom momento do clube e concentrou cerca de 75% das interações dos reels.'},
  {de:'2026-05',ate:'2026-06',t:'Do estádio à volta ao volante',star:true,
   p:'Duas histórias em paralelo: um torcedor vive o pré-jogo completo a bordo do C10 com @amorimpodporco, e Camila Coutinho conta que está voltando a dirigir depois de 10 anos. Começa o momento mais forte do ano.',
   hl:'O primeiro reels de Camila ultrapassou 59 milhões de visualizações, o maior conteúdo do ano.'},
  {de:'2026-07',ate:'2026-08',t:'A temporada mais intensa',star:true,
   p:'O mês com mais conteúdos no ar. Camila segue com o C10, Caio Braz transforma uma road trip pelo Nordeste em série, Marieli Mallmann estreia o Guia de Inovação em SP com o B10, Gi de Biase leva o C10 para o Nubank Parque e o varejo convida para o test-drive.',
   hl:'Com 5 creators no ar ao mesmo tempo, a Leapmotor esteve presente em lifestyle, viagem, design, futebol e varejo.'},
  {de:'2026-09',ate:'2026-09',t:'Inovação em SP',star:false,
   p:'Marieli encerra o Guia de Inovação com um roteiro cultural pela cidade, conectando arquitetura, design e o B10 Elétrico.',
   hl:'O último episódio do guia passou de 7 milhões de visualizações.'},
  {de:'2026-10',ate:'2026-10',t:'O B10 entra em campo',star:false,
   p:'O B10 Ultra-Híbrido é apresentado na partida Palmeiras x Bahia, com cobertura em tempo real de @kaikenagai, desafios e ativações para a torcida.',
   hl:'Os stories levaram 71 cliques ao perfil da marca, 22 só na tela de encerramento.'},
];
function renderTimeline(){
  const html = CHAPTERS.map(ch=>{
    if(ch.ate<F.de||ch.de>F.ate) return '';
    const ps=fp().filter(p=>{const m=p.d.slice(0,7);return m>=ch.de&&m<=ch.ate;});
    if(!ps.length) return '';
    const a=agg(ps), camps=ORDER.filter(c=>ps.some(p=>p.c===c));
    const infs=[...new Set(ps.map(p=>p.i))];
    const when = ch.de===ch.ate? mlab(ch.de) : mlab(ch.de)+' – '+mlab(ch.ate);
    return `<div class="ch${ch.star?' star':''}">
      <div class="when">${when}<small>${infs.map(name).join(', ')}</small></div>
      <div><h3>${ch.t}</h3><p>${ch.p}</p><p style="color:var(--ink);font-weight:400">→ ${ch.hl}</p>
        <div class="chips">${camps.map(c=>`<span class="chip"><i style="background:${COLOR[c]}"></i>${CAMPS[c].curto}</span>`).join('')}</div></div>
      <div class="nums"><div><b>${big(a.v)}</b><span>visualizações</span></div><div><b>${big(a.it)}</b><span>interações</span></div>
        <div><b>${n0(a.n)}</b><span>conteúdos</span></div><div><b>${pct(a.err)}</b><span>ERR médio</span></div></div>
    </div>`;}).join('');
  $('timeline').innerHTML = html || '<div class="empty">Nenhum capítulo no recorte selecionado.</div>';
}

// ---------- posts / embeds ----------
// posts que saíram do ar no Instagram (testado em 18/12/26)
const NO_EMBED = ['DQ5AejRkuFz','DRNC9gBkRbS','DRAt0MTklhj','DRUrvy1jvZt','DSGAgRtksF-','DRxoWMKEs80'];
const dlab = d => d? d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(2,4) : '';
function postCard(p, opts={}){
  const m = (p.u||'').match(/instagram\.com\/p\/([\w-]+)/);
  if(m && NO_EMBED.includes(m[1])) return `<div class="post"><div class="frame gone"><div><span class="t">${FMT_LABEL[p.f].replace(' (carrossel)','')}</span><b>${big(p.v)}</b><small>visualizações</small><b>${big(p.it)}</b><small>interações</small><p>Este post não está mais disponível no Instagram. Os números são do relatório da campanha.</p></div></div><div class="pc"><b>${p.i}</b><span>${dlab(p.d)}</span></div></div>`;
  const frame = m ? `<iframe src="https://www.instagram.com/p/${m[1]}/embed/" loading="lazy" scrolling="no" allowtransparency="true" allow="encrypted-media; fullscreen" title="Post de ${p.i} no Instagram"></iframe>`
    : `<div style="padding:40px 16px;text-align:center;font-size:13px">${FMT_LABEL[p.f]} · ${big(p.v)} views</div>`;
  return `<div class="post"><div class="frame">${frame}</div>${m?'<button class="reload" type="button">↻ recarregar post</button>':''}<div class="pc"><b>${p.i}</b><span>${dlab(p.d)}</span><span class="t">${FMT_LABEL[p.f].replace(' (carrossel)','')}</span><span><b>${big(p.v)}</b> views</span>${p.u?`<a href="${p.u}" target="_blank" rel="noopener">ver post ↗</a>`:''}</div></div>`;
}
let igTimer=null;
function processEmbeds(){}
document.addEventListener('click', e => {
  const b = e.target.closest('.reload'); if(!b) return;
  const f = b.parentElement.querySelector('iframe'); if(!f) return;
  const src = f.src; f.src = 'about:blank'; setTimeout(()=>{ f.src = src; }, 60);
});
const perView = () => window.innerWidth>=1100?3:(window.innerWidth>=700?2:1);
const ini = i => name(i).split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase();

// ---------- 03 embaixadores ----------
const EMB = {page:0, inf:''};
function renderEmb(){
  const all=fp({camp:true}).filter(p=>p.c==='embaixadores'), a=agg(all), yr=agg(fp({camp:true}));
  const posts=all.filter(p=>p.f!=='stories'&&p.u).sort((x,y)=>x.d.localeCompare(y.d));
  const infs=[...new Set(posts.map(p=>p.i))];
  if(EMB.inf && !infs.includes(EMB.inf)) EMB.inf='';
  const shown=posts.filter(p=>!EMB.inf||p.i===EMB.inf);
  const k=perView(); const pages=Math.max(1,Math.ceil(shown.length/k)); EMB.page=Math.min(EMB.page,pages-1);
  const topV=[...all].sort((x,y)=>(y.v||0)-(x.v||0))[0], topI=[...all].sort((x,y)=>y.it-x.it)[0];
  $('embTxt').innerHTML = a.n ? `<span class="pill">${mlab(all.map(p=>p.d).sort()[0].slice(0,7))} a ${mlab(all.map(p=>p.d).sort().pop().slice(0,7))}</span><span class="pill">C10</span>
    <p>Ísis Valverde e Humberto Carrão apresentaram a Leapmotor ao Brasil. Em <b>${a.n} conteúdos</b>, somaram <b>${big(a.v)} de visualizações</b>${yr.v?', '+pct(a.v/yr.v,0)+' de tudo o que rodou no ano':''}.</p>
    <div class="hl"><b>${big(topV.v)}</b> de views no ${FMT_LABEL[topV.f].toLowerCase().replace(' (carrossel)','')} de ${name(topV.i).split(' ')[0]} de ${dlab(topV.d).slice(0,5)}, o conteúdo mais visto da campanha</div>
    <div class="hl"><b>${big(topI.it)}</b> interações no ${FMT_LABEL[topI.f].toLowerCase().replace(' (carrossel)','')} de ${name(topI.i).split(' ')[0]} de ${dlab(topI.d).slice(0,5)}, o mais engajado</div>
    <div class="hl">Taxas de alcance acima da referência em todos os perfis. Os trocadilhos com o sobrenome de Humberto estiveram em 14% dos comentários.</div>`
    : '<div class="empty">Embaixadores fora do recorte selecionado.</div>';
  const car=$('embCar'); car.style.setProperty('--k',k); car.style.gridTemplateColumns=`repeat(${k},minmax(0,1fr))`;
  car.innerHTML = shown.slice(EMB.page*k, EMB.page*k+k).map(p=>postCard(p)).join('') || '';
  $('embPage').textContent = shown.length? `${EMB.page*k+1} a ${Math.min(shown.length,EMB.page*k+k)} de ${shown.length} conteúdos em reels e feed` : '';
  $('embPrev').disabled = EMB.page===0; $('embNext').disabled = EMB.page>=pages-1;
  $('embWho').innerHTML = infs.map(i=>`<button class="${EMB.inf===i?'on':''}" data-i="${i}"><span class="av">${ini(i)}</span>${i} <small>· ${posts.filter(p=>p.i===i).length} conteúdos</small></button>`).join('');
  $('embWho').querySelectorAll('button').forEach(b=>b.onclick=()=>{ EMB.inf = EMB.inf===b.dataset.i?'':b.dataset.i; EMB.page=0; renderEmb(); });
  kpis('kpiEmb',[
    {l:'visualizações',v:big(a.v),s:n0(a.v),cls:'accent'},
    {l:'interações',v:big(a.it),s:`${n0(a.s)} compartilhamentos`},
    {l:'alcance médio',v:big(a.ra),s:'por conteúdo'},
    {l:'ERR médio',v:pct(a.err),s:'taxa de alcance média '+pct(a.tax)},
  ]);
  processEmbeds();
}
$('embPrev').onclick=()=>{EMB.page--; renderEmb();}; $('embNext').onclick=()=>{EMB.page++; renderEmb();};

// ---------- carrossel genérico ----------
function carousel(st, ids, posts){
  const infs=[...new Set(posts.map(p=>p.i))];
  if(st.inf && !infs.includes(st.inf)) st.inf='';
  const shown=posts.filter(p=>!st.inf||p.i===st.inf);
  const k=perView(); const pages=Math.max(1,Math.ceil(shown.length/k)); st.page=Math.max(0,Math.min(st.page,pages-1));
  const car=$(ids.car); car.style.gridTemplateColumns=`repeat(${k},minmax(0,1fr))`;
  car.innerHTML = shown.slice(st.page*k, st.page*k+k).map(p=>postCard(p)).join('') || '<div class="empty">Nenhum conteúdo no recorte selecionado.</div>';
  $(ids.page).textContent = shown.length? `${st.page*k+1} a ${Math.min(shown.length,st.page*k+k)} de ${shown.length} conteúdos em reels e feed` : '';
  $(ids.prev).disabled = st.page===0; $(ids.next).disabled = st.page>=pages-1;
  $(ids.who).innerHTML = infs.map(i=>`<button class="${st.inf===i?'on':''}" data-i="${i}"><span class="av">${ini(i)}</span>${i} <small>· ${posts.filter(p=>p.i===i).length} conteúdos</small></button>`).join('');
  processEmbeds();
}
const SQC = {page:0, inf:''};
function renderSqCar(){
  const posts=fp({camp:true}).filter(p=>p.c==='squad'&&p.i!==STAR&&p.f!=='stories'&&p.u).sort((x,y)=>SQUAD.indexOf(x.i)-SQUAD.indexOf(y.i)||x.d.localeCompare(y.d));
  carousel(SQC,{car:'sqCar',page:'sqPage',prev:'sqPrev',next:'sqNext',who:'sqWho'},posts);
  $('sqWho').querySelectorAll('button').forEach(b=>b.onclick=()=>{ SQC.inf = SQC.inf===b.dataset.i?'':b.dataset.i; SQC.page=0; renderSqCar(); });
}
$('sqPrev').onclick=()=>{SQC.page--; renderSqCar();}; $('sqNext').onclick=()=>{SQC.page++; renderSqCar();};

// ---------- 04 squad ----------
function renderSquad(){
  const ps=fp({camp:true}).filter(p=>p.c==='squad'), a=agg(ps), all=agg(fp({camp:true}));
  kpis('kpiSquad',[
    {l:'visualizações do squad',v:big(a.v),s:all.v?pct(a.v/all.v,0)+' de tudo o que rodou no ano':'',cls:'cely'},
    {l:'interações',v:big(a.it),s:n0(a.it)},
    {l:'conteúdos',v:n0(a.n),s:`${a.nc} creators, 2 ondas`},
    {l:'ERR médio',v:pct(a.err),s:'média por conteúdo'},
  ]);
  const cam=agg(ps.filter(p=>p.i===STAR));
  const camR = ps.filter(p=>p.i===STAR&&p.f==='reels').sort((x,y)=>(y.v||0)-(x.v||0))[0];
  const camPosts = ps.filter(p=>p.i===STAR&&p.f!=='stories'&&p.u).sort((x,y)=>(y.v||0)-(x.v||0));
  $('spot').innerHTML = cam.n? `<div class="lead-post">${camR&&camR.u?postCard(camR):''}</div>
    <div style="position:relative;z-index:2">
      <div class="k">a camisa 10 do ano · @camilacoutinho</div>
      <h3>Camila Coutinho<br>levou o C10 para ${big(cam.v)} de visualizações</h3>
      <p>Ao contar que estava voltando a dirigir depois de 10 anos, Camila transformou o C10 em parte de uma conquista pessoal. Um único reels dela somou ${camR?big(camR.v):'–'} de visualizações e virou o conteúdo mais visto do ano. O primeiro combo de stories concentrou 77% das visualizações do formato, 88% das interações e cerca de 95% dos cliques no perfil da marca. A conversa evoluiu do desejo para a consideração, com perguntas sobre preço, tecnologia e relatos de quem já comprou o carro.</p>
      <blockquote>“Em 2026 não temos carros voadores, mas temos carros que fazem mais do que voar, eles carregam uma vida e toda uma rotina.” <br><small style="font-style:normal;opacity:.75">comentário no primeiro reels</small></blockquote>
      <div class="big"><div><b>${big(cam.v)}</b><span>visualizações</span></div><div><b>${all.v?pct(cam.v/all.v,0):'–'}</b><span>do volume do ano</span></div>
        <div><b>${n0(cam.it)}</b><span>interações</span></div><div><b>${camR?big(camR.v):'–'}</b><span>views no reels destaque</span></div>
        <div><b>1.517</b><span>cliques no @ da marca</span></div><div><b>${n0(cam.n)}</b><span>conteúdos (2 bonificados)</span></div></div>
    </div>`
    : '<div class="empty" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.4);grid-column:1/-1">Camila Coutinho fora do recorte selecionado.</div>';
  const rest = camPosts.filter(p=>!camR||p.u!==camR.u);
  $('camOthers').innerHTML = rest.length? `<h4>os outros conteúdos da Camila</h4><div class="car" style="grid-template-columns:repeat(${Math.min(perView(),rest.length)},minmax(0,1fr))">${rest.slice(0,3).map(p=>postCard(p)).join('')}</div>` : '';
  processEmbeds();
  const rows = byCreator(ps).sort((x,y)=>SQUAD.indexOf(x.i)-SQUAD.indexOf(y.i));
  comboCreators('chSqV', rows, 'v','visualizações','tax','taxa de alcance');
  comboCreators('chSqI', rows, 'it','interações','err','ERR médio');
  const comBy = i => { const cs=C.filter(c=>c.c==='squad'&&c.i===i); const t=cs.reduce((s,c)=>s+c.n,0); return t? cs.filter(c=>c.s==='positivo').reduce((s,c)=>s+c.n,0)/t : null; };
  $('tbSquad').innerHTML = `<tr><th>creator</th><th>onda</th><th>seguidores</th><th>conteúdos</th><th>visualizações</th><th>alcance médio</th><th>interações</th><th>compart.</th><th>salvos</th><th>ERR médio</th><th>% positivos</th></tr>`+
    rows.map(r=>`<tr class="${r.i===STAR?'star':''}"><td><div class="who">${name(r.i)}<small>${r.i}</small></div></td><td>${r.o}</td><td>${n0(r.fo)}</td><td>${r.n}</td><td>${n0(r.v)}</td><td>${n0(r.ra)}</td><td>${n0(r.it)}</td><td>${n0(r.s)}</td><td>${n0(r.sv)}</td><td>${pct(r.err,2)}</td><td>${pct(comBy(r.i))}</td></tr>`).join('')+
    (rows.length?`<tr class="tot"><td>Squad</td><td>1 + 2</td><td>–</td><td>${a.n}</td><td>${n0(a.v)}</td><td>${n0(a.ra)}</td><td>${n0(a.it)}</td><td>${n0(a.s)}</td><td>${n0(a.sv)}</td><td>${pct(a.err,2)}</td><td></td></tr>`:'<tr><td colspan="11">Nenhum conteúdo do squad no recorte.</td></tr>');
}

// ---------- 04 campanhas ----------
const CAMP_INS = {
  squad:['Histórias pessoais abriram caminho para o produto','Camila (volta ao volante), Sarah (medo de dirigir), Caio (road trip) e Marieli (guia de inovação) mostraram o C10 e o B10 dentro de narrativas com valor próprio. Quanto mais pessoal a história, maior a identificação e a circulação.'],
  embaixadores:['Awareness em escala no lançamento da marca','Taxas de alcance acima da referência em todos os perfis. Humberto Carrão concentrou o maior volume de compartilhamentos e interações relevantes, e os trocadilhos com o sobrenome dele estiveram em 14% dos comentários.'],
  patrocinio:['Contexto esportivo potencializa a mensagem','O mesmo ativo criativo rendeu mais quando a parceria foi conectada ao bom momento do Palmeiras. Nenhuma menção negativa à marca na amostra analisada.'],
  resenha:['Torcedor como protagonista','O reels teve taxa de alcance de 25,7% e 96,5% de comentários positivos. O combo bonificado no dia do jogo mostrou o valor das entregas em tempo real.'],
  ativacao:['O papel do carro muda a resposta','Quando o C10 é parte necessária da narrativa (a ida ao jogo), o conteúdo gera mais alcance e tráfego; nos bastidores, mais engajamento proporcional. A marca respondeu 37 dos 88 comentários.'],
  varejo:['Autoridade faz o conteúdo circular','Mesmo 100% comercial, o reels teve 10,3% de taxa de alcance e 18,6% de interações relevantes. Dúvidas sobre manutenção e revisão viram pauta para os próximos conteúdos.'],
  ooh:['Ativações inéditas param o scroll','O LED voador funcionou como ruptura: stories registraram o momento ao vivo, reels ampliaram o alcance e o feed consolidou a narrativa. @gesieltaveira concentrou quase 60% dos cliques no @ com apenas quatro telas, e o humor do @soldadoferido e o carrossel explicativo do @vocesabia levaram as interações relevantes acima da referência.'],
  concessionarias:['A concessionária vira parte do desejo','Em collab com o perfil da marca, os cinco reels superaram as referências de alcance orgânico. @juliavilacaa transformou o test drive em experiência aspiracional e liderou os compartilhamentos; @isacadore concentrou cerca de 58% das visualizações ao ligar o C10 a uma conquista pessoal. 80,6% dos comentários foram positivos.'],
  b10reev:['Entregar o desfecho completa a experiência','O gancho dos R$ 75 mil gerou curiosidade, mas o resultado do desafio apareceu só nos stories. 71 cliques no perfil da marca ao longo da cobertura.'],
};
function sentOf(cs){ const t=cs.reduce((s,c)=>s+c.n,0); const g=k=>cs.filter(c=>c.s===k).reduce((s,c)=>s+c.n,0); return {t,pos:t?g('positivo')/t:0,neu:t?g('neutro')/t:0,neg:t?g('negativo')/t:0}; }
function renderCamps(){
  const ps=fp({camp:true});
  const rows=ORDER.map(c=>{const x=ps.filter(p=>p.c===c); return {c,x,...agg(x)};});
  const tot=agg(ps);
  $('tbCamps').innerHTML = `<tr><th>campanha</th><th>período</th><th>modelo</th><th>creators</th><th>conteúdos</th><th>visualizações</th><th>alcance médio</th><th>interações</th><th>ERR médio</th><th>% das views</th></tr>`+
    rows.filter(r=>r.n).map(r=>{const ds=r.x.map(p=>p.d).sort();return `<tr class="${r.c==='squad'?'star':''}"><td><div class="who"><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${COLOR[r.c]};margin-right:8px"></span>${CAMPS[r.c].nome}</div></td><td>${mlab(ds[0].slice(0,7))} – ${mlab(ds[ds.length-1].slice(0,7))}</td><td>${CAMPS[r.c].modelo}</td><td>${r.nc}</td><td>${r.n}</td><td>${n0(r.v)}</td><td>${n0(r.ra)}</td><td>${n0(r.it)}</td><td>${pct(r.err,2)}</td><td>${tot.v&&r.v/tot.v<0.001?'&lt;0,1%':pct(tot.v?r.v/tot.v:null)}</td></tr>`;}).join('')+
    `<tr class="tot"><td>Total</td><td></td><td></td><td>${tot.nc}</td><td>${tot.n}</td><td>${n0(tot.v)}</td><td>${n0(tot.ra)}</td><td>${n0(tot.it)}</td><td>${pct(tot.err,2)}</td><td>100%</td></tr>`;
  $('campCards').innerHTML = rows.map(r=>{
    const sel = F.camp && F.camp!==r.c; const s=sentOf(C.filter(c=>c.c===r.c)); const meta=CAMPS[r.c];
    const infs=[...new Set(P.filter(p=>p.c===r.c).map(p=>p.i))];
    return `<div class="camp${sel?' dim':''}"><span class="bar" style="background:${COLOR[r.c]}"></span>
      <h3>${meta.nome}</h3><div class="per">${infs.map(i=>i).join(' · ')} · relatório${meta.relatorios.includes('·')?'s':''}: ${meta.relatorios}</div>
      <p>${meta.resumo}</p>
      <div class="mini"><div><b>${big(r.v)}</b><span>views</span></div><div><b>${big(r.it)}</b><span>interações</span></div><div><b>${r.n}</b><span>conteúdos</span></div><div><b>${pct(r.err)}</b><span>ERR médio</span></div></div>
      ${s.t?`<div class="sbar"><i style="width:${s.pos*100}%;background:var(--pos)"></i><i style="width:${s.neu*100}%;background:var(--neu)"></i><i style="width:${s.neg*100}%;background:var(--neg)"></i></div>
      <div class="slab"><span>${pct(s.pos)} positivos</span><span>${pct(s.neu)} neutros</span><span>${pct(s.neg)} negativos · ${n0(s.t)} comentários</span></div>`:''}
      <div class="ins"><b>${CAMP_INS[r.c][0]}</b>${CAMP_INS[r.c][1]}</div></div>`;}).join('');
}

// ---------- 05 formatos ----------
let curFmt='reels';
function renderFmt(){
  const avail=FMTS.filter(f=>P.some(p=>p.f===f));
  if(F.fmt) curFmt=F.fmt;
  $('fmtTabs').innerHTML = avail.map(f=>`<button class="${f===curFmt?'on':''}" data-f="${f}" ${F.fmt&&F.fmt!==f?'disabled style="opacity:.35;cursor:not-allowed"':''}>${FMT_LABEL[f]}</button>`).join('');
  $('fmtTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{ if(b.disabled) return; curFmt=b.dataset.f; renderFmt(); });
  const ps=fp({fmt:true}).filter(p=>p.f===curFmt), a=agg(ps);
  kpis('kpiFmt',[
    {l:FMT_LABEL[curFmt]+' · conteúdos',v:n0(a.n),s:`${a.nc} creators`,cls:'accent'},
    {l:'visualizações',v:big(a.v),s:n0(a.v)},
    {l:'interações',v:big(a.it),s:`${n0(a.s)} compartilhamentos · ${n0(a.sv)} salvos`},
    {l:'ERR médio',v:pct(a.err),s:'taxa de alcance média '+pct(a.tax)},
  ]);
  const rows=byCreator(ps).sort((x,y)=>y.v-x.v);
  comboCreators('chFmtV', rows,'v','visualizações','tax','taxa de alcance');
  comboCreators('chFmtI', rows,'it','interações','err','ERR médio');
}

// ---------- 06 creators ----------
function renderCreators(){
  const rows=byCreator(fp()).sort((x,y)=>y.v-x.v); $('nCreators').textContent=rows.length;
  $('tbCreators').innerHTML = `<tr><th>creator</th><th>campanha</th><th>porte</th><th>seguidores</th><th>conteúdos</th><th>visualizações</th><th>alcance médio</th><th>interações</th><th>comentários</th><th>compart.</th><th>ERR médio</th><th>taxa de alcance</th></tr>`+
    (rows.length? rows.map(r=>`<tr class="${r.i===STAR?'star':''}"><td><div class="who">${name(r.i)}<small>${r.i}</small></div></td><td><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${COLOR[r.c]};margin-right:6px"></span>${CAMPS[r.c].curto}</td><td>${(INF[r.i]||{}).tier||''}</td><td>${n0(r.fo)}</td><td>${r.n}</td><td>${n0(r.v)}</td><td>${n0(r.ra)}</td><td>${n0(r.it)}</td><td>${n0(r.cm)}</td><td>${n0(r.s)}</td><td>${pct(r.err,2)}</td><td>${pct(r.tax)}</td></tr>`).join('') : '<tr><td colspan="12">Nenhum creator no recorte.</td></tr>');
}

// ---------- 07 audiência ----------
const QUOTES = [
  {c:'squad',i:'@camilacoutinho',t:'UAU!! Adorei! E ainda é híbrido? Vou pesquisar os detalhes…'},
  {c:'squad',i:'@sarah.aline',t:'Esse carro entrou para a minha lista dos desejos por sua causa ❤️🥹'},
  {c:'squad',i:'@sarah.aline',t:'Não conhecia e já fui ver mais sobre o modelo!!!'},
  {c:'squad',i:'@romuloarantesneto',t:'Esse carro é um ótimo custo benefício!'},
  {c:'squad',i:'@caiobraz',t:'Que viagem massa, Piranhas é um encanto.'},
  {c:'squad',i:'@marielimallmann',t:'Amei as escolhas de prédios e o roteiro 👏😍'},
  {c:'squad',i:'@marielimallmann',t:'Eu amo o carro, mas o pós-venda é terrível.',neg:true},
  {c:'embaixadores',i:'@isisvalverde',t:'A campanha de carro elétrico mais humanizada que eu já vi, sensacional!! Já quero um! 🥹💚'},
  {c:'embaixadores',i:'@humbertocarrao',t:'Uma máquina dessa + Carrão me conquista fácil 🤞🏼✨'},
  {c:'ooh',i:'@omelete',t:'Primeira vez na vida que vi algo assim! 💚'},
  {c:'ooh',i:'@soldadoferido',t:'Já estou vivendo no futuro, só falta meu Leap C10 😍'},
  {c:'ooh',i:'@vocesabia',t:'Bom carro, infelizmente a menor garantia entre todos os chineses.',neg:true},
  {c:'concessionarias',i:'@juliavilacaa',t:'Ah! Esse carro é maravilhoso gente😍'},
  {c:'concessionarias',i:'@isacadore',t:'Eu manifesto um Leapmotor. Hahahaha'},
  {c:'patrocinio',i:'',t:'Vou começar a torcer pro Palmeiras, está ganhando tudo'},
  {c:'resenha',i:'@amorimpodporco',t:'Já tenho energia solar, agora só falta um C10 da @leapmotorbrasil, em busca…'},
  {c:'ativacao',i:'@gidebiase_',t:'Lindo este carro. Amei o computador de bordo!'},
  {c:'ativacao',i:'@gidebiase_',t:'Mas por que somente 4 anos de garantia? Esse detalhe me assustou.',neg:true},
  {c:'varejo',i:'@janacletos',t:'Carro sensacional, tenho um REEV e está com 10.000 km. Sem reclamações'},
  {c:'b10reev',i:'@kaikenagai',t:'Já quero um desse'},
];
const CAT_LABEL = {'interação marca/influ':'interação marca/creator','conteúdo':'conteúdo','produto/marca':'produto/marca','emojis':'emojis','influenciador':'influenciador','outros':'outros','dúvidas':'dúvidas','intenção de compra/consumo':'intenção de compra'};
function renderAud(){
  const cs=C.filter(comPass), s=sentOf(cs);
  const g=k=>cs.filter(c=>c.k===k).reduce((x,c)=>x+c.n,0);
  kpis('kpiCom',[
    {l:'comentários classificados',v:n0(s.t),s:'nos relatórios entregues',cls:'accent'},
    {l:'positivos',v:pct(s.pos),s:n0(Math.round(s.pos*s.t))+' comentários',cls:'cely'},
    {l:'negativos',v:pct(s.neg),s:'concentrados em pós-venda, garantia e multimídia'},
    {l:'sobre produto ou marca',v:s.t?pct((g('produto/marca')+g('intenção de compra/consumo')+g('dúvidas'))/s.t):'–',s:'inclui dúvidas e intenção de compra'},
  ]);
  const present=ORDER.filter(c=>cs.some(x=>x.c===c));
  const sv=present.map(c=>sentOf(cs.filter(x=>x.c===c)));
  const mk=(k,col,lab)=>({label:lab,data:sv.map(x=>x[k]),backgroundColor:col,borderColor:'#fff',borderWidth:{right:2},borderSkipped:false,barThickness:22});
  draw('chSent',{type:'bar',data:{labels:present.map(c=>CAMPS[c].curto),datasets:[mk('pos','#2F7D4E','positivo'),mk('neu','#C9CACD','neutro'),mk('neg','#D64550','negativo')]},
    options:{indexAxis:'y',maintainAspectRatio:false,scales:{x:{stacked:true,max:1,grid:{color:GRID},border:{display:false},ticks:{callback:v=>pct(v,0)}},y:{stacked:true,grid:{display:false},border:{display:false}}},
      plugins:{tooltip:{callbacks:{label:c=>' '+c.dataset.label+': '+pct(c.raw),footer:i=>'base: '+n0(sv[i[0].dataIndex].t)+' comentários'}}}}});
  const cats=Object.keys(CAT_LABEL).map(k=>({k,n:g(k)})).filter(x=>x.n).sort((a,b)=>b.n-a.n);
  draw('chCat',{type:'bar',data:{labels:cats.map(x=>CAT_LABEL[x.k]),datasets:[{data:cats.map(x=>x.n),backgroundColor:cats.map(x=>['produto/marca','intenção de compra/consumo','dúvidas'].includes(x.k)?CELY:INK),borderRadius:4,barThickness:18}]},
    options:{indexAxis:'y',maintainAspectRatio:false,scales:{x:{...axisNum,ticks:{callback:v=>n0(v)}},y:{grid:{display:false},border:{display:false}}},
      plugins:{tooltip:{callbacks:{label:c=>' '+n0(c.raw)+' comentários ('+pct(c.raw/s.t)+')'}}}}});
  const pool=QUOTES.filter(q=>(!F.camp||q.c===F.camp)&&(!F.inf||q.i===F.inf));
  const qs=[]; const byC=ORDER.map(c=>pool.filter(q=>q.c===c)); let k=0;
  while(qs.length<6 && byC.some(a=>a.length)){ const a=byC[k%byC.length]; if(a.length) qs.push(a.shift()); k++; }
  $('quotes').innerHTML = qs.length? qs.map(q=>`<div class="q">${q.t}<small>${q.neg?'ponto de atenção · ':''}${CAMPS[q.c].curto}${q.i?' · post de '+q.i:''}</small></div>`).join('') : '<div class="empty">Sem comentários destacados para este recorte.</div>';
}

// ---------- 08 aprendizados ----------
const INSIGHTS = [
  ['A história vende o carro','Os conteúdos que mais performaram colocaram o C10 dentro de uma conquista pessoal: a volta de Camila ao volante, o medo de dirigir de Sarah, a road trip de Caio. O produto ganha relevância quando entra em experiências reais, não quando aparece isolado.'],
  ['Escala com mídia, conversa com creator','Squad e Embaixadores responderam pela quase totalidade das visualizações do ano, impulsionados por mídia. As taxas de engajamento mais contidas nesses conteúdos são o efeito esperado da distribuição ampla; o engajamento qualificado veio dos formatos mais próximos, como stories e feed.'],
  ['O futebol abre a porta, o carro precisa entrar em campo','Nas frentes de Palmeiras, a afinidade com o clube gerou receptividade e zero rejeição à parceria. Os melhores resultados vieram quando o C10 era parte necessária da história (a ida ao jogo, o pré-jogo a bordo), e não só pano de fundo.'],
  ['Da inspiração à consideração','Ao longo do ano, a conversa ficou mais racional: perguntas sobre preço, autonomia, multimídia e manutenção, e relatos de quem já comprou. É sinal de que a influência levou parte do público para a decisão, e de que conteúdos que respondem dúvidas reais têm espaço.'],
  ['Pós-venda é o ponto de atenção do ano','Garantia, reposição de peças e atendimento apareceram nos comentários de várias frentes. Em um caso, um consumidor declarou que cancelaria a reserva após ler o relato de outro proprietário. Monitorar e responder esses comentários protege a consideração gerada pelos creators.'],
  ['A presença da marca nos comentários faz diferença','Nas Concessionárias, os reels em collab com @leapmotorbrasil superaram as referências de alcance orgânico, e a marca respondeu dúvidas sobre preço e test drive dentro dos próprios posts. Distribuir pelo perfil da marca e conversar com quem pergunta transforma alcance em consideração.'],
  ['Mulheres no centro da conversa automotiva','Sarah, Camila e Gi geraram identificação e intenção de compra entre mulheres em um território historicamente masculino. Curadoria que vai além do alcance, olhando lifestyle e repertório, aproxima a marca de quem decide a compra.'],
];
function renderInsights(){ $('insights').innerHTML = INSIGHTS.map((x,i)=>`<div class="insight"><div class="n">${String(i+1).padStart(2,'0')}</div><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join(''); }

// ---------- hero ----------
function renderHero(){ const a=agg(P); const ds=P.map(p=>p.d).sort();
  $('heroMeta').innerHTML = `<span><b>${big(a.v)}</b> de visualizações</span><span><b>${a.n}</b> conteúdos</span><span><b>${a.nc}</b> creators</span><span><b>${new Set(P.map(p=>p.c)).size}</b> campanhas</span><span>${mlab(ds[0].slice(0,7))} a ${mlab(ds[ds.length-1].slice(0,7))}</span>`; }

// ---------- wire ----------
function renderAll(){ fillFilters(); $('fState').innerHTML=filterText(); renderAno(); renderTimeline(); renderEmb(); renderSquad(); renderSqCar(); renderCamps(); renderFmt(); renderCreators(); renderAud(); }
['fCamp','fInf','fPlat','fFmt','fDe','fAte'].forEach(id=>$(id).addEventListener('change',e=>{
  const k={fCamp:'camp',fInf:'inf',fPlat:'plat',fFmt:'fmt',fDe:'de',fAte:'ate'}[id]; F[k]=e.target.value;
  if(F.de>F.ate){ if(k==='de') F.ate=F.de; else F.de=F.ate; }
  renderAll(); }));
$('fReset').onclick=()=>{ Object.assign(F,{camp:'',inf:'',plat:'',fmt:'',de:allMonths[0],ate:allMonths[allMonths.length-1]}); renderAll(); };
const links=[...document.querySelectorAll('#nav a')];
const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ links.forEach(l=>l.classList.toggle('on',l.getAttribute('href')==='#'+e.target.id)); } }),{rootMargin:'-40% 0px -55% 0px'});
document.querySelectorAll('main section').forEach(s=>io.observe(s));
renderHero(); renderInsights(); renderAll();
let rw=perView(); window.addEventListener('resize',()=>{ if(perView()!==rw){ rw=perView(); renderEmb(); renderSquad(); renderSqCar(); } });
})();
