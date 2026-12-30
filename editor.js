'use strict';
const drawer = $('#drawer');
let backTo='', notifyTimer, lastButton;
function toast(message) {
  const node=$('#toast');
  node.textContent=message;
  clearTimeout(notifyTimer);
  notifyTimer=setTimeout(()=>node.textContent='',3000);
}
function showDrawer(title,body,backId=''){
  backTo=backId;
  drawer.innerHTML=`<div class="drawer-head">${backId?`<button class="circle" data-act="back" aria-label="返回商品详情">${icon('left')}</button>`:''}
    <h2 id="drawerTitle">${esc(title)}</h2>
    <button class="circle" data-act="close" aria-label="关闭">${icon('close',21)}</button>
    </div><div class="drawer-body">${body}</div>`;
  if(!drawer.open) {
    lastButton=document.activeElement;
    drawer.showModal();
  }
  drawer.scrollTop=0;
  drawer.querySelector('button').focus({preventScroll:true});
}
function closeDrawer(){drawer.close()}
drawer.onclose=()=>{
  if(drawer.open)return;
  drawer.replaceChildren();
  if(lastButton?.isConnected)lastButton.focus({preventScroll:true});
};
drawer.onclick=e=>{
  if(e.target===drawer && e.clientX<drawer.getBoundingClientRect().left)closeDrawer();
};
const dataNote=`<h3>演示店铺</h3><p>截至 ${seed.dataThrough} 的 Depop 虚构数据。店铺日报用于比较销售趋势，商品库使用独立的模拟销量计算补货量。两组数据不能相加或对账。</p>
  <h3>补货规则</h3><p>目标库存为近 30 天销量的 1.3 倍，向上取整。扣掉现有库存和在途数量，差额就是建议补货量。待盘点商品暂不计算。</p>
  <h3>经营结余</h3><p>按参考汇率折算店铺销售额，再扣除统计期内已记录的人民币开支。该数值未核算销售成本。</p>`;
const external = (url,label) => /^https?:\/\//i.test(url) ? `<a class="jump" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`:'';
function detail(id){
  const p=byId(id);
  if(!p)return;
  const archived=p.status==='archived',need=restock(p);
  showDrawer('商品详情',`
    <section class="identity">${photo(p)}<div>${riskTag(p)}<h2>${esc(p.name)}</h2><small>${esc(p.category)} · ${esc(p.code)}</small><strong>${money(p.price)}</strong></div></section>
    <div class="detail-stats metrics">${kpi('30 天销量',p.sales30)}${kpi('90 天销量',p.sales90)}${kpi('在库',tracked(p)?p.stock:'—')}${kpi('在途',p.inTransit)}</div>
    ${archived?'':`<section class="formula">
      ${panelHead(tracked(p)?'建议补货':'库存待盘点',tracked(p)?`<strong>${need} 件</strong>`:'')}
      ${tracked(p)?`<p>目标库存 &nbsp; ${p.sales30} × 1.3 ≈ ${target(p)} 件（向上取整）</p><p>扣除库存 ${p.stock} 件和在途 ${p.inTransit} 件，${need?'还需补 '+need+' 件':'暂时无需补货'}。</p>`:'<p>完成首次盘点后，系统会根据近 30 天销量给出补货建议。</p>'}
      ${action('move',tracked(p)?'记录库存变动':'首次盘点','inventory','btn primary',p.id)}
    </section>`}
    <section class="fact">${panelHead('采购货源',archived?'':action('supplier',p.supplierUrl?'编辑':'添加货源',p.supplierUrl?'edit':'plus','jump',p.id))}
      ${p.supplierUrl?`<strong>${esc(p.supplierName||'供应商')}</strong><p>${esc(p.supplierVariant||'规格待补充')} · ${p.supplierCostCny==null?'采购价待补充':'采购价 ¥'+fmt(p.supplierCostCny,2)}</p>${external(p.supplierUrl,'打开货源链接')}`:'<p>尚未关联供应商。</p>'}
    </section>
    <section class="fact">${panelHead('商品资料',action('product','编辑商品','edit','jump',id))}
      <p>SKU &nbsp; ${esc(p.sku||'—')} · ${({active:'正常销售',paused:'暂停销售',archived:'已归档'})[p.status]}</p>
      ${p.color?`<p>规格 &nbsp; ${esc(p.color)}</p>`:''}
      ${p.costCny!=null?`<p>成本 &nbsp; ¥${fmt(p.costCny,2)}</p>`:''}
      ${p.image?.startsWith('studio/')?'<p>商品图为 AI 生成的示意图。</p>':''}
      ${p.notes?`<p>${esc(p.notes)}</p>`:''}
      ${external(p.listingUrl,'打开商品链接')}</section>`);
}
function menu(entries){
  return entries.map(([key,label,ic])=>action(key,label+icon('right',16),ic,'list-row menu-row')).join('');
}
function exportData(){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify({...seed,...db},null,2)],{type:'application/json'}));
  link.download='commerce-demo-'+today()+'.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
