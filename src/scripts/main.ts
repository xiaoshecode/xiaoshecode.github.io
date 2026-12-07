// 全站交互脚本；主题和语言的防闪烁初始化在 Base.astro 的内联脚本里。
const root = document.documentElement;

/* ---------- 标题随语言切换 ---------- */
function applyTitle() {
  const key = root.lang.toLowerCase().startsWith('zh') ? 'titleZh' : 'titleEn';
  const t = root.dataset[key];
  if (t) document.title = t;
}
applyTitle();

/* ---------- 主题切换 ---------- */
document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try { localStorage.setItem('theme', next); } catch { /* 隐私模式忽略 */ }
});

/* ---------- 语言切换 ---------- */
document.querySelector('[data-lang-toggle]')?.addEventListener('click', () => {
  const next = root.lang.toLowerCase().startsWith('zh') ? 'en' : 'zh';
  root.lang = next;
  try { localStorage.setItem('lang', next); } catch { /* 隐私模式忽略 */ }
  applyTitle();
});

/* ---------- 热点快读（无脚本时，三个列表仍可展开阅读） ---------- */
const hotPapers = document.querySelector('[data-hot-papers]');
const hotTabs = hotPapers?.querySelector<HTMLElement>('[data-hot-tabs]');
if (hotPapers && hotTabs) {
  const tabs = Array.from(hotTabs.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = Array.from(hotPapers.querySelectorAll<HTMLElement>('.hot-panel'));
  if (tabs.length && tabs.length === panels.length) {
    const select = (index: number) => {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[i].hidden = !active;
      });
    };
    tabs.forEach((tab, i) => {
      panels[i].setAttribute('role', 'tabpanel');
      panels[i].setAttribute('aria-labelledby', tab.id);
      panels[i].tabIndex = 0;
      tab.addEventListener('click', () => select(i));
      tab.addEventListener('keydown', (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 :
          event.key === 'ArrowRight' ? (i + 1) % tabs.length :
          event.key === 'ArrowLeft' ? (i + tabs.length - 1) % tabs.length : -1;
        if (next < 0) return;
        event.preventDefault();
        select(next);
        tabs[next].focus();
      });
    });
    select(0);
    hotTabs.hidden = false;
  }
}

/* ---------- 头部滚动态（显示细分隔线） ---------- */
const header = document.querySelector('[data-header]');
const onScroll = () => header?.toggleAttribute('data-scrolled', window.scrollY > 8);
onScroll();
addEventListener('scroll', onScroll, { passive: true });

/* ---------- 滚动淡入 ---------- */
const revealEls = document.querySelectorAll('.reveal');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    }
  }, { threshold: 0.08 });
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('in'));
}

/* ---------- 导航 scrollspy ---------- */
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.site-nav a[href^="#"]'));
const sections = navLinks
  .map((a) => document.getElementById(a.hash.slice(1)))
  .filter((el): el is HTMLElement => el !== null);

if (sections.length > 0 && 'IntersectionObserver' in window) {
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      navLinks.forEach((a) => {
        const on = a.hash === `#${e.target.id}`;
        a.classList.toggle('current', on);
        if (on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }
  }, { rootMargin: '-25% 0px -65% 0px' });
  sections.forEach((s) => spy.observe(s));
}
