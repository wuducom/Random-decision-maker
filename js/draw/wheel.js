// 🎯 转盘模式：SVG 扇形 + 旋转动画 + 精确命中
import * as stage from '../render/stage.js';

let isSpinning = false;

export function renderWheelStage(candidates) {
  const bodyEl = document.querySelector('[data-role="stage-body"]');
  if (!bodyEl) return;
  const N = candidates.length;
  if (N === 0) return;

  const cx = 150, cy = 150, r = 130;
  const anglePerSlice = 360 / N;
  let svgContent = '';

  for (let i = 0; i < N; i++) {
    const startDeg = i * anglePerSlice - 90; // -90 让第一个扇形从顶部开始
    const endDeg = (i + 1) * anglePerSlice - 90;
    const startRad = (startDeg * Math.PI) / 180;
    const endRad = (endDeg * Math.PI) / 180;

    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);

    const color = candidates[i].category.color;
    const largeArc = anglePerSlice > 180 ? 1 : 0;

    svgContent += `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z" fill="${color}" stroke="#fff" stroke-width="2"/>`;

    // 文字：截断超长名称
    let label = candidates[i].item.name;
    const maxLen = N > 10 ? 4 : (N > 6 ? 5 : 7);
    if (label.length > maxLen) label = label.slice(0, maxLen) + '…';

    // 文字位置：扇形中心，沿径向放置
    const midDeg = startDeg + anglePerSlice / 2;
    const midRad = (midDeg * Math.PI) / 180;
    const textR = r * 0.62;
    const tx = cx + textR * Math.cos(midRad);
    const ty = cy + textR * Math.sin(midRad);
    const textRotate = midDeg + 90; // 让文字径向对齐

    svgContent += `<text x="${tx}" y="${ty}" fill="#fff" font-size="${N > 10 ? 9 : 12}" font-weight="600" text-anchor="middle" dominant-baseline="middle" transform="rotate(${textRotate} ${tx} ${ty})" style="user-select:none;">${label}</text>`;
  }

  bodyEl.innerHTML = `
    <div class="wheel-wrap">
      <div class="wheel-pointer"></div>
      <svg class="wheel-svg no-transition" viewBox="0 0 300 300" data-role="wheel-svg">
        ${svgContent}
      </svg>
      <div class="wheel-center">🎯</div>
    </div>
  `;

  // 重置旋转（无过渡）
  const svg = bodyEl.querySelector('[data-role="wheel-svg"]');
  if (svg) {
    svg.style.transform = 'rotate(0deg)';
    // 下一帧恢复过渡
    requestAnimationFrame(() => {
      svg.classList.remove('no-transition');
    });
  }

  isSpinning = false;
}

export function startDrawWheel(candidates, onResult) {
  if (isSpinning) return;
  const svg = document.querySelector('[data-role="wheel-svg"]');
  if (!svg || candidates.length === 0) return;

  isSpinning = true;
  const N = candidates.length;
  const anglePerSlice = 360 / N;

  // 随机选中一个
  const winnerIdx = Math.floor(Math.random() * N);
  const winner = candidates[winnerIdx];

  // 扇形中心角度（与 renderWheelStage 一致：-90 偏移 + (i+0.5)*anglePerSlice）
  const centerDeg = winnerIdx * anglePerSlice - 90 + anglePerSlice / 2;

  // 指针在正上方（SVG 坐标系中 = -90° 或 270°）
  // 要让 centerDeg 对应的扇形中心转到指针位置（正上方 = -90°）
  // 需要旋转的角度 = 6圈 + (270 - centerDeg) + jitter
  const jitter = (Math.random() - 0.5) * anglePerSlice * 0.6;
  const targetRotation = 360 * 6 + (270 - centerDeg) + jitter;

  // 确保是正向旋转且至少转 6 圈
  const finalRotation = targetRotation;

  svg.style.transform = `rotate(${finalRotation}deg)`;

  const onEnd = () => {
    svg.removeEventListener('transitionend', onEnd);
    isSpinning = false;
    if (onResult) onResult(winner);
  };
  svg.addEventListener('transitionend', onEnd);
}
