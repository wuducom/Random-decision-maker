// 左栏：分类列表 + 选项列表 + 增删改
import * as state from '../state.js';
import * as storage from '../storage.js';
import * as topbar from './topbar.js';
import { inputDialog, confirmDialog } from './modal.js';
import { onDataChanged } from '../app.js';

export function renderPanel() {
  const el = document.querySelector('[data-role="panel"]');
  if (!el) return;
  const mod = state.currentModule();
  if (!mod) { el.innerHTML = '<div class="empty-state">无模块</div>'; return; }

  const cats = state.categoriesOfCurrentModule();
  const currentCatId = state.currentCategoryId();

  el.innerHTML = `
    <div class="col-header">
      <span>分类</span>
      <button class="add-btn" data-role="add-cat">+ 新分类</button>
    </div>
    <div class="cat-list">
      ${cats.length === 0 ? '<div class="empty-state">暂无分类，点击右上角添加</div>' :
        cats.map(cat => {
          const count = state.itemsOfModule(mod.id).filter(i => i.categoryId === cat.id).length;
          return `
            <div class="cat-row ${cat.id === currentCatId ? 'cat-active' : ''}" data-cat-id="${cat.id}">
              <span class="cat-dot" style="background:${cat.color}"></span>
              <span class="cat-name">${cat.name}</span>
              <span class="badge">${count}</span>
              <div class="row-actions">
                <button class="edit-btn" data-cat-id="${cat.id}" title="编辑">✏️</button>
                <button class="del-btn" data-cat-id="${cat.id}" title="删除">🗑️</button>
              </div>
            </div>
          `;
        }).join('')
      }
    </div>
    <div class="col-header">
      <span>选项</span>
      <button class="add-btn" data-role="add-item">+ 添加</button>
    </div>
    <div class="item-list" data-role="item-list"></div>
  `;

  // 渲染选项列表
  renderItemList(currentCatId);

  // 绑定事件
  bindCatEvents();
}

function renderItemList(catId) {
  const listEl = document.querySelector('[data-role="item-list"]');
  if (!listEl) return;
  if (!catId) { listEl.innerHTML = '<div class="empty-state">请先选择分类</div>'; return; }

  const items = state.itemsOfCategory(catId);
  const cat = state.categoryById(catId);

  listEl.innerHTML = items.length === 0
    ? '<div class="empty-state">暂无选项，点击右上角添加</div>'
    : items.map(item => `
        <div class="item-row ${!item.active ? 'inactive' : ''}" data-item-id="${item.id}">
          <span class="item-grip">⋮⋮</span>
          <span class="item-name">${item.name}</span>
          <label class="switch" title="${item.active ? '点击跳过' : '点击恢复'}">
            <input type="checkbox" data-item-id="${item.id}" data-role="toggle-active" ${item.active ? 'checked' : ''}>
            <span></span>
          </label>
          <div class="row-actions">
            <button class="edit-btn" data-item-id="${item.id}" title="编辑">✏️</button>
            <button class="del-btn" data-item-id="${item.id}" title="删除">🗑️</button>
          </div>
        </div>
      `).join('');

  // 绑定选项事件
  bindItemEvents();
}

