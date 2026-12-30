'use strict';
const paths = {
  home:'M3 3h7v10H3zM14 3h7v6h-7zM14 13h7v8h-7zM3 17h7v4H3z',
  products:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7 5l9 5',
  sourcing:'M3 17l6-6 4 4 8-10m-7 0h7v7M3 21h18',
  inventory:'M3 21V7l9-5 9 5v14H3zm4 0V10h10v11M8 14h8m-8 4h8',
  data:'M20 8V6H5a2 2 0 0 1 0-4h12v4M3 4v15a2 2 0 0 0 2 2h15v-5m1-5h-5a2.5 2.5 0 0 0 0 5h5zM16 13.5h.3',
  settings:'M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9M10 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M12 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',
  plus:'M12 5v14M5 12h14', close:'M5 5l14 14M5 19 19 5', down:'m6 9 6 6 6-6', right:'m9 6 6 6-6 6',
  left:'m15 6-6 6 6 6', arrow:'M4 12h16m-7-7 7 7-7 7', diagonal:'M5 19 19 5M5 5h14v14',
  up:'M6 18 18 6M7 6h11v11', fall:'M6 6l12 12M7 18h11V7', check:'m4 12 5 5L20 6',
  calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM8 3v4m8-4v4M3 10h18M8 14h2m4 0h2m-8 3h2',
  receipt:'M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6m-6 4h6',
  tag:'M3 3h9l9 9-9 9-9-9zM8 8h.2', bag:'M4 8h16l1 13H3zM8 10V7a4 4 0 0 1 8 0v3',
  upload:'M12 17V3m-6 6 6-6 6 6M3 15v6h18v-6', download:'M12 3v13m6-6-6 6-6-6M3 15v6h18v-6',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.5',
  edit:'m4 16 13-13 4 4L8 20l-5 1zM14 6l4 4', trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  swap:'M3 8h17l-5-5M21 16H4l5 5', list:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
  truck:'M3 17V5h12v12H9m6-9h3l4 5v4h-2m-5 0h1M9 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m11 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
};
const icon = (name,size=18) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
const nav = {home:'经营总览',products:'商品库',inventory:'库存管理',sourcing:'选品与货源',data:'收支与数据'};
const mobileNav = ['总览','商品','库存','选品','收支'];
const ui = {view:'home',range:30,metric:'revenue',query:'',category:'',filter:'all',sort:'code',page:1,tab:'restock',source:'rising',ranking:'sales30',layout:'gallery'};
const action = (act,label,i='plus',cls='btn primary',id='') => `<button type="button" class="${cls}" data-act="${act}" data-id="${id}">${i?icon(i,17):''}${label}</button>`;
const jump = (view,label,tab='') => `<button class="jump" data-go="${view}" data-tab="${tab}">${label}${icon('arrow',16)}</button>`;
const chartDates = () => {
  const {start, end} = report(ui.range);
  return `<span class="period">${icon('calendar',16)}<span class="period-date">${start.slice(0,4)}.${monthDay(start).replace('/','.')} – ${monthDay(end).replace('/','.')}<i></i></span>近 ${ui.range} 天 ${icon('down',14)}
  <select aria-label="统计区间" data-field="range">${[7,30,90].map(n=>`<option value="${n}" ${ui.range===n?'selected':''}>近 ${n} 天</option>`).join('')}</select></span>`;
};
function header() {
  return `<div class="bar shell">
    <button class="brand" data-go="home"><img src="mark.svg" width="35" height="35" alt="">Commerce OS</button>
    <div class="store">    <button class="shop" data-act="settings" aria-label="Depop 演示店铺设置"><span class="avatar" aria-hidden="true"><svg viewBox="0 0 40 40" width="30" height="30">${Array.from({length:10},(_,i)=>`<ellipse fill="#fcf3d5" cx="20" cy="10.5" rx="3.2" ry="8" transform="rotate(${i*36} 20 20)"/>`).join('')}<circle cx="20" cy="20" r="5" fill="#ff934a"/></svg></span><span>Violet Store<small>Depop · 演示店铺</small></span></button></div>
    <span class="nav-label">工作空间</span>
    <nav aria-label="工作台导航">${Object.entries(nav).map(([key,title],i)=>`<button data-go="${key}" ${key===ui.view?'aria-current="page"':''}>${icon(key)}<span class="desktop">${title}</span><span class="mobile">${mobileNav[i]}</span>${key==='inventory'&&needs().length?`<b>${needs().length}</b>`:''}</button>`).join('')}</nav>
    <div class="shortcuts">
      <span class="nav-label">常用操作</span>
      ${action('product','新建商品','plus','nav-action')}
      ${action('expense','记录开支','receipt','nav-action')}
      ${action('import','导入数据','upload','nav-action')}
    </div>
    <div class="utils">
      <button aria-label="搜索商品" title="搜索商品" data-act="search">${icon('search',19)}<span>搜索商品</span><kbd>⌘ K</kbd></button>
      <button aria-label="设置与备份" title="设置与备份" data-act="settings">${icon('settings',19)}<span>设置与备份</span></button>
    </div></div>`;
}
const heading = (actions,aside='') => `<div class="heading"><div class="row"><h1>${nav[ui.view]}</h1>${aside}</div><div class="row">${actions}</div></div>`;
const panelHead = (title,right='',extra='') => `<div class="panelhead"><div class="row"><h2>${title}</h2>${extra}</div>${right}</div>`;
const segmented = (field,items) => `<div class="seg">${Object.entries(items).map(([key,label])=>`<button data-set="${field}" data-val="${key}" aria-pressed="${ui[field]===key}">${label}</button>`).join('')}</div>`;
const empty = label => `<div class="empty">${icon('products',28)}${label}</div>`;
const photo = p => `<span class="thumb">${p.image?`<img src="${esc(p.image)}" loading="lazy" alt="">`:icon('products',25)}</span>`;
const item = (p,sub) => `<span class="item">${photo(p)}<span class="item-copy"><strong>${esc(p.name)}</strong><small>${sub??esc(p.code)}</small></span></span>`;
const riskTag = p => {
  const [tone,label] = productState(p);
  return `<span class="tag" data-tone="${tone}">${label}</span>`;
};
const kpi = (label,value,i,sub='')=>`<div class="kpi"><span>${i?icon(i,16):''}${label}</span><b>${value}</b>${sub?`<small>${sub}</small>`:''}</div>`;

