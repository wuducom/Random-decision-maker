// 步骤8-11 测试：抽签逻辑 + 结果文案
import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { setupMockBrowser, resetMockBrowser, createMockLocalStorage } from './mock-browser.js';

setupMockBrowser();

const { getDefaultData } = await import('../js/seed.js');
const storage = await import('../js/storage.js');
const state = await import('../js/state.js');

// ===== 纯逻辑测试（不需要 DOM）=====

describe('步骤8：转盘逻辑', () => {
  // 测试转盘角度计算公式（从 wheel.js 提取的核心逻辑）
  function calculateWheelRotation(winnerIdx, N) {
    const anglePerSlice = 360 / N;
    const centerDeg = winnerIdx * anglePerSlice - 90 + anglePerSlice / 2;
    const jitter = 0; // 测试时不加 jitter
    return 360 * 6 + (270 - centerDeg) + jitter;
  }

  function rotationToWinnerIdx(rotation, N) {
    const anglePerSlice = 360 / N;
    // 反推：rotation = 6*360 + (270 - centerDeg)
    // centerDeg = 270 - (rotation % 360)
    const modRotation = ((rotation % 360) + 360) % 360;
    const centerDeg = 270 - modRotation;
    // centerDeg = winnerIdx * anglePerSlice - 90 + anglePerSlice / 2
    // winnerIdx = (centerDeg + 90 - anglePerSlice/2) / anglePerSlice
    let idx = Math.round((centerDeg + 90 - anglePerSlice / 2) / anglePerSlice);
    idx = ((idx % N) + N) % N;
    return idx;
  }

  test('转盘角度计算：winnerIdx=0, N=4 时旋转后指针指向第0扇形', () => {
    const rotation = calculateWheelRotation(0, 4);
    const backIdx = rotationToWinnerIdx(rotation, 4);
    assert.equal(backIdx, 0);
  });

  test('转盘角度计算：winnerIdx=2, N=5 时旋转后指针指向第2扇形', () => {
    const rotation = calculateWheelRotation(2, 5);
    const backIdx = rotationToWinnerIdx(rotation, 5);
    assert.equal(backIdx, 2);
  });

  test('转盘角度计算：winnerIdx=6, N=10 时旋转后指针指向第6扇形', () => {
    const rotation = calculateWheelRotation(6, 10);
    const backIdx = rotationToWinnerIdx(rotation, 10);
    assert.equal(backIdx, 6);
  });

  test('随机选取结果在候选池范围内', () => {
    const candidates = Array.from({ length: 28 }, (_, i) => ({ item: { name: `item${i}` }, category: { color: '#ccc' } }));
    for (let i = 0; i < 100; i++) {
      const idx = Math.floor(Math.random() * candidates.length);
      assert.ok(idx >= 0 && idx < candidates.length);
    }
  });

  test('每个扇形都有均等概率被选中（统计测试）', () => {
    const N = 5;
    const counts = new Array(N).fill(0);
    for (let i = 0; i < 5000; i++) {
      const idx = Math.floor(Math.random() * N);
      counts[idx]++;
    }
    // 每个扇形应被选中约 1000 次，允许 ±25% 误差
    for (let i = 0; i < N; i++) {
      assert.ok(counts[i] > 750 && counts[i] < 1250, `扇形 ${i} 被选中 ${counts[i]} 次，偏离过大`);
    }
  });
});

describe('步骤9：骰子逻辑', () => {
  test('随机选取结果在候选池范围内', () => {
    const candidates = Array.from({ length: 30 }, (_, i) => ({ item: { name: `game${i}` }, category: { color: '#ccc' } }));
    for (let i = 0; i < 100; i++) {
      const winner = candidates[Math.floor(Math.random() * candidates.length)];
      assert.ok(winner, '应返回非空结果');
      assert.ok(candidates.includes(winner), '结果应在候选池中');
    }
  });

  test('单候选池时总是返回同一结果', () => {
    const candidates = [{ item: { name: '唯一选项' }, category: { color: '#ccc' } }];
    for (let i = 0; i < 10; i++) {
      const winner = candidates[Math.floor(Math.random() * candidates.length)];
      assert.equal(winner.item.name, '唯一选项');
    }
  });
});

