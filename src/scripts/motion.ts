/**
 * Site-wide scroll motion, kept deliberately small.
 *
 * - [data-reveal]        fades and rises into view once.
 * - [data-reveal-group]  reveals its direct children one after another.
 * - [data-split]         splits a heading into words that rise in turn.
 *
 * Content is only hidden once this script runs (see the `js` class set in
 * BaseLayout), so the page still reads fine without JavaScript. Visitors who
 * prefer reduced motion get everything shown at once.
 */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function splitWords(el: HTMLElement) {
  const text = el.textContent?.trim() ?? '';
  if (!text || el.dataset.splitDone) return;
  el.dataset.splitDone = 'true';
  el.setAttribute('aria-label', text);
  el.textContent = '';
  text.split(/\s+/).forEach((word, i, all) => {
    const span = document.createElement('span');
    span.className = 'split-word';
    span.setAttribute('aria-hidden', 'true');
    span.style.setProperty('--i', String(i));
    span.textContent = word;
    el.append(span);
    if (i < all.length - 1) el.append(' ');
  });
}

function prepare() {
  document.querySelectorAll<HTMLElement>('[data-split]').forEach(splitWords);
  document.querySelectorAll<HTMLElement>('[data-reveal-group]').forEach((group) => {
    [...group.children].forEach((child, i) => {
      const el = child as HTMLElement;
      el.setAttribute('data-reveal', '');
      // Stagger within each row-sized run so long grids don't wait too long.
      el.style.setProperty('--reveal-delay', `${(i % 4) * 90}ms`);
    });
  });
}

function observe() {
  const targets = document.querySelectorAll<HTMLElement>('[data-reveal], [data-split]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  targets.forEach((el) => io.observe(el));
}

prepare();
observe();
