const languageToggle = document.querySelector('.language-toggle');
const languageStorageKey = 'homepage-language';
const languageTexts = [...document.querySelectorAll('[data-zh]')].map(element => ({
  element,
  english: element.textContent,
}));
const languageBlocks = document.querySelectorAll('[data-locale]');
const languageLinks = document.querySelectorAll('[data-language-link]');
const languageAttributes = [
  ['aria-label', 'data-zh-label'],
  ['alt', 'data-zh-alt'],
  ['content', 'data-zh-content'],
].flatMap(([attribute, translation]) =>
  [...document.querySelectorAll(`[${translation}]`)].map(element => ({
    element, attribute, english: element.getAttribute(attribute), chinese: element.getAttribute(translation),
  }))
);

function savedLanguage() {
  try {
    return localStorage.getItem(languageStorageKey);
  } catch {
    return null;
  }
}

function applyLanguage(language) {
  const chinese = language === 'zh';
  document.documentElement.lang = chinese ? 'zh-Hans' : 'en';
  for (const { element, english } of languageTexts) {
    element.textContent = chinese ? element.dataset.zh : english;
  }
  for (const entry of languageAttributes) {
    entry.element.setAttribute(entry.attribute, chinese ? entry.chinese : entry.english);
  }
  for (const block of languageBlocks) {
    block.hidden = block.dataset.locale !== language;
  }
  for (const link of languageLinks) {
    const url = new URL(link.href);
    url.searchParams.set('lang', language);
    link.href = url.href;
  }
  languageToggle.textContent = chinese ? 'EN' : 'CN';
  languageToggle.setAttribute('aria-label', chinese ? '切换到英文' : 'Switch to Chinese');
}

function restoreLanguage() {
  const query = new URLSearchParams(window.location.search).get('lang');
  const preference = query === 'en' || query === 'zh' ? query : savedLanguage();
  applyLanguage(preference === 'zh' ? 'zh' : 'en');
}

languageToggle.addEventListener('click', () => {
  const language = document.documentElement.lang === 'en' ? 'zh' : 'en';
  const url = new URL(window.location.href);
  url.searchParams.set('lang', language);
  try {
    localStorage.setItem(languageStorageKey, language);
  } catch {
    // Internal links still carry the language when browser storage is unavailable.
  }
  try {
    history.replaceState(null, '', url);
  } catch {
    window.location.replace(url);
    return;
  }
  applyLanguage(language);
});

window.addEventListener('pageshow', restoreLanguage);
restoreLanguage();
