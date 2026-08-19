// 随机抉择器 — 应用入口
import * as state from './state.js';
import * as topbar from './render/topbar.js';
import * as sidebar from './render/sidebar.js';
import * as panel from './render/panel.js';
import * as stage from './render/stage.js';
import * as footer from './render/footer.js';
import * as result from './render/result.js';
import { initResizers } from './render/resizer.js';

// 渲染所有区域
export function renderAll() {
  topbar.renderTopbar();
  sidebar.renderSidebar();
  panel.renderPanel();
  stage.renderStage();
  footer.renderFooter();
  result.renderEmpty();
  initResizers();
}

// 切换模块时重渲染
export function onModuleChanged() {
  sidebar.renderSidebar();
  panel.renderPanel();
  stage.renderStage();
  footer.renderFooter();
  result.renderEmpty();
}

// 数据变更后重渲染
export function onDataChanged() {
  panel.renderPanel();
  stage.renderStage();
  footer.renderFooter();
  topbar.flashSaved();
}

// 启动
(async function main() {
  await state.load();
  renderAll();
  console.log('随机抉择器已启动');
})();
