const article = document.querySelector('.note-reader article');
const progress = document.querySelector('.reading-progress');
const progressText = progress.querySelector('span');
const articleToc = document.querySelector('.article-toc');
const noteDirectory = document.querySelector('.note-directory');
const mobileReaderNav = document.querySelector('.mobile-reader-nav');
const mobileReaderPanels = mobileReaderNav?.querySelector('.mobile-reader-panels');
const readerMenuButtons = [...(mobileReaderNav?.querySelectorAll('button[aria-controls]') ?? [])];
const compactReader = window.matchMedia('(width < 68rem)');
const sections = [...(articleToc?.querySelectorAll('a[href^="#"]') ?? [])]
  .map(link => ({ link, heading: document.getElementById(decodeURIComponent(link.hash.slice(1))) }))
  .filter(section => section.heading);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const scrollingKeys = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
let frame = 0;
let highlightedSection;
let sectionJump;
let jumpTimer;
let openReaderPanel;

function highlightSection(section) {
  if (highlightedSection === section) return;
  highlightedSection?.link.removeAttribute('aria-current');
  highlightedSection = section;
  section.link.setAttribute('aria-current', 'location');
  revealHighlightedLink();
}

function revealHighlightedLink() {
  if (!highlightedSection || !articleToc.getClientRects().length) return;
  const item = highlightedSection.link.getBoundingClientRect();
  const sidebar = articleToc.getBoundingClientRect();
  if (item.bottom > sidebar.bottom) articleToc.scrollTop += item.bottom - sidebar.bottom;
  else if (item.top < sidebar.top) articleToc.scrollTop += item.top - sidebar.top;
}

function setReaderPanel(panel) {
  openReaderPanel = panel;
  for (const button of readerMenuButtons) {
    const target = document.getElementById(button.getAttribute('aria-controls'));
    const open = target === panel;
    target.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
  }
  if (panel === articleToc) revealHighlightedLink();
}

function arrangeReaderNavigation() {
  if (!mobileReaderPanels) return;
  setReaderPanel(null);
  if (compactReader.matches) {
    mobileReaderPanels.append(noteDirectory, articleToc);
  } else {
    article.before(noteDirectory);
    article.after(articleToc);
  }
  scheduleUpdate();
}

function pinSectionJump(section) {
  const jump = { offset: null };
  sectionJump = jump;
  highlightSection(section);
  window.requestAnimationFrame(() => {
    jump.offset = window.scrollY;
  });
}

function finishWhenScrollSettles() {
  clearTimeout(jumpTimer);
  jumpTimer = setTimeout(() => {
    if (!sectionJump?.moving) return;
    sectionJump.moving = false;
    scheduleUpdate();
  }, 180);
}

function cancelSmoothJump() {
  if (!sectionJump?.moving) return;
  clearTimeout(jumpTimer);
  sectionJump = undefined;
  scheduleUpdate();
}

function scrollPadding() {
  return parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
}

function jumpToSection(section, keyboard) {
  const viewport = document.documentElement;
  const target = section.heading.getBoundingClientRect().top + window.scrollY - scrollPadding();
  const offset = Math.max(0, Math.min(Math.round(target), viewport.scrollHeight - viewport.clientHeight));
  const smooth = !reducedMotion.matches;
  clearTimeout(jumpTimer);
  sectionJump = { offset, moving: smooth && Math.abs(window.scrollY - offset) > 1 };
  highlightSection(section);

  if (window.location.hash !== section.link.hash) {
    try {
      history.pushState(history.state, '', section.link.hash);
    } catch {
      window.location.hash = section.link.hash;
    }
  }
  if (keyboard) {
    section.heading.tabIndex = -1;
    section.heading.focus({ preventScroll: true });
  }
  window.scrollTo({ top: offset, behavior: smooth ? 'smooth' : 'instant' });
  if (sectionJump.moving) finishWhenScrollSettles();
  scheduleUpdate();
}

function highlightLinkedSection() {
  const section = sections.find(item => item.link.hash === window.location.hash);
  if (section) {
    pinSectionJump(section);
  } else {
    sectionJump = undefined;
    scheduleUpdate();
  }
}

function updateCurrentSection(end) {
  if (!sections.length) return;
  if (sectionJump && (sectionJump.moving || sectionJump.offset === null || Math.abs(window.scrollY - sectionJump.offset) <= 1)) return;
  sectionJump = undefined;

  if (end > 0 && window.scrollY >= end) {
    highlightSection(sections.at(-1));
    return;
  }

  const top = scrollPadding() + 8;
  const section = sections.findLast(item => item.heading.getBoundingClientRect().top <= top);
  highlightSection(section ?? sections[0]);
}

function updateProgress() {
  frame = 0;
  const viewportHeight = document.documentElement.clientHeight;
  const end = Math.max(0, Math.floor(article.getBoundingClientRect().bottom + window.scrollY - viewportHeight));
  const ratio = end ? Math.min(1, Math.max(0, window.scrollY / end)) : 1;
  const percent = Math.floor(ratio * 100);

  updateCurrentSection(end);
  progress.style.setProperty('--unread', `${(1 - ratio) * 100}%`);
  progress.setAttribute('aria-valuenow', String(percent));
  progressText.textContent = `${percent}%`;
  progress.hidden = false;
}

function scheduleUpdate() {
  if (!frame) frame = window.requestAnimationFrame(updateProgress);
}

window.addEventListener('scroll', () => {
  if (sectionJump?.moving) finishWhenScrollSettles();
  scheduleUpdate();
}, { passive: true });
window.addEventListener('wheel', cancelSmoothJump, { passive: true });
window.addEventListener('touchstart', cancelSmoothJump, { passive: true });
window.addEventListener('keydown', event => {
  if (scrollingKeys.has(event.key)) cancelSmoothJump();
  if (event.key === 'Escape' && openReaderPanel) {
    const button = readerMenuButtons.find(item => item.getAttribute('aria-controls') === openReaderPanel.id);
    setReaderPanel(null);
    button?.focus();
  }
});
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('pageshow', scheduleUpdate);
window.addEventListener('hashchange', highlightLinkedSection);
compactReader.addEventListener('change', arrangeReaderNavigation);
for (const button of readerMenuButtons) {
  button.addEventListener('click', () => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    setReaderPanel(openReaderPanel === panel ? null : panel);
  });
}
document.addEventListener('pointerdown', event => {
  if (openReaderPanel && !mobileReaderNav.contains(event.target)) setReaderPanel(null);
});
articleToc?.addEventListener('click', event => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const section = sections.find(item => item.link === event.target.closest('a'));
  if (!section) return;
  event.preventDefault();
  jumpToSection(section, event.detail === 0);
  if (compactReader.matches) setReaderPanel(null);
});
new ResizeObserver(scheduleUpdate).observe(article);
arrangeReaderNavigation();
highlightLinkedSection();
scheduleUpdate();