// Each x position maps to a day. Smooth the joins without overshooting sampled values.
function trend(r) {
  const key=ui.metric, series=r.series, prev=r.previous;
  const dollars=key==='revenue', step=dollars?100:5;
  const top=Math.ceil(Math.max(...[...series,...prev].map(d=>d[key]))/(step*4))*step*4;
  const x=i=>i*1000/(series.length-1), y=v=>200*(1-v/top);
  function curve(data) {
    const values=data.map(d=>y(d[key]));
    const tangents=values.map((v,i)=>{
      const a=v-values[i-1], b=values[i+1]-v;
      if(!i)return b;
      if(i===values.length-1)return a;
      return a*b<=0 ? 0 : 2*a*b/(a+b);
    });
    return values.map((v,i)=>{
      if(!i) return `M0 ${v}`;
      const dx=(x(i)-x(i-1))/3;
      return `C${x(i-1)+dx} ${values[i-1]+tangents[i-1]/3} ${x(i)-dx} ${v-tangents[i]/3} ${x(i)} ${v}`;
    }).join(' ');
  }
  const line=curve(series), last=series.length-1;
  const endPoint=100*series[last][key]/top;
  const grid = Array.from({length:5},(_,i)=>`<span class="gridline" style="bottom:${i*25}%"><span>${dollars?'$':''}${fmt(i*top/4)}</span></span>`).join('');
  const labels = Array.from({length:7},(_,i)=>{
    const idx = Math.round(i*last/6);
    return `<span style="left:${x(idx)/10}%">${monthDay(series[idx].date)}</span>`;
  }).join('');
  return `<div class="chart ${dollars?'':'units'}">
    <div class="plot" data-top="${top}" role="slider" aria-label="每日${dollars?'销售额':'销量'}，用左右方向键查看" aria-valuemin="0" aria-valuemax="${last}" aria-valuenow="${last}" tabindex="0">
      ${grid}
      <svg preserveAspectRatio="none" viewBox="0 0 1000 200" aria-hidden="true">
        <defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff8836" stop-opacity=".4"/><stop offset="1" stop-color="#ff7938" stop-opacity=".012"/></linearGradient></defs>
        <path d="${line} L1000 200H0Z" fill="url(#wash)"/>
        ${prev.length?`<path d="${curve(prev)}" stroke="#94a99e" stroke-dasharray="3 5" stroke-width="1.45" fill="none" vector-effect="non-scaling-stroke"/>`:''}
        <path d="${line}" stroke="#f4682c" stroke-linecap="round" stroke-width="2.7" fill="none" vector-effect="non-scaling-stroke"/>
      </svg>
      <i class="point" style="left:100%;bottom:${endPoint}%"></i>
      <span class="axis">${labels}</span><span class="guide" hidden></span><output hidden></output>
    </div></div>`;
}
function bindChart(){
  const plot=$('.plot');
  if(!plot)return;
  const {series,previous}=report(ui.range),key=ui.metric, last=series.length-1;
  const point=$('.point'),tip=$('.plot output'),guide=$('.guide');
  const value=d=> key==='revenue'?money(d.revenue):fmt(d.units)+' 件';
  const peak=series.reduce((best,d,i)=>d[key]>series[best][key]?i:best,0);
  function inspect(idx,show=true) {
    idx=Math.max(0,Math.min(last,idx));
    const x=idx*100/last, y=series[idx][key]*100/Number(plot.dataset.top);
    const d=series[idx], prev=previous[idx];
    point.style.left=guide.style.left=x+'%';
    point.style.bottom=y+'%';
    plot.setAttribute('aria-valuenow',idx);
    plot.setAttribute('aria-valuetext',d.date+' '+value(d));
    guide.hidden=tip.hidden=false;
    guide.style.height=y+'%';
    guide.style.top=(100-y)+'%';
    tip.classList.toggle('peak',!show);
    if(!show){
      tip.innerHTML=`<strong>${monthDay(d.date)} &nbsp; ${value(d)}</strong>`;
      tip.style.left=Math.max(-8,Math.min(plot.clientWidth-tip.offsetWidth,x*plot.clientWidth/100-tip.offsetWidth/2))+'px';
      tip.style.bottom='calc('+y+'% + 11px)';
      return;
    }
    tip.innerHTML=`<strong>${monthDay(d.date)} &nbsp; ${value(d)}</strong>${prev?`<span>${monthDay(prev.date)} &nbsp; ${value(prev)}</span>`:''}`;
    tip.style.left=Math.max(-27,Math.min(plot.clientWidth-tip.offsetWidth, x*plot.clientWidth/100 - tip.offsetWidth/2))+'px';
    tip.style.bottom=(y>66 ? y-44 : y+9)+'%';
  }
  plot.onpointermove=e=>{const box=plot.getBoundingClientRect();inspect(Math.round(last*(e.clientX-box.left)/box.width))};
  plot.onpointerdown=plot.onpointermove;
  plot.onblur=plot.onpointerleave=()=>inspect(peak,false);
  plot.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','End','Home'].includes(e.key))return;
    e.preventDefault();
    inspect(e.key==='End'?last:e.key==='Home'?0:Number(plot.getAttribute('aria-valuenow'))+(e.key==='ArrowLeft'?-1:1));
  };
  const parent=plot.parentElement;
  new ResizeObserver((entries,observer)=>{
    if(!plot.isConnected){observer.disconnect();return;}
    inspect(peak,false);
  }).observe(parent);
  inspect(peak,false);
}

