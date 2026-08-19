// 问题3 测试：模式切换时底部"当前模式"及时更新
import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { setupMockBrowser, resetMockBrowser } from './mock-browser.js';

setupMockBrowser();

const state = await import('../js/state.js');

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

describe('问题3：模式切换时底部及时更新', () => {

  describe('footer.js 修复验证', () => {
    const js = readFileSync(join(ROOT, 'js', 'render', 'footer.js'), 'utf-8');

    test('不再使用 { once: true }', () => {
      assert.ok(!js.includes('once: true'), '不应再有 once: true');
    });

    test('使用具名函数 onModeChanged 作为事件回调', () => {
      assert.match(js, /function\s+onModeChanged/);
    });

    test('注册前先移除旧监听器避免重复绑定', () => {
      assert.match(js, /removeEventListener.*mode-changed.*onModeChanged/);
      assert.match(js, /addEventListener.*mode-changed.*onModeChanged/);
    });

    test('onModeChanged 调用 renderFooter 做完整重渲染', () => {
      assert.match(js, /onModeChanged[\s\S]*renderFooter\(\)/);
    });
  });

  describe('stage.js 模式切换时派发事件', () => {
    const js = readFileSync(join(ROOT, 'js', 'render', 'stage.js'), 'utf-8');

    test('切换模式时派发 mode-changed 事件', () => {
      assert.match(js, /mode-changed/);
    });
  });

  describe('状态层：模式切换即时生效', () => {
    beforeEach(() => resetMockBrowser());

    test('setMode 后 getMode 立即返回新值', () => {
      state.load();
      assert.equal(state.getMode(), 'wheel');

      state.setMode('dice');
      assert.equal(state.getMode(), 'dice');

      state.setMode('scroll');
      assert.equal(state.getMode(), 'scroll');

      state.setMode('wheel');
      assert.equal(state.getMode(), 'wheel');
    });

    test('模式切换后持久化到 localStorage', () => {
      resetMockBrowser();
      state.load();
      state.setMode('dice');
      state.load(); // 重新加载
      assert.equal(state.getMode(), 'dice');
    });

    test('不同模块的模式独立保存', () => {
      resetMockBrowser();
      state.load();

      state.setCurrentModule('food');
      state.setMode('dice');
      assert.equal(state.getMode(), 'dice');

      state.setCurrentModule('place');
      assert.equal(state.getMode(), 'wheel'); // place 默认 wheel

      state.setCurrentModule('food');
      assert.equal(state.getMode(), 'dice'); // food 仍然是 dice
    });
  });
});
