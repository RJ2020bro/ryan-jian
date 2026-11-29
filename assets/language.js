(function () {
  'use strict';

  const root = document.documentElement;
  const toggle = document.querySelector('[data-language-toggle]');
  if (!toggle || typeof fetch !== 'function') return;

  const locale = 'zh-Hans';
  const script = new URL(document.currentScript.src);
  const source = new URL('zh-Hans.json', script);
  source.search = script.search;
  const skipped = '[translate="no"], script, style, code, kbd, textarea, .brand, .key .kl';
  const attributes = ['alt', 'aria-label', 'placeholder', 'title'];
  const originals = new WeakMap();
  let dictionary;
  let loading;
  let language = 'en';

  const textPrefixes = [
    ['Open photograph: ', '打开照片：'], ['Open photo: ', '打开照片：'],
    ['Play video: ', '播放视频：'], ['Previous: ', '上一项：'], ['Next: ', '下一项：']
  ];
  const months = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };

  function translate(value) {
    if (typeof value !== 'string' || !dictionary) return value;
    const key = value.trim();
    if (Object.hasOwn(dictionary, key)) return dictionary[key];

    for (const [english, chinese] of textPrefixes) {
      if (key.startsWith(english)) return chinese + translate(key.slice(english.length));
    }
    const count = /^(\d+) (photographs?|photos?|frames?|entries|entry)$/.exec(key);
    if (count) return count[1] + (/photo/.test(count[2]) ? ' 张照片' : /frame/.test(count[2]) ? ' 项影像' : ' 条记录');

    const collection = /^(.*) \((\d+)\)$/.exec(key);
    if (collection && Object.hasOwn(dictionary, collection[1])) {
      return `${dictionary[collection[1]]}（${collection[2]}）`;
    }
    const caption = /^(\d+ \/ \d+) · (.*)$/.exec(key);
    if (caption) return `${caption[1]} · ${translate(caption[2])}`;

    return key.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})\b/g, (_, month, year) => `${year} 年 ${months[month]} 月`);
  }

  window.RJLanguage = { translate };

  function localize(owner, field, read, write) {
    const actual = read();
    if (actual == null) return;

    let stored = originals.get(owner);
    if (!stored) { stored = new Map(); originals.set(owner, stored); }
    let state = stored.get(field);
    if (!state || state.rendered !== actual) state = { original: actual, rendered: actual };

    const value = state.original;
    const key = value.trim();
    const translated = language === locale && key ? translate(key) : key;
    const next = translated === key ? value : value.replace(/\S[\s\S]*\S|\S/, () => translated);
    state.rendered = next;
    stored.set(field, state);
    if (next !== actual) write(next);
  }

  function visit(node) {
    if (node.nodeType !== Node.TEXT_NODE && node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    if (!el || !node.isConnected || el.closest(skipped)) return;

    if (node.nodeType === Node.TEXT_NODE) {
      if (/\S/.test(node.data) || originals.has(node)) localize(node, 'text', () => node.data, value => { node.data = value; });
      return;
    }
    for (const attr of attributes) {
      if (node.hasAttribute(attr)) localize(node, attr, () => node.getAttribute(attr), value => node.setAttribute(attr, value));
    }
    node.childNodes.forEach(visit);
  }

  const observer = new MutationObserver(records => {
    observer.disconnect();
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(visit);
      else visit(record.target);
    }
    watch();
  });

  function watch() {
    observer.observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: attributes });
    observer.observe(document.querySelector('title'), { childList: true, characterData: true, subtree: true });
  }

  function ensureDictionary() {
    if (!loading) loading = fetch(source).then(response => {
      if (!response.ok) throw new Error('Could not load Chinese translations');
      return response.json();
    }).then(value => { dictionary = value; }).catch(error => {
      loading = null;
      throw error;
    });
    return loading;
  }

  function setLanguage(next) {
    observer.disconnect();
    language = next;
    root.lang = next;
    visit(document.body);
    visit(document.querySelector('title'));
    if (language === locale) watch();

    const label = toggle.querySelector('span');
    label.textContent = next === locale ? 'EN' : '中文';
    label.lang = next === locale ? 'en' : locale;
    toggle.setAttribute('aria-label', next === locale ? '切换为英语' : 'Switch to Simplified Chinese');
    try { localStorage.setItem('rj-language', language); } catch (error) { /* storage unavailable */ }
  }

  async function select(next) {
    toggle.disabled = true;
    try {
      if (next === locale) await ensureDictionary();
      setLanguage(next);
    } catch (error) {
      if (window.RJS) window.RJS.toast('Chinese could not load. Please try again.');
    } finally {
      toggle.disabled = false;
    }
  }

  toggle.hidden = false;
  toggle.addEventListener('click', () => select(language === locale ? 'en' : locale));
  try {
    if (localStorage.getItem('rj-language') === locale) select(locale);
  } catch (error) { /* storage unavailable */ }
})();
