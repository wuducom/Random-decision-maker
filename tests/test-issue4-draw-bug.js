// 问题4 测试：抽签按钮失灵修复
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

describe('问题4：抽签按钮失灵修复', () => {

  describe('footer.js 不再使用动态 import 绑定', () => {
    const js = readFileSync(join(ROOT, 'js', 'render', 'footer.js'), 'utf-8');

    test('使用静态 import 导入 draw 模块', () => {
      assert.match(js, /import\s+\*\s+as\s+wheel\s+from/);
      assert.match(js, /import\s+\*\s+as\s+dice\s+from/);
      assert.match(js, /import\s+\*\s+as\s+scroll\s+from/);
    });

    test('bindDrawButton 是同步函数（不再用 .then）', () => {
      assert.match(js, /function\s+bindDrawButton/);
      // 不应在 bindDrawButton 内部使用 import().then
      const bindSection = js.match(/function\s+bindDrawButton[\s\S]*?^}/m);
      if (bindSection) {
        assert.ok(!bindSection[0].includes('import('), 'bindDrawButton 不应使用动态 import');
        assert.ok(!bindSection[0].includes('.then('), 'bindDrawButton 不应使用 .then()');
      }
    });

    test('点击时重新获取候选池（不缓存旧数据）', () => {
      assert.match(js, /getCandidatePool\(\)/);
    });

    test('不再使用 currentDrawHandler 变量', () => {
      assert.ok(!js.includes('currentDrawHandler'), '不应再有 currentDrawHandler');
    });

    test('scrollState 在模块级管理（跨渲染不丢失）', () => {
      assert.match(js, /scrollState/);
    });

    test('切换模式时重置 scrollState', () => {
      assert.match(js, /onModeChanged[\s\S]*scrollState\.scrolling\s*=\s*false/);
    });
  });

  describe('scroll.js 清理与按钮管理', () => {
    const js = readFileSync(join(ROOT, 'js', 'draw', 'scroll.js'), 'utf-8');

    test('导出 cleanupScroll 函数', () => {
      assert.match(js, /export\s+function\s+cleanupScroll/);
    });

    test('cleanupScroll 取消 RAF', () => {
      assert.match(js, /cleanupScroll[\s\S]*cancelAnimationFrame/);
    });

    test('renderScrollStage 调用 cleanupScroll', () => {
      assert.match(js, /renderScrollStage[\s\S]*cleanupScroll/);
    });

    test('不再 import stage.js（不再管理按钮文案）', () => {
      assert.ok(!js.includes("from '../render/stage.js'"), '不应再依赖 stage.js');
    });

    test('不再调用 setDrawBtnText', () => {
      assert.ok(!js.includes('setDrawBtnText'), '不应再调用 setDrawBtnText');
    });

    test('stopScrolling 正确清理 rafId', () => {
      assert.match(js, /stopScrolling[\s\S]*cancelAnimationFrame/);
      assert.match(js, /state\.rafId\s*=\s*null/);
    });
  });

  describe('stage.js 切换模式时清理 scroll', () => {
    const js = readFileSync(join(ROOT, 'js', 'render', 'stage.js'), 'utf-8');

    test('切换前调用 cleanupScroll', () => {
      assert.match(js, /cleanupScroll/);
    });

    test('仅从 scroll 模式切出时清理', () => {
      assert.match(js, /mode\s*===\s*['"]scroll['"]/);
    });
  });

  describe('状态层：重复抽签不会卡死', () => {
    beforeEach(() => resetMockBrowser());

    test('连续获取候选池结果一致', () => {
      state.load();
      const pool1 = state.getCandidatePool();
      const pool2 = state.getCandidatePool();
      assert.equal(pool1.length, pool2.length);
    });

    test('切换模块后候选池更新', () => {
      state.load();
      const pool1 = state.getCandidatePool();
      state.setCurrentModule('game');
      const pool2 = state.getCandidatePool();
      // 不同模块候选池数量可能不同
      assert.ok(pool1.length > 0);
      assert.ok(pool2.length > 0);
    });

    test('快速切换模式三次后 getMode 正确', () => {
      state.load();
      state.setMode('dice');
      assert.equal(state.getMode(), 'dice');
      state.setMode('scroll');
      assert.equal(state.getMode(), 'scroll');
      state.setMode('wheel');
      assert.equal(state.getMode(), 'wheel');
    });

    test('切换模块再切回，模式保持', () => {
      resetMockBrowser();
      state.load();
      state.setCurrentModule('food');
      state.setMode('dice');
      state.setCurrentModule('place');
      state.setCurrentModule('food');
      assert.equal(state.getMode(), 'dice');
    });
  });
});
