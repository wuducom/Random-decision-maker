// 步骤12 测试：Service Worker 一致性 + 全量集成验证
import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { setupMockBrowser, resetMockBrowser } from './mock-browser.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

describe('步骤12：Service Worker 一致性', () => {

  describe('PRECACHE_URLS 与实际文件匹配', () => {
    const swContent = readFileSync(join(ROOT, 'service-worker.js'), 'utf-8');

    // 提取 PRECACHE_URLS 中的路径
    const matches = [...swContent.matchAll(/'(\.\/[^']+)'/g)];
    const precachedPaths = matches.map(m => m[1]);

    test('PRECACHE_URLS 非空', () => {
      assert.ok(precachedPaths.length > 10, `应有至少 10 个预缓存路径，实际 ${precachedPaths.length}`);
    });

    test('每个 PRECACHE_URLS 引用的文件都存在', () => {
      const missing = [];
      for (const p of precachedPaths) {
        const fsPath = join(ROOT, p.replace('./', ''));
        if (!existsSync(fsPath)) {
          missing.push(p);
        }
      }
      assert.equal(missing.length, 0, `以下文件不存在: ${missing.join(', ')}`);
    });

    test('所有 CSS 文件都在 PRECACHE_URLS 中', () => {
      const cssDir = join(ROOT, 'css');
      const cssFiles = readdirSync(cssDir).filter(f => f.endsWith('.css'));
      for (const f of cssFiles) {
        const url = `./css/${f}`;
        assert.ok(precachedPaths.includes(url), `PRECACHE_URLS 应包含 ${url}`);
      }
    });

    test('所有 JS 文件都在 PRECACHE_URLS 中', () => {
      // 检查 js/ 和 js/render/ 和 js/draw/
      const jsFiles = [];
      function collectJs(dir, prefix) {
        const entries = readdirSync(dir);
        for (const entry of entries) {
          const full = join(dir, entry);
          if (statSync(full).isDirectory()) {
            collectJs(full, prefix + entry + '/');
          } else if (entry.endsWith('.js')) {
            jsFiles.push(prefix + entry);
          }
        }
      }
      collectJs(join(ROOT, 'js'), './js/');
      for (const f of jsFiles) {
        assert.ok(precachedPaths.includes(f), `PRECACHE_URLS 应包含 ${f}`);
      }
    });

    test('图标文件在 PRECACHE_URLS 中', () => {
      assert.ok(precachedPaths.includes('./assets/icon-192.jpg'));
      assert.ok(precachedPaths.includes('./assets/icon-512.jpg'));
    });

    test('index.html 在 PRECACHE_URLS 中', () => {
      assert.ok(precachedPaths.includes('./index.html'));
    });

    test('manifest.webmanifest 在 PRECACHE_URLS 中', () => {
      assert.ok(precachedPaths.includes('./manifest.webmanifest'));
    });
  });

  describe('CACHE_VERSION 已设置', () => {
    const swContent = readFileSync(join(ROOT, 'service-worker.js'), 'utf-8');
    test('CACHE_VERSION 不为空', () => {
      const match = swContent.match(/const\s+CACHE_VERSION\s*=\s*['"]([^'"]+)['"]/);
      assert.ok(match, '应定义 CACHE_VERSION');
      assert.ok(match[1].length > 5, 'CACHE_VERSION 应有意义');
    });
  });
});

describe('步骤12：manifest 与实际文件一致', () => {
  const manifest = JSON.parse(readFileSync(join(ROOT, 'manifest.webmanifest'), 'utf-8'));

  test('所有 icon 引用的文件存在', () => {
    for (const icon of manifest.icons) {
      const path = join(ROOT, icon.src.replace('./', ''));
      assert.ok(existsSync(path), `图标文件应存在: ${icon.src}`);
    }
  });

  test('start_url 为 "./"', () => {
    assert.equal(manifest.start_url, './');
  });

  test('display 为 "standalone"', () => {
    assert.equal(manifest.display, 'standalone');
  });
});

describe('步骤12：项目文件完整性', () => {

  test('所有必需文件存在', () => {
    const required = [
      'index.html', 'manifest.webmanifest', 'service-worker.js', '启动本地服务.bat',
      'assets/icon-192.jpg', 'assets/icon-512.jpg',
      'css/tokens.css', 'css/components.css', 'css/layout.css', 'css/sidebar.css',
      'css/panel-manage.css', 'css/stage.css', 'css/result.css', 'css/footer.css', 'css/modal.css',
      'js/app.js', 'js/seed.js', 'js/storage.js', 'js/state.js',
      'js/render/topbar.js', 'js/render/sidebar.js', 'js/render/panel.js',
      'js/render/modal.js', 'js/render/stage.js', 'js/render/footer.js', 'js/render/result.js',
      'js/draw/wheel.js', 'js/draw/dice.js', 'js/draw/scroll.js'
    ];
    const missing = required.filter(f => !existsSync(join(ROOT, f)));
    assert.equal(missing.length, 0, `以下文件缺失: ${missing.join(', ')}`);
  });

  test('没有残留的 Electron 文件', () => {
    assert.ok(!existsSync(join(ROOT, 'package.json')), '不应有 package.json');
    assert.ok(!existsSync(join(ROOT, 'electron-builder.yml')), '不应有 electron-builder.yml');
    assert.ok(!existsSync(join(ROOT, 'electron')), '不应有 electron/ 目录');
    assert.ok(!existsSync(join(ROOT, 'src')), '不应有 src/ 目录');
  });
});