async function refreshRate(button){
  const before=db.exchangeRate;
  button.disabled=true;button.textContent='正在查询…';
  try {
    const res=await fetch('https://api.frankfurter.dev/v2/rate/USD/CNY',{signal:AbortSignal.timeout(8000)});
    if(!res.ok)throw Error();
    const {rate,date}=await res.json();
    if(!(Number.isFinite(rate)&&rate>0))throw Error();
    if(before!==db.exchangeRate)return;
    db.exchangeRate={value:rate,source:'Frankfurter 参考汇率',updatedAt:date};
    persist('参考汇率已更新');
  }catch{toast('暂时无法获取汇率，已保留原值');}
  finally {button.disabled=false;button.innerHTML=icon('swap',16)+'刷新公开汇率'}
}
function handleAction(button){
  const {act,id}=button.dataset;
  switch(act){
    case 'close':return closeDrawer();
    case 'back':return backTo?detail(backTo):closeDrawer();
    case 'search':
      gotoView('products');
      $('.search input').focus();
      return;
    case 'info':return showDrawer('数据口径',dataNote);
    case 'settings':return showDrawer('设置与备份',`
      <p class="notice">已保存 ${db.products.length} 款商品、${db.movements.length} 条库存流水和 ${db.expenses.length} 笔开支。修改仅在本机浏览器生效。</p>
      ${menu([['export','导出 JSON 备份','download'],['rate','设置参考汇率','swap']])}
      ${dataNote}<a class="jump" target="_blank" href="image-credits.html" rel="noopener">查看商品图片来源与许可 ↗</a>`);
    case 'quick':return showDrawer('快捷记录',menu([['move','记录库存变动','inventory'],['expense','记录开支','receipt'],['product','新建商品','products'],['supplier','添加货源','truck'],['import','导入 Depop CSV','upload']]));
    case 'export':return exportData();
    case 'refreshRate':return refreshRate(button);
    case 'deleteExpense':{
      const e=db.expenses.find(e=>e.id===id);
      return showDrawer('删除这笔开支？',`<p>${esc(e.date)} · ${esc(e.category)} · ¥${fmt(e.amountCny,2)}</p><div class="form-actions">${action('close','取消','','btn')}${action('confirmDelete','确定删除','trash','btn primary',id)}</div>`);
    }
    case 'confirmDelete':
      db.expenses=db.expenses.filter(e=>e.id!==id);closeDrawer();persist('开支已删除');return;
    default:openForm(act,id);
  }
}
const views={home,products,inventory,sourcing,data:finance};
function render(){
  $('#header').innerHTML=header();
  $('#main').innerHTML=views[ui.view]();
  bindChart();
  const shelf=$('.shelf');
  if(shelf){
    const [previous,next]=document.querySelectorAll('[data-shelf]');
    const sync=()=>{
      previous.disabled=shelf.scrollLeft<2;
      next.disabled=shelf.scrollLeft+shelf.clientWidth>=shelf.scrollWidth-2;
    };
    for(const button of [previous,next])button.onclick=()=>{
      const step=shelf.children[1].offsetLeft-shelf.children[0].offsetLeft;
      shelf.scrollBy({left:step*2*Number(button.dataset.shelf),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
    };
    shelf.onscroll=sync;
    sync();
  }
}
function gotoView(view,tab='',write=true){
  if(!Object.hasOwn(views,view))view='home';
  Object.assign(ui,{view,tab:tab||'restock',page:1,query:'',category:'',filter:'all',sort:'code'});
  if(write&&location.hash!=='#'+view) history.pushState(null,'','#'+view);
  render();
  window.scrollTo(0,0);
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  const {act,go,open,set,val,page,tab}=button.dataset;
  if(go)return gotoView(go,tab);
  if(open)return detail(open);
  if(act)return handleAction(button);
  if(page){
    ui.page+=Number(page);render();
    $('.toolbar').scrollIntoView({block:'start'});
  }
  if(set){
    ui[set]=val;ui.page=1;
    render();
    document.querySelector(set==='layout'?'.view-switch':`[data-set="${set}"][data-val="${val}"]`)?.focus({preventScroll:true});
  }
});
$('#main').onchange=e=>{
  const field=e.target.dataset.field;
  if(!field)return;
  ui[field]=field==='range'?Number(e.target.value):e.target.value;
  ui.page=1;render();$(`[data-field="${field}"]`).focus({preventScroll:true});
};
$('#main').oninput=e=>{
  if(e.target.type!=='search')return;
  ui.query=e.target.value;ui.page=1;
  $('#results').innerHTML=ui.view==='products'?catalogResults():inventoryResults();
};
document.addEventListener('keydown',e=>{
  if(!drawer.open&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();$('[data-act=search]').click();
  }
});
document.addEventListener('error',e=>{
  if(e.target.matches?.('.thumb img'))e.target.parentNode.innerHTML=icon('products',28);
},true);
function route(){
  closeDrawer();
  const [view, id] = location.hash.slice(1).split('/');
  gotoView(view,'',false);
  if(view==='inventory'&&id)detail(id);
}
window.addEventListener('popstate',route);
route();
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
