// 📜 滚动抽签模式：无缝 RAF 滚动 + 手动停止 + 红框命中
import * as stage from '../render/stage.js';

const ROW_HEIGHT = 50;
const REPEAT_COUNT = 5; // 重复份数，保证无缝
let state = {
  running: false,
  rafId: null,
  yOffset: 0,
  speed: 3.2
};

export function renderScrollStage(candidates) {
  const bodyEl = document.querySelector('[data-role="stage-body"]');
  if (!bodyEl) return;
  const N = candidates.length;
  if (N === 0) return;

  // 生成重复 5 份的列表
  let rowsHtml = '';
  for (let copy = 0; copy < REPEAT_COUNT; copy++) {
    for (let i = 0; i < N; i++) {
      rowsHtml += `<div class="scroll-row" data-copy="${copy}" data-idx="${i}">${candidates[i].item.name}</div>`;
    }
  }

  bodyEl.innerHTML = `
    <div class="scroll-wrap" data-role="scroll-wrap">
      <div class="scroll-mask"></div>
      <div class="scroll-frame"></div>
      <div class="scroll-list" data-role="scroll-list">${rowsHtml}</div>
    </div>
  `;

  // 重置状态
  state.running = false;
  state.yOffset = 0;
  state.rafId = null;
  const listEl = bodyEl.querySelector('[data-role="scroll-list"]');
  if (listEl) listEl.style.transform = 'translateY(0px)';
}

export function startScrolling(candidates, onStart, onResult) {
  const listEl = document.querySelector('[data-role="scroll-list"]');
  if (!listEl || candidates.length === 0) return;

  // 如果已经在跑，不重复启动
  if (state.running) return;

  state.running = true;
  state.yOffset = 0;
  state.speed = 3.2;

  // 按钮变停止
  stage.setDrawBtnText('⏹ 停止', true);

  if (onStart) onStart();

  const singleHeight = candidates.length * ROW_HEIGHT;

  function animate() {
    if (!state.running) return;
    state.yOffset += state.speed;
    // 无缝回卷
    if (state.yOffset >= singleHeight) {
      state.yOffset -= singleHeight;
    }
    listEl.style.transform = `translateY(${-state.yOffset}px)`;
    state.rafId = requestAnimationFrame(animate);
  }
  state.rafId = requestAnimationFrame(animate);
}

export function stopScrolling(candidates, onResult) {
  if (!state.running) return;
  state.running = false;
  if (state.rafId) cancelAnimationFrame(state.rafId);

  const listEl = document.querySelector('[data-role="scroll-list"]');
  if (!listEl || candidates.length === 0) return;

  const N = candidates.length;
  const singleHeight = N * ROW_HEIGHT;

  // 红框中心 = 容器高度的一半 = 150px
  // 当前 yOffset 表示列表上移了多少 px
  // 红框中心对应的行 = floor((yOffset + 150) / ROW_HEIGHT)
  // 对齐到最近行：计算目标 yOffset
  const containerCenter = 150;
  let currentRow = Math.round((state.yOffset + containerCenter - ROW_HEIGHT / 2) / ROW_HEIGHT);
  let targetYOffset = currentRow * ROW_HEIGHT - containerCenter + ROW_HEIGHT / 2;

  // 确保不超过单份高度
  if (targetYOffset < 0) targetYOffset += singleHeight;
  targetYOffset = targetYOffset % singleHeight;

  // 缓动到目标位置（0.2s）
  const startYOffset = state.yOffset;
  // 如果目标比当前小很多（因为回卷），先加一份
  let diff = targetYOffset - startYOffset;
  if (diff < -singleHeight / 2) diff += singleHeight;
  else if (diff > singleHeight / 2) diff -= singleHeight;

  const duration = 200;
  const startTime = performance.now();

  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

  function tween(now) {
    const elapsed = now - startTime;
    const t = Math.min(elapsed / duration, 1);
    const eased = easeOut(t);
    state.yOffset = startYOffset + diff * eased;
    // 处理回卷
    let displayY = state.yOffset;
    if (displayY < 0) displayY += singleHeight;
    if (displayY >= singleHeight) displayY -= singleHeight;
    listEl.style.transform = `translateY(${-displayY}px)`;

    if (t < 1) {
      requestAnimationFrame(tween);
    } else {
      // 最终对齐
      state.yOffset = targetYOffset;
      listEl.style.transform = `translateY(${-targetYOffset}px)`;

      // 计算命中行
      // 红框中心 = yOffset + 150
      // 命中行索引 = floor((yOffset + 150) / ROW_HEIGHT) % N
      const hitRowIdx = Math.floor((targetYOffset + containerCenter) / ROW_HEIGHT) % N;
      const winner = candidates[hitRowIdx];

      // 高亮命中行
      const rows = listEl.querySelectorAll('.scroll-row');
      rows.forEach(row => {
        const idx = parseInt(row.dataset.idx);
        const copy = parseInt(row.dataset.copy);
        if (idx === hitRowIdx) {
          row.classList.add('hit');
        } else {
          row.classList.remove('hit');
        }
      });

      // 按钮恢复
      stage.setDrawBtnText('🎰 开始抽签', false);

      if (onResult) onResult(winner);
    }
  }
  requestAnimationFrame(tween);
}
