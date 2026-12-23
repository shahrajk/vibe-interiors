/* Scroll and entrance motion. The page is complete without this file. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const all = (selector) => [...document.querySelectorAll(selector)];
  const bar = document.querySelector('#bar');
  const logo = bar.querySelector('.logo');
  const links = document.querySelector('#links');
  const menu = document.querySelector('#menu');
  const hero = document.querySelector('.hero');

  /* Menu: spread out at the top, two floating pills in the middle once scrolling */
  function measureBar() {
    const compact = getComputedStyle(menu).display !== 'none';
    const right = compact ? menu : links;
    const gap = 8;
    const total = logo.offsetWidth + gap + right.offsetWidth;
    const start = (bar.clientWidth - total) / 2;
    bar.style.setProperty('--logo-x', `${start - logo.offsetLeft}px`);
    bar.style.setProperty('--links-x', `${start + logo.offsetWidth + gap - right.offsetLeft}px`);
  }
  const closeMenu = () => { links.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(links.classList.toggle('open')));
  });
  links.addEventListener('click', closeMenu);
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', (event) => { if (!bar.contains(event.target)) closeMenu(); });

  /* The opening photo shrinks away as you scroll */
  let queued = false;
  function onScroll() {
    queued = false;
    const y = Math.max(0, scrollY);
    bar.classList.toggle('float', y > Math.min(240, innerHeight * 0.3));
    if (!still && y <= hero.offsetHeight) hero.style.setProperty('--shrink', 1 - 0.166 * (y / hero.offsetHeight));
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { measureBar(); queue(); });
  measureBar();
  onScroll();
  document.fonts?.ready.then(measureBar);
  addEventListener('load', measureBar);

  /* Letters arrive one by one out of a blur. Screen readers get the whole sentence. */
  for (const line of all('[data-letters]')) {
    const text = line.textContent;
    const visible = document.createElement('span');
    visible.setAttribute('aria-hidden', 'true');
    let order = 0;
    text.split(' ').forEach((word, index) => {
      if (index) visible.append(' ');
      const box = document.createElement('span');
      box.className = 'word';
      for (const letter of word) {
        const span = document.createElement('span');
        span.className = 'letter';
        span.textContent = letter;
        span.style.setProperty('--i', order++);
        box.append(span);
      }
      visible.append(box);
    });
    const spoken = Object.assign(document.createElement('span'), { className: 'spoken', textContent: text });
    line.replaceChildren(spoken, visible);
  }

  /* Numbers count up when they come into view */
  function count(element) {
    const goal = element.dataset.count;
    const decimals = (goal.split('.')[1] || '').length;
    const began = performance.now();
    const step = (now) => {
      const part = Math.min(1, (now - began) / 1600);
      element.textContent = (goal * (1 - (1 - part) ** 3)).toFixed(decimals);
      if (part < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  const seen = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      target.classList.add('in');
      if (target.dataset.count && !still) count(target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  all('.hero [data-letters], .hero [data-rise]').forEach((element) => requestAnimationFrame(() => element.classList.add('in')));
  all('.head, .stats > a, [data-reveal], .foot [data-letters], [data-count]').forEach((element) => seen.observe(element));

  /* Endless strips: a second copy follows the first so the loop has no gap */
  const running = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => target.classList.toggle('run', isIntersecting));
  });
  for (const strip of all('.marquee')) {
    const list = strip.querySelector('ul');
    const copy = list.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    strip.append(copy);
    const pace = () => strip.style.setProperty('--time', `${list.offsetWidth / strip.dataset.speed}s`);
    pace();
    new ResizeObserver(pace).observe(list);
    running.observe(strip);
  }

  /* Projects move on by themselves until someone points at, focuses or swipes them */
  const stage = document.querySelector('#stage');
  const work = document.querySelector('#work');
  let paused = false;
  let visible = false;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.4 }).observe(stage);
  work.addEventListener('pointerenter', () => { paused = true; });
  work.addEventListener('pointerleave', () => { paused = false; });
  work.addEventListener('focusin', () => { paused = true; });
  work.addEventListener('focusout', () => { paused = false; });
  if (!still) setInterval(() => {
    if (visible && !paused && !document.hidden && !document.querySelector('dialog[open]')) Slider.go(Slider.current + 1);
  }, 4000);

  let from = null;
  let swiped = false;
  stage.addEventListener('pointerdown', (event) => { from = event.clientX; swiped = false; });
  addEventListener('pointerup', (event) => {
    if (from === null) return;
    const moved = event.clientX - from;
    from = null;
    if (Math.abs(moved) < 40) return;
    swiped = true;
    Slider.go(Slider.current + (moved < 0 ? 1 : -1));
  });
  addEventListener('pointercancel', () => { from = null; });
  stage.addEventListener('click', (event) => { if (swiped) { event.stopPropagation(); swiped = false; } }, true);
  stage.addEventListener('dragstart', (event) => event.preventDefault());
})();
