// 问题2 测试：左右面板显示/隐藏
import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { setupMockBrowser, resetMockBrowser } from './mock-browser.js';

setupMockBrowser();

const { getDefaultData } = await import('../js/seed.js');
const state = await import('../js/state.js');

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

describe('问题2：左右面板显示/隐藏', () => {

  describe('seed.js 包含 panelVisible 默认值', () => {
    const data = getDefaultData();

    test('ui.panelVisible 存在', () => {
      assert.ok(data.ui.panelVisible);
    });

    test('默认左栏可见', () => {
      assert.equal(data.ui.panelVisible.left, true);
    });

    test('默认右栏可见', () => {
      assert.equal(data.ui.panelVisible.right, true);
    });
  });

  describe('topbar.js 包含折叠按钮', () => {
    const js = readFileSync(join(ROOT, 'js', 'render', 'topbar.js'), 'utf-8');

    test('包含 toggle-left 按钮', () => {
      assert.match(js, /toggle-left/);
    });

    test('包含 toggle-right 按钮', () => {
      assert.match(js, /toggle-right/);
    });

    test('点击切换左栏可见性', () => {
      assert.match(js, /panelVisible\.left/);
    });

    test('点击切换右栏可见性', () => {
      assert.match(js, /panelVisible\.right/);
    });

    test('切换后调用 applyPanelVisibility', () => {
      assert.match(js, /applyPanelVisibility/);
    });

    test('切换后持久化保存', () => {
      assert.match(js, /persist\(\)/);
    });
  });

  describe('resizer.js 导出 applyPanelVisibility', () => {
    const js = readFileSync(join(ROOT, 'js', 'render', 'resizer.js'), 'utf-8');

    test('导出 applyPanelVisibility 函数', () => {
      assert.match(js, /export\s+function\s+applyPanelVisibility/);
    });

    test('根据 panelVisible 设置 display', () => {
      assert.match(js, /display.*none/);
    });

    test('动态调整 grid-template-columns', () => {
      assert.match(js, /gridTemplateColumns/);
    });

    test('四种组合都有处理（左显右显/左显右隐/左隐右显/全隐）', () => {
      assert.match(js, /leftVisible && rightVisible/);
      assert.match(js, /leftVisible && !rightVisible/);
      assert.match(js, /!leftVisible && rightVisible/);
    });

    test('initResizers 中调用 applyPanelVisibility', () => {
      assert.match(js, /initResizers[\s\S]*applyPanelVisibility/);
    });
  });

  describe('layout.css 包含折叠按钮样式', () => {
    const css = readFileSync(join(ROOT, 'css', 'layout.css'), 'utf-8');

    test('定义了 .topbar-toggle', () => {
      assert.match(css, /\.topbar-toggle/);
    });

    test('定义了 .topbar-right', () => {
      assert.match(css, /\.topbar-right/);
    });

    test('按钮有 hover 效果', () => {
      assert.match(css, /\.topbar-toggle:hover/);
    });
  });

  describe('持久化验证：折叠状态保存后不丢', () => {
    beforeEach(() => resetMockBrowser());

    test('隐藏左栏后重新加载仍为隐藏', () => {
      state.load();
      const data = state.getData();
      data.ui.panelVisible.left = false;
      state.persist();

      state.load();
      assert.equal(state.getData().ui.panelVisible.left, false);
    });

    test('隐藏右栏后重新加载仍为隐藏', () => {
      state.load();
      const data = state.getData();
      data.ui.panelVisible.right = false;
      state.persist();

      state.load();
      assert.equal(state.getData().ui.panelVisible.right, false);
    });

    test('默认状态两栏都可见', () => {
      resetMockBrowser();
      state.load();
      assert.equal(state.getData().ui.panelVisible.left, true);
      assert.equal(state.getData().ui.panelVisible.right, true);
    });
  });
});