function salesPanel(){
  const r=report(ui.range), dollars=ui.metric==='revenue';
  const before=sum(r.previous,ui.metric),change=before?(r[ui.metric]/before-1)*100:0;
  return `<section class="panel sales">
    <div class="sales-head"><div>
      <div class="metric-label">${dollars?'店铺销售额 <span>USD</span>':'店铺销量 <span>件</span>'}</div>
      <div class="volume"><strong>${dollars?money(r.revenue).replace(/(\.\d+)$/,'<small>$1</small>'):fmt(r.units)}</strong>
        ${before?`<span class="delta ${change<0?'negative':''}">${icon(change<0?'fall':'up',15)}${fmt(Math.abs(change),1)}%</span>`:''}</div>
    </div>${segmented('metric',{revenue:'销售额',units:'销量'})}</div>
    <div class="legend"><small>${monthDay(r.start)} – ${monthDay(r.end)}</small><span>本期</span>${r.previous.length?'<span>上期</span>':''}</div>
    ${trend(r)}
    <div class="metrics">${kpi(dollars?'售出件数':'销售额',dollars?fmt(r.units):money(r.revenue),'bag')}${kpi('平均售价',money(r.avg),'tag')}${kpi('已录开支',cny(r.spent),'receipt')}${kpi('经营结余',cny(r.balance),'data')}</div>
  </section>`;
}
function priorities(){
  const low=needs();
  return `<section class="panel priority">
    <div class="priority-top"><img src="delivery.webp" alt=""><h2>待补货商品</h2>
      <div class="volume"><strong>${low.length}</strong>款</div>
      ${jump('inventory','补货清单','restock')}</div>
    <div class="priority-items">
    ${low.slice(0,3).map(p=>`<button class="priority-row" data-open="${p.id}">
      ${item(p,`库存 ${p.stock} <em>·</em> 30 天销量 ${p.sales30} 件`)}
      <span class="suggest">补 ${restock(p)} 件</span>${icon('right',16)}</button>`).join('')||empty('暂无需要补货的商品')}
    </div>
  </section>`;
}
function ranking(){
  const ps=activeProducts().sort((a,b)=>b[ui.ranking]-a[ui.ranking]).slice(0,5);
  const gallery=ui.layout==='gallery';
  const viewSwitch=`<button class="view-switch" data-set="layout" data-val="${gallery?'table':'gallery'}" aria-label="${gallery?'切换列表':'切换图片'}" title="${gallery?'切换列表':'切换图片'}">${icon(gallery?'list':'home',17)}</button>`;
  const rail=`<div class="shelf">${ps.map((p,i)=>`<button class="shelf-item" data-open="${p.id}">
    ${photo(p)}
    <span class="place">0${i+1}</span>
    <strong>${esc(p.name)}</strong>
    <span class="shelf-caption"><b>${money(p.price)}</b>售出 ${p[ui.ranking]} 件</span>
  </button>`).join('')}</div>`;
  return `<section class="panel rank">${panelHead('畅销商品',`<div class="row">${segmented('ranking',{sales30:'近 30 天',sales90:'近 90 天'})}${viewSwitch}</div>`)}
  ${gallery?rail:`
  <div class="rankgrid table-head"><span>#</span><span>商品</span><span>单价</span><span>销量</span><span>库存状态</span></div>
  ${ps.map((p,i)=>`<button class="rankgrid" data-open="${p.id}"><span class="ranknum">0${i+1}</span>${item(p,esc(p.sku||p.code))}<span>${money(p.price)}</span><b>${p[ui.ranking]}<i><i style="width:${100*p[ui.ranking]/(ps[0][ui.ranking]||1)}%"></i></i></b>${riskTag(p)}${icon('right',15)}</button>`).join('')}
  `}
  <div class="rankfoot">${gallery?`<span class="shelf-paging"><button aria-label="上一组商品" data-shelf="-1">${icon('left',15)}</button><button aria-label="下一组商品" data-shelf="1">${icon('right',15)}</button></span>`:''}商品库独立样本 ${action('info','<span class="sr">查看数据口径</span>', 'info','plain')}${jump('products','全部商品')}</div></section>`;
}
function stockPanel(){
  const ps=activeProducts(), counted=ps.filter(tracked),low=needs();
  const stats=[['无需补货',counted.length-low.length,'ok'],['需补货',low.length,'restock'],['待盘点',ps.length-counted.length,'unchecked']];
  return `<section class="panel stock">${panelHead('库存分布',jump('inventory','管理库存','all'))}
    <div class="stock-total"><strong>${fmt(sum(counted,'stock'))}</strong> 件在库</div>
    <div class="stock-strip" aria-hidden="true">${stats.map(([label,n,filter])=>`<i class="${filter}" style="flex:${n}"></i>`).join('')}</div>
    ${stats.map(([label,n,filter])=>`<button class="stock-row" data-go="inventory" data-tab="${filter}"><i class="${filter}"></i>${label}<strong>${n} 款</strong><span>${fmt(n*100/(ps.length||1),1)}%</span>${icon('right',15)}</button>`).join('')}
    <div class="stock-note">${icon('truck',19)}补货在途 <strong>${fmt(sum(ps,'inTransit'))} 件</strong></div>
    </section>`;
}
function home() {
  return heading(chartDates()+action('quick','快捷记录'))+
    `<div class="overview">${salesPanel()}${priorities()}${ranking()}${stockPanel()}</div>`;
}