describe('步骤12：集成测试 — 数据流完整性', () => {
  setupMockBrowser();

  beforeEach(() => resetMockBrowser());

  test('完整流程：加载 → 切模块 → 筛选 → 跳过 → 候选池正确', async () => {
    const state = await import('../js/state.js');
    const storage = await import('../js/storage.js');

    state.load();

    // 1. 默认 food 模块，全部混合
    assert.equal(state.getCandidatePool().length, 30);

    // 2. 切到 place 模块
    state.setCurrentModule('place');
    assert.equal(state.getCandidatePool().length, 28);

    // 3. 切到 game 模块
    state.setCurrentModule('game');
    assert.equal(state.getCandidatePool().length, 28);

    // 4. 切回 food，筛选川菜
    state.setCurrentModule('food');
    state.setScope('food-sichuan');
    assert.equal(state.getCandidatePool().length, 6);

    // 5. 跳过麻婆豆腐
    state.setData(storage.toggleItemActive('food', 'food-i001'));
    state.persist();
    assert.equal(state.getCandidatePool().length, 5);

    // 6. 切回全部混合
    state.setScope('__all__');
    assert.equal(state.getCandidatePool().length, 29);

    // 7. 切到骰子模式
    state.setMode('dice');
    assert.equal(state.getMode(), 'dice');

    // 8. 切到滚动模式
    state.setMode('scroll');
    assert.equal(state.getMode(), 'scroll');

    // 9. 切回转盘
    state.setMode('wheel');
    assert.equal(state.getMode(), 'wheel');
  });

  test('完整流程：增删改分类和选项', async () => {
    const state = await import('../js/state.js');
    const storage = await import('../js/storage.js');

    state.load();

    // 新增分类
    const newCatId = storage.uuid();
    state.setData(storage.addCategory('food', { id: newCatId, name: '🥗 轻食', color: '#22c55e' }));
    state.persist();
    assert.equal(state.categoriesOfModule('food').length, 8);

    // 新增选项到新分类
    state.setData(storage.addItem('food', { id: storage.uuid(), categoryId: newCatId, name: '沙拉', active: true }));
    state.persist();

    // 筛选新分类
    state.setScope(newCatId);
    assert.equal(state.getCandidatePool().length, 1);
    assert.equal(state.getCandidatePool()[0].item.name, '沙拉');

    // 删除分类（应同时删除选项）
    state.setScope('__all__');
    state.setData(storage.removeCategory('food', newCatId));
    state.persist();
    assert.equal(state.categoriesOfModule('food').length, 7);
    // 沙拉应该不存在了
    const items = state.itemsOfModule('food');
    assert.ok(!items.find(i => i.name === '沙拉'), '删除分类后其选项也应删除');
  });

  test('持久化：保存后重新加载数据一致', async () => {
    const state = await import('../js/state.js');
    const storage = await import('../js/storage.js');

    state.load();
    state.setCurrentModule('game');
    state.setMode('dice');
    state.setScope('game-rpg');
    state.setData(storage.toggleItemActive('game', 'game-i001'));
    state.persist();

    // 重新加载
    state.load();

    assert.equal(state.currentModuleId(), 'game');
    assert.equal(state.getMode(), 'dice');
    assert.equal(state.getScope(), 'game-rpg');
    // 塞尔达被跳过
    const pool = state.getCandidatePool();
    assert.equal(pool.length, 4); // RPG 原有 5 个，关掉 1 个
    assert.ok(!pool.find(p => p.item.name === '塞尔达'));
  });

  test('损坏恢复：JSON 损坏后自动恢复默认', async () => {
    const state = await import('../js/state.js');
    state.load();
    // 正常加载
    assert.equal(state.currentModuleId(), 'food');

    // 写入损坏数据
    localStorage.setItem('random-chooser-data:v1', 'corrupted{json');
    // 重新加载
    state.load();
    // 应恢复默认
    assert.equal(state.currentModuleId(), 'food');
    assert.equal(state.categoriesOfCurrentModule().length, 7);
  });
});
