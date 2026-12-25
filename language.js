const languageButtons = document.querySelectorAll('.language-toggle button');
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
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(button.lang === document.documentElement.lang));
  }
}

function restoreLanguage() {
  const query = new URLSearchParams(window.location.search).get('lang');
  applyLanguage(query === 'zh' ? 'zh' : 'en');
}

for (const button of languageButtons) {
  button.addEventListener('click', () => {
    if (button.lang === document.documentElement.lang) return;
    const language = button.lang === 'zh-Hans' ? 'zh' : 'en';
    const url = new URL(window.location.href);
    url.searchParams.set('lang', language);
    try {
      history.replaceState(null, '', url);
    } catch {
      window.location.replace(url);
      return;
    }
    applyLanguage(language);
  });
}

window.addEventListener('pageshow', restoreLanguage);
restoreLanguage();
