(function(){
  const E = window.ELVES, K = window.ELFKIT;
  if (!E || !K) return;
  const ITEMS = Object.keys(E.WORDS).map(d=>({ d:+d, word:E.WORDS[d].toLocaleUpperCase("en") }));
  const letters = w => w.replace(/[^A-Z]/g,"");
  const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [a[i],a[j]]=[a[j],a[i]]; } return a; };
  const pick = (n, f) => shuffle(f ? ITEMS.filter(f) : ITEMS).slice(0, n);
  const icon = d => E.svg(E.ICONS[d]);
  const shake = el => el.animate([{transform:"translateX(0)"},{transform:"translateX(-6px)"},{transform:"translateX(6px)"},{transform:"translateX(0)"}],{duration:300});
  const C = n => n + " " + K.COIN;

  const PRAISE = ["GREAT JOB!","WELL DONE!","AWESOME!","YOU'RE A STAR!","SUPER!","FANTASTIC!","BRILLIANT!","WOW!","AMAZING!","YES!"];
  const cheerEl = document.createElement("div");
  cheerEl.className = "cheer";
  cheerEl.setAttribute("aria-live","polite");
  cheerEl.innerHTML = '<img alt=""><span class="bub"></span>';
  document.body.appendChild(cheerEl);
  let cheerT = null, lastPraise = "";
  function cheerElf(){
    const mine = K.PETS.find(p=>p.id===K.buddy());
    return mine || K.PETS[Math.random()*K.PETS.length|0];
  }
  function phrase(el){
    const list = (el && el.say) || PRAISE;
    let w; do { w = list[Math.random()*list.length|0]; } while (w === lastPraise && list.length > 1);
    lastPraise = w;
    return w;
  }
  function cheer(){
    const el = cheerElf();
    const w = phrase(el);
    cheerEl.querySelector("img").src = K.elfURL(el);
    const bub = cheerEl.querySelector(".bub");
    bub.textContent = w;
    bub.style.color = el.ink || "";
    cheerEl.classList.remove("show"); void cheerEl.offsetWidth; cheerEl.classList.add("show");
    clearTimeout(cheerT);
    cheerT = setTimeout(()=>cheerEl.classList.remove("show"), 1400);
  }

  const LEVELS = [
    { name:"EASY",   stars:"★",   coins:5  },
    { name:"MEDIUM", stars:"★★",  coins:10 },
    { name:"HARD",   stars:"★★★", coins:20 }
  ];

  const ov = document.getElementById("games");
  const body = document.getElementById("gBody");
  const title = document.getElementById("gTitle");
  const back = document.getElementById("gBack");
  let backTo = null, playToken = 0;

  function openOv(fn){ ov.classList.add("show"); document.body.style.overflow = "hidden"; fn(); }
  document.getElementById("gamesBtn").addEventListener("click", ()=>openOv(menu));
  document.getElementById("petsBtn").addEventListener("click", ()=>openOv(()=>shop(null)));
  document.getElementById("coinPill").addEventListener("click", ()=>openOv(()=>shop(null)));
  document.getElementById("gClose").addEventListener("click", close);
  back.addEventListener("click", ()=>{ if (backTo) backTo(); });
  document.addEventListener("keydown", e=>{ if (e.key === "Escape" && ov.classList.contains("show")) close(); });
  function close(){ cheerEl.classList.remove("show"); ov.classList.remove("show"); body.innerHTML = ""; document.body.style.overflow = ""; }
  function screen(t, prev){
    playToken++;
    title.textContent = t;
    backTo = prev;
    back.style.visibility = prev ? "visible" : "hidden";
    body.innerHTML = "";
    body.scrollTop = 0;
  }
  function coinBar(){
    const bar = document.createElement("div");
    bar.className = "coinbar";
    bar.innerHTML = '<span class="cb">' + C(K.coins()) + '</span>';
    const b = document.createElement("button");
    b.className = "cbtn"; b.innerHTML = K.HAT + " MY ELVES";
    b.onclick = ()=> shop(menu);
    bar.appendChild(b);
    return bar;
  }

  const GAMES = [
    { name:"WORD SEARCH",    ic:11, fn:wordSearch, lv:["3 SHORT WORDS","6 WORDS + DIAGONAL","10 WORDS, ALL DIRECTIONS, ONLY PICTURES"] },
    { name:"MEMORY",         ic:25, fn:memory,     lv:["4 PAIRS OF PICTURES","6 PAIRS: PICTURE + WORD","10 PAIRS: PICTURE + WORD"] },
    { name:"MIXED-UP WORDS", ic:9,  fn:scramble,   lv:["SHORT WORDS + FIRST LETTER","LONGER WORDS","LONG WORDS, NO PICTURE, EXTRA LETTERS"] },
    { name:"WHAT IS IT?",    ic:1,  fn:quiz,       lv:["3 ANSWERS","4 ANSWERS","READ THE WORD, 6 PICTURES, BEAT THE CLOCK"] },
    { name:"HANGMAN",        ic:2,  fn:hangman,    lv:["SHORT WORDS + PICTURE","LONGER WORDS + PICTURE","LONG WORDS, NO PICTURE, 5 TRIES"] }
  ];

  function menu(){
    screen("GAMES", null);
    body.appendChild(coinBar());
    const m = document.createElement("div");
    m.className = "gmenu";
    GAMES.forEach(g=>{
      const b = document.createElement("button");
      b.className = "gcard";
      b.innerHTML = '<span class="ge">'+icon(g.ic)+'</span><span>'+g.name+'</span>';
      b.onclick = ()=> levels(g);
      m.appendChild(b);
    });
    body.appendChild(m);
  }

  function levels(g){
    screen(g.name, menu);
    body.insertAdjacentHTML("beforeend", '<div class="scpic">'+icon(g.ic)+'</div><p class="ginfo">CHOOSE A LEVEL</p>');
    const wrap = document.createElement("div");
    wrap.className = "levels";
    LEVELS.forEach((L,i)=>{
      const b = document.createElement("button");
      b.className = "lvl l" + i;
      b.innerHTML = '<span class="st">'+L.stars+'</span><span class="ln">'+L.name+'<small>'+g.lv[i]+'</small></span><span class="lc">+'+C(L.coins)+'</span>';
      b.onclick = ()=> play(g, i);
      wrap.appendChild(b);
    });
    body.appendChild(wrap);
  }

  function play(g, lv){
    screen(g.name + " · " + LEVELS[lv].name, ()=>levels(g));
    const token = playToken;
    g.fn(lv, (msg, d, coins)=>{ if (token === playToken && ov.classList.contains("show")) win(g, lv, msg, d, coins); });
  }

  function win(g, lv, msg, d, coins){
    if (coins === undefined) coins = LEVELS[lv].coins;
    K.add(coins);
    E.confetti();
    screen(g.name + " · " + LEVELS[lv].name, ()=>levels(g));
    cheerEl.classList.remove("show");
    const el = cheerElf();
    body.innerHTML = '<div class="gwin"><div class="winelf"><img class="bigelf jump" src="'+K.elfURL(el)+'" alt=""><span class="bub" style="color:'+el.ink+'">'+phrase(el)+'</span></div><b>'+msg+'</b><div class="earn">+'+C(coins)+'</div></div>';
    const w = body.firstChild;
    const next = K.PETS.find(p=>!K.owned().includes(p.id));
    if (next){
      const left = next.price - K.coins();
      w.insertAdjacentHTML("beforeend", left > 0
        ? '<p class="ginfo">'+left+' MORE COINS FOR '+next.name+'!</p>'
        : '<p class="ginfo">YOU CAN BUY A NEW ELF!</p>');
    }
    const mk = (txt, cls, fn)=>{ const b=document.createElement("button"); b.className="gbtn "+cls; b.innerHTML=txt; b.onclick=fn; w.appendChild(b); };
    mk("PLAY AGAIN", "", ()=>play(g, lv));
    mk(K.HAT + " MY ELVES", "blue", ()=>shop(()=>levels(g)));
    mk("MORE GAMES", "alt", menu);
  }

  function shop(prev){
    screen("MY ELVES", prev || null);
    if (!prev){ back.style.visibility = "visible"; backTo = menu; }
    const owned = K.owned(), buddy = K.buddy(), coins = K.coins();
    body.insertAdjacentHTML("beforeend",
      '<div class="wallet">'+C(coins)+'</div>' +
      '<p class="ginfo">PLAY GAMES AND OPEN DOORS TO GET COINS.<br>USE YOUR COINS TO BUY NEW ELVES!</p>');
    const grid = document.createElement("div");
    grid.className = "pets";
    K.PETS.forEach(p=>{
      const has = owned.includes(p.id);
      const card = document.createElement("div");
      card.className = "pet" + (has ? " has" : "") + (buddy === p.id ? " buddy" : "");
      card.innerHTML = '<img src="'+K.elfURL(p)+'" alt="">' + '<b>'+(has ? p.name : "???")+'</b>' + (has ? '<small style="color:'+p.ink+'">'+p.about+'</small>' : '');
      const b = document.createElement("button");
      if (buddy === p.id){ b.className = "pbtn on"; b.textContent = "★ MY ELF"; b.disabled = true; }
      else if (has){ b.className = "pbtn"; b.textContent = "CHOOSE"; b.onclick = ()=>{ K.choose(p.id); shop(prev); }; }
      else if (coins >= p.price){
        b.className = "pbtn buy"; b.innerHTML = "BUY · " + C(p.price);
        b.onclick = ()=>{ if (K.buy(p.id)){ E.confetti(); newElf(p, prev); } };
      } else { b.className = "pbtn no"; b.innerHTML = C(p.price); b.disabled = true; }
      card.appendChild(b);
      grid.appendChild(card);
    });
    body.appendChild(grid);
  }
  function newElf(p, prev){
    screen("NEW ELF!", ()=>shop(prev));
    body.innerHTML = '<div class="gwin"><div class="winelf"><img class="bigelf jump" src="'+K.elfURL(p)+'" alt=""><span class="bub" style="color:'+p.ink+'">'+p.say[0]+'</span></div><b>HELLO, '+p.name+'!</b><p class="ginfo">'+p.name+(p.about.startsWith("LOVES") ? ' ' : ' IS ')+p.about+'.<br>'+p.name+' IS YOUR ELF NOW. LOOK AT THE TOP OF THE CALENDAR!</p></div>';
    const w = body.firstChild;
    const b1 = document.createElement("button"); b1.className = "gbtn"; b1.textContent = "MY ELVES"; b1.onclick = ()=>shop(prev);
    const b2 = document.createElement("button"); b2.className = "gbtn alt"; b2.textContent = "PLAY GAMES"; b2.onclick = menu;
    w.append(b1, b2);
  }

  function wordSearch(lv, done){
    const N = [6,10,12][lv], want = [3,6,10][lv];
    const dirs = [[[0,1],[1,0]], [[0,1],[1,0],[1,1]], [[0,1],[1,0],[1,1],[0,-1],[-1,0],[-1,-1],[1,-1],[-1,1]]][lv];
    const grid = Array.from({length:N}, ()=>Array(N).fill(""));
    const placed = [];
    pick(25, it=>letters(it.word).length <= N).forEach(it=>{
      if (placed.length >= want) return;
      const w = letters(it.word);
      for (let t=0; t<300; t++){
        const [dr,dc] = dirs[Math.random()*dirs.length|0];
        const r0 = Math.random()*N|0, c0 = Math.random()*N|0;
        const r1 = r0 + dr*(w.length-1), c1 = c0 + dc*(w.length-1);
        if (r1 < 0 || r1 >= N || c1 < 0 || c1 >= N) continue;
        let ok = true;
        for (let i=0;i<w.length;i++){ const ch = grid[r0+dr*i][c0+dc*i]; if (ch && ch !== w[i]){ ok = false; break; } }
        if (!ok) continue;
        const cells = [];
        for (let i=0;i<w.length;i++){ grid[r0+dr*i][c0+dc*i] = w[i]; cells.push((r0+dr*i)*N + c0+dc*i); }
        placed.push({ ...it, cells, found:false });
        break;
      }
    });
    const AB = "ABCDEFGHIJKLMNOPRSTUVWY";
    for (let r=0;r<N;r++) for (let c=0;c<N;c++) if (!grid[r][c]) grid[r][c] = AB[Math.random()*AB.length|0];

    body.insertAdjacentHTML("beforeend", '<p class="ginfo">' + (lv === 2 ? "FIND THE WORDS FOR THESE PICTURES. TAP ALL THE LETTERS IN ORDER" : "TAP ALL THE LETTERS OF THE WORD IN ORDER") + '</p><div class="ws" style="grid-template-columns:repeat('+N+',1fr)"></div><div class="wlist"></div>');
    const ws = body.querySelector(".ws"), list = body.querySelector(".wlist");
    const cellEls = [];
    grid.flat().forEach((ch,i)=>{
      const b = document.createElement("button");
      b.className = "wc"; b.textContent = ch;
      b.style.fontSize = "clamp(12px," + (44/N) + "vw," + (N <= 6 ? 32 : 21) + "px)";
      b.onclick = ()=> tap(i);
      ws.appendChild(b); cellEls.push(b);
    });
    placed.forEach(p=>{
      const el = document.createElement("div");
      el.className = "wi";
      el.innerHTML = icon(p.d) + '<span>' + (lv === 2 ? "? ? ?" : p.word) + '</span>';
      p.el = el; list.appendChild(el);
    });
    let sel = [], busy = false;
    const rc = i => [Math.floor(i / N), i % N];
    function clearSel(){ sel.forEach(c=>cellEls[c].classList.remove("sel")); sel = []; }
    function tap(i){
      if (busy) return;
      if (sel.length && sel[sel.length-1] === i){ cellEls[i].classList.remove("sel"); sel.pop(); return; }
      if (sel.length){
        const [r0,c0] = rc(sel[sel.length-1]), [r1,c1] = rc(i);
        const dr = r1 - r0, dc = c1 - c0;
        let ok = Math.abs(dr) <= 1 && Math.abs(dc) <= 1 && !sel.includes(i);
        if (ok && sel.length >= 2){
          const [a0,b0] = rc(sel[0]), [a1,b1] = rc(sel[1]);
          ok = dr === a1 - a0 && dc === b1 - b0;
        }
        if (!ok) clearSel();
      }
      sel.push(i);
      cellEls[i].classList.add("sel");
      const open = placed.filter(p=>!p.found);
      const p = open.find(p=>p.cells.length === sel.length && p.cells.every((c,k)=>c === sel[k]));
      if (p){
        clearSel();
        p.found = true;
        p.el.classList.add("found");
        p.el.querySelector("span").textContent = p.word;
        p.cells.forEach(c=>cellEls[c].classList.add("ok"));
        if (placed.every(x=>x.found)) setTimeout(()=>done("YOU FOUND ALL THE WORDS!", 11), 900);
        else cheer();
        return;
      }
      if (sel.length > 1 && !open.some(p=>sel.every((c,k)=>p.cells[k] === c))){
        busy = true;
        sel.forEach(c=>shake(cellEls[c]));
        setTimeout(()=>{ clearSel(); busy = false; }, 450);
      }
    }
  }

  function memory(lv, done){
    const items = pick([4,6,10][lv]);
    const cards = shuffle(items.flatMap(it=>[{d:it.d, pic:true}, lv === 0 ? {d:it.d, pic:true} : {d:it.d, word:it.word}]));
    body.insertAdjacentHTML("beforeend", '<p class="ginfo">' + (lv === 0 ? "FIND THE PAIRS" : "FIND EACH PICTURE AND ITS WORD") + '</p><div class="mem"></div><div class="gprog"></div>');
    const g = body.querySelector(".mem"), prog = body.querySelector(".gprog");
    let open = [], lock = false, pairs = 0, tries = 0;
    prog.textContent = "TRIES: 0";
    cards.forEach(c=>{
      const b = document.createElement("button");
      b.className = "mc";
      b.innerHTML = '<span class="back">'+icon(11)+'</span><span class="front">'+(c.pic ? icon(c.d) + (lv === 0 ? '<span class="cap">'+E.WORDS[c.d].toLocaleUpperCase("en")+'</span>' : '') : '<b>'+c.word+'</b>')+'</span>';
      b.onclick = ()=>{
        if (lock || b.classList.contains("up")) return;
        b.classList.add("up");
        open.push([b,c]);
        if (open.length < 2) return;
        lock = true;
        const [[b1,c1],[b2,c2]] = open; open = [];
        prog.textContent = "TRIES: " + (++tries);
        if (c1.d === c2.d){
          b1.classList.add("done"); b2.classList.add("done"); lock = false;
          if (++pairs === items.length) setTimeout(()=>done("WELL DONE!", 25), 900);
          else cheer();
        } else setTimeout(()=>{ b1.classList.remove("up"); b2.classList.remove("up"); lock = false; }, 1000);
      };
      g.appendChild(b);
    });
  }

  function scramble(lv, done){
    const filt = [it=>!it.word.includes(" ") && letters(it.word).length <= 6, it=>letters(it.word).length <= 9, it=>letters(it.word).length >= 7][lv];
    const rounds = pick(5, filt);
    let r = 0;
    body.insertAdjacentHTML("beforeend", '<p class="ginfo">' + (lv === 2 ? "PUT THE LETTERS IN ORDER. TWO LETTERS ARE NOT IN THE WORD!" : "LOOK AT THE PICTURE AND PUT THE LETTERS IN ORDER") + '</p><div class="scpic"></div><div class="slots"></div><div class="tiles"></div><div class="gprog"></div>');
    const pic = body.querySelector(".scpic"), slots = body.querySelector(".slots"), tiles = body.querySelector(".tiles"), prog = body.querySelector(".gprog");
    function round(){
      const it = rounds[r];
      const target = letters(it.word);
      pic.innerHTML = lv === 2 ? '<span class="hmq">?</span>' : icon(it.d);
      prog.textContent = (r+1) + " / " + rounds.length;
      slots.innerHTML = ""; tiles.innerHTML = "";
      const slotEls = [];
      [...it.word].forEach(ch=>{
        if (ch === " "){ const s = document.createElement("span"); s.className = "gap"; slots.appendChild(s); return; }
        const s = document.createElement("button"); s.className = "slot"; slots.appendChild(s); slotEls.push(s);
      });
      const filled = Array(target.length).fill(null);
      let pool = [...target];
      if (lv === 0){
        filled[0] = { textContent: target[0], fixed:true };
        slotEls[0].textContent = target[0]; slotEls[0].classList.add("fixed");
        pool = pool.slice(1);
      }
      if (lv === 2){
        const others = "ABCDEFGHIKLMNOPRSTUWY".split("").filter(ch=>!target.includes(ch));
        pool = pool.concat(shuffle(others).slice(0, 2));
      }
      let mix;
      do { mix = shuffle(pool); } while (pool.length > 2 && mix.join("") === pool.join(""));
      mix.forEach(ch=>{
        const t = document.createElement("button");
        t.className = "tile"; t.textContent = ch;
        t.onclick = ()=>{
          const k = filled.indexOf(null); if (k < 0) return;
          filled[k] = t; slotEls[k].textContent = ch; t.classList.add("used"); t.disabled = true;
          check();
        };
        tiles.appendChild(t);
      });
      slotEls.forEach((s,k)=> s.onclick = ()=>{
        const t = filled[k]; if (!t || t.fixed) return;
        filled[k] = null; s.textContent = ""; t.classList.remove("used"); t.disabled = false;
      });
      function check(){
        if (filled.includes(null)) return;
        if (filled.map(t=>t.textContent).join("") === target){
          slotEls.forEach(s=>s.classList.add("ok"));
          if (lv === 2) pic.innerHTML = icon(it.d);
          if (r < rounds.length - 1) cheer();
          setTimeout(()=>{ r++; r < rounds.length ? round() : done("AMAZING!", 9); }, 1100);
        } else {
          slotEls.forEach(s=>s.classList.add("bad")); shake(slots);
          setTimeout(()=>{
            slotEls.forEach((s,k)=>{
              s.classList.remove("bad");
              const t = filled[k]; if (!t || t.fixed) return;
              s.textContent = ""; t.classList.remove("used"); t.disabled = false; filled[k] = null;
            });
          }, 800);
        }
      }
    }
    round();
  }

  function quiz(lv, done){
    const total = 8;
    const queue = pick(total);
    const missed = new Set();
    const nOpts = [3,4,6][lv];
    const timed = lv === 2, SECONDS = 7;
    const reverse = lv === 2;
    let score = 0, right = 0;
    body.insertAdjacentHTML("beforeend",
      '<p class="ginfo">' + (reverse ? "READ THE WORD AND FIND THE PICTURE" : "WHAT IS IT? CHOOSE THE WORD") + '</p>' +
      (reverse ? '<div class="qword"></div>' : '<div class="scpic"></div>') +
      (timed ? '<div class="qtimer"><i></i></div>' : '') +
      '<div class="opts' + (reverse ? ' pics' : '') + (nOpts === 6 ? ' six' : '') + '"></div><div class="gprog"></div>');
    const bar = body.querySelector(".qtimer i");
    let clock = null;
    const pic = body.querySelector(reverse ? ".qword" : ".scpic"), opts = body.querySelector(".opts"), prog = body.querySelector(".gprog");
    function round(){
      const it = queue[0];
      if (reverse) pic.textContent = it.word; else pic.innerHTML = icon(it.d);
      prog.textContent = right + " / " + total + (missed.size ? "  ·  TRY AGAIN: " + queue.filter(x=>missed.has(x.d)).length : "");
      opts.innerHTML = "";
      let answered = false;
      clearTimeout(clock);
      if (timed){
        bar.style.transition = "none"; bar.style.width = "100%";
        void bar.offsetWidth;
        bar.style.transition = "width " + SECONDS + "s linear"; bar.style.width = "0%";
        clock = setTimeout(()=>{ if (!answered && opts.isConnected) answer(null); }, SECONDS * 1000);
      }
      const choices = shuffle([it, ...pick(nOpts-1, x=>x.d !== it.d)]);
      const btns = choices.map(o=>{
        const b = document.createElement("button");
        b.className = "opt";
        if (reverse){ b.innerHTML = icon(o.d); b.setAttribute("aria-label", o.word); } else b.textContent = o.word;
        b.onclick = ()=> answer(o, b);
        opts.appendChild(b);
        return b;
      });
      function answer(o, b){
        if (answered) return; answered = true;
        clearTimeout(clock);
        if (timed){ const w = getComputedStyle(bar).width; bar.style.transition = "none"; bar.style.width = w; }
        queue.shift();
        const good = o && o.d === it.d;
        if (good){
          b.classList.add("ok"); right++;
          if (!missed.has(it.d)) score++;
          if (queue.length) cheer();
        } else {
          if (b) b.classList.add("bad");
          btns[choices.indexOf(it)].classList.add("ok");
          missed.add(it.d);
          queue.push(it);
        }
        setTimeout(()=>{
          if (!opts.isConnected) return;
          if (queue.length) return round();
          done(score + " / " + total + " RIGHT FIRST TIME!", 1, Math.round(LEVELS[lv].coins * score / total));
        }, good ? 1100 : 1600);
      }
    }
    round();
  }

  function snowman(lives){
    const parts = [
      '<circle cx="45" cy="28" r="1.8" fill="#2a2420"/><circle cx="55" cy="28" r="1.8" fill="#2a2420"/><path d="M45 35q5 4 10 0" stroke="#2a2420" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
      '<circle cx="50" cy="52" r="2.2" fill="#2a2420"/><circle cx="50" cy="61" r="2.2" fill="#2a2420"/><circle cx="50" cy="86" r="2.4" fill="#2a2420"/>',
      '<path d="M34 56L18 46M18 46l-3-6M18 46l-6 1M66 56l16-10M82 46l3-6M82 46l6 1" stroke="#8a5530" stroke-width="2.6" stroke-linecap="round" fill="none"/>',
      '<path d="M50 30l12 3-12 3z" fill="#f08a24"/>',
      '<path d="M37 41q13 7 26 0v5q-13 7-26 0z" fill="#d8392f"/><rect x="54" y="44" width="6" height="15" rx="2" fill="#d8392f"/>',
      '<rect x="38" y="4" width="24" height="15" rx="2" fill="#2a2420"/><rect x="32" y="17" width="36" height="4" rx="2" fill="#2a2420"/><rect x="38" y="13" width="24" height="3" fill="#d8392f"/>'
    ];
    let s = '';
    if (lives <= 0) s += '<ellipse cx="50" cy="114" rx="42" ry="6" fill="#bfe0f3"/>';
    s += '<g' + (lives <= 0 ? ' opacity=".35" transform="translate(0 14) scale(1 .88)"' : '') + '>';
    s += '<circle cx="50" cy="88" r="24" fill="#fff" stroke="#cfe3f0" stroke-width="2"/><circle cx="50" cy="56" r="17" fill="#fff" stroke="#cfe3f0" stroke-width="2"/><circle cx="50" cy="30" r="13" fill="#fff" stroke="#cfe3f0" stroke-width="2"/>';
    parts.forEach((p,i)=>{ if (lives > i) s += p; });
    s += '</g>';
    return '<svg viewBox="0 0 100 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + s + '</svg>';
  }

  function hangman(lv, done){
    const filt = [it=>!it.word.includes(" ") && letters(it.word).length <= 6, it=>letters(it.word).length <= 9, it=>letters(it.word).length >= 7][lv];
    const total = 3;
    const queue = pick(total, filt);
    const missed = new Set();
    let solved = 0, firstTime = 0;
    body.insertAdjacentHTML("beforeend", '<p class="ginfo">GUESS THE WORD! TAP THE LETTERS</p><div class="hm"><div class="scpic hmpic"></div><div class="hmman"></div></div><div class="slots hmword"></div><div class="keys"></div><div class="gprog"></div>');
    const pic = body.querySelector(".hmpic"), man = body.querySelector(".hmman"), word = body.querySelector(".hmword"), keys = body.querySelector(".keys"), prog = body.querySelector(".gprog");
    function round(){
      const it = queue[0];
      const target = it.word;
      let lives = lv === 2 ? 5 : 6, over = false;
      const guessed = new Set();
      if (lv === 0) guessed.add(letters(target)[0]);
      pic.innerHTML = lv < 2 ? icon(it.d) : '<span class="hmq">?</span>';
      man.innerHTML = snowman(lives);
      function status(){ prog.textContent = "WORD " + (solved + 1) + " / " + total + "  ·  TRIES LEFT: " + lives; }
      function drawWord(showAll){
        word.innerHTML = "";
        [...target].forEach(ch=>{
          if (ch === " "){ word.insertAdjacentHTML("beforeend", '<span class="gap"></span>'); return; }
          const sl = document.createElement("span");
          sl.className = "slot";
          if (guessed.has(ch)) sl.textContent = ch;
          else if (showAll){ sl.textContent = ch; sl.classList.add("bad"); }
          word.appendChild(sl);
        });
      }
      status();
      drawWord(false);
      keys.innerHTML = "";
      "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(ch=>{
        const k = document.createElement("button");
        k.className = "key"; k.textContent = ch;
        if (guessed.has(ch)){ k.classList.add("ok"); k.disabled = true; }
        k.onclick = ()=>{
          if (over) return;
          k.disabled = true;
          guessed.add(ch);
          if (target.includes(ch)){
            k.classList.add("ok");
            drawWord(false);
            if (letters(target).split("").every(c=>guessed.has(c))){
              over = true;
              word.querySelectorAll(".slot").forEach(sl=>sl.classList.add("ok"));
              if (lv === 2) pic.innerHTML = icon(it.d);
              queue.shift(); solved++;
              if (!missed.has(it.d)) firstTime++;
              if (queue.length){ cheer(); setTimeout(round, 1600); }
              else setTimeout(()=>done("YOU GUESSED ALL THE WORDS!", 2, Math.round(LEVELS[lv].coins * firstTime / total)), 1200);
            }
          } else {
            k.classList.add("bad");
            lives--;
            man.innerHTML = snowman(lives);
            shake(man);
            status();
            if (lives <= 0){
              over = true;
              drawWord(true);
              if (lv === 2) pic.innerHTML = icon(it.d);
              missed.add(it.d);
              queue.push(queue.shift());
              setTimeout(round, 2200);
            }
          }
        };
        keys.appendChild(k);
      });
    }
    round();
  }
})();
