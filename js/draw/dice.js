// 🎲 骰子模式：抖动动画 + 名称闪烁 + 快速定格

let isRolling = false;

export function renderDiceStage(candidates) {
  const bodyEl = document.querySelector('[data-role="stage-body"]');
  if (!bodyEl) return;
  bodyEl.innerHTML = `
    <div class="dice-wrap">
      <div class="dice" data-role="dice"></div>
      <div class="name-display" data-role="name-display">🎰 点开始抽签</div>
    </div>
  `;
  isRolling = false;
}

export function startDrawDice(candidates, onResult) {
  if (isRolling) return;
  const dice = document.querySelector('[data-role="dice"]');
  const nameDisplay = document.querySelector('[data-role="name-display"]');
  if (!dice || !nameDisplay || candidates.length === 0) return;

  isRolling = true;

  // 随机选中一个
  const winner = candidates[Math.floor(Math.random() * candidates.length)];

  // 添加动画
  dice.classList.add('shake');
  nameDisplay.classList.add('flash');
  nameDisplay.classList.remove('locked');

  // 名称闪烁 6 次（约 0.72s）
  let flashCount = 0;
  const maxFlashes = 6;
  const flashInterval = setInterval(() => {
    const randomCandidate = candidates[Math.floor(Math.random() * candidates.length)];
    nameDisplay.textContent = randomCandidate.item.name;
    flashCount++;
    if (flashCount >= maxFlashes) {
      clearInterval(flashInterval);
    }
  }, 120);

  // 0.78s 定格
  setTimeout(() => {
    dice.classList.remove('shake');
    nameDisplay.classList.remove('flash');
    nameDisplay.classList.add('locked');
    nameDisplay.textContent = winner.item.name;
    isRolling = false;
    if (onResult) onResult(winner);
  }, 780);
}
