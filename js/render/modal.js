// 通用弹窗：openModal / confirmDialog / inputDialog
const modalRoot = () => document.getElementById('modal-root');

export function openModal({ title, bodyHtml, onOk, okText = '确定', cancelText = '取消' }) {
  return new Promise((resolve) => {
    const root = modalRoot();
    if (!root) return resolve(null);

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">${title}</div>
        <div class="modal-body">${bodyHtml}</div>
        <div class="modal-footer">
          <button class="btn btn-secondary" data-role="cancel">${cancelText}</button>
          <button class="btn btn-primary" data-role="ok">${okText}</button>
        </div>
      </div>
    `;

    const close = (val) => { root.innerHTML = ''; resolve(val); };

    overlay.querySelector('[data-role="cancel"]').addEventListener('click', () => close(null));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(null); });
    document.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { document.removeEventListener('keydown', esc); close(null); }
    });

    overlay.querySelector('[data-role="ok"]').addEventListener('click', () => {
      if (onOk) { const result = onOk(overlay); close(result); }
      else close(true);
    });

    root.appendChild(overlay);
  });
}

export function confirmDialog(message, okText = '确定', cancelText = '取消') {
  return openModal({
    title: '确认',
    bodyHtml: `<p style="font-size:14px;color:var(--text);line-height:1.6;">${message}</p>`,
    okText,
    cancelText
  }).then(v => v !== null);
}

export function inputDialog({ title, fields, okText = '保存' }) {
  return new Promise((resolve) => {
    const root = modalRoot();
    if (!root) return resolve(null);

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    let bodyHtml = '';
    for (const f of fields) {
      if (f.type === 'checkbox') {
        bodyHtml += `
          <div class="field checkbox-field">
            <input type="checkbox" id="field-${f.name}" name="${f.name}" ${f.value ? 'checked' : ''}>
            <label for="field-${f.name}">${f.label}</label>
          </div>
        `;
      } else if (f.type === 'palette6') {
        const colors = [
          { v: '#8b5cf6', label: '紫' },
          { v: '#06b6d4', label: '青' },
          { v: '#eab308', label: '黄' },
          { v: '#22c55e', label: '绿' },
          { v: '#ef4444', label: '红' },
          { v: '#f97316', label: '橙' }
        ];
        bodyHtml += `
          <div class="field">
            <span class="field-label">${f.label}</span>
            <div class="palette">
              ${colors.map(c => `
                <label>
                  <input type="radio" name="${f.name}" value="${c.v}" ${f.value === c.v ? 'checked' : ''}>
                  <span class="dot" style="background:${c.v};color:${c.v};"></span>
                </label>
              `).join('')}
            </div>
          </div>
        `;
      } else if (f.type === 'select') {
        bodyHtml += `
          <div class="field">
            <span class="field-label">${f.label}</span>
            <select class="input" name="${f.name}">
              ${(f.options || []).map(o => `<option value="${o.value}" ${f.value === o.value ? 'selected' : ''}>${o.label}</option>`).join('')}
            </select>
          </div>
        `;
      } else {
        bodyHtml += `
          <div class="field">
            <span class="field-label">${f.label}</span>
            <input class="input" type="text" name="${f.name}" value="${f.value || ''}" placeholder="${f.placeholder || ''}">
          </div>
        `;
      }
    }

    overlay.innerHTML = `
      <div class="modal-card">
        <div class="modal-header">${title}</div>
        <div class="modal-body">${bodyHtml}</div>
        <div class="modal-footer">
          <button class="btn btn-secondary" data-role="cancel">取消</button>
          <button class="btn btn-primary" data-role="ok">${okText}</button>
        </div>
      </div>
    `;

    const close = (val) => { root.innerHTML = ''; resolve(val); };

    overlay.querySelector('[data-role="cancel"]').addEventListener('click', () => close(null));
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(null); });
    document.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') { document.removeEventListener('keydown', esc); close(null); }
    });

    overlay.querySelector('[data-role="ok"]').addEventListener('click', () => {
      const values = {};
      for (const f of fields) {
        if (f.type === 'checkbox') {
          values[f.name] = overlay.querySelector(`[name="${f.name}"]`).checked;
        } else if (f.type === 'palette6') {
          const checked = overlay.querySelector(`[name="${f.name}"]:checked`);
          values[f.name] = checked ? checked.value : '#8b5cf6';
        } else {
          values[f.name] = overlay.querySelector(`[name="${f.name}"]`).value.trim();
        }
      }
      close(values);
    });

    root.appendChild(overlay);
  });
}
