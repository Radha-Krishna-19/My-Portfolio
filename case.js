// Case-study page: demo videos play only when visible, and never by themselves for people
// who asked for less motion (they get the poster and the controls instead).
(() => {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const videos = Array.from(document.querySelectorAll('video.demo'));
  videos.forEach((v) => {
    if (calm) {
      v.removeAttribute('autoplay');
      v.pause();
      v.controls = true;
    }
  });
  if (calm || !('IntersectionObserver' in window)) return;
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) e.target.play().catch(() => {});
        else e.target.pause();
      }),
    { threshold: 0.25 },
  );
  videos.forEach((v) => seen.observe(v));
})();
