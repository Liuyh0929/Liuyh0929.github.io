(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const key = 'homepage-theme';
  let preference;
  try { preference = localStorage.getItem(key); } catch {}
  let button;
  function refresh() {
    root.dataset.theme = preference || (system.matches ? 'dark' : 'light');
    button?.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
  }
  refresh();
  system.addEventListener('change', refresh);
  window.addEventListener('storage', event => {
    if (event.key === key) {
      preference = event.newValue;
      refresh();
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'theme-toggle';
    button.innerHTML = '<svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path class="moon" d="M21 14A9 9 0 0 1 10 3a8.5 8.5 0 0 0 11 11Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g></svg>';
    const label = () => {
      button.title = root.lang.startsWith('zh') ? '深色模式' : 'Dark mode';
      button.setAttribute('aria-label', button.title);
    };
    label();
    new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['lang'] });
    document.querySelector('.language-toggle').before(button);
    refresh();
    button.onclick = () => {
      preference = (preference || root.dataset.theme) === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, preference); } catch {}
      if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        refresh();
        return;
      }
      const rect = button.querySelector('svg').getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.style.setProperty('--theme-center', `${x}px ${y}px`);
      root.style.setProperty('--theme-radius', `${Math.ceil(radius)}px`);
      document.startViewTransition(refresh).ready.catch(() => {
        // Rapid repeat clicks can skip the preceding transition.
      });
    };
    const copy = document.querySelector('#copy-wechat');
    if (!copy) return;
    let timer;
    copy.onclick = async () => {
      const id = document.querySelector('#wechat-id');
      const status = document.querySelector('#copy-status');
      const zh = root.lang.startsWith('zh');
      try {
        await navigator.clipboard.writeText(id.textContent);
        status.textContent = zh ? '微信号已复制' : 'WeChat ID copied';
      } catch {
        window.getSelection().selectAllChildren(id);
        status.textContent = zh ? '已选中微信号，请手动复制' : 'ID selected. Please copy manually.';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ''; }, 2500);
    };
  });
})();
