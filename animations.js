/* Animation layer — load BEFORE script.js on index.html */
(function(){
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];

  // ambient background + scroll progress
  const orbs = document.createElement('div'); orbs.className = 'bg-orbs'; orbs.innerHTML = '<span></span><span></span><span></span>';
  const bar = document.createElement('div'); bar.className = 'scroll-progress';
  document.body.prepend(orbs, bar);

  // header state + progress (rAF-throttled)
  const header = document.querySelector('header'); let tick = false;
  function onScroll(){
    if(tick) return; tick = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
      if(header) header.classList.toggle('scrolled', scrollY > 24);
      tick = false;
    });
  }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // stagger groups: move .reveal onto children
  ['.projects-grid','.contact-grid','.skills-table'].forEach(sel => $$(sel).forEach(g => g.classList.remove('reveal')));
  ['.projects-grid > *','.contact-grid > *','.skills-row:not(.head)'].forEach(sel => $$(sel).forEach(el => el.classList.add('reveal')));
  ['.journey-grid','.projects-grid','.contact-grid','.skills-table'].forEach(sel => $$(sel).forEach(g => {
    [...g.children].forEach((c, i) => c.style.setProperty('--d', (i * 0.09) + 's'));
  }));
  // pages without script.js (games.html)
  $$('.gz-hero-section, .gz-selector-bar').forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add('show'); io.unobserve(e.target); }
  }), {threshold: .12});
  $$('.reveal').forEach(el => io.observe(el));

  // terminal line order
  $$('.terminal-body .line').forEach((l, i) => l.style.setProperty('--i', i));

  // mobile menu
  const burger = document.getElementById('burger'), links = document.getElementById('navLinks');
  if(burger && links){
    $$('li', links).forEach((li, i) => li.style.setProperty('--k', i));
    burger.setAttribute('aria-expanded', 'false');
    const sync = () => { const o = links.classList.contains('open'); burger.classList.toggle('is-open', o); burger.setAttribute('aria-expanded', o); };
    burger.addEventListener('click', () => setTimeout(sync));
    $$('a', links).forEach(a => a.addEventListener('click', () => setTimeout(sync)));
  }

  if(reduce) return;

  // tilt + spotlight cards
  $$('.journey-card, .project-card:not(.placeholder), .contact-card').forEach(el => {
    el.classList.add('tilt');
    const finish = () => el.classList.add('done');
    if(el.classList.contains('reveal')){
      el.addEventListener('transitionend', e => { if(e.target === el && e.propertyName === 'transform' && el.classList.contains('show')) finish(); });
    } else finish();
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
      if(fine){ el.style.setProperty('--ry', (x - .5) * 8 + 'deg'); el.style.setProperty('--rx', (.5 - y) * 8 + 'deg'); }
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });

  if(fine){
    // magnetic buttons
    $$('.btn, .nav-cta, .gz-btn-back, .gz-btn-restart, .gz-btn-action').forEach(b => {
      b.classList.add('mag');
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--tx', (e.clientX - r.left - r.width / 2) * .2 + 'px');
        b.style.setProperty('--ty2', (e.clientY - r.top - r.height / 2) * .3 + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty2', '0px'); });
    });
    // cursor glow
    const glow = document.createElement('div'); glow.className = 'cursor-glow'; document.body.append(glow);
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; glow.style.opacity = 1; });
    document.addEventListener('pointerleave', () => glow.style.opacity = 0);
    (function loop(){ gx += (tx - gx) * .12; gy += (ty - gy) * .12; glow.style.transform = `translate(${gx}px,${gy}px)`; requestAnimationFrame(loop); })();
  }

  // Game Zone feedback
  const retrigger = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  function confetti(){
    const colors = ['#00d4ff','#ff007a','#ffbd2e','#27c93f','#0070f3'];
    for(let i = 0; i < 36; i++){
      const c = document.createElement('i'); c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw'; c.style.background = colors[i % colors.length];
      c.style.setProperty('--cx', (Math.random() * 200 - 100) + 'px');
      c.style.animationDelay = Math.random() * .4 + 's';
      document.body.append(c); setTimeout(() => c.remove(), 2400);
    }
  }
  $$('.gz-status-badge').forEach(b => new MutationObserver(() => {
    retrigger(b, 'badge-pop');
    if(/beat the bot|correct|point for you|solved|you win|you won|player [a-z0-9]+ wins|made 2048/i.test(b.textContent)) confetti();
  }).observe(b, {childList:true, characterData:true, subtree:true}));
  ['rps-user-choice','rps-bot-choice'].forEach(id => {
    const el = document.getElementById(id);
    if(el) new MutationObserver(() => retrigger(el, 'flip')).observe(el, {childList:true, characterData:true, subtree:true});
  });
})();
