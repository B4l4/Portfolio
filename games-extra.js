/* Extra games: 2048, Connect Four (bot / 2P), Memory Match. Load after game-zone.js, before animations.js */
(function(){
  const bar=document.querySelector('.gz-selector-bar'), main=document.querySelector('.gz-main-content');
  if(!bar||!main) return;
  const $=(s,r=document)=>r.querySelector(s);
  const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
  function add(id,label,html,init){
    const b=document.createElement('button'); b.className='gz-tab-btn'; b.innerHTML=label; b.onclick=()=>switchGame(id,b); bar.append(b);
    const s=document.createElement('section'); s.id=id; s.className='gz-card game-container';
    s.innerHTML='<div class="terminal-header"><div class="terminal-dots"><span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span></div></div><div class="game-card-body">'+html+'</div>';
    main.append(s); init(s);
  }

  /* ---------- 2048 ---------- */
  add('g2048','<span class="tab-icon">🔢</span> 2048',
  '<div class="gz-status-badge">Join the tiles — reach 2048!</div><div class="g48-top"><span>Score: <b class="sc">0</b></span><span>Best: <b class="bs">0</b></span></div><div class="g48-board"></div><button class="gz-btn-restart">New Game</button><small class="hint">Arrow keys / WASD or swipe</small>',
  s=>{
    const N=4,board=$('.g48-board',s),st=$('.gz-status-badge',s),sc=$('.sc',s),bs=$('.bs',s);
    let tiles,uid,score,over,won,lock,best=+(ls.get('g48best')||0); bs.textContent=best;
    for(let i=0;i<16;i++){const d=document.createElement('div');d.className='g48-bg';d.style.setProperty('--r',i/N|0);d.style.setProperty('--c',i%N);board.append(d)}
    const draw=t=>{t.el.style.setProperty('--r',t.r);t.el.style.setProperty('--c',t.c);t.el.style.setProperty('--h',190+(Math.log2(t.v)-1)*32);t.el.textContent=t.v};
    const mk=(r,c,v)=>{const t={r,c,v,el:document.createElement('div')};t.el.className='g48-tile new';board.append(t.el);tiles.push(t);draw(t)};
    function spawn(){const used=new Set(tiles.map(t=>t.r*N+t.c)),free=[];for(let i=0;i<16;i++)if(!used.has(i))free.push(i);if(!free.length)return;const i=free[Math.random()*free.length|0];mk(i/N|0,i%N,Math.random()<.9?2:4)}
    function reset(){board.querySelectorAll('.g48-tile').forEach(e=>e.remove());tiles=[];score=0;over=won=lock=false;sc.textContent=0;st.textContent='Join the tiles — reach 2048!';spawn();spawn()}
    const pos=(d,i,j)=>d==0?[i,j]:d==2?[i,N-1-j]:d==1?[j,i]:[N-1-j,i];
    function move(d){
      if(over||lock)return;
      const g=Array.from({length:N},()=>Array(N).fill(null));tiles.forEach(t=>g[t.r][t.c]=t);
      let moved=false;const gone=[];
      for(let i=0;i<N;i++){
        const out=[];
        for(let j=0;j<N;j++){const[r,c]=pos(d,i,j),t=g[r][c];if(!t)continue;const p=out[out.length-1];
          if(p&&!p.m&&p.v===t.v){p.v*=2;p.m=1;score+=p.v;t.into=p;gone.push(t)}else out.push(t)}
        out.forEach((t,j)=>{const[r,c]=pos(d,i,j);if(t.r!==r||t.c!==c)moved=true;t.r=r;t.c=c});
      }
      if(!moved&&!gone.length)return;
      lock=true;
      gone.forEach(t=>{t.r=t.into.r;t.c=t.into.c;draw(t)});
      tiles=tiles.filter(t=>!t.into);
      tiles.forEach(t=>{t.el.classList.remove('new','merge');draw(t);if(t.m){t.m=0;setTimeout(()=>t.el.classList.add('merge'),130)}});
      setTimeout(()=>{gone.forEach(t=>t.el.remove());spawn();lock=false;check()},140);
      sc.textContent=score;if(score>best){best=score;ls.set('g48best',best);bs.textContent=best}
    }
    function check(){
      if(!won&&tiles.some(t=>t.v>=2048)){won=true;st.textContent='You made 2048! Keep going 🎉'}
      if(tiles.length<16)return;
      if(!tiles.some(a=>tiles.some(b=>Math.abs(a.r-b.r)+Math.abs(a.c-b.c)===1&&a.v===b.v))){over=true;st.textContent='Game over — no moves left'}
    }
    const keys={ArrowLeft:0,a:0,ArrowUp:1,w:1,ArrowRight:2,d:2,ArrowDown:3,s:3};
    document.addEventListener('keydown',e=>{if(!s.classList.contains('active')||!(e.key in keys))return;e.preventDefault();move(keys[e.key])});
    let sx,sy;
    board.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
    board.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
      if(Math.max(Math.abs(dx),Math.abs(dy))<24)return;move(Math.abs(dx)>Math.abs(dy)?(dx<0?0:2):(dy<0?1:3))},{passive:true});
    $('.gz-btn-restart',s).onclick=reset;reset();
  });

  /* ---------- Connect Four ---------- */
  add('connect4','<span class="tab-icon">🔵🔴</span> Connect 4',
  '<div class="gz-status-badge">Your turn (Cyan)</div><div class="ttt-difficulty-wrapper"><label>Mode:</label><select class="c4-mode"><option value="bot">vs Bot</option><option value="2p">2 Players</option></select><select class="c4-lvl"><option value="2">Easy</option><option value="4" selected>Medium</option><option value="6">Hard</option></select></div><div class="c4-board"></div><button class="gz-btn-restart">New Game</button>',
  s=>{
    const R=6,C=7,board=$('.c4-board',s),st=$('.gz-status-badge',s),mode=$('.c4-mode',s),lvl=$('.c4-lvl',s);
    const W=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++)[[0,1],[1,0],[1,1],[1,-1]].forEach(([dr,dc])=>{const w=[];for(let k=0;k<4;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>=R||cc<0||cc>=C)return;w.push(rr*C+cc)}W.push(w)});
    let b,turn,over,busy;const cells=[];
    for(let c=0;c<C;c++){const col=document.createElement('button');col.className='c4-col';col.setAttribute('aria-label','Drop in column '+(c+1));
      for(let r=0;r<R;r++){const d=document.createElement('div');d.className='c4-cell';cells[r*C+c]=d;col.append(d)}
      col.onclick=()=>human(c);board.append(col)}
    const row=(b,c)=>{for(let r=R-1;r>=0;r--)if(!b[r*C+c])return r;return -1};
    const win=(b,p)=>W.find(w=>w.every(i=>b[i]===p));
    const vsBot=()=>mode.value==='bot';
    const label=()=>{st.textContent=vsBot()?(turn==1?'Your turn (Cyan)':'Bot thinking...'):'Player '+turn+"'s turn ("+(turn==1?'Cyan':'Pink')+')'};
    function reset(){b=Array(R*C).fill(0);turn=1;over=busy=false;cells.forEach(d=>d.className='c4-cell');lvl.style.display=vsBot()?'':'none';label()}
    function drop(c){
      const r=row(b,c);if(r<0)return false;
      b[r*C+c]=turn;const d=cells[r*C+c];d.style.setProperty('--r',r);d.classList.add('p'+turn);
      const w=win(b,turn);
      if(w){over=true;w.forEach(i=>cells[i].classList.add('w'));st.textContent=vsBot()?(turn==1?'You win! 🎉':'Bot Wins!'):'Player '+turn+' Wins!'}
      else if(b.every(Boolean)){over=true;st.textContent='Game Draw!'}
      else{turn=3-turn;label()}
      return true;
    }
    function human(c){if(over||busy||(vsBot()&&turn==2))return;
      if(drop(c)&&!over&&vsBot()){busy=true;setTimeout(()=>{if(!over&&turn==2)drop(pick(b));busy=false},450)}}
    const order=[3,2,4,1,5,0,6];
    function ev(b){let s=0;W.forEach(w=>{let a=0,o=0;w.forEach(i=>{if(b[i]==2)a++;else if(b[i]==1)o++});if(a&&o)return;if(a==3)s+=5;else if(a==2)s+=2;if(o==3)s-=6;else if(o==2)s-=2});for(let r=0;r<R;r++)if(b[r*C+3]==2)s+=3;return s}
    function mm(b,d,al,be,max){
      if(win(b,2))return 1e5+d;if(win(b,1))return -1e5-d;
      if(!d||b.every(Boolean))return ev(b);
      let best=max?-1/0:1/0;
      for(const c of order){const r=row(b,c);if(r<0)continue;b[r*C+c]=max?2:1;const v=mm(b,d-1,al,be,!max);b[r*C+c]=0;
        if(max){best=Math.max(best,v);al=Math.max(al,v)}else{best=Math.min(best,v);be=Math.min(be,v)}if(al>=be)break}
      return best;
    }
    function pick(b){let bc=null,bv=-1/0;const d=+lvl.value;
      for(const c of order){const r=row(b,c);if(r<0)continue;b[r*C+c]=2;const v=mm(b,d-1,-1/0,1/0,false)+(d<3?Math.random()*40-20:0);b[r*C+c]=0;if(v>bv){bv=v;bc=c}}
      return bc}
    mode.onchange=lvl.onchange=reset;$('.gz-btn-restart',s).onclick=reset;reset();
  });

  /* ---------- Memory Match ---------- */
  add('memory','<span class="tab-icon">🧠</span> Memory',
  '<div class="gz-status-badge">Find all 8 pairs</div><div class="g48-top"><span>Moves: <b class="mv">0</b></span><span>Time: <b class="tm">0</b>s</span></div><div class="mem-grid"></div><button class="gz-btn-restart">Shuffle</button>',
  s=>{
    const grid=$('.mem-grid',s),st=$('.gz-status-badge',s),mv=$('.mv',s),tm=$('.tm',s);
    const E=['🚀','💻','🎮','⚡','🔥','🧠','🎯','🛰️'];let first,lock,moves,found,t0,timer;
    function reset(){
      clearInterval(timer);timer=null;grid.innerHTML='';moves=found=0;first=null;lock=false;mv.textContent=0;tm.textContent=0;st.textContent='Find all 8 pairs';
      [...E,...E].sort(()=>Math.random()-.5).forEach(e=>{const c=document.createElement('button');c.className='mem-card';c.dataset.e=e;
        c.innerHTML='<div class="mem-inner"><div class="mem-face mem-front">?</div><div class="mem-face mem-back">'+e+'</div></div>';c.onclick=()=>flip(c);grid.append(c)});
    }
    function flip(c){
      if(lock||c===first||c.classList.contains('matched'))return;
      if(!timer){t0=Date.now();timer=setInterval(()=>tm.textContent=(Date.now()-t0)/1000|0,500)}
      c.classList.add('flipped');
      if(!first){first=c;return}
      mv.textContent=++moves;
      if(first.dataset.e===c.dataset.e){first.classList.add('matched');c.classList.add('matched');first=null;
        if(++found==8){clearInterval(timer);st.textContent='You won in '+moves+' moves! 🎉'}}
      else{lock=true;const a=first;first=null;setTimeout(()=>{a.classList.remove('flipped');c.classList.remove('flipped');lock=false},800)}
    }
    $('.gz-btn-restart',s).onclick=reset;reset();
  });
})();
