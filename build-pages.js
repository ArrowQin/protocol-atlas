/* 协议详情页生成器
 * 用法：node build-pages.js
 * 读取 protocols/pages/*.json 的数据定义，套用统一模板生成 protocols/*.html
 * 新增协议：在 protocols/pages/ 下加一个 JSON，运行本脚本，再在 registry.json 注册
 */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PAGES_DIR = path.join(ROOT, 'protocols', 'pages');
const OUT_DIR = path.join(ROOT, 'protocols');

/* ---------------- 通用模板 ---------------- */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
// 字段说明允许有限 HTML（em/strong/code），由数据作者控制，不转义
function rich(s) { return String(s == null ? '' : s); }

function renderRuler(maxBits) {
  // 位图刻度：按百分比均匀放置 0 / 25% / 50% / 75% / max
  const marks = [
    { p: 0, label: '0' },
    { p: 25, label: String(Math.round(maxBits * 0.25)) },
    { p: 50, label: String(Math.round(maxBits * 0.5)) },
    { p: 75, label: String(Math.round(maxBits * 0.75)) },
    { p: 100, label: String(maxBits - 1) }
  ];
  return '<div class="ruler">' + marks.map(m =>
    `<span${m.p === 0 || m.p === 100 ? ' class="major"' : ''} style="left:${m.p}%">${m.label}</span>`
  ).join('') + '</div>';
}

function renderBitRow(row) {
  // 该行跨度总和：非 32 的行按实际跨度自适应列数，填满整行避免右侧留白；
  // 32 的行保持固定网格，确保真实位宽（如 IPv4/TCP）精确对齐。
  const total = row.reduce((s, b) => s + (Number(b.span) || 1), 0);
  const style = total !== 32 ? ` style="grid-template-columns:repeat(${total},1fr)"` : '';
  return `<div class="bit-row"${style}>` + row.map(b => {
    const opt = b.optional ? ' opt' : '';
    // short 仅用于方块显示，检视器始终读 fields[].name 的完整名称
    const label = b.short || b.name;
    const bitsLabel = b.shortBits || b.bits;
    const tiny = b.span <= 2 ? ' bit-tiny' : '';
    return `<div class="bit${opt}${tiny}" data-field="${esc(b.key)}" role="button" tabindex="0" aria-pressed="false" style="--span:${b.span};--c:${esc(b.color)}">` +
      `<span class="fname" title="${esc(b.name)}">${esc(label)}</span><span class="fbits" title="${esc(b.bits)}">${esc(bitsLabel)}</span></div>`;
  }).join('') + '</div>';
}

function renderFieldData(fields) {
  return JSON.stringify({ fields: fields.map(f => ({
    key: f.key, name: f.name, zh: f.zh || '', bits: f.bits,
    group: f.group || '', color: f.color || '#1f639e',
    desc: rich(f.desc), points: f.points || []
  })) }, null, 2);
}

function renderFactRows(facts) {
  return facts.map(f => `<div class="fact-row"><dt>${esc(f[0])}</dt><dd>${rich(f[1])}</dd></div>`).join('');
}

function renderProse(paras) {
  return paras.map(p => `<p>${rich(p)}</p>`).join('');
}

function renderCallout(c) {
  return `<div class="callout"><b>${esc(c.title)}：</b>${rich(c.text)}</div>`;
}

function renderTable(t) {
  return '<table class="addr-table"><thead><tr>' +
    t.head.map(h => `<th>${esc(h)}</th>`).join('') +
    '</tr></thead><tbody>' +
    t.rows.map(r => '<tr>' + r.map(c => `<td>${rich(c)}</td>`).join('') + '</tr>').join('') +
    '</tbody></table>';
}

function renderProtoGrid(cells) {
  return '<div class="proto-grid" style="margin-top:16px">' + cells.map(c =>
    `<div class="proto-cell"><span class="num">${esc(c.num)}</span><span class="nm">${esc(c.nm)}</span></div>`
  ).join('') + '</div>';
}

function renderStack(stack) {
  return '<div class="stack" style="margin-top:16px">' + stack.map(s =>
    `<div class="stack-layer${s.focus ? ' is-focus' : ''}"><span class="slabel">${esc(s.label)}</span><span class="snames">${rich(s.names)}</span></div>`
  ).join('') + '</div>';
}

