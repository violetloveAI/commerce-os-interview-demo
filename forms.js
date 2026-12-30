'use strict';

(() => {
  const option = (value, label, current) =>
    `<option value="${esc(value)}"${current === value ? ' selected' : ''}>${esc(label)}</option>`;
  const options = (items, current) => items.map(item => option(item, item, current)).join('');
  const amount = 'type="number" min="0" max="999999999.99" step="0.01" inputmode="decimal" placeholder="0.00"';
  const link = 'type="url" pattern="https?://.+" maxlength="2048" placeholder="https://…" title="请使用 http 或 https 链接"';
  const note = '<label class="wide">备注<input name="note" maxlength="120" placeholder="选填"></label>';
  function productSelect(id) {
    const list = db.products.filter(p => p.status !== 'archived' || p.id === id);
    return `<label class="wide">商品<select name="id" required><option value="">请选择商品</option>
      ${list.map(p => option(p.id, p.code + ' · ' + p.name, id)).join('')}</select></label>`;
  }

  function panel(id, title, fields, button, save) {
    showDrawer(title, `<form class="form-grid">
      ${fields}
      <p class="notice wide" role="alert" hidden></p>
      <div class="form-actions wide">
        <button type="button" class="btn" data-act="back">取消</button>
        <button class="btn primary" type="submit">${button}</button>
      </div>
    </form>`, id);
    const form = $('#drawer form');
    const submit = form.querySelector('[type=submit]');
    const alert = form.querySelector('[role=alert]');
    const active = () => form.isConnected && $('#drawer').open;
    function reportError(error) {
      if (!active()) return;
      alert.hidden = false;
      alert.textContent = error.message;
      toast(error.message);
    }
    form.oninput = () => { alert.hidden = true; };
    form.onsubmit = async event => {
      event.preventDefault();
      if (submit.disabled || !active()) return;
      submit.disabled = true;
      const fields = Object.fromEntries(new FormData(form));
      for (const key in fields) {
        if (typeof fields[key] === 'string') fields[key] = fields[key].trim();
      }
      try {
        const message = await save(fields, active);
        if (message) {
          closeDrawer();
          persist(message);
        }
      } catch (err) {
        reportError(err);
      } finally {
        submit.disabled = false;
      }
    };
    return {form, submit, reportError};
  }

  // Only persist a resized JPEG. Never store the full camera file in localStorage.
  async function photo(file) {
    if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)) throw Error('请选择 JPG、PNG、WebP 或 HEIC 图片');
    if (file.size > 15 * 1024 * 1024) throw Error('图片大小不能超过 15 MB');
    const img = new Image();
    img.src = URL.createObjectURL(file);
    try {
      try { await img.decode(); } catch { throw Error('浏览器未能读取这张图片，请换用 JPG 或 PNG'); }
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      let scale = Math.min(1, 840 / Math.max(img.width, img.height));
      for (let i = 0; i < 5; i++, scale *= 0.8) {
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const jpeg = canvas.toDataURL('image/jpeg', 0.8);
        if (jpeg.startsWith('data:image/jpeg') && jpeg.length <= 180000) return jpeg;
      }
      throw Error('图片压缩后仍然过大，请换一张或先裁剪');
    } finally {
      URL.revokeObjectURL(img.src);
    }
  }

  function product(id) {
    const p = byId(id) || {};
    let n = db.products.length + 1;
    const code = () => 'P' + String(n).padStart(6, '0');
    while (db.products.some(item => item.code === code())) n++;
    let image = p.image || '';
    const states = {active:'正常销售', paused:'暂停销售', archived:'已归档'};
    const {form, submit, reportError} = panel(id, id ? '编辑商品' : '新建商品', `
      <label class="wide">商品名称<input name="name" required maxlength="80" placeholder="输入名称和款式" value="${esc(p.name)}"></label>
      <label>内部编号<input name="code" required maxlength="32" value="${esc(p.code || code())}"></label>
      <label>Depop SKU<input name="sku" maxlength="64" value="${esc(p.sku)}"></label>
      <label>商品品类<select name="category">${options(categories, p.category)}</select></label>
      <label>颜色 / 规格<input name="color" maxlength="60" value="${esc(p.color)}"></label>
      <label>售价（USD）<input name="price" ${amount} value="${esc(p.price)}"></label>
      <label>成本（CNY）<input name="costCny" ${amount} value="${esc(p.costCny)}"></label>
      <label class="wide">销售状态<select name="status">${Object.entries(states).map(([key, text]) => option(key, text, p.status)).join('')}</select></label>
      <label class="wide">商品主图 · 不超过 15 MB<input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif"></label>
      <div class="wide" data-preview hidden>
        <img alt="商品主图预览" width="80" height="80" referrerpolicy="no-referrer">
        <button type="button" class="btn">移除主图</button>
      </div>
      <label class="wide">或使用图片网址<input name="imageUrl" ${link} value="${/^https?:/.test(image) ? esc(image) : ''}"></label>
      <label class="wide">商品链接<input name="listingUrl" ${link} value="${esc(p.listingUrl)}"></label>
      <label class="wide">商品别名 · 每行一个<textarea name="aliases" maxlength="1000" rows="2">${esc((p.aliases || []).join('\n'))}</textarea></label>
      <label class="wide">备注<textarea name="notes" maxlength="1000" rows="2">${esc(p.notes)}</textarea></label>`, '保存商品', f => {
      if (!f.name || !f.code) throw Error('请填写商品名称和内部编号');
      if (db.products.some(x => x.id !== id && x.code.toLowerCase() === f.code.toLowerCase())) throw Error('这个内部编号已被使用');
      const {code, name, sku, category, color, status, listingUrl, notes} = f;
      const updates = {
        code, name, sku, category, color, status, listingUrl, notes, image:f.imageUrl || image,
        aliases:[...new Set(f.aliases.split(/\r?\n/).map(s => s.trim()).filter(Boolean))],
        price:Number(f.price), costCny:f.costCny ? Number(f.costCny) : null, updatedAt:today()
      };
      if (id) Object.assign(p, updates);
      else db.products.unshift({
        id:'p' + Date.now(), createdAt:today(), tracking:'unverified', stock:null, inTransit:0,
        sales:0, sales30:0, salesPrev30:0, sales90:0, revenue:0, supplierUrl:'', supplierName:'',
        supplierVariant:'', supplierCostCny:null, ...updates
      });
      return id ? '商品已更新' : '商品已创建';
    });

    const picker = form.querySelector('[type=file]');
    const url = form.elements.imageUrl;
    const preview = form.querySelector('[data-preview]');
    const remove = preview.querySelector('button');
    function replace(src) {
      image = src;
      preview.hidden = !src;
      const img = preview.querySelector('img');
      if (src) img.src = src;
      else img.removeAttribute('src');
    }
    replace(image);
    remove.onclick = () => { url.value = ''; replace(''); };
    url.onchange = () => { if (url.validity.valid) replace(url.value); };
    picker.onchange = async () => {
      if (!picker.files.length) return;
      submit.disabled = picker.disabled = remove.disabled = url.disabled = true;
      submit.textContent = '正在压缩…';
      try {
        replace(await photo(picker.files[0]));
        url.value = '';
      } catch (err) {
        reportError(err);
      } finally {
        picker.value = '';
        submit.disabled = picker.disabled = remove.disabled = url.disabled = false;
        submit.textContent = '保存商品';
      }
    };
  }

  function move(id) {
    const outbound = ['sale', 'defect', 'write_off'];
    function change(type, qty) { return outbound.includes(type) ? -qty : qty; }
    const {form} = panel(id, '记录库存变动', `
      ${productSelect(id)}
      <label>变动类型<select name="type" required></select></label>
      <label><span data-label>数量（件）</span><input name="qty" type="number" step="1" required placeholder="输入数量"></label>
      <p class="notice wide" data-stock aria-live="polite"></p>${note}`, '保存流水', f => {
      const p = byId(f.id), initial = f.type === 'initial_count';
      const shipping = f.type === 'in_transit', receiving = f.type === 'transit_arrival';
      const qty = change(f.type, Number(f.qty));
      if (!p || (!shipping && tracked(p) === initial)) throw Error('请确认商品的盘点状态');
      if (!Number.isSafeInteger(qty) || (!initial && !qty)) throw Error('请填写有效的变动件数');
      if (shipping) {
        p.inTransit += qty;
      } else {
        if (receiving && qty > p.inTransit) throw Error('签收数量超过当前在途件数');
        const stock = initial ? qty : p.stock + qty;
        if (stock < 0) throw Error('出库数量超过当前库存');
        if (initial) { p.tracking = 'tracked'; p.inventoryTrackingStartedAt = today(); }
        if (receiving) p.inTransit -= qty;
        p.stock = stock;
      }
      p.updatedAt = today();
      db.movements.unshift({
        id:Date.now(), productId:p.id, productName:p.name, qty, date:today(),
        type:receiving ? 'restock_arrival' : f.type,
        note:[receiving && '在途签收', f.note].filter(Boolean).join(' · ')
      });
      return shipping ? '已登记在途，签收后计入库存' : '库存流水已保存';
    });
    const {id:select, type, qty} = form.elements;
    const summary = form.querySelector('[data-stock]');
    function preview() {
      const p = byId(select.value);
      if (!p) { summary.textContent = '先选择需要盘点或变动的商品。'; return; }
      if (type.value === 'in_transit') {
        summary.textContent = `当前在途 ${p.inTransit} 件，登记后在途 ${p.inTransit + Number(qty.value)} 件。签收前不计入库存。`;
        return;
      }
      const transit = type.value === 'transit_arrival';
      const stock = (p.stock || 0) + change(type.value, Number(qty.value));
      const left = p.inTransit - (transit ? Number(qty.value) : 0);
      let text = tracked(p) ? `当前库存 ${p.stock} 件` : '首次盘点请填写实际库存';
      text += `，在途 ${p.inTransit} 件。`;
      if (stock < 0 || left < 0) text += '数量超出可用范围。';
      else if (qty.value) text += `保存后库存 ${stock} 件${transit ? '，在途 ' + left + ' 件' : ''}。`;
      if (type.value === 'restock_arrival' && p.inTransit) text += '签收在途商品请选择「在途签收」。';
      summary.textContent = text;
    }
    function setQty() {
      const p = byId(select.value);
      const adj = type.value === 'manual_adjustment', initial = type.value === 'initial_count';
      const transit = type.value === 'transit_arrival';
      form.querySelector('[data-label]').textContent = adj ? '增减件数（可填负数）' : initial ? '实盘件数' : '数量（件）';
      qty.inputMode = adj ? 'text' : 'numeric';
      qty.min = adj ? -p.stock : initial ? 0 : 1;
      qty.max = transit ? p.inTransit : outbound.includes(type.value) ? p.stock : 99999999;
      const replenish = type.value === 'restock_arrival' || type.value === 'in_transit';
      qty.value = transit ? p.inTransit : replenish ? restock(p) || '' : '';
      preview();
    }
    function setType() {
      const p = byId(select.value);
      type.disabled = qty.disabled = !p;
      const labels = Object.entries(movementLabels).filter(([key]) =>
        p && tracked(p) ? key !== 'initial_count' : key === 'initial_count' || key === 'in_transit'
      );
      if (p && tracked(p) && p.inTransit) labels.splice(2, 0, ['transit_arrival', '在途签收']);
      type.innerHTML = p ? labels.map(([key, text]) => option(key, text)).join('') : '<option>请选择商品</option>';
      setQty();
    }
    select.onchange = setType;
    type.onchange = setQty;
    qty.oninput = preview;
    setType();
  }

  function supplier(id) {
    const {form} = panel(id, byId(id)?.supplierUrl ? '编辑货源' : '添加货源', `
      ${productSelect(id)}
      <label class="wide">货源链接<input name="supplierUrl" ${link} required></label>
      <label class="wide">供应商名称<input name="supplierName" maxlength="100"></label>
      <label>颜色 / 规格<input name="supplierVariant" maxlength="60"></label>
      <label>采购价（CNY）<input name="supplierCostCny" ${amount}></label>
      <p class="notice wide">有货物发出时，请在库存变动中选择「登记在途」。签收后才会计入库存。</p>`, '保存货源', f => {
      const {supplierUrl, supplierName, supplierVariant} = f;
      Object.assign(byId(f.id), {
        supplierUrl, supplierName, supplierVariant, updatedAt:today(),
        supplierCostCny:f.supplierCostCny ? Number(f.supplierCostCny) : null
      });
      return '货源已保存';
    });
    const select = form.elements.id;
    select.onchange = () => {
      const p = byId(select.value);
      for (const key of ['supplierUrl','supplierName','supplierVariant','supplierCostCny']) {
        form.elements[key].value = p?.[key] ?? '';
      }
    };
    select.onchange();
  }

  function expense() {
    panel('', '记录开支', `
      <label>开支类型<select name="category">${options(expenseTypes)}</select></label>
      <label>金额（CNY）<input name="amountCny" type="number" min="0.01" max="999999999.99" step="0.01" inputmode="decimal" required placeholder="0.00"></label>
      <label class="wide">日期<input name="date" type="date" required value="${seed.dataThrough}"></label>
      ${note}<p class="notice wide">销售数据截至 ${seed.dataThrough}，当期经营结余只扣除统计期内的开支。</p>`, '保存开支', f => {
      db.expenses.unshift({
        id:'e' + Date.now(), category:f.category, amountCny:Number(f.amountCny),
        date:f.date, note:f.note, createdAt:new Date().toISOString()
      });
      return '开支已记录';
    });
  }

  function rate() {
    panel('', '修改汇率', `
      <label class="wide">1 USD 可兑换的人民币金额<input type="number" name="value" inputmode="decimal" value="${db.exchangeRate.value.toFixed(4)}" min="0.0001" max="100" step="0.0001" required></label>
      <p class="notice wide">保存后将按新汇率折算美元销售额并更新经营结余。</p>`, '保存汇率', f => {
      db.exchangeRate = {value:Number(f.value), source:'手动汇率', updatedAt:today()};
      return '汇率已更新';
    });
  }

  // A sale date is a calendar day. Converting local midnight to UTC can shift it by a day.
  function saleDay(value) {
    const iso = value?.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:$|[ T])/);
    const us = value?.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:$|[ T])/);
    if (!iso && !us) return null;
    const [year, month, day] = iso ? iso.slice(1) : [us[3], us[1], us[2]];
    const date = [year, month.padStart(2, '0'), day.padStart(2, '0')].join('-');
    return Number.isFinite(Date.parse(date)) && new Date(date).toISOString().startsWith(date) ? date : null;
  }

  // Parse one CSV record at a time. Quoted fields may contain commas, escaped quotes or CRLF.
  function importSummary(text) {
    let dateColumn = -1, rows = 0, through = '';
    let row = [], cell = '', quoted = false;
    function record() {
      row.push(cell.trim());
      cell = '';
      const fields = row;
      row = [];
      if (!fields.some(Boolean)) return;
      if (dateColumn < 0) {
        dateColumn = fields.findIndex(field => field.toLowerCase() === 'date of sale');
        if (dateColumn < 0) throw Error('缺少 Date of sale 列，请选择 Depop 销售明细');
        return;
      }
      const date = saleDay(fields[dateColumn]);
      if (!date) throw Error(`第 ${rows + 1} 条记录的日期无效，请使用 YYYY-MM-DD 或 MM/DD/YYYY`);
      if (date > through) through = date;
      rows++;
    }
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === '"') {
        if (quoted && text[i+1] === '"') { cell += '"'; i++; }
        else quoted = !quoted;
      } else if (!quoted && c === ',') { row.push(cell.trim()); cell = ''; }
      else if (!quoted && (c === '\n' || c === '\r')) record();
      else cell += c;
    }
    if (quoted) throw Error('CSV 中有未闭合的引号');
    record();
    if (!rows) throw Error('文件中没有销售记录');
    return {rows, through};
  }

  function importFile() {
    panel('', '导入 Depop CSV', `
      <label class="wide">销售明细 · CSV 文件<input type="file" name="file" accept=".csv,text/csv" required></label>
      <p class="notice wide">文件须包含 Date of sale 列，大小不超过 15 MB。演示版只校验文件并保存导入记录，不写入订单，也不改动销售额或库存。</p>`, '校验并记录', async ({file}, active) => {
      if (!/\.csv$/i.test(file.name)) throw Error('请选择 CSV 文件');
      if (!file.size || file.size > 15 * 1024 * 1024) throw Error('文件为空或超过 15 MB');
      const text = await file.text();
      if (!crypto.subtle) throw Error('请在本机或 HTTPS 页面打开，浏览器才能校验文件');
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      if (!active()) return;
      const hash = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
      if (db.imports.some(item => item.hash === hash)) throw Error('已记录过这个文件，请勿重复导入');
      const {rows, through} = importSummary(text);
      db.imports.unshift({id:Date.now(), name:file.name, hash, rows, through, createdAt:today()});
      return `已校验 ${rows} 条记录`;
    });
  }

  const forms = {product, move, supplier, expense, rate, import:importFile};
  window.openForm = (type, id = '') => {
    if (!Object.hasOwn(forms, type)) return;
    if (id && !byId(id)) return toast('未找到该商品');
    forms[type](id);
  };
})();
