// 步骤3-7 测试：UI 骨架 + 渲染模块 + CSS + DOM 结构
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

describe('步骤3：UI 骨架', () => {

  describe('CSS 文件全部存在且有内容', () => {
    const cssFiles = [
      'tokens.css', 'components.css', 'layout.css', 'sidebar.css',
      'panel-manage.css', 'stage.css', 'result.css', 'footer.css', 'modal.css'
    ];
    for (const f of cssFiles) {
      test(`css/${f} 存在且非空`, () => {
        const path = join(ROOT, 'css', f);
        assert.ok(existsSync(path), `文件应存在: css/${f}`);
        const content = readFileSync(path, 'utf-8');
        assert.ok(content.length > 50, `文件应有内容: css/${f}`);
      });
    }
  });

  describe('tokens.css 定义了关键 CSS 变量', () => {
    const content = readFileSync(join(ROOT, 'css', 'tokens.css'), 'utf-8');
    test('定义了 --primary', () => assert.match(content, /--primary\s*:/));
    test('定义了 --sidebar-w: 180px', () => assert.match(content, /--sidebar-w:\s*180px/));
    test('定义了 --topbar-h: 48px', () => assert.match(content, /--topbar-h:\s*48px/));
    test('定义了 --footer-h: 72px', () => assert.match(content, /--footer-h:\s*72px/));
    test('定义了 --min-w: 820px', () => assert.match(content, /--min-w:\s*820px/));
    test('定义了分类 6 色', () => {
      assert.match(content, /--c1\s*:/);
      assert.match(content, /--c6\s*:/);
    });
  });

  describe('layout.css 定义了四区域框架', () => {
    const content = readFileSync(join(ROOT, 'css', 'layout.css'), 'utf-8');
    test('定义了 .app-root grid', () => assert.match(content, /\.app-root/));
    test('定义了 .topbar', () => assert.match(content, /\.topbar/));
    test('定义了 .body-row', () => assert.match(content, /\.body-row/));
    test('定义了 .main 三栏 grid', () => assert.match(content, /\.main/));
    test('定义了 .footer', () => assert.match(content, /\.footer/));
    test('topbar 有 -webkit-app-region: drag', () => assert.match(content, /-webkit-app-region:\s*drag/));
  });

  describe('index.html 完整骨架', () => {
    const html = readFileSync(join(ROOT, 'index.html'), 'utf-8');

    test('引用了全部 9 个 CSS 文件', () => {
      const cssFiles = ['tokens', 'components', 'layout', 'sidebar', 'panel-manage', 'stage', 'result', 'footer', 'modal'];
      for (const f of cssFiles) {
        assert.match(html, new RegExp(`css/${f}\\.css`), `应引用 css/${f}.css`);
      }
    });

    test('引用了 app.js 作为 module', () => {
      assert.match(html, /type=["']module["'].*src=["']\.\/js\/app\.js["']/);
    });

    test('包含四区域 DOM 骨架', () => {
      assert.match(html, /data-role=["']topbar["']/);
      assert.match(html, /data-role=["']sidebar["']/);
      assert.match(html, /data-role=["']panel["']/);
      assert.match(html, /data-role=["']stage["']/);
      assert.match(html, /data-role=["']result["']/);
      assert.match(html, /data-role=["']footer["']/);
    });

    test('包含 modal-root 容器', () => {
      assert.match(html, /id=["']modal-root["']/);
    });

    test('包含 Service Worker 注册', () => {
      assert.match(html, /serviceWorker.*register/);
    });

    test('引用了 manifest', () => {
      assert.match(html, /rel=["']manifest["']/);
    });
  });
});

describe('步骤4-6：渲染模块', () => {

  describe('JS 渲染文件全部存在', () => {
    const jsFiles = [
      'js/app.js', 'js/render/topbar.js', 'js/render/sidebar.js',
      'js/render/panel.js', 'js/render/modal.js',
      'js/render/stage.js', 'js/render/footer.js', 'js/render/result.js'
    ];
    for (const f of jsFiles) {
      test(`${f} 存在且非空`, () => {
        const path = join(ROOT, f);
        assert.ok(existsSync(path), `文件应存在: ${f}`);
        const content = readFileSync(path, 'utf-8');
        assert.ok(content.length > 50, `文件应有内容: ${f}`);
      });
    }
  });

  describe('app.js 导出关键函数', () => {
    const content = readFileSync(join(ROOT, 'js/app.js'), 'utf-8');
    test('导出 renderAll', () => assert.match(content, /export.*function\s+renderAll|export\s*\{.*renderAll/));
    test('导出 onModuleChanged', () => assert.match(content, /onModuleChanged/));
    test('导出 onDataChanged', () => assert.match(content, /onDataChanged/));
    test('调用 state.load()', () => assert.match(content, /state\.load/));
  });

  describe('topbar.js 导出渲染和闪烁函数', () => {
    const content = readFileSync(join(ROOT, 'js/render/topbar.js'), 'utf-8');
    test('导出 renderTopbar', () => assert.match(content, /export.*function\s+renderTopbar|export\s*\{.*renderTopbar/));
    test('导出 flashSaved', () => assert.match(content, /export.*function\s+flashSaved|export\s*\{.*flashSaved/));
  });

  describe('sidebar.js 导出渲染函数', () => {
    const content = readFileSync(join(ROOT, 'js/render/sidebar.js'), 'utf-8');
    test('导出 renderSidebar', () => assert.match(content, /renderSidebar/));
    test('引用了 state 模块', () => assert.match(content, /import.*state/));
    test('引用了 onModuleChanged', () => assert.match(content, /onModuleChanged/));
  });

  describe('panel.js 包含分类和选项管理', () => {
    const content = readFileSync(join(ROOT, 'js/render/panel.js'), 'utf-8');
    test('导出 renderPanel', () => assert.match(content, /export.*function\s+renderPanel/));
    test('包含分类列表渲染', () => assert.match(content, /cat-list|cat-row/));
    test('包含选项列表渲染', () => assert.match(content, /item-list|item-row/));
    test('绑定跳过开关事件', () => assert.match(content, /toggle-active|toggleItemActive/));
    test('绑定编辑分类', () => assert.match(content, /edit-btn|addCategory|updateCategory/));
    test('绑定删除分类', () => assert.match(content, /del-btn|removeCategory/));
    test('绑定新增选项', () => assert.match(content, /add-item|addItem/));
    test('绑定编辑选项', () => assert.match(content, /updateItem/));
    test('绑定删除选项', () => assert.match(content, /removeItem/));
    test('使用 confirmDialog 做删除确认', () => assert.match(content, /confirmDialog/));
    test('使用 inputDialog 做新增/编辑', () => assert.match(content, /inputDialog/));
  });

  describe('modal.js 通用弹窗', () => {
    const content = readFileSync(join(ROOT, 'js/render/modal.js'), 'utf-8');
    test('导出 openModal', () => assert.match(content, /export.*function\s+openModal/));
    test('导出 confirmDialog', () => assert.match(content, /export.*function\s+confirmDialog/));
    test('导出 inputDialog', () => assert.match(content, /export.*function\s+inputDialog/));
    test('支持 palette6 颜色选择', () => assert.match(content, /palette6/));
    test('支持 checkbox 字段', () => assert.match(content, /checkbox/));
    test('支持 select 字段', () => assert.match(content, /select/));
  });

  describe('stage.js 模式 Tab', () => {
    const content = readFileSync(join(ROOT, 'js/render/stage.js'), 'utf-8');
    test('导出 renderStage', () => assert.match(content, /export.*function\s+renderStage/));
    test('导出 getCurrentMode', () => assert.match(content, /export.*function\s+getCurrentMode/));
    test('导出 setDrawBtnText', () => assert.match(content, /export.*function\s+setDrawBtnText/));
    test('包含三个模式 Tab', () => {
      assert.match(content, /wheel/);
      assert.match(content, /dice/);
      assert.match(content, /scroll/);
    });
    test('动态 import draw 模块', () => {
      assert.match(content, /import.*draw\/wheel/);
      assert.match(content, /import.*draw\/dice/);
      assert.match(content, /import.*draw\/scroll/);
    });
  });

  describe('footer.js 底栏', () => {
    const content = readFileSync(join(ROOT, 'js/render/footer.js'), 'utf-8');
    test('导出 renderFooter', () => assert.match(content, /export.*function\s+renderFooter/));
    test('包含筛选下拉', () => assert.match(content, /scope-select/));
    test('包含候选池统计', () => assert.match(content, /候选池/));
    test('包含跳过统计', () => assert.match(content, /跳过/));
    test('包含当前模式显示', () => assert.match(content, /当前模式/));
    test('包含开始抽签按钮', () => assert.match(content, /draw-btn/));
    test('scope 下拉选项包含全部混合抽', () => assert.match(content, /__all__|全部混合抽/));
  });

  describe('result.js 结果卡', () => {
    const content = readFileSync(join(ROOT, 'js/render/result.js'), 'utf-8');
    test('导出 renderEmpty', () => assert.match(content, /export.*function\s+renderEmpty/));
    test('导出 showResult', () => assert.match(content, /export.*function\s+showResult/));
    test('food 模块文案为"今天就吃"', () => assert.match(content, /今天就吃/));
    test('place 模块文案为"周末就去"', () => assert.match(content, /周末就去/));
    test('game 模块文案为"今晚就玩"', () => assert.match(content, /今晚就玩/));
    test('包含再来一次按钮', () => assert.match(content, /redraw|再来一次/));
  });
});

describe('步骤7：三种抽签模式 draw 模块', () => {

  describe('wheel.js 转盘', () => {
    const content = readFileSync(join(ROOT, 'js/draw/wheel.js'), 'utf-8');
    test('文件存在且非空', () => {
      assert.ok(content.length > 100);
    });
    test('导出 renderWheelStage', () => assert.match(content, /export.*function\s+renderWheelStage/));
    test('导出 startDrawWheel', () => assert.match(content, /export.*function\s+startDrawWheel/));
    test('使用 SVG 生成扇形', () => assert.match(content, /svg|SVG|path/));
    test('有旋转动画逻辑', () => assert.match(content, /transform|rotate|transition/));
    test('使用 Math.random 等概率选取', () => assert.match(content, /Math\.random/));
  });

  describe('dice.js 骰子', () => {
    const content = readFileSync(join(ROOT, 'js/draw/dice.js'), 'utf-8');
    test('文件存在且非空', () => {
      assert.ok(content.length > 100);
    });
    test('导出 renderDiceStage', () => assert.match(content, /export.*function\s+renderDiceStage/));
    test('导出 startDrawDice', () => assert.match(content, /export.*function\s+startDrawDice/));
    test('有抖动动画', () => assert.match(content, /shake/));
    test('有名称闪烁', () => assert.match(content, /flash/));
    test('使用 Math.random 等概率选取', () => assert.match(content, /Math\.random/));
  });

  describe('scroll.js 滚动', () => {
    const content = readFileSync(join(ROOT, 'js/draw/scroll.js'), 'utf-8');
    test('文件存在且非空', () => {
      assert.ok(content.length > 100);
    });
    test('导出 renderScrollStage', () => assert.match(content, /export.*function\s+renderScrollStage/));
    test('导出 startScrolling', () => assert.match(content, /export.*function\s+startScrolling/));
    test('导出 stopScrolling', () => assert.match(content, /export.*function\s+stopScrolling/));
    test('使用 requestAnimationFrame', () => assert.match(content, /requestAnimationFrame/));
    test('有无缝回卷逻辑', () => assert.match(content, /singleHeight|回卷/));
    test('有停止后对齐行逻辑', () => assert.match(content, /targetYOffset|对齐/));
  });
});