function renderRelated(rels) {
  return '<div class="rel-grid">' + rels.map(r =>
    `<a class="rel-chip" style="--c:${esc(r.color || '#1f639e')}" href="../#p=${encodeURIComponent(r.abbr)}"><span class="rdot"></span>${esc(r.label)}</a>`
  ).join('') + '</div>';
}

function renderLegend(legend) {
  return '<div class="diagram-legend">' + legend.map(l =>
    `<span style="--c:${esc(l.color)}"><i></i>${esc(l.label)}</span>`
  ).join('') + '</div>';
}

function buildPage(d) {
  // 视觉跨度图（行跨度非 32）用位宽刻度尺会误导，自动隐藏
  const rowSums = (d.format.rows || []).map(r => r.reduce((s, b) => s + (Number(b.span) || 1), 0));
  const hideRuler = !!d.format.hideRuler || rowSums.some(s => s !== 32);
  const sections = [];

  // 01 概览
  let s1 = `<section class="section" id="overview">
    <div class="section-head"><span class="section-num">01</span><h2>协议概览</h2><span class="section-en">Overview</span></div>
    <div class="prose">${renderProse(d.overview.paras)}</div>`;
  if (d.overview.callout) s1 += renderCallout(d.overview.callout);
  s1 += '</section>';
  sections.push(s1);

  // 02 格式（可交互）
  let s2 = `<section class="section" id="format">
    <div class="section-head"><span class="section-num">02</span><h2>${esc(d.format.title || '数据格式')}</h2><span class="section-en">${esc(d.format.en || 'Format')}</span></div>
    <div class="prose">${renderProse(d.format.intro || [])}</div>
    <div class="format-hint">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></svg>
      点击上方任一方块，右侧查看该字段的完整说明 · 支持 ← → 键切换
    </div>
    <div class="format-layout">
      <div class="format-left">
        <div class="diagram-wrap">
          <div class="diagram-title">${esc(d.format.diagramTitle)}</div>
          <div class="diagram-sub">${esc(d.format.diagramSub)}</div>
          <div class="bit-grid">
            ${hideRuler ? '' : renderRuler(d.format.maxBits)}
            ${(d.format.rows || []).map(renderBitRow).join('\n            ')}
          </div>
          ${renderLegend(d.format.legend || [])}
        </div>
      </div>
      <aside class="field-panel" id="fieldPanel" aria-live="polite">
        <div class="fp-head"><span class="fp-eyebrow">FIELD INSPECTOR · 字段详解</span><span class="fp-index" id="fpIndex">—</span></div>
        <div class="fp-progress"><i id="fpBar"></i></div>
        <div class="fp-hero">
          <div class="fp-name" id="fpName">—</div>
          <div class="fp-zh" id="fpZh"></div>
          <div class="fp-tags"><span class="fp-tag fp-tag-bits" id="fpBits">—</span><span class="fp-tag" id="fpGroup"></span></div>
        </div>
        <div class="fp-desc" id="fpDesc"></div>
        <div class="fp-points" id="fpPoints"></div>
        <div class="fp-nav">
          <button type="button" class="fp-nav-btn" id="fpPrev" aria-label="上一个字段"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m15 18-6-6 6-6"/></svg>上一个</button>
          <button type="button" class="fp-nav-btn" id="fpNext" aria-label="下一个字段">下一个<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m9 18 6-6-6-6"/></svg></button>
        </div>
      </aside>
    </div>
    <script type="application/json" id="fieldData">${renderFieldData(d.fields)}</script>
  </section>`;
  sections.push(s2);

  // 03+ 其余章节
  (d.sections || []).forEach(sec => {
    let x = `<section class="section" id="${esc(sec.id)}">
      <div class="section-head"><span class="section-num">${esc(sec.num)}</span><h2>${esc(sec.title)}</h2><span class="section-en">${esc(sec.en || '')}</span></div>`;
    if (sec.intro) x += `<div class="prose">${renderProse(sec.intro)}</div>`;
    if (sec.callout) x += renderCallout(sec.callout);
    if (sec.table) x += renderTable(sec.table);
    if (sec.protoGrid) x += renderProtoGrid(sec.protoGrid);
    if (sec.stack) x += renderStack(sec.stack);
    x += '</section>';
    sections.push(x);
  });

  // 同族变体章节（可选）：把变体协议并入本协议页，避免碎片化
  if (d.variants && d.variants.rows && d.variants.rows.length) {
    const v = d.variants;
    const hasSplitLinks = v.rows.some(r => Array.isArray(r) && r.some(c => typeof c === 'string' && c.includes('<a href=')));
    const tip = hasSplitLinks
      ? '<b>阅读提示：</b>下表带有「查看帧格式」链接的协议已独立成页，点击链接前往详解；其余协议在全景图中带 <em>↗</em> 标记，点击节点跳转到本页。'
      : '<b>阅读提示：</b>下列协议在全景图中均带有 <em>↗</em> 标记，点击节点会直接跳转到本页，无需单独成页。';
    let sv = `<section class="section" id="variants">
      <div class="section-head"><span class="section-num">${esc(v.num || String((d.sections || []).length + 3))}</span><h2>${esc(v.title || '同族协议与变体')}</h2><span class="section-en">${esc(v.en || 'Family & Variants')}</span></div>
      <div class="prose">${renderProse(v.intro || [])}</div>
      <div class="callout">${tip}</div>
      ${renderTable({ head: v.head || ['协议', '中文名', '定位与说明', '标准'], rows: v.rows })}
    </section>`;
    sections.push(sv);
  }

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(d.abbr)} · ${esc(d.titleCn)} — 协议全景图</title>
  <link rel="stylesheet" href="../protocol.css">
