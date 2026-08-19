// 中栏：模式 Tab + 舞台渲染
import * as state from '../state.js';
import * as topbar from './topbar.js';
import { onDataChanged } from '../app.js';

let drawBtnHandler = null; // 当前绑定到 draw-btn 的事件处理器

export function renderStage() {
  const el = document.querySelector('[data-role="stage"]');
  if (!el) return;
  const mode = state.getMode();
  const candidates = state.getCandidatePool();

  el.innerHTML = `
    <div class="stage-tabs">
      <button class="tab ${mode === 'wheel' ? 'tab-active' : ''}" data-mode="wheel">🎯 转盘</button>
      <button class="tab ${mode === 'dice' ? 'tab-active' : ''}" data-mode="dice">🎲 骰子</button>
      <button class="tab ${mode === 'scroll' ? 'tab-active' : ''}" data-mode="scroll">📜 滚动</button>
    </div>
    <div class="stage-body" data-role="stage-body"></div>
  `;

  // 绑定 Tab 切换
  el.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const m = tab.dataset.mode;
      if (m === mode) return;
      // 切换前清理 scroll 模式的 RAF
      if (mode === 'scroll') {
        import('../draw/scroll.js').then(s => s.cleanupScroll());
      }
      state.setMode(m);
      topbar.flashSaved();
      renderStage();
      // 刷新底栏模式显示
      document.dispatchEvent(new CustomEvent('mode-changed'));
    });
  });

  // 渲染舞台内容（由 draw 模块负责）
  renderStageBody(mode, candidates);
}

function renderStageBody(mode, candidates) {
  const bodyEl = document.querySelector('[data-role="stage-body"]');
  if (!bodyEl) return;

  if (candidates.length === 0) {
    bodyEl.innerHTML = '<div class="empty-pool">当前候选池为空<br>请添加选项或调整筛选/跳过开关</div>';
    return;
  }

  // 动态 import 对应的 draw 模块
  switch (mode) {
    case 'wheel':
      import('../draw/wheel.js').then(m => m.renderWheelStage(candidates));
      break;
    case 'dice':
      import('../draw/dice.js').then(m => m.renderDiceStage(candidates));
      break;
    case 'scroll':
      import('../draw/scroll.js').then(m => m.renderScrollStage(candidates));
      break;
  }
}

// 获取当前模式（供 footer 调用）
export function getCurrentMode() {
  return state.getMode();
}

// 获取开始抽签按钮元素（供 draw 模块绑定）
export function getDrawBtn() {
  return document.querySelector('[data-role="draw-btn"]');
}

// 设置按钮文案
export function setDrawBtnText(text, isStop) {
  const btn = getDrawBtn();
  if (!btn) return;
  btn.innerHTML = text;
  btn.classList.toggle('stop-btn', !!isStop);
}
