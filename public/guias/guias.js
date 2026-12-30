// Card rotativo compacto dos guias: gira as 3 variantes, toque avança.
document.querySelectorAll('[data-card]').forEach((card) => {
  const slides = [...card.querySelectorAll('.slide')];
  const dots = [...card.querySelectorAll('.dots span')];
  if (slides.length < 2) return;
  let i = 0;
  const show = (n) => {
    i = (n + slides.length) % slides.length;
    slides.forEach((s, j) => s.classList.toggle('on', j === i));
    dots.forEach((d, j) => d.classList.toggle('on', j === i));
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timer = still ? null : setInterval(() => show(i + 1), 4500);
  card.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    show(i + 1);
    if (timer) { clearInterval(timer); timer = setInterval(() => show(i + 1), 4500); }
  });
});
