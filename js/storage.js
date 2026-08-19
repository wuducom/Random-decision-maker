// 数据存储层：localStorage 封装（唯一持久化入口）
import { getDefaultData } from './seed.js';

const KEY = 'random-chooser-data:v1';

// UUID 生成（浏览器/Node 兼容）
export function uuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // 降级
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

// 读取数据；不存在则初始化默认；损坏则备份+恢复
export function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch (e) {
    // localStorage 不可用（隐私模式等）
    return initDefault();
  }

  if (raw === null) {
    return initDefault();
  }

  try {
    const data = JSON.parse(raw);
    // 基本结构校验
    if (!data || typeof data !== 'object' || !data.modules || !data.itemsByModule) {
      throw new Error('数据结构不完整');
    }
    return data;
  } catch (e) {
    // JSON 损坏：备份旧值 + 恢复默认
    try {
      localStorage.setItem(KEY + ':corrupt-' + Date.now(), raw);
    } catch (e2) { /* ignore */ }
    if (typeof alert !== 'undefined') {
      alert('数据损坏，已恢复默认设置（一份损坏备份已保存到 localStorage）');
    }
    return initDefault();
  }
}

// 保存数据
export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data, null, 2));
    return true;
  } catch (e) {
    console.error('保存失败:', e);
    return false;
  }
}

// 初始化默认数据
export function initDefault() {
  const data = getDefaultData();
  save(data);
  return data;
}

// ===== 分类管理 =====

export function addCategory(moduleId, category) {
  const data = load();
  const mod = data.modules[moduleId];
  if (!mod) throw new Error('模块不存在: ' + moduleId);
  mod.categories.push(category);
  save(data);
  return data;
}

export function updateCategory(moduleId, catId, patch) {
  const data = load();
  const mod = data.modules[moduleId];
  if (!mod) throw new Error('模块不存在: ' + moduleId);
  const cat = mod.categories.find(c => c.id === catId);
  if (!cat) throw new Error('分类不存在: ' + catId);
  Object.assign(cat, patch);
  save(data);
  return data;
}

export function removeCategory(moduleId, catId) {
  const data = load();
  const mod = data.modules[moduleId];
  if (!mod) throw new Error('模块不存在: ' + moduleId);
  mod.categories = mod.categories.filter(c => c.id !== catId);
  // 同步删除该分类下的所有选项
  data.itemsByModule[moduleId] = data.itemsByModule[moduleId].filter(i => i.categoryId !== catId);
  // 如果删除的是当前选中分类，切到第一个
  if (data.ui.currentCategoryIdByModule[moduleId] === catId) {
    data.ui.currentCategoryIdByModule[moduleId] = mod.categories.length > 0 ? mod.categories[0].id : null;
  }
  // 如果筛选范围是删除的分类，切回全部
  if (data.ui.scopeByModule[moduleId] === catId) {
    data.ui.scopeByModule[moduleId] = '__all__';
  }
  save(data);
  return data;
}

// ===== 选项管理 =====

export function addItem(moduleId, item) {
  const data = load();
  if (!data.itemsByModule[moduleId]) throw new Error('模块不存在: ' + moduleId);
  data.itemsByModule[moduleId].push(item);
  save(data);
  return data;
}

export function updateItem(moduleId, itemId, patch) {
  const data = load();
  const items = data.itemsByModule[moduleId];
  if (!items) throw new Error('模块不存在: ' + moduleId);
  const item = items.find(i => i.id === itemId);
  if (!item) throw new Error('选项不存在: ' + itemId);
  Object.assign(item, patch);
  save(data);
  return data;
}

export function removeItem(moduleId, itemId) {
  const data = load();
  data.itemsByModule[moduleId] = data.itemsByModule[moduleId].filter(i => i.id !== itemId);
  save(data);
  return data;
}

export function toggleItemActive(moduleId, itemId) {
  const data = load();
  const item = data.itemsByModule[moduleId]?.find(i => i.id === itemId);
  if (!item) throw new Error('选项不存在: ' + itemId);
  item.active = !item.active;
  save(data);
  return data;
}

// ===== UI 状态 =====

export function updateUI(patch) {
  const data = load();
  Object.assign(data.ui, patch);
  save(data);
  return data;
}

export { KEY };
