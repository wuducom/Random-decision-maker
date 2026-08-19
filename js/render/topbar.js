// 顶部品牌栏渲染
export function renderTopbar() {
  const el = document.querySelector('[data-role="topbar"]');
  if (!el) return;
  el.innerHTML = `
    <div class="brand">
      <span class="brand-icon">🔮</span>
      <span>随机抉择器</span>
    </div>
    <div class="save-state" data-role="save-state">
      💾 数据已本地保存
      <span class="browser-hint">（本浏览器独立存储）</span>
    </div>
  `;
}

export function flashSaved() {
  const el = document.querySelector('[data-role="save-state"]');
  if (!el) return;
  el.classList.add('saved-ok');
  setTimeout(() => el.classList.remove('saved-ok'), 1500);
}
