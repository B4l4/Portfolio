/* More motion: particle network, text scramble, hero parallax, tech marquee */
(function(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // particle network
  const cv=document.createElement('canvas');cv.className='particles';document.body.prepend(cv);
  const ctx=cv.getContext('2d');let W,H,mx=-999,my=-999;const ps=[];
  const size=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight};size();addEventListener('resize',size);
  for(let i=0,n=Math.min(70,innerWidth/18|0);i<n;i++)ps.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4});
  addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY});
  (function loop(){
    ctx.clearRect(0,0,W,H);
    ps.forEach((p,i)=>{
      p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
      const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy);if(d>0&&d<120){p.x+=dx/d*1.5;p.y+=dy/d*1.5}
      ctx.fillStyle='rgba(0,212,255,.6)';ctx.beginPath();ctx.arc(p.x,p.y,1.6,0,7);ctx.fill();
      for(let j=i+1;j<ps.length;j++){const q=ps[j],l=Math.hypot(p.x-q.x,p.y-q.y);
        if(l<120){ctx.strokeStyle='rgba(0,212,255,'+.18*(1-l/120)+')';ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}
    });
    requestAnimationFrame(loop);
  })();
  // headline scramble on reveal
  const chars='!<>-_\\/[]{}=+*^?#01';
  function scramble(el){const t=el.textContent,tot=t.length+9;let f=0;el.setAttribute('aria-label',t);
    const id=setInterval(()=>{el.textContent=[...t].map((ch,i)=>ch===' '||i<f-8?ch:chars[Math.random()*chars.length|0]).join('');
      if(++f>tot){el.textContent=t;clearInterval(id)}},35)}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){scramble(e.target);io.unobserve(e.target)}}),{threshold:.6});
  document.querySelectorAll('.section-head h2').forEach(h=>io.observe(h));
  // hero parallax
  const hero=document.querySelector('.hero-grid');
  if(hero)addEventListener('pointermove',e=>{hero.style.setProperty('--px',(e.clientX/innerWidth-.5).toFixed(3));hero.style.setProperty('--py',(e.clientY/innerHeight-.5).toFixed(3))});
  // tech marquee
  const home=document.getElementById('home');
  if(home&&document.getElementById('about')){
    const row=['HTML5','CSS3','JavaScript','PHP','MySQL','SQL','Git & GitHub','Responsive Design','Database Design'].map(t=>'<span>'+t+'</span>').join('');
    const m=document.createElement('div');m.className='marquee';m.innerHTML='<div class="track">'+row+row+'</div>';home.after(m);
  }
})();
