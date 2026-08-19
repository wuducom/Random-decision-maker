// 步骤2 测试：数据层（种子数据 + localStorage 封装 + 损坏恢复 + 候选池）
import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { setupMockBrowser, resetMockBrowser } from './mock-browser.js';

// 先设置 mock 浏览器环境
setupMockBrowser();

// 动态 import（确保 mock 生效后再加载模块）
const { getDefaultData, CATEGORY_COLORS } = await import('../js/seed.js');
const storage = await import('../js/storage.js');
const state = await import('../js/state.js');

describe('步骤2：数据层', () => {

  describe('seed.js — 种子数据', () => {
    let seed;
    test('getDefaultData 返回有效对象', () => {
      seed = getDefaultData();
      assert.ok(seed, '应返回非空对象');
      assert.equal(seed.version, 1);
    });

    test('三大模块均存在', () => {
      assert.ok(seed.modules.food, '应有 food 模块');
      assert.ok(seed.modules.place, '应有 place 模块');
      assert.ok(seed.modules.game, '应有 game 模块');
    });

    test('每个模块有 7 个分类', () => {
      for (const mid of ['food', 'place', 'game']) {
        assert.equal(seed.modules[mid].categories.length, 7,
          `${mid} 模块应有 7 个分类，实际 ${seed.modules[mid].categories.length}`);
      }
    });

    test('food 模块第一个分类是川菜', () => {
      const first = seed.modules.food.categories[0];
      assert.equal(first.id, 'food-sichuan');
      assert.ok(first.name.includes('川菜'));
    });

    test('每个分类有 id/name/color', () => {
      for (const mid of ['food', 'place', 'game']) {
        for (const cat of seed.modules[mid].categories) {
          assert.ok(cat.id, '分类应有 id');
          assert.ok(cat.name, '分类应有 name');
          assert.ok(cat.color, '分类应有 color');
        }
      }
    });

    test('选项数据完整：每个模块有选项', () => {
      for (const mid of ['food', 'place', 'game']) {
        const items = seed.itemsByModule[mid];
        assert.ok(items.length >= 20, `${mid} 应至少有 20 个选项，实际 ${items.length}`);
      }
    });

    test('每个选项有 id/categoryId/name/active', () => {
      for (const mid of ['food', 'place', 'game']) {
        for (const item of seed.itemsByModule[mid]) {
          assert.ok(item.id, '选项应有 id');
          assert.ok(item.categoryId, '选项应有 categoryId');
          assert.ok(item.name, '选项应有 name');
          assert.equal(item.active, true, '默认选项应全部 active=true');
        }
      }
    });

    test('川菜分类下有麻婆豆腐', () => {
      const sichuanItems = seed.itemsByModule.food.filter(i => i.categoryId === 'food-sichuan');
      const names = sichuanItems.map(i => i.name);
      assert.ok(names.includes('麻婆豆腐'), '川菜分类应包含麻婆豆腐');
    });

    test('place 模块包含万达广场', () => {
      const names = seed.itemsByModule.place.map(i => i.name);
      assert.ok(names.includes('万达广场'), 'place 应包含万达广场');
    });

    test('game 模块包含塞尔达', () => {
      const names = seed.itemsByModule.game.map(i => i.name);
      assert.ok(names.includes('塞尔达'), 'game 应包含塞尔达');
    });

    test('UI 默认状态正确', () => {
      assert.equal(seed.ui.currentModuleId, 'food');
      assert.equal(seed.ui.currentCategoryIdByModule.food, 'food-sichuan');
      assert.equal(seed.ui.modeByModule.food, 'wheel');
      assert.equal(seed.ui.scopeByModule.food, '__all__');
    });

    test('所有选项的 categoryId 都指向同模块的有效分类', () => {
      for (const mid of ['food', 'place', 'game']) {
        const catIds = seed.modules[mid].categories.map(c => c.id);
        for (const item of seed.itemsByModule[mid]) {
          assert.ok(catIds.includes(item.categoryId),
            `选项 ${item.name} 的 categoryId ${item.categoryId} 不在 ${mid} 模块的分类列表中`);
        }
      }
    });
  });

  describe('storage.js — localStorage 封装', () => {
    beforeEach(() => resetMockBrowser());

    test('load() 首次调用自动初始化默认数据', () => {
      const data = storage.load();
      assert.ok(data, '应返回数据');
      assert.equal(data.version, 1);
      assert.equal(localStorage.getItem(storage.KEY) !== null, true, 'localStorage 中应有数据');
    });

    test('save() 写入后 load() 能读回', () => {
      const data = getDefaultData();
      data.ui.currentModuleId = 'game';
      storage.save(data);
      const loaded = storage.load();
      assert.equal(loaded.ui.currentModuleId, 'game');
    });

    test('initDefault() 写入并返回默认数据', () => {
      const data = storage.initDefault();
      assert.equal(data.ui.currentModuleId, 'food');
      const raw = localStorage.getItem(storage.KEY);
      assert.ok(raw !== null);
    });

    test('JSON 损坏时自动备份并恢复默认', () => {
      // 写入损坏数据
      localStorage.setItem(storage.KEY, '{broken json 乱码');
      // load 应该触发恢复
      const data = storage.load();
      assert.equal(data.version, 1, '应恢复为默认数据');
      // 应有备份 —— 用 localStorage.key() 遍历
      let corruptFound = false;
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.includes(':corrupt-')) { corruptFound = true; break; }
      }
      assert.ok(corruptFound, '应有损坏备份 key');
    });

    test('数据结构不完整时也触发恢复', () => {
      localStorage.setItem(storage.KEY, '{"foo":"bar"}');
      const data = storage.load();
      assert.equal(data.version, 1, '结构不完整应恢复默认');
    });
  });

  describe('storage.js — 分类管理', () => {
    beforeEach(() => resetMockBrowser());

    test('addCategory 新增分类', () => {
      storage.initDefault();
      const data = storage.addCategory('food', {
        id: 'food-test', name: '泰国菜', color: '#06b6d4'
      });
      const cat = data.modules.food.categories.find(c => c.id === 'food-test');
      assert.ok(cat, '新分类应存在');
      assert.equal(cat.name, '泰国菜');
      assert.equal(data.modules.food.categories.length, 8);
    });

    test('updateCategory 正确修改已有分类', () => {
      storage.initDefault();
      storage.addCategory('food', { id: 'food-thai', name: '泰国菜', color: '#06b6d4' });
      const data = storage.updateCategory('food', 'food-thai', { name: '东南亚菜', color: '#eab308' });
      const cat = data.modules.food.categories.find(c => c.id === 'food-thai');
      assert.equal(cat.name, '东南亚菜');
      assert.equal(cat.color, '#eab308');
    });

    test('removeCategory 删除分类及关联选项', () => {
      storage.initDefault();
      // 川菜有 6 个选项
      const before = storage.load().itemsByModule.food.filter(i => i.categoryId === 'food-sichuan').length;
      assert.equal(before, 6);
      const data = storage.removeCategory('food', 'food-sichuan');
      // 分类应被删除
      const cat = data.modules.food.categories.find(c => c.id === 'food-sichuan');
      assert.equal(cat, undefined);
      // 关联选项也应被删除
      const after = data.itemsByModule.food.filter(i => i.categoryId === 'food-sichuan').length;
      assert.equal(after, 0);
    });

    test('removeCategory 删除当前选中分类时自动切换', () => {
      storage.initDefault();
      // 当前选中是川菜
      assert.equal(storage.load().ui.currentCategoryIdByModule.food, 'food-sichuan');
      const data = storage.removeCategory('food', 'food-sichuan');
      // 应自动切到第一个剩余分类
      assert.equal(data.ui.currentCategoryIdByModule.food, 'food-japanese');
    });
  });

  describe('storage.js — 选项管理', () => {
    beforeEach(() => resetMockBrowser());

    test('addItem 新增选项', () => {
      storage.initDefault();
      const data = storage.addItem('food', {
        id: 'food-new', categoryId: 'food-sichuan', name: '口水鸡', active: true
      });
      const item = data.itemsByModule.food.find(i => i.id === 'food-new');
      assert.ok(item);
      assert.equal(item.name, '口水鸡');
    });

    test('updateItem 修改选项', () => {
      storage.initDefault();
      const data = storage.updateItem('food', 'food-i001', { name: '麻婆豆腐改' });
      const item = data.itemsByModule.food.find(i => i.id === 'food-i001');
      assert.equal(item.name, '麻婆豆腐改');
    });

    test('removeItem 删除选项', () => {
      storage.initDefault();
      const data = storage.removeItem('food', 'food-i001');
      const item = data.itemsByModule.food.find(i => i.id === 'food-i001');
      assert.equal(item, undefined);
    });

    test('toggleItemActive 切换跳过状态', () => {
      storage.initDefault();
      // 原来是 true
      let data = storage.load();
      let item = data.itemsByModule.food.find(i => i.id === 'food-i001');
      assert.equal(item.active, true);
      // toggle 后变 false
      data = storage.toggleItemActive('food', 'food-i001');
      item = data.itemsByModule.food.find(i => i.id === 'food-i001');
      assert.equal(item.active, false);
      // 再 toggle 变回 true
      data = storage.toggleItemActive('food', 'food-i001');
      item = data.itemsByModule.food.find(i => i.id === 'food-i001');
      assert.equal(item.active, true);
    });
  });

  describe('state.js — 状态管理与候选池', () => {
    beforeEach(() => {
      resetMockBrowser();
      state.load();
    });

    test('currentModule() 返回当前模块', () => {
      const mod = state.currentModule();
      assert.ok(mod);
      assert.equal(mod.id, 'food');
      assert.equal(mod.name, '晚饭吃啥');
    });

    test('categoriesOfCurrentModule() 返回 7 个分类', () => {
      const cats = state.categoriesOfCurrentModule();
      assert.equal(cats.length, 7);
    });

    test('itemsOfCategory() 返回正确分类的选项', () => {
      const items = state.itemsOfCategory('food-sichuan');
      assert.equal(items.length, 6);
      for (const item of items) {
        assert.equal(item.categoryId, 'food-sichuan');
      }
    });

    test('getCandidatePool() 默认返回所有 active 选项', () => {
      const pool = state.getCandidatePool();
      const foodItems = state.itemsOfCurrentModule();
      assert.equal(pool.length, foodItems.length, '全部 active 时候选池 = 所有选项');
    });

    test('getCandidatePool() 过滤 active=false 的选项', () => {
      // 关闭麻婆豆腐
      state.setData(storage.toggleItemActive('food', 'food-i001'));
      state.persist();
      const pool = state.getCandidatePool();
      const names = pool.map(p => p.item.name);
      assert.ok(!names.includes('麻婆豆腐'), '被跳过的选项不应出现在候选池');
      assert.equal(pool.length, state.itemsOfCurrentModule().length - 1);
    });

    test('getCandidatePool() scope 指定分类时只返回该分类', () => {
      state.setScope('food-sichuan');
      const pool = state.getCandidatePool();
      assert.equal(pool.length, 6, '川菜有 6 个 active 选项');
      for (const p of pool) {
        assert.equal(p.category.id, 'food-sichuan');
      }
    });

    test('getCandidatePool() 每个结果都包含 item 和 category', () => {
      const pool = state.getCandidatePool();
      for (const p of pool) {
        assert.ok(p.item, '应有 item');
        assert.ok(p.category, '应有 category');
        assert.ok(p.category.color, 'category 应有 color');
        assert.ok(p.category.name, 'category 应有 name');
      }
    });

    test('setCurrentModule() 切换模块后候选池对应变化', () => {
      state.setCurrentModule('game');
      const pool = state.getCandidatePool();
      const gameItems = state.itemsOfModule('game');
      assert.equal(pool.length, gameItems.length);
      // 验证包含塞尔达
      const names = pool.map(p => p.item.name);
      assert.ok(names.includes('塞尔达'));
    });

    test('setMode() / getMode() 模式读写', () => {
      state.setMode('dice');
      assert.equal(state.getMode(), 'dice');
      state.setMode('scroll');
      assert.equal(state.getMode(), 'scroll');
      state.setMode('wheel');
      assert.equal(state.getMode(), 'wheel');
    });
  });
});
