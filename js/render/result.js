// 右栏：结果卡片
import * as state from '../state.js';

export function renderEmpty() {
  const el = document.querySelector('[data-role="result"]');
  if (!el) return;
  el.innerHTML = `
    <div class="result-empty">
      <div class="empty-icon">🎯</div>
      <div class="empty-text">等待抽签...</div>
    </div>
  `;
}

export function showResult(winner) {
  const el = document.querySelector('[data-role="result"]');
  if (!el || !winner) return;

  const mod = state.currentModule();
  const modId = mod ? mod.id : 'food';
  const { item, category } = winner;

  // 根据模块生成文案
  let emoji, prefix;
  if (modId === 'food') { emoji = '🍜'; prefix = '今天就吃'; }
  else if (modId === 'place') { emoji = '🚶'; prefix = '周末就去'; }
  else if (modId === 'game') { emoji = '🎮'; prefix = '今晚就玩'; }
  else { emoji = '🎉'; prefix = '结果：'; }

  el.innerHTML = `
    <div class="result-card" style="border-left-color:${category.color};background:${category.color}15;">
      <div class="result-emoji">${emoji}</div>
      <div class="result-text">${prefix} <b>${item.name}</b>！</div>
      <div class="result-meta">分类：${category.name}</div>
      <div class="result-actions">
        <button class="btn btn-ghost btn-sm" data-role="redraw">🔄 再来一次</button>
      </div>
    </div>
  `;

  // 再来一次
  el.querySelector('[data-role="redraw"]')?.addEventListener('click', () => {
    const btn = document.querySelector('[data-role="draw-btn"]');
    if (btn && !btn.disabled) btn.click();
  });
}