function bindCatEvents() {
  const el = document.querySelector('[data-role="panel"]');

  // 分类点击切换
  el.querySelectorAll('.cat-row').forEach(row => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('.row-actions')) return;
      const catId = row.dataset.catId;
      state.setCurrentCategory(catId);
      topbar.flashSaved();
      // 刷新高亮和选项列表
      el.querySelectorAll('.cat-row').forEach(r => r.classList.remove('cat-active'));
      row.classList.add('cat-active');
      renderItemList(catId);
    });
  });

  // 新分类
  el.querySelector('[data-role="add-cat"]')?.addEventListener('click', async () => {
    const result = await inputDialog({
      title: '新分类',
      fields: [
        { name: 'name', label: '分类名称', type: 'text', value: '' },
        { name: 'color', label: '分类颜色', type: 'palette6', value: '#8b5cf6' }
      ]
    });
    if (!result || !result.name) return;
    const newCat = { id: storage.uuid(), name: result.name, color: result.color };
    state.setData(storage.addCategory(state.currentModuleId(), newCat));
    state.setCurrentCategory(newCat.id);
    topbar.flashSaved();
    renderPanel();
  });

  // 编辑分类
  el.querySelectorAll('.cat-row .edit-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const catId = btn.dataset.catId;
      const cat = state.categoryById(catId);
      if (!cat) return;
      const result = await inputDialog({
        title: '编辑分类',
        fields: [
          { name: 'name', label: '分类名称', type: 'text', value: cat.name },
          { name: 'color', label: '分类颜色', type: 'palette6', value: cat.color }
        ]
      });
      if (!result || !result.name) return;
      state.setData(storage.updateCategory(state.currentModuleId(), catId, { name: result.name, color: result.color }));
      topbar.flashSaved();
      renderPanel();
      onDataChanged();
    });
  });

  // 删除分类
  el.querySelectorAll('.cat-row .del-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const catId = btn.dataset.catId;
      const cat = state.categoryById(catId);
      if (!cat) return;
      const ok = await confirmDialog(`删除「${cat.name}」分类后，其下所有选项将一并删除，确定吗？`);
      if (!ok) return;
      state.setData(storage.removeCategory(state.currentModuleId(), catId));
      topbar.flashSaved();
      renderPanel();
      onDataChanged();
    });
  });
}

function bindItemEvents() {
  const el = document.querySelector('[data-role="item-list"]');

  // 跳过开关
  el?.querySelectorAll('[data-role="toggle-active"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const itemId = cb.dataset.itemId;
      state.setData(storage.toggleItemActive(state.currentModuleId(), itemId));
      topbar.flashSaved();
      // 局部更新
      const row = cb.closest('.item-row');
      if (cb.checked) { row.classList.remove('inactive'); }
      else { row.classList.add('inactive'); }
      // 刷新统计和舞台
      onDataChanged();
    });
  });

  // 添加选项
  document.querySelector('[data-role="add-item"]')?.addEventListener('click', async () => {
    const cats = state.categoriesOfCurrentModule();
    const currentCatId = state.currentCategoryId();
    const result = await inputDialog({
      title: '添加选项',
      fields: [
        { name: 'name', label: '选项名称', type: 'text', value: '' },
        { name: 'categoryId', label: '所属分类', type: 'select', value: currentCatId,
          options: cats.map(c => ({ label: c.name, value: c.id })) },
        { name: 'active', label: '启用参与抽签', type: 'checkbox', value: true }
      ]
    });
    if (!result || !result.name) return;
    const newItem = { id: storage.uuid(), categoryId: result.categoryId, name: result.name, active: result.active };
    state.setData(storage.addItem(state.currentModuleId(), newItem));
    topbar.flashSaved();
    renderPanel();
    onDataChanged();
  });

  // 编辑选项
  el?.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const itemId = btn.dataset.itemId;
      const data = state.getData();
      const item = data.itemsByModule[state.currentModuleId()].find(i => i.id === itemId);
      if (!item) return;
      const cats = state.categoriesOfCurrentModule();
      const result = await inputDialog({
        title: '编辑选项',
        fields: [
          { name: 'name', label: '选项名称', type: 'text', value: item.name },
          { name: 'categoryId', label: '所属分类', type: 'select', value: item.categoryId,
            options: cats.map(c => ({ label: c.name, value: c.id })) },
          { name: 'active', label: '启用参与抽签', type: 'checkbox', value: item.active }
        ]
      });
      if (!result || !result.name) return;
      state.setData(storage.updateItem(state.currentModuleId(), itemId, { name: result.name, categoryId: result.categoryId, active: result.active }));
      topbar.flashSaved();
      renderPanel();
      onDataChanged();
    });
  });

  // 删除选项
  el?.querySelectorAll('.del-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const itemId = btn.dataset.itemId;
      state.setData(storage.removeItem(state.currentModuleId(), itemId));
      topbar.flashSaved();
      renderPanel();
      onDataChanged();
    });
  });
}
