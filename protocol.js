/* 协议详情页 — 通用交互层
 * 数据报格式位图点击 → 侧栏展示字段说明
 * 用法：页面内嵌 <script type="application/json" id="fieldData"> {...} </script>
 *      位图方块加 data-field="键"、role="button"、tabindex="0"
 *      侧栏容器 id="fieldPanel"，内部元素 id 见 SPAWN_IDS
 */
(function () {
  'use strict';

  const $ = (s, root) => (root || document).querySelector(s);
  const dataEl = $('#fieldData');
  if (!dataEl) return; // 页面没有可交互字段数据，静默退出

  let fields;
  try {
    fields = JSON.parse(dataEl.textContent).fields || [];
  } catch (e) {
    console.error('字段数据解析失败:', e);
    return;
  }
  if (!fields.length) return;

  const bits = [...document.querySelectorAll('.bit[data-field]')];
  const panel = $('#fieldPanel');
  if (!bits.length || !panel) return;

  const byKey = new Map(fields.map(f => [f.key, f]));
  const ids = {
    name: $('#fpName'), zh: $('#fpZh'), bits: $('#fpBits'),
    group: $('#fpGroup'), desc: $('#fpDesc'), points: $('#fpPoints'),
    index: $('#fpIndex'), prev: $('#fpPrev'), next: $('#fpNext'),
    bar: $('#fpBar')
  };

  let current = null;

  function render(field) {
    if (!field) return;
    current = field.key;

    // 高亮对应方块
    bits.forEach(b => {
      const on = b.dataset.field === field.key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });

    // 侧栏内容
    const c = field.color || '#1f639e';
    panel.style.setProperty('--fc', c);
    if (ids.name) ids.name.textContent = field.name;
    if (ids.zh) ids.zh.textContent = field.zh || '';
    if (ids.bits) ids.bits.textContent = field.bits || '—';
    if (ids.group) ids.group.textContent = field.group || '';
    if (ids.desc) ids.desc.innerHTML = field.desc || '';
    if (ids.points) {
      const pts = field.points || [];
      ids.points.innerHTML = pts.length
        ? '<div class="fp-points-title">要点</div><ul>' + pts.map(p => `<li>${p}</li>`).join('') + '</ul>'
        : '';
    }
    if (ids.index) {
      const i = fields.indexOf(field) + 1;
      ids.index.textContent = String(i).padStart(2, '0') + ' / ' + String(fields.length).padStart(2, '0');
    }
    if (ids.bar) {
      ids.bar.style.width = (100 / fields.length) + '%';
      ids.bar.style.left = ((fields.indexOf(field) / fields.length) * 100) + '%';
    }

    panel.classList.remove('flash');
    void panel.offsetWidth; // 触发重排，重播入场
    panel.classList.add('flash');
  }

  function select(key) {
    const f = byKey.get(key);
    if (f) render(f);
  }

  function step(dir) {
    const i = fields.findIndex(f => f.key === current);
    const next = fields[(i + dir + fields.length) % fields.length];
    render(next);
    // 同步高亮方块滚动到可见
    const b = bits.find(x => x.dataset.field === next.key);
    if (b) b.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }

  // 方块点击与键盘激活
  bits.forEach(b => {
    b.addEventListener('click', () => select(b.dataset.field));
    b.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select(b.dataset.field);
      }
    });
  });

  if (ids.prev) ids.prev.addEventListener('click', () => step(-1));
  if (ids.next) ids.next.addEventListener('click', () => step(1));

  // 左右方向键在字段间切换（仅在位图区域内聚焦时）
  const wrap = $('.bit-grid');
  if (wrap) {
    wrap.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        step(e.key === 'ArrowRight' ? 1 : -1);
      }
    });
  }

  // 默认展示第一个字段
  select(fields[0].key);
})();