function choose(field,items,label){
  return `<span class="choose">${esc(items[ui[field]])}${icon('down',14)}<select data-field="${field}" aria-label="${label}">${Object.entries(items).map(([value,text])=>`<option value="${esc(value)}" ${ui[field]===value?'selected':''}>${esc(text)}</option>`).join('')}</select></span>`;
}
const searchBox = () => `<label class="search">${icon('search',17)}<input type="search" aria-label="搜索商品" value="${esc(ui.query)}" placeholder="搜索商品、编号、SKU"></label>`;
const match = (p,q) => [p.name,p.sku,p.code,p.category,...(p.aliases||[])].join(' ').toLowerCase().includes(q.trim().toLowerCase());
function paged(rows, draw, limit=20){
  const pages=Math.max(1,Math.ceil(rows.length/limit));
  ui.page=Math.min(ui.page,pages);
  const start=(ui.page-1)*limit;
  return (rows.length?draw(rows.slice(start,start+limit)):empty('暂无符合条件的记录'))+
    `<div class="pager">共 ${rows.length} 条 <button aria-label="上一页" data-page="-1" ${ui.page===1?'disabled':''}>${icon('left',16)}</button>${ui.page} / ${pages}<button aria-label="下一页" data-page="1" ${ui.page===pages?'disabled':''}>${icon('right',16)}</button></div>`;
}
const filters={
  all:()=>true,unchecked:p=>!tracked(p),restock:p=>restock(p)>0,ok:p=>tracked(p)&&!restock(p),
  growing,supplier:p=>!!p.supplierUrl,none:p=>!p.supplierUrl,
  paused:p=>p.status==='paused',archived:p=>p.status==='archived'
};
function catalogResults() {
  const products=db.products.filter(p=>match(p,ui.query)&&(!ui.category||p.category===ui.category)&&(p.status!=='archived'||['all','archived'].includes(ui.filter))&&filters[ui.filter](p));
  if(ui.sort!=='code') products.sort((a,b)=>b[ui.sort]-a[ui.sort]);
  return paged(products,list=>`<div class="catalog">${list.map(p=>`<button class="product" data-open="${p.id}">
    ${photo(p)}
    <span class="product-body">
      <small>${esc(p.code)} · ${esc(p.category)}</small>
      <strong>${esc(p.name)}</strong>
      <span class="price">${money(p.price)}${riskTag(p)}</span>
      <span class="local-stats">近 30 天售出 ${p.sales30} 件 <i>库存 ${tracked(p)?p.stock:'—'}</i></span>
    </span></button>`).join('')}</div>`);
}
function products(){
  return heading(action('product','新建商品'),`<span class="count">${db.products.length}</span>`)+
    `<div class="toolbar">${searchBox()}
      ${choose('category',{'':'全部品类',...Object.fromEntries(categories.map(c=>[c,c]))},'商品品类')}
      ${choose('filter',{all:'全部状态',unchecked:'待盘点',restock:'需补货',ok:'无需补货',growing:'销量增长',supplier:'有货源',none:'无货源',paused:'已暂停',archived:'已归档'},'商品状态')}
      ${choose('sort',{code:'默认排序',sales30:'销量优先',price:'价格优先'},'排序')}</div>
      <div id="results">${catalogResults()}</div>`;
}
function inventoryResults(){
  if(ui.tab==='log'){
    const events=db.movements.filter(m=>match(byId(m.productId),ui.query));
    return paged(events,list=>list.map(m=>{
      const note=String(m.id).startsWith('demo-')?'':esc(m.note);
      return `<button class="list-row" data-open="${m.productId}">${item(byId(m.productId),esc(m.date)+(note?' · '+note:''))}
        <span class="muted">${movementLabels[m.type]}</span><b>${m.qty>0?'+':''}${m.qty} 件</b>${icon('right',16)}</button>`;
    }).join(''));
  }
  const list=activeProducts().filter(p=>filters[ui.tab](p)&&match(p,ui.query)).sort((a,b)=>restock(b)-restock(a)||b.sales30-a.sales30);
  return paged(list,rows=>`<div class="inv-row table-head"><span>商品</span><span>30 天销量</span><span>在库</span><span>在途</span><span>库存状态</span><span>建议补货</span></div>
    ${rows.map(p=>`<button class="inv-row" data-open="${p.id}">${item(p)}<span>${p.sales30}</span><span>${tracked(p)?p.stock:'—'}</span><span>${p.inTransit}</span>${riskTag(p)}<strong class="${restock(p)?'suggest':''}">${restock(p)?restock(p)+' 件':'—'}</strong>${icon('right',16)}</button>`).join('')}`);
}
function inventory(){
  const ps=activeProducts(),counted=ps.filter(tracked);
  return heading(action('move','记录变动'))+
  `<section class="panel pad"><div class="metrics">${kpi('在库件数',fmt(sum(counted,'stock')),'inventory')}${kpi('在途件数',fmt(sum(ps,'inTransit')),'truck')}${kpi('已盘点',counted.length+' 款','check')}${kpi('需补货',needs().length+' 款','products')}</div></section>
  <section class="panel pad movements"><div class="toolbar">
    ${segmented('tab',{restock:'需补货',unchecked:'待盘点',ok:'无需补货',all:'全部',log:'库存流水'})}${searchBox()}</div>
  <div id="results">${inventoryResults()}</div></section>`;
}
