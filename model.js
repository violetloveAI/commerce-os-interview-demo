'use strict';
// The demo has independent store and SKU samples. Never derive a store total from SKU rows.
const seed = window.COMMERCE_SEED;
const storageKey = 'violet-commerce-demo-v2';
const today = () => new Date().toLocaleDateString('sv-SE');
const byId = id => db.products.find(p => p.id === id);
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[ch]));
const fmt = (value, digits=0) => Number(value).toLocaleString('en-US', {minimumFractionDigits:digits, maximumFractionDigits:digits});
const money = n => '$' + fmt(n,2);
const cny = n => '¥' + fmt(n);
const monthDay = date => date.slice(5).replace('-', '/');
const sum = (items, field) => items.reduce((total, item) => total + Number(item[field]), 0);
const categories = [...new Set(seed.products.map(p => p.category))];
const movementLabels = {
  initial_count:'首次盘点', restock_arrival:'补货入库', in_transit:'登记在途', sale:'销售出库', manual_adjustment:'人工调整',
  refund_restore:'退款恢复', defect:'瑕疵', write_off:'报损'
};
const expenseTypes = ['物流充值','进货花费','人工','包装耗材','推广费用','其他'];
function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved?.products)) return saved;
  } catch {}
  const {products, movements, expenses, imports, exchangeRate} = seed;
  return structuredClone({products, movements, expenses, imports, exchangeRate});
}
const db = loadData();

// Upgrade only the original sample photos. Keep custom images, removals and edits.
const studioIds = new Set([...Array.from({length:20},(_,i)=>i+1),30,35,53,60,105,107,112,118,165,177,183,218,222,223,234,256].map(n=>'p'+String(n).padStart(6,'0')));
const sampleById = new Map(seed.products.map(p=>[p.id,p]));
for (const p of db.products) {
  const sample=sampleById.get(p.id);
  if(!sample||!studioIds.has(p.id))continue;
  if(p.image===sample.image)p.image='studio/'+p.id+'.webp';
  if(p.notes===sample.notes)p.notes='';
}
function persist(message) {
  try { localStorage.setItem(storageKey, JSON.stringify(db)); }
  catch { message = '浏览器存储不可用，改动仅在当前页面保留'; }
  render();
  toast(message);
}

const tracked = p => p.tracking === 'tracked' && p.stock != null;
const target = p => Math.ceil(p.sales30 * 1.3);
const restock = p => tracked(p) ? Math.max(0, target(p) - p.stock - p.inTransit) : 0;
const activeProducts = () => db.products.filter(p => p.status !== 'archived');
const needs = () => activeProducts().filter(restock).sort((a,b) => restock(b) - restock(a));
const growing = p => p.sales30 > Math.max(2, p.salesPrev30 * 1.5);
function productState(p) {
  if (p.status === 'archived') return ['灰','已归档'];
  if (!tracked(p)) return ['灰','待盘点'];
  if (!p.stock && p.inTransit && !restock(p)) return ['橙','待到货'];
  if (!p.stock) return ['红','缺货'];
  if (restock(p)) return ['橙','需补货'];
  return ['绿','库存充足'];
}

function report(range) {
  const series = seed.daily.slice(-range);
  const previous = seed.daily.length >= 2 * range ? seed.daily.slice(-range*2, -range) : [];
  const start = series[0].date, end = series.at(-1).date;
  const expenses = db.expenses.filter(e => e.date >= start && e.date <= end);
  const revenue = sum(series,'revenue'), units = sum(series,'units'), spent = sum(expenses,'amountCny');
  return {start, end, series, previous, revenue, units, spent, expenses,
    avg:units ? revenue / units : 0, balance:revenue * db.exchangeRate.value - spent};
}