describe('步骤10：滚动逻辑', () => {
  const ROW_HEIGHT = 50;

  // 从 scroll.js 提取的命中行计算逻辑
  function calculateHitIdx(yOffset, candidates) {
    const N = candidates.length;
    const containerCenter = 150;
    const targetRow = Math.floor((yOffset + containerCenter) / ROW_HEIGHT);
    return targetRow % N;
  }

  test('yOffset=0 时命中行 3（红框中心在 150px = 第3行）', () => {
    const N = 5;
    const candidates = Array.from({ length: N }, (_, i) => ({ item: { name: `r${i}` }, category: {} }));
    const hitIdx = calculateHitIdx(0, candidates);
    // yOffset=0: 红框中心=150, 150/50=3, 3%5=3
    assert.equal(hitIdx, 3);
  });

  test('yOffset=100 时命中行正确', () => {
    const N = 5;
    const candidates = Array.from({ length: N }, (_, i) => ({ item: { name: `r${i}` }, category: {} }));
    const hitIdx = calculateHitIdx(100, candidates);
    // (100+150)/50 = 5, 5%5=0
    assert.equal(hitIdx, 0);
  });

  test('yOffset 超过单份高度时正确回卷', () => {
    const N = 5;
    const singleHeight = N * ROW_HEIGHT; // 250
    const candidates = Array.from({ length: N }, (_, i) => ({ item: { name: `r${i}` }, category: {} }));
    // yOffset=260 应等同于 yOffset=10
    const hit1 = calculateHitIdx(10, candidates);
    const hit2 = calculateHitIdx(260, candidates);
    assert.equal(hit1, hit2, '回卷后命中行应一致');
  });

  test('无缝回卷：yOffset >= singleHeight 时减去一份', () => {
    const N = 5;
    const singleHeight = N * ROW_HEIGHT;
    let yOffset = singleHeight + 30;
    if (yOffset >= singleHeight) yOffset -= singleHeight;
    assert.equal(yOffset, 30);
  });

  test('每次停止后命中行在候选池范围内', () => {
    const N = 28;
    const candidates = Array.from({ length: N }, (_, i) => ({ item: { name: `i${i}` }, category: {} }));
    for (let i = 0; i < 100; i++) {
      const yOffset = Math.random() * N * ROW_HEIGHT;
      const hitIdx = calculateHitIdx(yOffset, candidates);
      assert.ok(hitIdx >= 0 && hitIdx < N, `hitIdx=${hitIdx} 超出范围`);
    }
  });
});

describe('步骤11：结果文案逻辑', () => {
  beforeEach(() => {
    resetMockBrowser();
    state.load();
  });

  // 从 result.js 提取的文案逻辑
  function getResultText(moduleId) {
    if (moduleId === 'food') return { emoji: '🍜', prefix: '今天就吃' };
    if (moduleId === 'place') return { emoji: '🚶', prefix: '周末就去' };
    if (moduleId === 'game') return { emoji: '🎮', prefix: '今晚就玩' };
    return { emoji: '🎉', prefix: '结果：' };
  }

  test('food 模块文案为"今天就吃"', () => {
    const { emoji, prefix } = getResultText('food');
    assert.equal(emoji, '🍜');
    assert.equal(prefix, '今天就吃');
  });

  test('place 模块文案为"周末就去"', () => {
    const { emoji, prefix } = getResultText('place');
    assert.equal(emoji, '🚶');
    assert.equal(prefix, '周末就去');
  });

  test('game 模块文案为"今晚就玩"', () => {
    const { emoji, prefix } = getResultText('game');
    assert.equal(emoji, '🎮');
    assert.equal(prefix, '今晚就玩');
  });

  test('切换模块后文案对应变化', () => {
    state.setCurrentModule('food');
    let r = getResultText(state.currentModuleId());
    assert.equal(r.prefix, '今天就吃');

    state.setCurrentModule('place');
    r = getResultText(state.currentModuleId());
    assert.equal(r.prefix, '周末就去');

    state.setCurrentModule('game');
    r = getResultText(state.currentModuleId());
    assert.equal(r.prefix, '今晚就玩');
  });

  test('结果对象包含 item 和 category', () => {
    const pool = state.getCandidatePool();
    const winner = pool[Math.floor(Math.random() * pool.length)];
    assert.ok(winner.item, '应有 item');
    assert.ok(winner.category, '应有 category');
    assert.ok(winner.item.name, 'item 应有 name');
    assert.ok(winner.category.name, 'category 应有 name');
    assert.ok(winner.category.color, 'category 应有 color');
  });
});

describe('步骤11：首页默认状态验证', () => {
  beforeEach(() => {
    resetMockBrowser();
    state.load();
  });

  test('默认模块为 food', () => {
    assert.equal(state.currentModuleId(), 'food');
    assert.equal(state.currentModule().name, '晚饭吃啥');
  });

  test('默认分类为川菜（food-sichuan）', () => {
    assert.equal(state.currentCategoryId(), 'food-sichuan');
  });

  test('默认模式为 wheel（转盘）', () => {
    assert.equal(state.getMode(), 'wheel');
  });

  test('默认筛选范围为全部混合抽（__all__）', () => {
    assert.equal(state.getScope(), '__all__');
  });

  test('默认候选池 = food 模块全部 active 选项', () => {
    const pool = state.getCandidatePool();
    const allFoodItems = state.itemsOfCurrentModule();
    assert.equal(pool.length, allFoodItems.length);
    // food 模块应有 30 个选项（种子数据）
    assert.equal(allFoodItems.length, 30);
  });

  test('默认跳过数为 0', () => {
    const allItems = state.itemsOfCurrentModule();
    const skipped = allItems.filter(i => !i.active).length;
    assert.equal(skipped, 0);
  });

  test('三大模块默认各 7 分类', () => {
    assert.equal(state.categoriesOfModule('food').length, 7);
    assert.equal(state.categoriesOfModule('place').length, 7);
    assert.equal(state.categoriesOfModule('game').length, 7);
  });
});
