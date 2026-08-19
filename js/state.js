// 状态管理：内存状态副本 + 便捷查询（UI 层唯一数据出口）
import * as storage from './storage.js';

let data = null;

// 加载状态
export function load() {
  data = storage.load();
  return data;
}

// 持久化
export function persist() {
  if (!data) return;
  storage.save(data);
}

// 获取原始数据
export function getData() {
  return data;
}

// 设置原始数据（用于直接修改后 persist）
export function setData(d) {
  data = d;
}

// ===== 便捷 getter =====

export function currentModule() {
  if (!data) return null;
  return data.modules[data.ui.currentModuleId];
}

export function currentModuleId() {
  return data?.ui?.currentModuleId;
}

export function getModule(moduleId) {
  return data?.modules[moduleId] || null;
}

export function categoriesOfCurrentModule() {
  const mod = currentModule();
  return mod ? mod.categories : [];
}

export function categoriesOfModule(moduleId) {
  const mod = getModule(moduleId);
  return mod ? mod.categories : [];
}

export function itemsOfCurrentModule() {
  if (!data) return [];
  return data.itemsByModule[data.ui.currentModuleId] || [];
}

export function itemsOfModule(moduleId) {
  return data?.itemsByModule[moduleId] || [];
}

export function itemsOfCategory(catId) {
  return itemsOfCurrentModule().filter(i => i.categoryId === catId);
}

export function categoryById(catId) {
  const mod = currentModule();
  if (!mod) return null;
  return mod.categories.find(c => c.id === catId) || null;
}

export function currentCategoryId() {
  const mid = currentModuleId();
  return data?.ui?.currentCategoryIdByModule[mid];
}

// ===== 候选池（唯一过滤出口）=====

export function getCandidatePool() {
  if (!data) return [];
  const mid = data.ui.currentModuleId;
  const scope = data.ui.scopeByModule[mid] || '__all__';
  const items = data.itemsByModule[mid] || [];
  const mod = data.modules[mid];

  // 过滤 active=true 且符合 scope
  const filtered = items.filter(item => {
    if (!item.active) return false;
    if (scope === '__all__') return true;
    return item.categoryId === scope;
  });

  // join 分类信息
  return filtered.map(item => {
    const cat = mod.categories.find(c => c.id === item.categoryId);
    return {
      item,
      category: cat || { id: 'unknown', name: '未知', color: '#999999' }
    };
  });
}

// ===== 状态修改 =====

export function setCurrentModule(moduleId) {
  if (!data) return;
  data.ui.currentModuleId = moduleId;
  persist();
}

export function setCurrentCategory(catId) {
  if (!data) return;
  data.ui.currentCategoryIdByModule[data.ui.currentModuleId] = catId;
  persist();
}

export function setMode(mode) {
  if (!data) return;
  data.ui.modeByModule[data.ui.currentModuleId] = mode;
  persist();
}

export function getMode() {
  if (!data) return 'wheel';
  return data.ui.modeByModule[data.ui.currentModuleId] || 'wheel';
}

export function setScope(scope) {
  if (!data) return;
  data.ui.scopeByModule[data.ui.currentModuleId] = scope;
  persist();
}

export function getScope() {
  if (!data) return '__all__';
  return data.ui.scopeByModule[data.ui.currentModuleId] || '__all__';
}
