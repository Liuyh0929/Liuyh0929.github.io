const article = document.querySelector('.note-reader article');
const progress = document.querySelector('.reading-progress');
const progressText = progress.querySelector('span');
let frame = 0;

function updateProgress() {
  frame = 0;
  const viewportHeight = document.documentElement.clientHeight;
  const end = Math.max(0, Math.floor(article.getBoundingClientRect().bottom + window.scrollY - viewportHeight));
  const ratio = end ? Math.min(1, Math.max(0, window.scrollY / end)) : 1;
  const percent = Math.floor(ratio * 100);

  progress.style.setProperty('--unread', `${(1 - ratio) * 100}%`);
  progress.setAttribute('aria-valuenow', String(percent));
  progressText.textContent = `${percent}%`;
  progress.hidden = false;
}

function scheduleUpdate() {
  if (!frame) frame = window.requestAnimationFrame(updateProgress);
}

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('pageshow', scheduleUpdate);
new ResizeObserver(scheduleUpdate).observe(article);
updateProgress();
