'use strict';

function sourcing() {
  const products = activeProducts();
  const change = p => p.sales30 - p.salesPrev30;
  const groups = {
    rising: products.filter(growing).sort((a,b) => change(b) - change(a)),
    falling: products.filter(p => p.salesPrev30 >= 3 && p.sales30 * 2 <= p.salesPrev30)
      .sort((a,b) => change(a) - change(b)),
    linked: products.filter(p => p.supplierUrl).sort((a,b) => b.sales30 - a.sales30)
  };
  const linked = groups.linked.length;
  const list = groups[ui.source];
  const counts = new Map();
  for (const p of groups.linked) {
    const name = p.supplierName || '未填写供应商';
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  const suppliers = [...counts].sort((a,b) => b[1] - a[1]);
  const hints = {
    rising: '近 30 天售出至少 3 件，且前 30 天销量为零或本期增长超过 50%。',
    falling: '前 30 天售出至少 3 件，近 30 天销量下降至少 50%。',
    linked: '按近 30 天销量排序。打开商品可查看货源链接和采购价。'
  };
  function productRow(p) {
    const supplier = [p.supplierName || '未填写供应商', p.supplierVariant].filter(Boolean).join(' · ');
    const sales = `前期 ${p.salesPrev30} 件 <em>·</em> 本期 ${p.sales30} 件`;
    const linkedView = ui.source === 'linked';
    const price = p.supplierCostCny == null ? '待询价' : '¥' + fmt(p.supplierCostCny,2);
    return `<button class="list-row" data-open="${esc(p.id)}">
      ${item(p, linkedView ? esc(supplier) : sales)}
      ${linkedView
        ? `<strong>${price}</strong>`
        : `<span class="desktop"><span class="tag" data-tone="${p.supplierUrl?'绿':'灰'}">${p.supplierUrl?'已关联':'待找货'}</span></span>
           <span class="delta ${change(p)<0?'negative':''}">${icon(change(p)<0?'fall':'up',15)}${fmt(Math.abs(change(p)))} 件</span>`}
      ${icon('right',16)}
    </button>`;
  }
  return heading(action('supplier','添加货源')) + `
    <div class="overview">
      <section class="panel pad">
        ${panelHead('商品趋势',segmented('source',{rising:'增长',falling:'下降',linked:'已关联'}))}
        <p class="notice">${list.length} 款 · ${hints[ui.source]}</p>
        ${list.slice(0,8).map(productRow).join('') || empty('暂无符合条件的商品')}
        ${list.length>8 ? `<details><summary class="jump">其余 ${list.length-8} 款商品 ${icon('down',15)}</summary>
          ${list.slice(8).map(productRow).join('')}</details>` : ''}
      </section>
      <section class="panel pad">
        ${panelHead('货源覆盖',ui.source !== 'linked' ? `<button class="jump" data-set="source" data-val="linked">查看关联 ${icon('arrow',15)}</button>` : '')}
        <div class="stock-total"><strong>${fmt(100*linked/(products.length || 1),1)}%</strong> ${linked} / ${products.length} 款已关联</div>
        <div class="stock-strip" aria-hidden="true"><i class="ok" style="flex:${linked}"></i><i class="unchecked" style="flex:${products.length-linked}"></i></div>
        ${suppliers.map(([name,count]) => `<div class="list-row">
          <span class="item"><span class="item-copy"><strong>${esc(name)}</strong></span></span>
          <span>${count} 款</span></div>`).join('') || empty('还没有关联货源')}
        <div class="stock-note">${icon('sourcing',19)}增长中且待找货 <strong>${groups.rising.filter(p=>!p.supplierUrl).length} 款</strong></div>
      </section>
    </div>`;
}

function finance() {
  const r = report(ui.range), rate = db.exchangeRate;
  const inCny = n => '¥' + fmt(n,2);
  const newest = (a,b) => b.date.localeCompare(a.date);
  const outside = db.expenses.filter(e => e.date < r.start || e.date > r.end).sort(newest);
  const totals = seed.totals;
  const fees = totals.payment_fee + totals.marketplace_fee + totals.depop_fee + totals.boosting_fee;
  const breakdown = [
    ['商品销售额',money(totals.item_price)],['支付及平台费用','−'+money(fees)],
    ['退款','−'+money(totals.refunds)],['结算金额',money(totals.total)]
  ];
  function expenseRow(e) {
    return `<div class="list-row">
      <span class="item"><span class="item-copy"><strong>${esc(e.category)}</strong>
        <small title="${esc(e.note)}">${esc(e.date)}${e.note?' · '+esc(e.note):''}</small></span></span>
      <strong>${inCny(e.amountCny)}</strong>
      <button class="plain" data-act="deleteExpense" data-id="${esc(e.id)}" aria-label="删除 ${esc(e.date)} 的${esc(e.category)}开支">${icon('trash',17)}</button>
    </div>`;
  }
  return heading(chartDates()+action('expense','记一笔开支')) + `
    <div class="overview">
      <section class="panel pad wide" aria-label="本期收支">
        <div class="metrics">
          ${kpi('店铺销售额',money(r.revenue),'bag',`售出 ${fmt(r.units)} 件`)}
          ${kpi('折合人民币',inCny(r.revenue*rate.value),'swap',`USD/CNY ${fmt(rate.value,4)}`)}
          ${kpi('本期开支',inCny(r.spent),'receipt',`已记录 ${r.expenses.length} 笔`)}
          ${kpi('经营结余',inCny(r.balance),'data','折合人民币 − 本期开支')}
        </div>
      </section>
      <section class="panel pad">
        ${panelHead('开支记录',action('expense','记一笔','plus','jump'))}
        ${r.expenses.sort(newest).map(expenseRow).join('') || empty('本期还没有开支记录')}
        ${outside.length ? `<details><summary class="jump">统计期外 ${outside.length} 笔 ${icon('down',15)}</summary>
          ${outside.map(expenseRow).join('')}</details>` : ''}
      </section>
      <section class="panel pad">
        ${panelHead('美元汇率',action('rate','手动修改','edit','jump'))}
        <div class="stock-total">1 USD ≈ <strong>${fmt(rate.value,4)}</strong> CNY</div>
        <p class="notice">${esc(rate.source)}${rate.updatedAt ? ' · '+esc(rate.updatedAt) : ''}</p>
        ${action('refreshRate','刷新公开汇率','swap','btn')}
      </section>
      <section class="panel pad">
        ${panelHead('导入记录',action('import','导入 CSV','upload','btn'))}
        <p class="notice">演示版只校验文件并记录导入信息，销售额与库存保持不变。</p>
        ${db.imports.map(i => `<div class="list-row">
          <span class="item"><span class="item-copy"><strong title="${esc(i.name)}">${esc(i.name)}</strong>
            <small>数据截至 ${esc(i.through)}</small></span></span><span>${fmt(i.rows)} 条</span>
        </div>`).join('') || empty('还没有导入记录')}
      </section>
      <section class="panel pad">
        ${panelHead('Depop 结算明细')}
        <p class="notice">完整样本 · ${seed.daily[0].date} 至 ${seed.dataThrough}</p>
        ${breakdown.map(([label,amount])=>`<div class="list-row"><span class="item">${label}</span><strong>${amount}</strong></div>`).join('')}
        <p class="notice">平台费用与退款单独列示。经营结余只从折算后的销售额中扣除已录开支。</p>
      </section>
    </div>`;
}
