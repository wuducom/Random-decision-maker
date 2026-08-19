// 顶部品牌栏渲染
import * as state from '../state.js';
import { applyPanelVisibility } from './resizer.js';

export function renderTopbar() {
  const el = document.querySelector('[data-role="topbar"]');
  if (!el) return;
  const data = state.getData();
  const leftVisible = data?.ui?.panelVisible?.left !== false;
  const rightVisible = data?.ui?.panelVisible?.right !== false;

  el.innerHTML = `
    <div class="brand">
      <span class="brand-icon">🔮</span>
      <span>随机抉择器</span>
    </div>
    <div class="topbar-right">
      <button class="topbar-toggle" data-role="toggle-left" title="${leftVisible ? '隐藏' : '显示'}左栏">
        ${leftVisible ? '◀' : '▶'}
      </button>
      <button class="topbar-toggle" data-role="toggle-right" title="${rightVisible ? '隐藏' : '显示'}右栏">
        ${rightVisible ? '▶' : '◀'}
      </button>
      <div class="save-state" data-role="save-state">
        💾 数据已本地保存
        <span class="browser-hint">（本浏览器独立存储）</span>
      </div>
    </div>
  `;

  // 绑定折叠按钮
  el.querySelector('[data-role="toggle-left"]')?.addEventListener('click', () => {
    const d = state.getData();
    const newVal = !(d.ui.panelVisible.left !== false);
    d.ui.panelVisible.left = newVal;
    state.persist();
    applyPanelVisibility();
    renderTopbar();
    flashSaved();
  });

  el.querySelector('[data-role="toggle-right"]')?.addEventListener('click', () => {
    const d = state.getData();
    const newVal = !(d.ui.panelVisible.right !== false);
    d.ui.panelVisible.right = newVal;
    state.persist();
    applyPanelVisibility();
    renderTopbar();
    flashSaved();
  });
}

export function flashSaved() {
  const el = document.querySelector('[data-role="save-state"]');
  if (!el) return;
  el.classList.add('saved-ok');
  setTimeout(() => el.classList.remove('saved-ok'), 1500);
}
