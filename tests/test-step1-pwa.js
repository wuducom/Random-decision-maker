// 步骤1 测试：PWA 三件套验证
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

describe('步骤1：PWA 三件套', () => {

  describe('manifest.webmanifest', () => {
    const manifestPath = join(ROOT, 'manifest.webmanifest');
    let manifest;

    test('文件存在且是有效 JSON', () => {
      const content = readFileSync(manifestPath, 'utf-8');
      manifest = JSON.parse(content);
    });

    test('name 为"随机抉择器"', () => {
      assert.equal(manifest.name, '随机抉择器');
    });

    test('short_name 为"随机抉择器"', () => {
      assert.equal(manifest.short_name, '随机抉择器');
    });

    test('start_url 为 "./"', () => {
      assert.equal(manifest.start_url, './');
    });

    test('display 为 "standalone"', () => {
      assert.equal(manifest.display, 'standalone');
    });

    test('theme_color 为 "#7c3aed"', () => {
      assert.equal(manifest.theme_color, '#7c3aed');
    });

    test('background_color 为 "#ffffff"', () => {
      assert.equal(manifest.background_color, '#ffffff');
    });

    test('icons 数组包含 192 和 512 两种尺寸', () => {
      assert.ok(Array.isArray(manifest.icons));
      assert.ok(manifest.icons.length >= 2);
      const sizes = manifest.icons.map(i => i.sizes);
      assert.ok(sizes.includes('192x192'), '应有 192x192 图标');
      assert.ok(sizes.includes('512x512'), '应有 512x512 图标');
    });

    test('每个 icon 都有 src/type/purpose', () => {
      for (const icon of manifest.icons) {
        assert.ok(icon.src, 'icon 应有 src');
        assert.ok(icon.type, 'icon 应有 type');
        assert.equal(icon.purpose, 'any maskable');
      }
    });

    test('icon 引用的文件实际存在', () => {
      for (const icon of manifest.icons) {
        const iconPath = join(ROOT, icon.src.replace('./', ''));
        assert.ok(existsSync(iconPath), `图标文件应存在: ${icon.src}`);
      }
    });
  });

  describe('service-worker.js', () => {
    const swPath = join(ROOT, 'service-worker.js');
    let swContent;

    test('文件存在', () => {
      swContent = readFileSync(swPath, 'utf-8');
    });

    test('定义了 CACHE_VERSION 常量', () => {
      assert.match(swContent, /const\s+CACHE_VERSION\s*=/);
    });

    test('定义了 PRECACHE_URLS 数组', () => {
      assert.match(swContent, /const\s+PRECACHE_URLS\s*=/);
    });

    test('注册了 install 事件监听', () => {
      assert.match(swContent, /self\.addEventListener\s*\(\s*['"]install['"]/);
    });

    test('注册了 activate 事件监听', () => {
      assert.match(swContent, /self\.addEventListener\s*\(\s*['"]activate['"]/);
    });

    test('注册了 fetch 事件监听', () => {
      assert.match(swContent, /self\.addEventListener\s*\(\s*['"]fetch['"]/);
    });

    test('install 中调用 caches.open 和 addAll', () => {
      assert.match(swContent, /caches\.open/);
      assert.match(swContent, /addAll/);
    });

    test('activate 中清理旧缓存', () => {
      assert.match(swContent, /caches\.keys/);
      assert.match(swContent, /caches\.delete/);
    });

    test('PRECACHE_URLS 包含 index.html 和 manifest', () => {
      assert.match(swContent, /'\.\/index\.html'/);
      assert.match(swContent, /'\.\/manifest\.webmanifest'/);
    });
  });

  describe('index.html', () => {
    const htmlPath = join(ROOT, 'index.html');
    let htmlContent;

    test('文件存在', () => {
      htmlContent = readFileSync(htmlPath, 'utf-8');
    });

    test('引用了 manifest.webmanifest', () => {
      assert.match(htmlContent, /rel=["']manifest["']\s+href=["']\.\/manifest\.webmanifest["']/);
    });

    test('设置了 theme-color meta', () => {
      assert.match(htmlContent, /name=["']theme-color["']\s+content=["']#7c3aed["']/);
    });

    test('包含 Service Worker 注册脚本', () => {
      assert.match(htmlContent, /serviceWorker.*register|navigator\.serviceWorker\.register/);
    });

    test('包含 file:// 协议检测警告', () => {
      assert.match(htmlContent, /file:/);
    });

    test('lang 属性为 zh-CN', () => {
      assert.match(htmlContent, /<html[^>]*lang=["']zh-CN["']/);
    });
  });

  describe('启动本地服务.bat', () => {
    const batPath = join(ROOT, '启动本地服务.bat');
    let batContent;

    test('文件存在', () => {
      batContent = readFileSync(batPath, 'utf-8');
    });

    test('使用 python http.server', () => {
      assert.match(batContent, /http\.server/);
    });

    test('绑定 127.0.0.1', () => {
      assert.match(batContent, /127\.0\.0\.1/);
    });

    test('有 Python 缺失检测逻辑', () => {
      assert.match(batContent, /where\s+python|python\.org/i);
    });
  });
});
