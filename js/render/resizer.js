// 面板拖拽调宽逻辑 — 左右分割条拖拽，宽度保存到 localStorage
import * as state from '../state.js';
import * as topbar from './topbar.js';

const MIN_LEFT = 180;
const MAX_LEFT = 500;
const MIN_RIGHT = 160;
const MAX_RIGHT = 450;

// 初始化拖拽分割条
export function initResizers() {
  const mainEl = document.querySelector('.main');
  if (!mainEl) return;

  // 从 localStorage 读取保存的宽度并应用
  applyWidths();
  applyPanelVisibility();

  const leftHandle = document.querySelector('[data-role="resizer-left"]');
  const rightHandle = document.querySelector('[data-role="resizer-right"]');

  if (leftHandle) {
    leftHandle.addEventListener('mousedown', (e) => startDrag(e, 'left'));
  }
  if (rightHandle) {
    rightHandle.addEventListener('mousedown', (e) => startDrag(e, 'right'));
  }
}

// 应用面板可见性（显示/隐藏）
export function applyPanelVisibility() {
  const data = state.getData();
  if (!data || !data.ui || !data.ui.panelVisible) return;
  const mainEl = document.querySelector('.main');
  if (!mainEl) return;

  const leftVisible = data.ui.panelVisible.left !== false;
  const rightVisible = data.ui.panelVisible.right !== false;

  const leftCol = document.querySelector('[data-role="panel"]');
  const leftResizer = document.querySelector('[data-role="resizer-left"]');
  const rightCol = document.querySelector('[data-role="result"]');
  const rightResizer = document.querySelector('[data-role="resizer-right"]');

  if (leftCol) leftCol.style.display = leftVisible ? '' : 'none';
  if (leftResizer) leftResizer.style.display = leftVisible ? '' : 'none';
  if (rightCol) rightCol.style.display = rightVisible ? '' : 'none';
  if (rightResizer) rightResizer.style.display = rightVisible ? '' : 'none';

  // 动态调整 grid-template-columns
  const leftW = data.ui.panelWidths?.left || 300;
  const rightW = data.ui.panelWidths?.right || 280;
  let cols;
  if (leftVisible && rightVisible) {
    cols = `${leftW}px 5px 1fr 5px ${rightW}px`;
  } else if (leftVisible && !rightVisible) {
    cols = `${leftW}px 5px 1fr`;
  } else if (!leftVisible && rightVisible) {
    cols = `1fr 5px ${rightW}px`;
  } else {
    cols = `1fr`;
  }
  mainEl.style.gridTemplateColumns = cols;
}

function applyWidths() {
  const data = state.getData();
  if (!data || !data.ui || !data.ui.panelWidths) return;
  const mainEl = document.querySelector('.main');
  if (mainEl) {
    mainEl.style.setProperty('--panel-left-w', data.ui.panelWidths.left + 'px');
    mainEl.style.setProperty('--panel-right-w', data.ui.panelWidths.right + 'px');
  }
}

function startDrag(e, side) {
  e.preventDefault();
  const handle = e.currentTarget;
  handle.classList.add('dragging');
  document.body.style.cursor = 'col-resize';
  document.body.style.userSelect = 'none';

  const startX = e.clientX;
  const data = state.getData();
  const startWidth = side === 'left'
    ? data.ui.panelWidths.left
    : data.ui.panelWidths.right;

  function onMove(ev) {
    const delta = ev.clientX - startX;
    let newWidth;
    if (side === 'left') {
      newWidth = Math.max(MIN_LEFT, Math.min(MAX_LEFT, startWidth + delta));
      data.ui.panelWidths.left = newWidth;
    } else {
      // 右栏：拖向左 = 变宽
      newWidth = Math.max(MIN_RIGHT, Math.min(MAX_RIGHT, startWidth - delta));
      data.ui.panelWidths.right = newWidth;
    }
    const mainEl = document.querySelector('.main');
    if (mainEl) {
      mainEl.style.setProperty('--panel-' + side + '-w', newWidth + 'px');
    }
  }

  function onUp() {
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup', onUp);
    handle.classList.remove('dragging');
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
    // 保存到 localStorage
    state.persist();
    topbar.flashSaved();
  }

  document.addEventListener('mousemove', onMove);
  document.addEventListener('mouseup', onUp);
}