</head>
<body>

<header class="topbar">
  <a class="back" href="../">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
    返回全景图
  </a>
  <span class="topbar-crumb">${esc(d.crumb)}</span>
  <div class="topbar-right">
    <a class="toc-link" href="#format">数据格式</a>
    <a class="toc-link" href="#related">相关协议</a>
  </div>
</header>

<main class="page">
  <section class="hero">
    <div>
      <div class="hero-eyebrow">${esc(d.eyebrow)}</div>
      <h1>${esc(d.abbr)} <span>${esc(d.titleCn)}</span></h1>
      <p class="hero-tagline">${rich(d.tagline)}</p>
    </div>
    <dl class="fact-card">${renderFactRows(d.facts)}</dl>
  </section>

  ${sections.join('\n  ')}

  <section class="section" id="related">
    <div class="section-head"><span class="section-num">${esc(d.relatedNum || String((d.sections || []).length + (d.variants ? 4 : 3)))}</span><h2>相关协议</h2><span class="section-en">Related Protocols</span></div>
    ${renderRelated(d.related)}
  </section>

  <footer class="page-foot">
    <span>网络协议全景图 · 协议详解系列</span>
    <span>参考：${esc(d.reference)}</span>
  </footer>
</main>

<script src="../protocol.js"></script>
</body>
</html>
`;
}

/* ---------------- 执行 ---------------- */
if (!fs.existsSync(PAGES_DIR)) {
  console.error('缺少数据目录:', PAGES_DIR);
  process.exit(1);
}

const files = fs.readdirSync(PAGES_DIR).filter(f => f.endsWith('.json'));
let count = 0;
files.forEach(file => {
  try {
    const d = JSON.parse(fs.readFileSync(path.join(PAGES_DIR, file), 'utf8'));
    const html = buildPage(d);
    const out = path.join(OUT_DIR, d.file);
    fs.writeFileSync(out, html, 'utf8');
    console.log(`生成 ${d.file}  (${d.fields.length} 字段, ${(d.sections || []).length} 章节)`);
    count++;
  } catch (e) {
    console.error(`生成失败 ${file}:`, e.message);
  }
});
console.log(`共生成 ${count} 个页面`);

/* ---------------- 静态 API ----------------
 * 主页 fetch api/protocols.json 获取详情入口映射。
 * 预生成为静态文件，GitHub Pages 等纯静态托管也能工作，无需后端。
 */
const registryPath = path.join(__dirname, 'protocols', 'registry.json');
try {
  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8')).pages || [];
  const pages = registry.map(p => ({
    abbr: p.abbr,
    title: p.title,
    url: `protocols/${p.file}`,
    family: p.family,
    layer: p.layer,
    related: p.related || [],
    aliases: p.aliases || []
  }));
  const apiDir = path.join(__dirname, 'api');
  if (!fs.existsSync(apiDir)) fs.mkdirSync(apiDir, { recursive: true });
  fs.writeFileSync(path.join(apiDir, 'protocols.json'), JSON.stringify({ pages }, null, 2) + '\n', 'utf8');
  console.log(`已生成 api/protocols.json (${pages.length} 页)`);
} catch (e) {
  console.error('生成静态 API 失败:', e.message);
}
