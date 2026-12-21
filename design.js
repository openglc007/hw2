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

  function displayFrame(index) {
    frame = (index + frames.length) % frames.length;
    frames.forEach((image, i) => {
      image.classList.toggle('selected', i === frame);
      image.setAttribute('aria-hidden', String(i !== frame));
    });
    hero.style.setProperty('--frame', frame);
    hero.classList.toggle('at-home', frame === 0);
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
