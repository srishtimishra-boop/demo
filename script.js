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
  const targets = document.querySelectorAll(".motion-section, .ripple-section, .compare-section, .three-d-section, .glass-section, .trail-section, .contact-section");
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


// Interactive 3D composition: pointer position controls perspective and depth.
(() => {
  const stage = document.getElementById("threeDStage");
  if (!stage) return;
  const main = stage.querySelector(".object-main");
  const back = stage.querySelector(".object-back");
  const front = stage.querySelector(".object-front");
  const reset = () => {
    main.style.transform = "translateZ(70px) rotateY(-18deg) rotateX(8deg)";
    back.style.transform = "translate(-115px,-55px) translateZ(-55px) rotateY(24deg) rotateZ(-13deg)";
    front.style.transform = "translate(145px,105px) translateZ(120px)";
  };
  stage.addEventListener("pointermove", e => {
    if (e.pointerType === "touch") return;
    const r = stage.getBoundingClientRect(), x = (e.clientX-r.left)/r.width-.5, y = (e.clientY-r.top)/r.height-.5;
    main.style.transform = `translateZ(70px) rotateY(${-18+x*30}deg) rotateX(${8-y*24}deg)`;
    back.style.transform = `translate(${-115-x*24}px,${-55-y*20}px) translateZ(-55px) rotateY(${24+x*15}deg) rotateZ(-13deg)`;
    front.style.transform = `translate(${145+x*28}px,${105+y*25}px) translateZ(120px)`;
  });
  stage.addEventListener("pointerleave", reset);
  stage.addEventListener("blur", reset);
})();

// Scroll image trail: images follow pointer movement and scroll position, then fade out.
(() => {
  const stage = document.getElementById("trailStage"), holder = document.getElementById("trailImages");
  if (!stage || !holder) return;
  const images = [
    "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=500&q=80",
    "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=500&q=80"
  ];
  let lastX=-1000,lastY=-1000,lastTime=0,index=0;
  const spawn = (clientX,clientY) => {
    const r=stage.getBoundingClientRect(),x=clientX-r.left,y=clientY-r.top,now=performance.now();
    if(x<0||y<0||x>r.width||y>r.height||Math.hypot(x-lastX,y-lastY)<55||now-lastTime<95)return;
    lastX=x;lastY=y;lastTime=now;
    const img=document.createElement("img");img.className="trail-image";img.src=images[index++%images.length];img.alt="";img.draggable=false;
    img.style.left=x+"px";img.style.top=y+"px";img.style.setProperty("--tilt",(Math.random()*18-9).toFixed(1)+"deg");
    holder.appendChild(img);img.addEventListener("animationend",()=>img.remove(),{once:true});
    while(holder.children.length>9)holder.firstElementChild.remove();
  };
  stage.addEventListener("pointermove",e=>spawn(e.clientX,e.clientY));
  stage.addEventListener("pointerdown",e=>{lastX=-1000;lastY=-1000;lastTime=0;spawn(e.clientX,e.clientY);});
  let ticking=false;
  window.addEventListener("scroll",()=>{
    if(ticking)return;ticking=true;
    requestAnimationFrame(()=>{
      const r=stage.getBoundingClientRect();
      if(r.bottom>0&&r.top<innerHeight){
        const x=Math.min(r.width-40,Math.max(40,r.width*(.35+Math.sin(scrollY*.012)*.18)));
        const y=Math.min(r.height-50,Math.max(50,r.height*(.45+Math.cos(scrollY*.009)*.12)));
        spawn(r.left+x,r.top+y);
      }
      ticking=false;
    });
  },{passive:true});
})();
