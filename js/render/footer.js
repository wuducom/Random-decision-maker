// 底栏：筛选下拉 + 统计标签 + 开始抽签按钮
import * as state from '../state.js';
import * as topbar from './topbar.js';
import { onDataChanged } from '../app.js';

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

  // 开始抽签按钮 — 交给 draw 模块处理
  const drawBtn = el.querySelector('[data-role="draw-btn"]');
  if (drawBtn && !drawBtn.disabled) {
    bindDrawButton(drawBtn);
  }

  // 监听模式切换事件
  document.addEventListener('mode-changed', () => {
    const newMode = state.getMode();
    const newPool = state.getCandidatePool();
    const btn = el.querySelector('[data-role="draw-btn"]');
    if (btn) {
      btn.innerHTML = '🎰 开始抽签';
      btn.classList.remove('stop-btn');
      btn.disabled = newPool.length === 0;
      if (!btn.disabled) bindDrawButton(btn);
    }
  }, { once: true });
}

let currentDrawHandler = null;

function bindDrawButton(btn) {
  // 移除旧绑定
  if (currentDrawHandler) {
    btn.removeEventListener('click', currentDrawHandler);
  }

  const mode = state.getMode();
  const candidates = state.getCandidatePool();

  if (mode === 'wheel') {
    import('../draw/wheel.js').then(m => {
      currentDrawHandler = () => m.startDrawWheel(candidates, onResult);
      btn.addEventListener('click', currentDrawHandler);
    });
  } else if (mode === 'dice') {
    import('../draw/dice.js').then(m => {
      currentDrawHandler = () => m.startDrawDice(candidates, onResult);
      btn.addEventListener('click', currentDrawHandler);
    });
  } else if (mode === 'scroll') {
    import('../draw/scroll.js').then(m => {
      let scrolling = false;
      currentDrawHandler = () => {
        if (!scrolling) {
          scrolling = true;
          m.startScrolling(candidates, () => { scrolling = false; }, onResult);
        } else {
          m.stopScrolling(candidates, (winner) => { scrolling = false; onResult(winner); });
        }
      };
      btn.addEventListener('click', currentDrawHandler);
    });
  }
}

function onResult(winner) {
  import('./result.js').then(m => m.showResult(winner));
}
