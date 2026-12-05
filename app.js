/* 网络协议全景图 — 交互层 */
(function () {
  'use strict';

  const $ = (s, root) => (root || document).querySelector(s);
  const canvas = $('#canvas');
  const wiresSvg = $('#wires');
  const drawer = $('#drawer');
  const grid = $('#grid');
  const rail = $('#layerRail');
  const heads = $('#familyHeads');
  const searchInput = $('#searchInput');
  const resultNote = $('#resultNote');
  const zoomLabel = $('#zoomLabel');

  const famById = Object.fromEntries(FAMILIES.map(f => [f.id, f]));
  const layerById = Object.fromEntries(LAYERS.map(l => [l.id, l]));

  // 展平数据
  const nodes = [];
  FAMILIES.forEach(f => {
    LAYERS.forEach(l => {
      const list = (DATA[f.id] && DATA[f.id][l.id]) || [];
      list.forEach(([abbr, cn, desc, std]) => {
        nodes.push({ abbr, cn, desc, std, family: f.id, layer: l.id });
      });
    });
  });

  const nodeByAbbr = new Map();
  // 同名缩写（如 L2TP、Token Ring）存在于不同协议族，用「族+层+缩写」做唯一键
  const nodeByKey = new Map();
  nodes.forEach(n => {
    n.key = `${n.family}|${n.layer}|${n.abbr}`;
    nodeByKey.set(n.key, n);
    if (!nodeByAbbr.has(n.abbr)) nodeByAbbr.set(n.abbr, n);
  });
  const elByAbbr = new Map();
  let zoom = 1;
  let activeFamilies = new Set();
  let activeLayer = null;
  let hoverAbbr = null;

  /* ---------- 详情页注册表（来自后台服务，新增协议只改 registry.json） ---------- */
  let detailPages = []; // [{ abbr, title, url, family, layer, related }]
  function detailPageFor(abbr) {
    const lower = String(abbr).toLowerCase();
    return detailPages.find(p =>
      p.abbr.toLowerCase() === lower || (p.aliases || []).some(a => a.toLowerCase() === lower)
    );
  }
  async function loadDetailPages() {
    try {
      const res = await fetch('api/protocols.json', { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      detailPages = Array.isArray(data.pages) ? data.pages : [];
    } catch (e) {
      console.warn('详情页注册表加载失败，详情入口将隐藏：', e.message);
      detailPages = [];
    }
    markDetailNodes();
  }

  // 注册表就绪后，给已有详解页的节点挂 ↗ 标记，并更新顶部统计
  function markDetailNodes() {
    let marked = 0;
    nodes.forEach(n => {
      const page = detailPageFor(n.abbr);
      if (page && n.el) {
        n.el.classList.add('has-detail');
        n.el.title = `${page.title} · 点击打开完整介绍`;
        marked++;
      }
    });
    $('#detailStat').textContent = detailPages.length;
    return marked;
  }

  /* ---------- 渲染骨架 ---------- */
  function render() {
    const corner = document.createElement('div');
    corner.className = 'corner';
    corner.style.gridColumn = '1';
    corner.style.gridRow = '1';
    corner.innerHTML = '<span>LAYER / FAMILY</span>';
    canvas.appendChild(corner);

    FAMILIES.forEach((f, fi) => {
      const count = nodes.filter(n => n.family === f.id).length;
      const h = document.createElement('div');
      h.className = 'fam-head';
      h.style.gridColumn = String(fi + 2);
      h.style.gridRow = '1';
      h.style.setProperty('--fc', `var(--f-${f.id})`);
      h.innerHTML =
        `<span class="fam-count">${count}</span>` +
        `<span class="fam-zh">${f.zh}</span>` +
        `<span class="fam-en">${f.en}</span>`;
      heads.appendChild(h);
    });

    LAYERS.forEach((l, li) => {
      const h = document.createElement('div');
      h.className = 'layer-head';
      h.dataset.layer = l.id;
      h.style.gridColumn = '1';
      h.style.gridRow = String(li + 2);
      h.innerHTML =
        `<span class="num">${l.id}</span>` +
        `<span class="zh">${l.zh}</span>` +
        `<span class="en">${l.en}</span>`;
      rail.appendChild(h);
    });

    LAYERS.forEach((l, li) => {
      FAMILIES.forEach((f, fi) => {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.style.gridColumn = String(fi + 2);
        cell.style.gridRow = String(li + 2);
        cell.dataset.family = f.id;
        cell.dataset.layer = l.id;
        const list = (DATA[f.id] && DATA[f.id][l.id]) || [];
        list.forEach(([abbr, cn, desc, std], i) => {
          const b = document.createElement('button');
          b.className = 'node';
          b.type = 'button';
          b.style.setProperty('--fc', `var(--f-${f.id})`);
          b.style.animationDelay = Math.min(i * 12, 360) + 'ms';
          b.dataset.abbr = abbr;
          b.setAttribute('aria-label', `${abbr} ${cn}`);
          b.innerHTML =
            `<span class="abbr">${abbr}</span>` +
            `<span class="cn-line"><span class="cn">${cn}</span><span class="std">${std}</span></span>`;
          cell.appendChild(b);
          const node = nodeByKey.get(`${f.id}|${l.id}|${abbr}`);
          if (node) node.el = b; // 每个数据条目持有自己的 DOM 引用，避免重名互相覆盖
          if (!elByAbbr.has(abbr)) elByAbbr.set(abbr, b);
        });
        grid.appendChild(cell);
      });
    });

    // 关系线画布
    wiresSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    canvas.appendChild(wiresSvg);
  }

  /* ---------- 关系线 ---------- */
  function rectOf(abbr) {
    const el = elByAbbr.get(abbr);
    return el ? el.getBoundingClientRect() : null;
  }

  function drawWires() {
    const cr = canvas.getBoundingClientRect();
    const z = zoom || 1;
    wiresSvg.setAttribute('width', canvas.offsetWidth);
    wiresSvg.setAttribute('height', canvas.offsetHeight);
    wiresSvg.setAttribute('viewBox', `0 0 ${canvas.offsetWidth} ${canvas.offsetHeight}`);
    wiresSvg.innerHTML = '';

    RELATIONS.forEach(([a, b]) => {
      const ra = rectOf(a), rb = rectOf(b);
      if (!ra || !rb) return;
      const ax = (ra.left + ra.width / 2 - cr.left) / z;
      const ay1 = (ra.bottom - cr.top) / z;
      const ay2 = (ra.top + ra.height / 2 - cr.top) / z;
      const bx = (rb.left + rb.width / 2 - cr.left) / z;
      const by1 = (rb.bottom - cr.top) / z;
      const by2 = (rb.top + rb.height / 2 - cr.top) / z;

      let x1, y1, x2, y2, d;
      // 上→下承载关系：正交折线（先下、再横、再下）
      if (ay2 < by2 - 12) {
        x1 = ax; y1 = ay1; x2 = bx; y2 = (rb.top - cr.top) / z;
        const ym = y1 + (y2 - y1) * .48;
        d = `M${x1} ${y1} V${ym} H${x2} V${y2}`;
      } else if (by2 < ay2 - 12) {
        x1 = bx; y1 = by1; x2 = ax; y2 = (ra.top - cr.top) / z;
        const ym = y1 + (y2 - y1) * .48;
        d = `M${x1} ${y1} V${ym} H${x2} V${y2}`;
      } else {
        // 同层关系：水平折线
        const leftIsA = ax < bx;
        x1 = leftIsA ? (ra.right - cr.left) / z : (rb.right - cr.left) / z;
        x2 = leftIsA ? (rb.left - cr.left) / z : (ra.left - cr.left) / z;
        y1 = leftIsA ? ay2 : by2;
        y2 = leftIsA ? by2 : ay2;
        const xm = x1 + (x2 - x1) * .5;
        d = `M${x1} ${y1} H${xm} V${y2} H${x2}`;
      }

      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d);
      p.setAttribute('class', 'wire');
      p.dataset.a = a;
      p.dataset.b = b;
      wiresSvg.appendChild(p);
    });
    applyFilters();
  }

  /* ---------- 筛选 ---------- */
  function isDim(n) {
    const q = searchInput.value.trim().toLowerCase();
    const famOk = activeFamilies.size === 0 || activeFamilies.has(n.family);
    const layerOk = activeLayer === null || n.layer === activeLayer;
    const textOk = !q || (n.abbr + ' ' + n.cn + ' ' + n.desc + ' ' + n.std).toLowerCase().includes(q);
    return !(famOk && layerOk && textOk);
  }

  function applyFilters() {
    let shown = 0;
    nodes.forEach(n => {
      const el = n.el;
      if (!el) return;
      const dim = isDim(n);
      el.classList.toggle('is-dim', dim);
      if (!dim) shown++;
    });
    wiresSvg.querySelectorAll('.wire').forEach(w => {
      const na = nodeByAbbr.get(w.dataset.a);
      const nb = nodeByAbbr.get(w.dataset.b);
      const dim = (na && isDim(na)) || (nb && isDim(nb));
      w.classList.toggle('is-dim', !!dim);
    });

    const parts = [];
    if (activeFamilies.size) parts.push([...activeFamilies].map(id => famById[id].zh).join('/'));
    if (activeLayer !== null) parts.push(`第${activeLayer}层`);
    if (searchInput.value.trim()) parts.push(`“${searchInput.value.trim()}”`);
    resultNote.textContent = parts.length
      ? `${parts.join(' · ')} · ${shown}/${nodes.length}`
      : `${shown} / ${nodes.length}`;
    $('#clearFilters').hidden = parts.length === 0;
  }

  function clearHover() {
    if (!hoverAbbr) return;
    hoverAbbr = null;
    document.querySelectorAll('.node.is-hot, .node.is-neighbor').forEach(el => {
      el.classList.remove('is-hot', 'is-neighbor');
    });
    wiresSvg.querySelectorAll('.wire').forEach(w => w.classList.remove('is-hot'));
  }

  function highlight(abbr, preferredEl) {
    clearHover();
    hoverAbbr = abbr;
    const el = preferredEl || elByAbbr.get(abbr);
    if (el) el.classList.add('is-hot');
    wiresSvg.querySelectorAll('.wire').forEach(w => {
      if (w.dataset.a === abbr || w.dataset.b === abbr) {
        w.classList.add('is-hot');
        const other = w.dataset.a === abbr ? w.dataset.b : w.dataset.a;
        const otherEl = elByAbbr.get(other);
        if (otherEl) otherEl.classList.add('is-neighbor');
      }
    });
  }

  /* ---------- 详情抽屉 ---------- */
  function openDetail(abbr, n) {
    n = n || nodeByAbbr.get(abbr);
    if (!n) return;
    const f = famById[n.family], l = layerById[n.layer];
    const rels = RELATIONS
      .filter(r => r[0] === abbr || r[1] === abbr)
      .map(r => (r[0] === abbr ? r[1] : r[0]));
    const unique = [...new Set(rels)];

    $('#drawerHead').style.setProperty('--fc', `var(--f-${n.family})`);
    $('#drawerBody').style.setProperty('--fc', `var(--f-${n.family})`);
    $('#drawerEyebrow').textContent = `${f.zh} · ${l.zh}`;
    $('#drawerTitle').textContent = n.abbr;
    $('#drawerCn').textContent = n.cn;
    $('#drawerDesc').textContent = n.desc;
    $('#metaFamily').innerHTML = `<span class="badge">${f.zh}</span>`;
    $('#metaLayer').textContent = `${n.layer} · ${l.zh} / ${l.en}`;
    $('#metaStd').textContent = n.std || '—';
    $('#metaNote').textContent = f.note;

    // 已有详解页的协议挂上入口（映射来自服务 /api/protocols，新增协议只改 registry.json）
    const link = $('#detailLink');
    const page = detailPageFor(abbr);
    if (page) {
      link.href = page.url;
      link.hidden = false;
      link.querySelector('span').textContent = `${page.title} · 格式与字段详解`;
    } else {
      link.hidden = true;
    }

    $('#relList').innerHTML = unique.length
      ? unique.map(a => `<button type="button" class="rel-item" data-abbr="${a}">${a}</button>`).join('')
      : '<span style="color:var(--ink-3)">暂无记录的关系</span>';

    drawer.classList.add('open');
    highlight(abbr, n.el);
  }

  function closeDetail() {
    drawer.classList.remove('open');
    clearHover();
  }

  /* ---------- 搜索联想 ---------- */
  const suggestBox = $('#suggest');
  let suggestList = [];
  let suggestIndex = -1;

  function hideSuggest() {
    suggestBox.hidden = true;
    searchInput.setAttribute('aria-expanded', 'false');
    suggestIndex = -1;
  }

  function renderSuggest() {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) { hideSuggest(); return; }

    const scored = nodes.map(n => {
      const abbr = n.abbr.toLowerCase();
      const cn = n.cn.toLowerCase();
      let score = 0;
      if (abbr === q) score = 100;
      else if (abbr.startsWith(q)) score = 80;
      else if (cn.startsWith(q)) score = 70;
      else if (abbr.includes(q)) score = 60;
      else if (cn.includes(q)) score = 50;
      else if ((n.std + ' ' + n.desc).toLowerCase().includes(q)) score = 20;
      return score ? { n, score } : null;
    }).filter(Boolean)
      .sort((a, b) => b.score - a.score || a.n.abbr.localeCompare(b.n.abbr));

    suggestList = scored.slice(0, 12).map(x => x.n);
    suggestIndex = -1;

    const head = `<div class="suggest-head"><span>匹配协议</span><span>${scored.length}</span></div>`;
    const items = suggestList.map((n, i) =>
      `<button type="button" class="suggest-item" role="option" id="sug-${i}" data-i="${i}" ` +
      `aria-selected="false" style="--fc:var(--f-${n.family})">` +
      `<span class="dot"></span><span class="s-abbr">${n.abbr}</span>` +
      `<span class="s-name">${n.cn}</span><span class="s-layer">L${n.layer}</span>` +
      (detailPageFor(n.abbr) ? '<span class="s-detail" title="已有详解页">↗</span>' : '') + `</button>`
    ).join('');
    const foot = scored.length > 12
      ? `<div class="suggest-foot">还有 ${scored.length - 12} 个结果 · 继续输入缩小范围</div>` : '';
    const empty = scored.length === 0
      ? '<div class="suggest-empty">没有匹配的协议，换个关键词试试</div>' : '';

    suggestBox.innerHTML = head + items + foot + empty;
    suggestBox.hidden = false;
    const r = searchInput.getBoundingClientRect();
    const maxLeft = Math.max(8, window.innerWidth - suggestBox.offsetWidth - 8);
    suggestBox.style.left = `${Math.max(8, Math.min(r.left, maxLeft))}px`;
    suggestBox.style.top = `${r.bottom + 6}px`;
    searchInput.setAttribute('aria-expanded', 'true');
    searchInput.removeAttribute('aria-activedescendant');
  }

  function setSuggestIndex(i) {
    const opts = suggestBox.querySelectorAll('.suggest-item');
    if (!opts.length) return;
    suggestIndex = (i + opts.length) % opts.length;
    opts.forEach((o, idx) => {
      const on = idx === suggestIndex;
      o.classList.toggle('is-active', on);
      o.setAttribute('aria-selected', on);
    });
    const active = opts[suggestIndex];
    searchInput.setAttribute('aria-activedescendant', active.id);
    active.scrollIntoView({ block: 'nearest' });
  }

  function jumpToProtocol(n) {
    if (!n) return;
    hideSuggest();
    // 清除族/层筛选，但把选中的协议名填回输入框，让用户知道当前定位到哪个协议
    activeFamilies.clear();
    activeLayer = null;
    searchInput.value = n.abbr;
    document.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', 'false'));
    document.querySelectorAll('.layer-pick button').forEach(b => b.setAttribute('aria-pressed', 'false'));
    applyFilters();

    const el = n.el;
    const scroller = document.querySelector('.map-scroll');
    if (el && scroller) {
      const er = el.getBoundingClientRect();
      const sr = scroller.getBoundingClientRect();
      const z = zoom || 1;
      const targetTop = scroller.scrollTop + (er.top - sr.top) / z - sr.height / (2 * z) + er.height / (2 * z);
      const targetLeft = scroller.scrollLeft + (er.left - sr.left) / z - sr.width / (2 * z) + er.width / (2 * z);
      scroller.scrollTop = Math.max(0, targetTop);
      scroller.scrollLeft = Math.max(0, targetLeft);
    }
    openDetail(n.abbr, n);
  }

  /* ---------- 事件绑定 ---------- */
  function bind() {
    searchInput.addEventListener('input', () => { applyFilters(); renderSuggest(); });
    searchInput.addEventListener('focus', () => { if (searchInput.value.trim()) renderSuggest(); });
    searchInput.addEventListener('blur', () => setTimeout(hideSuggest, 120));

    searchInput.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setSuggestIndex(suggestIndex + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setSuggestIndex(suggestIndex - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        jumpToProtocol(suggestList[suggestIndex >= 0 ? suggestIndex : 0]);
      }
    });

    suggestBox.addEventListener('mousedown', e => e.preventDefault()); // 防止 blur 抢先关闭
    suggestBox.addEventListener('click', e => {
      const item = e.target.closest('.suggest-item');
      if (item) jumpToProtocol(suggestList[Number(item.dataset.i)]);
    });

    $('#clearSearch').addEventListener('click', () => {
      searchInput.value = '';
      hideSuggest();
      applyFilters();
      searchInput.focus();
    });

    // 族筛选
    document.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const id = chip.dataset.family;
        if (activeFamilies.has(id)) activeFamilies.delete(id);
        else activeFamilies.add(id);
        chip.setAttribute('aria-pressed', activeFamilies.has(id));
        applyFilters();
      });
    });

    // 层筛选
    document.querySelectorAll('.layer-pick button').forEach(b => {
      b.addEventListener('click', () => {
        const v = Number(b.dataset.layer);
        activeLayer = activeLayer === v ? null : v;
        document.querySelectorAll('.layer-pick button').forEach(x => {
          x.setAttribute('aria-pressed', Number(x.dataset.layer) === activeLayer);
        });
        applyFilters();
        // 筛选后自动滚动到该层，否则用户会以为没反应
        if (activeLayer !== null) {
          const target = rail.querySelector(`.layer-head[data-layer="${activeLayer}"]`);
          const scroller = document.querySelector('.map-scroll');
          if (target && scroller) {
            scroller.scrollTop = Math.max(0, target.offsetTop - 78);
          }
        }
      });
    });

    $('#clearFilters').addEventListener('click', () => {
      activeFamilies.clear();
      activeLayer = null;
      searchInput.value = '';
      hideSuggest();
      document.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', 'false'));
      document.querySelectorAll('.layer-pick button').forEach(b => b.setAttribute('aria-pressed', 'false'));
      applyFilters();
    });

    // 缩放
    function setZoom(z) {
      zoom = Math.max(.7, Math.min(1.35, Math.round(z * 100) / 100));
      canvas.style.zoom = zoom;
      zoomLabel.textContent = Math.round(zoom * 100) + '%';
      requestAnimationFrame(drawWires);
    }
    $('#zoomIn').addEventListener('click', () => setZoom(zoom + .1));
    $('#zoomOut').addEventListener('click', () => setZoom(zoom - .1));
    $('#zoomReset').addEventListener('click', () => setZoom(1));

    // 主题
    $('#themeToggle').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      $('#themeToggle').setAttribute('aria-label', next === 'dark' ? '切换到浅色' : '切换到深色');
    });

    // 节点交互（事件委托）
    grid.addEventListener('mouseover', e => {
      const el = e.target.closest('.node');
      if (el && !el.classList.contains('is-dim') && el.dataset.abbr !== hoverAbbr) highlight(el.dataset.abbr);
    });
    grid.addEventListener('mouseleave', clearHover);
    grid.addEventListener('click', e => {
      const el = e.target.closest('.node');
      if (el && !el.classList.contains('is-dim')) openDetail(el.dataset.abbr);
    });

    $('#drawerClose').addEventListener('click', closeDetail);
    $('#relList').addEventListener('click', e => {
      const b = e.target.closest('.rel-item');
      if (b) {
        const n = nodeByAbbr.get(b.dataset.abbr);
        if (n) jumpToProtocol(n); else openDetail(b.dataset.abbr);
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === '/' && document.activeElement !== searchInput) {
        e.preventDefault(); searchInput.focus();
      }
      if (e.key === 'Escape') {
        if (!suggestBox.hidden) { hideSuggest(); searchInput.blur(); }
        else if (drawer.classList.contains('open')) closeDetail();
        else if (searchInput.value) { searchInput.value = ''; applyFilters(); }
      }
    });

    window.addEventListener('resize', () => requestAnimationFrame(drawWires));
    setTimeout(drawWires, 900); // 入场动画结束后重新校准连线位置
  }

  /* ---------- 启动 ---------- */
  render();
  // 族筛选按钮注入主题色
  document.querySelectorAll('.chip').forEach(c => {
    c.style.setProperty('--fc', `var(--f-${c.dataset.family})`);
  });
  $('#resultNote').textContent = `0 / ${nodes.length}`;
  bind();
  requestAnimationFrame(drawWires);

  // 深链接：index.html#p=IPv6 打开即定位到对应协议（供详情页「相关协议」跳转使用）
  function openFromHash() {
    const m = location.hash.match(/^#p=(.+)$/);
    if (!m) return;
    let abbr = decodeURIComponent(m[1]);
    let n = nodeByAbbr.get(abbr);
    // 大小写宽容：协议名大小写敏感，做一次不区分大小写的兜底
    if (!n) {
      for (const [k, v] of nodeByAbbr) {
        if (k.toLowerCase() === abbr.toLowerCase()) { n = v; abbr = k; break; }
      }
    }
    if (n) jumpToProtocol(n);
  }
  window.addEventListener('hashchange', openFromHash);

  // 先拉注册表，再处理深链接，保证跳回来时详情入口已就绪
  loadDetailPages().finally(() => {
    if (location.hash) setTimeout(openFromHash, 950); // 等入场动画与连线校准完成
  });
})();
