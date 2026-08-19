// 底栏：筛选下拉 + 统计标签 + 开始抽签按钮
import * as state from '../state.js';
import * as topbar from './topbar.js';
import { onDataChanged } from '../app.js';
import * as wheel from '../draw/wheel.js';
import * as dice from '../draw/dice.js';
import * as scroll from '../draw/scroll.js';

// 滚动模式的状态需要在模块级保持，跨 renderFooter 不丢失
let scrollState = { scrolling: false };

export function renderFooter() {
  const el = document.querySelector('[data-role="footer"]');
  if (!el) return;
  const mod = state.currentModule();
  if (!mod) return;

  const cats = state.categoriesOfCurrentModule();
  const scope = state.getScope();
  const mode = state.getMode();
  const pool = state.getCandidatePool();
  const allItems = state.itemsOfCurrentModule();
  const skipped = allItems.filter(i => !i.active).length;

  const modeLabels = { wheel: '🎯 转盘', dice: '🎲 骰子', scroll: '📜 滚动' };

  el.innerHTML = `
    <div class="footer-left">
      <select class="select" data-role="scope-select">
        <option value="__all__" ${scope === '__all__' ? 'selected' : ''}>全部混合抽</option>
        ${cats.map(c => `<option value="${c.id}" ${scope === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
      </select>
    </div>
    <div class="footer-center">
      <span class="chip chip-primary">候选池 <b>${pool.length}</b> 个</span>
      <span class="chip chip-gray">跳过 <b>${skipped}</b> 个</span>
      <span class="chip chip-gray">当前模式：${modeLabels[mode] || mode}</span>
    </div>
    <div class="footer-right">
      <button class="btn btn-primary btn-lg draw-btn" data-role="draw-btn"
        ${pool.length === 0 ? 'disabled' : ''}
        title="${pool.length === 0 ? '候选池为空' : ''}">
        🎰 开始抽签
      </button>
    </div>
  `;

  // 筛选下拉
  el.querySelector('[data-role="scope-select"]')?.addEventListener('change', (e) => {
    state.setScope(e.target.value);
    topbar.flashSaved();
    onDataChanged();
  });

  // 开始抽签按钮 — 同步绑定（不再用动态 import）
  const drawBtn = el.querySelector('[data-role="draw-btn"]');
  if (drawBtn && !drawBtn.disabled) {
    bindDrawButton(drawBtn, mode, pool);
  }

  // 监听模式切换事件 — 完整重渲染底栏
  document.removeEventListener('mode-changed', onModeChanged);
  document.addEventListener('mode-changed', onModeChanged);
}

function onModeChanged() {
  // 切换模式时重置滚动状态
  scrollState.scrolling = false;
  renderFooter();
}

// 同步绑定抽签按钮（不再有竞态条件）
function bindDrawButton(btn, mode, candidates) {
  if (candidates.length === 0) return;

  btn.addEventListener('click', () => {
    // 每次点击都重新获取候选池（跳过/筛选可能已变化）
    const currentCandidates = state.getCandidatePool();
    if (currentCandidates.length === 0) return;

    if (mode === 'wheel') {
      wheel.startDrawWheel(currentCandidates, onResult);
    } else if (mode === 'dice') {
      dice.startDrawDice(currentCandidates, onResult);
    } else if (mode === 'scroll') {
      if (!scrollState.scrolling) {
        scrollState.scrolling = true;
        btn.innerHTML = '⏹ 停止';
        btn.classList.add('stop-btn');
        scroll.startScrolling(currentCandidates, null, (winner) => {
          scrollState.scrolling = false;
          btn.innerHTML = '🎰 开始抽签';
          btn.classList.remove('stop-btn');
          onResult(winner);
        });
      } else {
        scroll.stopScrolling(currentCandidates, (winner) => {
          scrollState.scrolling = false;
          btn.innerHTML = '🎰 开始抽签';
          btn.classList.remove('stop-btn');
          onResult(winner);
        });
      }
    }
  });
}

function onResult(winner) {
  import('./result.js').then(m => m.showResult(winner));
}
