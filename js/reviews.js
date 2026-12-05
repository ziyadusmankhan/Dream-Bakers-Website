const carousel = document.getElementById('reviewCarousel');

if (carousel) {
  const slides = [...carousel.querySelectorAll('[data-review-slide]')];
  const status = document.getElementById('reviewStatus');
  const previous = document.getElementById('reviewPrevious');
  const next = document.getElementById('reviewNext');
  const toggle = document.getElementById('reviewToggle');
  const pauseIcon = toggle.querySelector('[data-pause-icon]');
  const playIcon = toggle.querySelector('[data-play-icon]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let timer = null;
  let announcementTimer = null;
  let paused = false;
  let hovered = false;
  let focused = false;

  function stopRotation() {
    clearTimeout(timer);
    timer = null;
  }

  function updateToggle() {
    toggle.setAttribute('aria-label', paused ? 'Resume automatic review rotation' : 'Pause automatic review rotation');
    pauseIcon.hidden = paused;
    playIcon.hidden = !paused;
  }

  function announce(message) {
    status.textContent = message;
    status.setAttribute('aria-live', 'polite');
    clearTimeout(announcementTimer);
    announcementTimer = setTimeout(() => status.setAttribute('aria-live', 'off'), 1800);
  }

  function showSlide(index, manual = false) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      slide.hidden = position !== current;
      slide.setAttribute('aria-label', `Reviews ${position * 2 + 1} and ${position * 2 + 2} of ${slides.length * 2}`);
    });
    const first = current * 2 + 1;
    const last = Math.min(first + 1, slides.length * 2);
    const message = `Showing reviews ${first}–${last} of ${slides.length * 2}`;
    if (manual) announce(message);
    else {
      status.textContent = message;
      status.setAttribute('aria-live', 'off');
    }
    stopRotation();
    scheduleRotation();
  }

  function scheduleRotation() {
    stopRotation();
    if (paused || hovered || focused || document.hidden || slides.length < 2) return;
    timer = setTimeout(() => showSlide(current + 1), 10000);
  }

  previous.addEventListener('click', () => showSlide(current - 1, true));
  next.addEventListener('click', () => showSlide(current + 1, true));
  toggle.addEventListener('click', () => {
    paused = !paused;
    updateToggle();
    scheduleRotation();
  });
  carousel.addEventListener('mouseenter', () => { hovered = true; stopRotation(); });
  carousel.addEventListener('mouseleave', () => { hovered = false; scheduleRotation(); });
  carousel.addEventListener('focusin', () => { focused = true; stopRotation(); });
  carousel.addEventListener('focusout', event => {
    if (carousel.contains(event.relatedTarget)) return;
    focused = false;
    scheduleRotation();
  });
  document.addEventListener('visibilitychange', scheduleRotation);
  reducedMotion.addEventListener('change', scheduleRotation);

  updateToggle();
  showSlide(0);
}
