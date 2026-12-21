(() => {
  const root = document.documentElement;
  const choices = document.querySelectorAll('[data-design-choice]');
  const stills = [...document.querySelectorAll('.still')];
  const hero = document.querySelector('.hero');
  const frames = [hero.querySelector('.hero-photo'), ...stills];
  const names = ['Arrival', 'Morning light', 'Private cinema'];
  let frame = 0;
  const lamp = hero.querySelector('.arrival-light');
  const previews = [...hero.querySelectorAll('.previews button')];
  const facade = hero.querySelector('.facade');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let lightsOn = true;

  function illuminate(on, intro = false) {
    lightsOn = on;
    lamp.setAttribute('aria-pressed', String(on));
    lamp.querySelector('span').textContent = on ? 'Lights on' : 'Lights off';
    facade.classList.toggle('dark', !on);
    for (const [i, layer] of [...facade.querySelectorAll('.estate > div')].entries()) {
      layer.getAnimations().forEach(animation => animation.cancel());
      if (motion.matches) continue;
      layer.animate([{opacity: on ? 0 : 1}, {opacity: on ? 1 : 0}], {
        duration: on ? 940 : 480,
        delay: on ? (intro ? 320 : 0) + i * 410 : (3 - i) * 90,
        easing: 'ease-in-out', fill: 'backwards'
      });
    }
  }
  lamp.addEventListener('click', () => illuminate(!lightsOn));

  const times = [...hero.querySelectorAll('[data-sky]')];
  times.forEach(button => button.addEventListener('click', () => {
    facade.dataset.time = button.dataset.sky;
    times.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  }));

  // Reflected light paths measured across the pool, from left to right.
  const water = facade.querySelector('canvas');
  const ctx = water.getContext('2d');
  const glints = [70, 165, 206, 447, 535, 649, 859];
  let visible = false, tick = 0, last = 0;
  function ripple(now) {
    tick = requestAnimationFrame(ripple);
    if (now - last < 42) return;
    last = now;
    const t = now / 1000;
    ctx.clearRect(0, 0, water.width, water.height);
    ctx.fillStyle = '#ffe4a3';
    for (let y = 2; y < 208; y += 2) {
      const depth = 1 + y / 65;
      for (const x of glints) {
        const phase = x * .32 + y * 1.71;
        const swell = Math.sin(phase + t * 2) + Math.cos(x + y * .21 - t * 3);
        const shine = Math.max(0, Math.sin(phase * 2 + t * 3.2));
        ctx.globalAlpha = shine * (.64 - .0027 * y);
        ctx.fillRect(x + swell * depth * 4 - 6, y + swell, (4 + 12 * shine) * depth, depth * .72);
      }
    }
  }
  function syncWater() {
    cancelAnimationFrame(tick);
    if (ctx && visible && !document.hidden && !motion.matches && frame === 0 &&
        root.dataset.design === 'cinematic') tick = requestAnimationFrame(ripple);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncWater();
  }).observe(water);
  motion.addEventListener('change', syncWater);
  document.addEventListener('visibilitychange', syncWater);

  function displayFrame(index) {
    frame = (index + frames.length) % frames.length;
    frames.forEach((image, i) => {
      image.classList.toggle('selected', i === frame);
      image.setAttribute('aria-hidden', String(i !== frame));
    });
    hero.style.setProperty('--frame', frame);
    hero.classList.toggle('at-home', frame === 0);
    syncWater();
    previews.forEach((preview, i) => preview.setAttribute('aria-pressed', String(frame === i)));
    if (frame === 0) illuminate(true, true);
    hero.querySelector('.frame-label').textContent = names[frame];
  }
  previews.forEach((button, i) => button.addEventListener('click', () => displayFrame(i)));
  hero.querySelectorAll('.film-controls > button').forEach((button, i) => {
    button.addEventListener('click', () => displayFrame(frame + (i ? 1 : -1)));
  });

  function applyDesign(name) {
    root.dataset.design = name;
    choices.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.designChoice === name));
    });
    if (name === 'cinematic') {
      for (const image of stills) {
        if (!image.hasAttribute('src')) image.src = 'assets/v2/' + image.dataset.file + '.jpg';
      }
      displayFrame(0);
    } else {
      syncWater();
      frames[0].removeAttribute('aria-hidden');
    }
  }

  choices.forEach(button => button.addEventListener('click', () => {
    const name = button.dataset.designChoice;
    if (root.dataset.design === name) return;
    // Keep the room in place as the sections above it change height.
    const anchor = button.closest('#experience')?.querySelector('.experience-shell');
    const before = anchor?.getBoundingClientRect().top;
    applyDesign(name);
    if (anchor) window.scrollBy({top: anchor.getBoundingClientRect().top - before, behavior:'instant'});
    try { localStorage.setItem('vesper.design', name); } catch {}
    const url = new URL(location.href);
    url.searchParams.set('design', name);
    history.replaceState(history.state, '', url);
  }));
  applyDesign(root.dataset.design);
})();
