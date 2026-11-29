/**
 * Minimal SplitText: wraps each character of an element's text in spans,
 * keeping words together (no mid-word line breaks) and leaving the original
 * text available to screen readers via aria-label.
 */
export function splitChars(el: HTMLElement): HTMLElement[] {
  if (el.dataset.split === 'done') return Array.from(el.querySelectorAll<HTMLElement>('[data-char]'));
  const text = el.textContent ?? '';
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const chars: HTMLElement[] = [];
  text.split(/(\s+)/).forEach((word) => {
    if (/^\s+$/.test(word)) {
      el.appendChild(document.createTextNode(' '));
      return;
    }
    const w = document.createElement('span');
    w.setAttribute('aria-hidden', 'true');
    w.style.display = 'inline-block';
    w.style.whiteSpace = 'nowrap';
    for (const ch of word) {
      const c = document.createElement('span');
      c.dataset.char = '';
      c.textContent = ch;
      c.style.display = 'inline-block';
      c.style.willChange = 'transform, opacity';
      w.appendChild(c);
      chars.push(c);
    }
    el.appendChild(w);
  });
  el.dataset.split = 'done';
  return chars;
}
