// 问题1 测试：面板宽度可调节
import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { setupMockBrowser, resetMockBrowser } from './mock-browser.js';

setupMockBrowser();

const { getDefaultData } = await import('../js/seed.js');
const state = await import('../js/state.js');
const storage = await import('../js/storage.js');

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

describe('问题1：面板宽度可调节', () => {

  describe('seed.js 包含 panelWidths 默认值', () => {
    const data = getDefaultData();

    test('ui.panelWidths 存在', () => {
      assert.ok(data.ui.panelWidths, '应有 panelWidths 字段');
    });

    test('默认左栏宽度 300px', () => {
      assert.equal(data.ui.panelWidths.left, 300);
    });

    test('默认右栏宽度 280px', () => {
      assert.equal(data.ui.panelWidths.right, 280);
    });
  });

  describe('layout.css 包含可调宽度 CSS', () => {
    const css = readFileSync(join(ROOT, 'css', 'layout.css'), 'utf-8');

    test('使用 --panel-left-w CSS 变量', () => {
      assert.match(css, /--panel-left-w/);
    });

    test('使用 --panel-right-w CSS 变量', () => {
      assert.match(css, /--panel-right-w/);
    });

    test('grid-template-columns 包含 5 列（3 栏 + 2 分割条）', () => {
      assert.match(css, /grid-template-columns:\s*var\(--panel-left-w/);
      assert.match(css, /5px/);
    });

    test('定义了 .resizer 样式', () => {
      assert.match(css, /\.resizer/);
      assert.match(css, /col-resize/);
    });

    test('resizer 有 hover 高亮效果', () => {
      assert.match(css, /\.resizer:hover/);
    });
  });

  describe('index.html 包含分割条 DOM', () => {
    const html = readFileSync(join(ROOT, 'index.html'), 'utf-8');

    test('包含左分割条', () => {
      assert.match(html, /data-role=["']resizer-left["']/);
    });

    test('包含右分割条', () => {
      assert.match(html, /data-role=["']resizer-right["']/);
    });
  });

  describe('resizer.js 拖拽逻辑', () => {
    const js = readFileSync(join(ROOT, 'js', 'render', 'resizer.js'), 'utf-8');

    test('文件存在', () => {
      assert.ok(existsSync(join(ROOT, 'js', 'render', 'resizer.js')));
    });

    test('导出 initResizers 函数', () => {
      assert.match(js, /export\s+function\s+initResizers/);
    });

    test('定义了最小/最大宽度限制', () => {
      assert.match(js, /MIN_LEFT/);
      assert.match(js, /MAX_LEFT/);
      assert.match(js, /MIN_RIGHT/);
      assert.match(js, /MAX_RIGHT/);
    });

    test('使用 mousedown 启动拖拽', () => {
      assert.match(js, /mousedown/);
    });

    test('拖拽中使用 mousemove 更新宽度', () => {
      assert.match(js, /mousemove/);
    });

    test('松开时 mouseup 保存到 localStorage', () => {
      assert.match(js, /mouseup/);
      assert.match(js, /persist\(\)/);
    });

    test('从 localStorage 读取并应用保存的宽度', () => {
      assert.match(js, /applyWidths/);
      assert.match(js, /setProperty.*--panel/);
    });
  });

  describe('app.js 引入 resizer', () => {
    const js = readFileSync(join(ROOT, 'js', 'app.js'), 'utf-8');

    test('import initResizers', () => {
      assert.match(js, /import.*initResizers.*resizer\.js/);
    });

    test('renderAll 中调用 initResizers', () => {
      assert.match(js, /initResizers\(\)/);
    });
  });

  describe('service-worker.js 包含 resizer.js', () => {
    const sw = readFileSync(join(ROOT, 'service-worker.js'), 'utf-8');
    test('PRECACHE_URLS 包含 resizer.js', () => {
      assert.match(sw, /resizer\.js/);
    });
  });

  describe('持久化验证：面板宽度保存后不丢', () => {

    beforeEach(() => resetMockBrowser());

    test('修改宽度后 persist 保存到 localStorage', () => {
      state.load();
      const data = state.getData();
      data.ui.panelWidths.left = 400;
      data.ui.panelWidths.right = 200;
      state.persist();

      // 重新加载
      state.load();
      const reloaded = state.getData();
      assert.equal(reloaded.ui.panelWidths.left, 400);
      assert.equal(reloaded.ui.panelWidths.right, 200);
    });

    test('默认宽度在新数据中正确初始化', () => {
      resetMockBrowser();
      state.load();
      assert.equal(state.getData().ui.panelWidths.left, 300);
      assert.equal(state.getData().ui.panelWidths.right, 280);
    });
  });
});
