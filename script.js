// Hero water ripple: lightweight canvas rings follow pointer movement.
(() => {
  const hero = document.querySelector(".hero");
  const canvas = document.querySelector(".ripple-canvas");
  if (!hero || !canvas) return;
  const ctx = canvas.getContext("2d");
  let width = 0, height = 0, rings = [], raf = 0;
  const resize = () => {
    const rect = hero.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width; height = rect.height;
    canvas.width = width * dpr; canvas.height = height * dpr;
    canvas.style.width = width + "px"; canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const addRipple = (x, y) => {
    rings.push({x, y, radius:3, alpha:.42, speed:1.8});
    if (rings.length > 18) rings.shift();
    if (!raf) animate();
  };
  const animate = () => {
    ctx.clearRect(0, 0, width, height);
    rings = rings.filter(r => r.alpha > .015);
    rings.forEach(r => {
      r.radius += r.speed; r.alpha *= .982;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(213, 242, 190, ${r.alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    if (rings.length) raf = requestAnimationFrame(animate);
    else raf = 0;
  };
  hero.addEventListener("pointermove", e => {
    const rect = hero.getBoundingClientRect();
    if (Math.random() > .72) addRipple(e.clientX - rect.left, e.clientY - rect.top);
  });
  hero.addEventListener("pointerdown", e => {
    const rect = hero.getBoundingClientRect();
    for (let i=0;i<4;i++) setTimeout(() => addRipple(e.clientX-rect.left,e.clientY-rect.top), i*90);
  });
  window.addEventListener("resize", resize);
  resize();
})();

// Trigger a fresh set of rings when the ripple panel is clicked or tapped.
(() => {
  const card = document.getElementById("rippleCard");
  if (!card) return;
  let timer;
  const ripple = () => {
    card.classList.remove("rippling");
    // Force reflow so the keyframe can replay on every interaction.
    void card.offsetWidth;
    card.classList.add("rippling");
    clearTimeout(timer);
    timer = setTimeout(() => card.classList.remove("rippling"), 1900);
  };
  card.addEventListener("pointerdown", ripple);
  card.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ripple(); }
  });
})();

// Before/after image reveal slider.
(() => {
  const comparison = document.getElementById("comparison");
  const range = comparison?.querySelector(".compare-range");
  const before = comparison?.querySelector(".compare-before");
  const divider = comparison?.querySelector(".compare-divider");
  if (!range || !before || !divider) return;
  const update = value => {
    before.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
    divider.style.left = `${value}%`;
  };
  range.addEventListener("input", e => update(e.target.value));
  update(range.value);
})();

// Add an in-view class to support gentle reveal on section entry.
(() => {
  const targets = document.querySelectorAll(".motion-section, .ripple-section, .compare-section, .contact-section");
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: .12});
  targets.forEach(target => observer.observe(target));
})();
