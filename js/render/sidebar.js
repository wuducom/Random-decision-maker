// 左侧导航栏：三大模块切换
import * as state from '../state.js';
import * as topbar from './topbar.js';
import { onModuleChanged } from '../app.js';

export function renderSidebar() {
  const el = document.querySelector('[data-role="sidebar"]');
  if (!el) return;
  const data = state.getData();
  if (!data) return;

  const modules = Object.values(data.modules);
  const currentId = state.currentModuleId();

  // 统计
  const cats = state.categoriesOfCurrentModule();
  const items = state.itemsOfCurrentModule();
  const skipped = items.filter(i => !i.active).length;

  el.innerHTML = `
    ${modules.map(mod => `
      <button class="nav-btn ${mod.id === currentId ? 'nav-active' : ''}" data-module-id="${mod.id}">
        <span class="nav-icon">${mod.icon}</span>
        <span>${mod.name}</span>
      </button>
    `).join('')}
    <div class="sidebar-stats">
      <div class="stat-row"><span>分类</span><b>${cats.length}</b></div>
      <div class="stat-row"><span>选项</span><b>${items.length}</b></div>
      <div class="stat-row"><span>跳过</span><b>${skipped}</b></div>
    </div>
  `;

  // 绑定切换事件
  el.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const mid = btn.dataset.moduleId;
      if (mid === state.currentModuleId()) return;
      state.setCurrentModule(mid);
      topbar.flashSaved();
      onModuleChanged();
    });
  });
}
