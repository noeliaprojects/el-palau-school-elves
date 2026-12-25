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
  const SNOWMAN = { id:"snowman", name:"SNOWMAN", ink:"#2f7fb5", say:["WELL DONE!","GREAT JOB!","SUPER!","YOU'RE A STAR!"],
    url:"data:image/svg+xml;charset=utf-8," + encodeURIComponent(E.svg(E.ICONS[2])) };
  const elfImg = el => el.url || K.elfURL(el);
  function cheerElf(){
    return K.PETS.find(p=>p.id===K.buddy()) || SNOWMAN;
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
    cheerEl.querySelector("img").src = elfImg(el);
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
    { name:"HANGMAN",        ic:2,  fn:hangman,    lv:["SHORT WORDS + PICTURE","LONGER WORDS + PICTURE","LONG WORDS, NO PICTURE, 5 TRIES"] },
    { name:"DRESS THE ELF",  dress:true, fn:dressGame, lv:["4 CLOTHES WITH WORDS","5 CLOTHES, NO WORDS","6 CLOTHES + COLOURS"] },
    { name:"READING",        reading:true }
  ];

  function menu(){
    screen("GAMES", null);
    body.appendChild(coinBar());
    const m = document.createElement("div");
    m.className = "gmenu";
    GAMES.forEach(g=>{
      const b = document.createElement("button");
      b.className = "gcard";
      b.innerHTML = '<span class="ge">'+(g.reading ? BOOK : g.dress ? W.icon(W.byId("jumper-red")) : icon(g.ic))+'</span><span>'+g.name+'</span>';
      b.onclick = ()=> g.reading ? readingHome() : levels(g);
      m.appendChild(b);
    });
    body.appendChild(m);
  }

  function levels(g){
    screen(g.name, menu);
    body.insertAdjacentHTML("beforeend", '<div class="scpic">'+(g.dress ? W.icon(W.byId("jumper-red")) : icon(g.ic))+'</div><p class="ginfo">CHOOSE A LEVEL</p>');
    const wrap = document.createElement("div");
    wrap.className = "levels";
    LEVELS.forEach((L,i)=>{
      const b = document.createElement("button");
      b.className = "lvl l" + i;
      b.innerHTML = '<span class="st">'+L.stars+'</span><span class="ln">'+L.name+'<small>'+g.lv[i]+'</small></span><span class="lc">+'+C(L.coins)+'</span>';
      b.onclick = ()=> play(g, i);
      wrap.appendChild(b);
    });
    if (g.dress){
      const f = document.createElement("button");
      f.className = "lvl lfree";
      f.innerHTML = '<span class="st">👕</span><span class="ln">FREE DRESS UP<small>DRESS YOUR ELF YOUR WAY</small></span>';
      f.onclick = ()=> dressUp(()=>levels(g));
      wrap.appendChild(f);
    }
    body.appendChild(wrap);
  }

  function play(g, lv){
    screen(g.name + " · " + LEVELS[lv].name, ()=>levels(g));
    const token = playToken;
    g.fn(lv, (msg, d, coins, img, keep)=>{ if (token === playToken && ov.classList.contains("show")) win(g, lv, msg, d, coins, img, keep); });
  }

  function win(g, lv, msg, d, coins, img, keep){
    if (coins === undefined) coins = LEVELS[lv].coins;
    K.add(coins);
    E.confetti();
    screen(g.name + " · " + LEVELS[lv].name, ()=>levels(g));
    cheerEl.classList.remove("show");
    const el = cheerElf();
    body.innerHTML = '<div class="gwin"><div class="winelf"><img class="bigelf jump" src="'+(img || elfImg(el))+'" alt=""><span class="bub" style="color:'+el.ink+'">'+phrase(el)+'</span></div><b>'+msg+'</b><div class="earn">+'+C(coins)+'</div></div>';
    const w = body.firstChild;
    const next = K.PETS.find(p=>!K.owned().includes(p.id));
    if (next){
      const left = next.price - K.coins();
      w.insertAdjacentHTML("beforeend", left > 0
        ? '<p class="ginfo">'+left+' MORE COINS FOR '+next.name+'!</p>'
        : '<p class="ginfo">YOU CAN BUY A NEW ELF!</p>');
    }
    const mk = (txt, cls, fn)=>{ const b=document.createElement("button"); b.className="gbtn "+cls; b.innerHTML=txt; b.onclick=fn; w.appendChild(b); };
    if (keep) mk("👕 KEEP THIS LOOK", "pink", function(){ keep(); this.textContent = "✓ SAVED!"; this.disabled = true; cheer(); });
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
      '<p class="ginfo">PLAY GAMES AND READ TO GET COINS.<br>USE YOUR COINS TO BUY NEW ELVES!</p>');
    const mine = K.PETS.find(p=>p.id === buddy);
    if (mine){
      const d = document.createElement("button");
      d.className = "gbtn pink"; d.textContent = "👕 DRESS UP " + mine.name;
      d.onclick = ()=> dressUp(()=>shop(prev));
      body.appendChild(d);
    }
    const grid = document.createElement("div");
    grid.className = "pets";
    K.PETS.forEach(p=>{
      const has = owned.includes(p.id);
      const card = document.createElement("div");
      card.className = "pet" + (has ? " has" : "") + (buddy === p.id ? " buddy" : "") + (p.legend ? " legend" : "");
      if (p.legend) card.innerHTML = '<span class="lgtag">★ LEGENDARY ★</span><img src="'+K.elfURL(p)+'" alt=""><div class="lgtxt"><b>'+(has ? p.name : "THE LEGENDARY ELF")+'</b><small>'+(has ? "THE SHINIEST ELF IN THE WORLD" : "THE RAREST, SHINIEST ELF EVER. ONLY THE BEST READERS WILL GET IT!")+'</small></div>';
      else card.innerHTML = '<img src="'+K.elfURL(p)+'" alt="">' + '<b>'+(has ? p.name : "???")+'</b>' + (has ? '<small style="color:'+p.ink+'">'+p.about+'</small>' : '');
      const b = document.createElement("button");
      if (buddy === p.id){ b.className = "pbtn on"; b.textContent = "★ MY ELF"; b.disabled = true; }
      else if (has){ b.className = "pbtn"; b.textContent = "CHOOSE"; b.onclick = ()=>{ K.choose(p.id); shop(prev); }; }
      else if (coins >= p.price){
        b.className = "pbtn buy"; b.innerHTML = "BUY · " + C(p.price);
        b.onclick = ()=>{ if (K.buy(p.id)){ E.confetti(); newElf(p, prev); } };
      } else { b.className = "pbtn no"; b.innerHTML = C(p.price); b.disabled = true; }
      if (p.legend) card.querySelector(".lgtxt").appendChild(b); else card.appendChild(b);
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
    const timed = lv === 2, SECONDS = 4;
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


  const W = window.WARDROBE;
  const model = ()=> K.PETS.find(p=>p.id === K.buddy()) || null;
  const said = (it, withColor)=> (withColor && it.color && !it.word.startsWith(it.color) ? it.color + " " : "") + it.word;

  function dressGame(lv, done){
    const pet = model() || K.PETS[0];
    const nReq = [4,5,6][lv], nExtra = [2,3,6][lv];
    const slots = shuffle(W.SLOTS.map(x=>x.id).concat("hc")).slice(0, nReq);
    const requests = slots.map(sl=> shuffle(W.ITEMS.filter(i=>i.slot === sl && !(sl === "hc" && i.hex === pet.hair)))[0]);
    const used = new Set(requests.map(r=>r.word));
    let extras = [];
    if (lv < 2){
      shuffle(W.ITEMS.filter(i=>!slots.includes(i.slot))).forEach(i=>{ if (extras.length < nExtra && !used.has(i.word)){ extras.push(i); used.add(i.word); } });
    } else {
      const pool = W.ITEMS.filter(i=>slots.includes(i.slot) && !requests.includes(i));
      const twins = shuffle(pool.filter(i=>requests.some(r=>r.word === i.word)));
      extras = twins.concat(shuffle(pool.filter(i=>!twins.includes(i)))).slice(0, nExtra);
    }
    const tray = shuffle(requests.concat(extras));
    const queue = shuffle(requests);
    const outfit = {};
    body.insertAdjacentHTML("beforeend", '<div class="dstage"><div class="delf"></div><span class="bub dbub"></span></div><div class="dtray"></div><div class="gprog"></div>');
    const stage = body.querySelector(".delf"), bub = body.querySelector(".dbub"), trayEl = body.querySelector(".dtray"), prog = body.querySelector(".gprog");
    bub.style.color = pet.ink;
    const draw = ()=>{ stage.innerHTML = W.svg(pet, outfit); };
    const ask = ()=>{ const r = queue[0]; bub.textContent = r.slot === "hc" ? "DYE MY HAIR " + r.color + "!" : (r.slot === "held" ? "GIVE ME THE " : "PUT ON MY ") + said(r, lv === 2) + "!"; prog.textContent = (nReq - queue.length) + " / " + nReq; };
    let busy = false;
    tray.forEach(it=>{
      const b = document.createElement("button");
      b.className = "ditem";
      b.innerHTML = W.icon(it) + (lv === 0 ? '<small>' + it.word + '</small>' : '');
      b.setAttribute("aria-label", said(it, true));
      b.onclick = ()=>{
        if (busy || !queue.length) return;
        const r = queue[0];
        if (it === r){
          busy = true;
          outfit[it.slot] = it.id;
          b.classList.add("used"); b.disabled = true;
          draw();
          stage.animate([{transform:"scale(1)"},{transform:"scale(1.06)"},{transform:"scale(1)"}],{duration:350});
          queue.shift();
          if (!queue.length){
            bub.textContent = "I LOOK GREAT!";
            prog.textContent = nReq + " / " + nReq;
            const look = Object.assign({}, outfit);
            setTimeout(()=> done("WELL DONE!", 0, LEVELS[lv].coins, W.url(pet, look), model() ? ()=>K.setLook(pet.id, look) : null), 1000);
            return;
          }
          bub.textContent = it.slot === "hc" ? "I LOVE MY NEW HAIR!" : "THANK YOU!";
          setTimeout(()=>{ busy = false; ask(); }, 800);
        } else {
          busy = true;
          shake(b);
          bub.textContent = "NO! THAT'S THE " + said(it, lv === 2) + ".";
          setTimeout(()=>{ busy = false; ask(); }, 1300);
        }
      };
      trayEl.appendChild(b);
    });
    draw();
    ask();
  }

  function dressUp(back){
    const pet = model();
    screen("DRESS UP", back);
    if (!pet){
      body.insertAdjacentHTML("beforeend", '<div class="gwin"><div class="scpic">'+W.icon(W.byId("jumper-red"))+'</div><b>FIRST, BUY AN ELF!</b><p class="ginfo">THEN YOU CAN DRESS IT YOUR WAY.</p></div>');
      const b = document.createElement("button"); b.className = "gbtn blue"; b.innerHTML = K.HAT + " MY ELVES"; b.onclick = ()=> shop(back);
      body.appendChild(b);
      return;
    }
    const outfit = Object.assign({}, K.look(pet.id) || {});
    let tab = W.SLOTS[0].id;
    body.insertAdjacentHTML("beforeend", '<div class="dstage"><div class="delf"></div><span class="bub dbub"></span></div><div class="dtabs"></div><div class="dtray free"></div><div class="dbtns"></div>');
    const stage = body.querySelector(".delf"), bub = body.querySelector(".dbub"), tabs = body.querySelector(".dtabs"), trayEl = body.querySelector(".dtray"), btns = body.querySelector(".dbtns");
    bub.style.color = pet.ink;
    bub.textContent = "DRESS ME!";
    const draw = ()=>{ stage.innerHTML = W.svg(pet, outfit); };
    const CLOTHES = W.SLOTS.map(x=>x.id);
    const hairNow = ()=> W.hairOf(pet, outfit);
    function drawTabs(){
      tabs.innerHTML = "";
      const h = document.createElement("button");
      const H = hairNow();
      h.className = "dtab" + (tab === "hair" ? " on" : "") + (outfit.hs || outfit.hc ? " has" : "");
      h.innerHTML = W.headIcon(pet, H.style.id, H.color) + '<small>HAIR</small>';
      h.onclick = ()=>{ tab = "hair"; drawTabs(); drawTray(); };
      tabs.appendChild(h);
      W.SLOTS.forEach(sl=>{
        const b = document.createElement("button");
        b.className = "dtab" + (sl.id === tab ? " on" : "") + (outfit[sl.id] ? " has" : "");
        b.innerHTML = W.icon(W.ITEMS.find(i=>i.slot === sl.id)) + '<small>' + sl.name + '</small>';
        b.onclick = ()=>{ tab = sl.id; drawTabs(); drawTray(); };
        tabs.appendChild(b);
      });
    }
    function drawTray(){
      trayEl.innerHTML = "";
      if (tab === "hair"){
        const H = hairNow(), def = K.HAIR.of(pet);
        K.HAIR.STYLES.forEach(st=>{
          const b = document.createElement("button");
          b.className = "ditem" + (H.style.id === st.id ? " sel" : "");
          b.innerHTML = W.headIcon(pet, st.id, H.color) + '<small>' + st.name + '</small>';
          b.onclick = ()=>{
            if (st.id === def) delete outfit.hs; else outfit.hs = st.id;
            bub.textContent = st.id === "bald" ? "SO SHINY!" : phrase(pet);
            draw(); drawTabs(); drawTray();
          };
          trayEl.appendChild(b);
        });
        trayEl.insertAdjacentHTML("beforeend", '<p class="dsep">HAIR DYE</p>');
        W.DYES.forEach(it=>{
          const b = document.createElement("button");
          b.className = "ditem" + (outfit.hc === it.id ? " sel" : "");
          b.innerHTML = W.icon(it) + '<small>' + it.color + '</small>';
          b.onclick = ()=>{
            if (outfit.hc === it.id || it.hex === pet.hair) delete outfit.hc; else outfit.hc = it.id;
            bub.textContent = outfit.hc ? "I LOVE MY " + it.color + " HAIR!" : "MY NORMAL HAIR!";
            draw(); drawTabs(); drawTray();
          };
          trayEl.appendChild(b);
        });
        return;
      }
      W.ITEMS.filter(i=>i.slot === tab).forEach(it=>{
        const b = document.createElement("button");
        b.className = "ditem" + (outfit[tab] === it.id ? " sel" : "");
        b.innerHTML = W.icon(it) + '<small>' + said(it, true) + '</small>';
        b.onclick = ()=>{
          if (outfit[tab] === it.id) delete outfit[tab]; else outfit[tab] = it.id;
          bub.textContent = outfit[tab] ? phrase(pet) : "OK!";
          draw(); drawTabs(); drawTray();
        };
        trayEl.appendChild(b);
      });
    }
    const mk = (txt, cls, fn)=>{ const b = document.createElement("button"); b.className = "gbtn " + cls; b.textContent = txt; b.onclick = fn; btns.appendChild(b); return b; };
    mk("👕 KEEP THIS LOOK", "pink", ()=>{ K.setLook(pet.id, Object.assign({}, outfit)); bub.textContent = "LOOKING GOOD!"; cheer(); E.confetti(); });
    mk("ORIGINAL LOOK", "alt", ()=>{ K.setLook(pet.id, null); Object.keys(outfit).forEach(k=>delete outfit[k]); stage.innerHTML = '<img src="'+K.elfURL(pet)+'" alt="">'; bub.textContent = "BACK TO NORMAL!"; drawTabs(); drawTray(); });
    mk("TAKE IT ALL OFF", "alt", ()=>{ CLOTHES.forEach(k=>delete outfit[k]); bub.textContent = "BRRR! I'M COLD!"; draw(); drawTabs(); drawTray(); });
    draw(); drawTabs(); drawTray();
  }

  const R = window.READINGS, P = window.POSTCARDS;
  const BOOK = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 14c8-3 16-3 24 2v38c-8-5-16-5-24-2z" fill="#3d63c9"/><path d="M56 14c-8-3-16-3-24 2v38c8-5 16-5 24-2z" fill="#2a4596"/><path d="M12 18c6-2 12-1 17 2v28c-5-3-11-4-17-2zM52 18c-6-2-12-1-17 2v28c5-3 11-4 17-2z" fill="#fbf7ee"/><path d="M16 26h9M16 32h9M16 38h9M39 26h9M39 32h9M39 38h9" stroke="#cfc6b4" stroke-width="2"/><path d="M44 8v14l4-3 4 3V8z" fill="#d8392f"/></svg>';
  const ENVELOPE = '<svg class="ci" viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="14" width="52" height="36" rx="5" fill="#fbf7ee"/><path d="M8 17l24 18 24-18" stroke="#d8392f" stroke-width="5" fill="none" stroke-linejoin="round"/><circle cx="48" cy="42" r="6" fill="#f2b632"/></svg>';
  const RK = { days:"palau-elves-readdays", done:"palau-elves-readdone", cards:"palau-elves-cards", order:"palau-elves-cardorder" };
  const lsGet = (k, d)=>{ try{ const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); }catch(e){ return d; } };
  const lsSet = (k, v)=>{ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
  const RLEVELS = [
    { name:"EASY",   who:"SENTENCES WITH PICTURES",          stars:"★",    coins:5,  cls:"l0" },
    { name:"EASY+",  who:"SHORT TEXTS WITH PICTURES",        stars:"★★",   coins:10,  cls:"lt" },
    { name:"MEDIUM", who:"STORIES AND ELF MATCHING",           stars:"★★★",   coins:30, cls:"l1" },
    { name:"HARD",   who:"REAL FACTS, MATCHING AND GAPS",                       stars:"★★★★",  coins:100, cls:"l2" }
  ];
  const GAP_COINS = 150;
  const KINDS = {
    text:  { key:"",   label:"READ AND ANSWER", icon:"📖" },
    match: { key:"-m", label:"MATCH THE ELVES", icon:"🧩" },
    gap:   { key:"-g", label:"FILL THE GAPS",   icon:"✏️" }
  };
  const kindsFor = lv => lv === 3 ? ["text","match","gap"] : lv === 2 ? ["text","match"] : ["text"];
  const doneKey = (lv, d, kind)=> lv + "-" + d + KINDS[kind || "text"].key;
  const readCoins = (lv, kind)=> kind === "gap" ? GAP_COINS : RLEVELS[lv].coins;
  const REGULAR = P.PLACES.length - 1, FINAL = P.PLACES.length - 1, LAST_DAY = "2026-12-24";
  const pad2 = n => String(n).padStart(2,"0");
  const todayStr = ()=>{ const t = E.today(); return t.y + "-" + pad2(t.m) + "-" + pad2(t.d); };
  const dayIndex = str => Date.UTC(+str.slice(0,4), +str.slice(5,7)-1, +str.slice(8,10)) / 864e5;
  const buddyId = ()=> K.buddy() || "jingle";
  const elfById = id => K.PETS.find(p=>p.id===id) || SNOWMAN;

  function streak(){
    const days = [...new Set(lsGet(RK.days, []))].sort();
    let run = 0, earned = 0, prev = null;
    days.filter(d=>d >= "2026-12-01").forEach(d=>{
      run = (prev !== null && dayIndex(d) - dayIndex(prev) === 1) ? run + 1 : 1;
      if (run === 2){ earned++; run = 0; }
      prev = d;
    });
    const gap = prev === null ? 99 : dayIndex(todayStr()) - dayIndex(prev);
    return { earned: Math.min(earned, REGULAR), run: gap <= 1 ? run : 0, days };
  }
  const tripOpen = ()=> E.isTest() || streak().earned >= 1;
  function myCards(){
    if (E.isTest()) return P.PLACES.map((_, i)=>({ i, by: buddyId(), seen:true }));
    if (OVERCARDS) return OVERCARDS;
    return lsGet(RK.cards, []);
  }
  function cardOrder(){
    let o = lsGet(RK.order, null);
    const ok = Array.isArray(o) && o.length === FINAL && o.every(n=>Number.isInteger(n) && n >= 0 && n < FINAL) && new Set(o).size === FINAL;
    if (!ok){
      o = Array.from({length: FINAL}, (_, n)=>n);
      for (let k = o.length - 1; k > 0; k--){ const j = Math.floor(Math.random() * (k + 1)); [o[k], o[j]] = [o[j], o[k]]; }
      lsSet(RK.order, o);
    }
    return o;
  }
  function deliver(){
    if (E.isTest() || !K.buddy()) return [];
    const st = streak(), cards = lsGet(RK.cards, []), today = todayStr(), added = [];
    let regular = cards.filter(c=>c.i < FINAL).length;
    if (today <= LAST_DAY){
      const order = cardOrder();
      while (regular < st.earned){ const c = { i: order[regular], by: buddyId(), seen:false }; cards.push(c); added.push(c); regular++; }
    }
    if (st.earned >= 1 && today >= LAST_DAY && !cards.some(c=>c.i === FINAL)){
      const c = { i: FINAL, by: buddyId(), seen:false }; cards.push(c); added.push(c);
    }
    if (added.length) lsSet(RK.cards, cards);
    return added;
  }
  function updateCardsBtn(){
    const b = document.getElementById("cardsBtn");
    if (!b) return;
    b.hidden = !tripOpen();
    const unseen = !E.isTest() && lsGet(RK.cards, []).some(c=>!c.seen);
    b.classList.toggle("dot", unseen);
  }

  function stripHTML(){
    const st = streak(), t = E.today();
    const read = new Set(st.days.filter(d=>d.startsWith("2026-12-")).map(d=>+d.slice(8,10)));
    const nowDay = (t.y === 2026 && t.m === 12) ? t.d : (t.y > 2026 ? 99 : 0);
    let cells = "";
    for (let d=1; d<=24; d++){
      const cls = read.has(d) ? "on" : d < nowDay ? "miss" : d === nowDay ? "now" : "";
      cells += '<span class="rd '+cls+'">'+(read.has(d) ? '★' : d)+'</span>';
    }
    const open = tripOpen(), done = streak().earned >= REGULAR;
    let next = "";
    if (!E.isTest() && !K.owned().length){
      next = '<div class="rnext">🎁 GET AN ELF IN THE SHOP TO UNLOCK A SURPRISE!</div>';
    } else if (!done){
      const label = open ? ENVELOPE + " NEXT POSTCARD" : "🎁 SURPRISE";
      next = '<div class="rnext">'+label+' <b>'+(st.run >= 1 ? '★' : '☆')+'☆</b></div>';
    }
    return '<div class="rstrip"><div class="rdays">'+cells+'</div>'+next+'</div>';
  }

  function readingHome(){
    screen("READING", menu);
    body.insertAdjacentHTML("beforeend", stripHTML() + '<p class="ginfo">CHOOSE YOUR LEVEL</p>');
    const wrap = document.createElement("div");
    wrap.className = "levels";
    RLEVELS.forEach((L,i)=>{
      const b = document.createElement("button");
      b.className = "lvl " + L.cls;
      b.innerHTML = '<span class="st">'+L.stars+'</span><span class="ln">'+L.name+'<small>'+L.who+'</small></span><span class="lc">+'+C(L.coins)+(i >= 2 ? '<small>UP TO +'+kindsFor(i).reduce((a,k)=>a+readCoins(i,k),0)+' A DAY</small>' : '')+'</span>';
      b.onclick = ()=> dayList(i);
      wrap.appendChild(b);
    });
    body.appendChild(wrap);
  }

  function dayList(lv){
    screen("READING · " + RLEVELS[lv].name, readingHome);
    const upTo = E.unlockedUpTo();
    if (!upTo){
      body.insertAdjacentHTML("beforeend", '<div class="gwin"><div class="scpic">'+BOOK+'</div><b>SEE YOU ON DECEMBER 1ST!</b><p class="ginfo">A NEW READING ARRIVES EVERY DAY.</p></div>');
      return;
    }
    const done = lsGet(RK.done, []);
    body.insertAdjacentHTML("beforeend", '<p class="ginfo">A NEW READING EVERY DAY. CHOOSE ONE!</p>');
    const g = document.createElement("div");
    g.className = "rgrid";
    for (let d=1; d<=24; d++){
      const b = document.createElement("button");
      const kinds = kindsFor(lv), n = kinds.filter(k=>done.includes(doneKey(lv, d, k))).length;
      const ok = n === kinds.length, open = d <= upTo;
      b.className = "rday" + (ok ? " ok" : n ? " part" : "") + (open ? "" : " lock");
      b.innerHTML = '<b>'+d+'</b><small>'+(ok ? "✓" : !open ? "🔒" : n ? n + "/" + kinds.length : "DEC")+'</small>';
      b.disabled = !open;
      b.onclick = ()=> lv === 0 ? readEasy(d) : lv === 1 ? readPics(d) : dayMenu(lv, d);
      g.appendChild(b);
    }
    body.appendChild(g);
  }

  function readEasy(day){
    screen("EASY · " + day + " DEC", ()=>dayList(0));
    const items = R.easy[day-1].map(([s,d])=>({ s, d }));
    const queue = items.slice(), missed = new Set();
    let right = 0;
    body.insertAdjacentHTML("beforeend", '<p class="ginfo">READ AND CHOOSE THE PICTURE</p><div class="rsent"></div><div class="opts pics three"></div><div class="gprog"></div>');
    const sent = body.querySelector(".rsent"), opts = body.querySelector(".opts"), prog = body.querySelector(".gprog");
    const inSentence = (s, d)=>{ const w = E.WORDS[d].toLocaleUpperCase("en"); return s.includes(w.replace(/S$/,"")); };
    function round(){
      const it = queue[0];
      sent.textContent = it.s;
      prog.textContent = right + " / " + items.length;
      opts.innerHTML = "";
      const others = shuffle(Object.keys(E.WORDS).map(Number).filter(d=>d !== it.d && !inSentence(it.s, d))).slice(0, 2);
      const choices = shuffle([it.d, ...others]);
      let answered = false;
      const btns = choices.map(d=>{
        const b = document.createElement("button");
        b.className = "opt"; b.innerHTML = icon(d); b.setAttribute("aria-label", E.WORDS[d]);
        b.onclick = ()=>{
          if (answered) return; answered = true;
          queue.shift();
          const good = d === it.d;
          if (good){ b.classList.add("ok"); right++; if (queue.length) cheer(); }
          else { b.classList.add("bad"); btns[choices.indexOf(it.d)].classList.add("ok"); missed.add(it.s); queue.push(it); }
          setTimeout(()=>{ if (!opts.isConnected) return; queue.length ? round() : finishReading(0, day); }, good ? 1000 : 1600);
        };
        opts.appendChild(b);
        return b;
      });
    }
    round();
  }

  function readPics(day){
    const r = R.easyplus[day-1];
    screen("EASY+ · " + day + " DEC", ()=>dayList(1));
    const items = r.q.map(([q, o])=>({ q, ans:o[0], opts:o }));
    const queue = items.slice();
    let right = 0;
    body.insertAdjacentHTML("beforeend", '<div class="rcard up"><p class="rtext"></p></div><div class="rq"></div><div class="opts pics three"></div><div class="gprog"></div>');
    body.querySelector(".rtext").textContent = r.text;
    const qEl = body.querySelector(".rq"), opts = body.querySelector(".opts"), prog = body.querySelector(".gprog");
    function round(){
      const it = queue[0];
      qEl.textContent = it.q;
      prog.textContent = right + " / " + items.length;
      opts.innerHTML = "";
      const choices = shuffle(it.opts);
      let answered = false;
      const btns = choices.map(d=>{
        const b = document.createElement("button");
        b.className = "opt"; b.innerHTML = icon(d); b.setAttribute("aria-label", E.WORDS[d]);
        b.onclick = ()=>{
          if (answered) return; answered = true;
          queue.shift();
          const good = d === it.ans;
          if (good){ b.classList.add("ok"); right++; if (queue.length) cheer(); }
          else { b.classList.add("bad"); btns[choices.indexOf(it.ans)].classList.add("ok"); queue.push(it); }
          setTimeout(()=>{ if (!opts.isConnected) return; queue.length ? round() : finishReading(1, day); }, good ? 1000 : 1600);
        };
        opts.appendChild(b);
        return b;
      });
    }
    round();
  }

  function dayMenu(lv, day){
    screen(RLEVELS[lv].name + " · " + day + " DEC", ()=>dayList(lv));
    const done = lsGet(RK.done, []);
    body.insertAdjacentHTML("beforeend", '<p class="ginfo">CHOOSE AN EXERCISE. EACH ONE GIVES YOU COINS!</p>');
    const wrap = document.createElement("div");
    wrap.className = "kinds";
    kindsFor(lv).forEach(k=>{
      const ok = done.includes(doneKey(lv, day, k));
      const b = document.createElement("button");
      b.className = "kind k" + k + (ok ? " ok" : "");
      b.innerHTML = '<span class="ki">'+KINDS[k].icon+'</span><span class="kn">'+KINDS[k].label+'</span><span class="lc">'+(ok ? "✓ DONE" : "+" + C(readCoins(lv, k)))+'</span>';
      b.onclick = ()=> k === "match" ? readMatch(lv, day) : k === "gap" ? readGap(day) : readText(lv, day);
      wrap.appendChild(b);
    });
    body.appendChild(wrap);
  }

  function readText(lv, day){
    const r = (lv === 2 ? R.medium : R.hard)[day-1];
    screen(RLEVELS[lv].name + " · " + day + " DEC", ()=>dayMenu(lv, day));
    const box = document.createElement("div");
    box.className = "rcard";
    box.innerHTML = '<h3></h3><p class="rtext"></p>';
    box.querySelector("h3").textContent = r.t;
    box.querySelector(".rtext").textContent = r.text;
    body.appendChild(box);
    const go = document.createElement("button");
    go.className = "gbtn"; go.textContent = "I'VE READ IT! ▶";
    go.onclick = ()=> questions();
    body.appendChild(go);

    function questions(){
      screen(RLEVELS[lv].name + " · " + day + " DEC", ()=>dayMenu(lv, day));
      const items = r.q.map(q=>({ q:q[0], tf: typeof q[1] === "boolean", ans: typeof q[1] === "boolean" ? (q[1] ? "True" : "False") : q[1][0], opts: typeof q[1] === "boolean" ? ["True","False"] : q[1] }));
      const queue = items.slice();
      let right = 0;
      body.insertAdjacentHTML("beforeend", '<details class="rcard again"><summary>READ THE TEXT AGAIN</summary><h3></h3><p class="rtext"></p></details><div class="rq"></div><div class="opts"></div><div class="gprog"></div>');
      body.querySelector(".again h3").textContent = r.t;
      body.querySelector(".again .rtext").textContent = r.text;
      const qEl = body.querySelector(".rq"), opts = body.querySelector(".opts"), prog = body.querySelector(".gprog");
      function round(){
        const it = queue[0];
        qEl.textContent = (it.tf ? "True or false? " : "") + it.q;
        prog.textContent = right + " / " + items.length;
        opts.innerHTML = "";
        const choices = it.tf ? it.opts : shuffle(it.opts);
        let answered = false;
        const btns = choices.map(o=>{
          const b = document.createElement("button");
          b.className = "opt rnorm"; b.textContent = o;
          b.onclick = ()=>{
            if (answered) return; answered = true;
            queue.shift();
            const good = o === it.ans;
            if (good){ b.classList.add("ok"); right++; if (queue.length) cheer(); }
            else { b.classList.add("bad"); btns[choices.indexOf(it.ans)].classList.add("ok"); queue.push(it); }
            setTimeout(()=>{ if (!opts.isConnected) return; queue.length ? round() : finishReading(lv, day); }, good ? 1000 : 1700);
          };
          opts.appendChild(b);
          return b;
        });
      }
      round();
    }
  }

  function readMatch(lv, day){
    const m = (lv === 2 ? R.match.medium : R.match.hard)[day-1];
    const head = RLEVELS[lv].name + " · " + day + " DEC";
    screen(head, ()=>dayMenu(lv, day));
    const L = "ABCDEFGH";
    const used = new Set();
    let i = 0;
    body.insertAdjacentHTML("beforeend", '<div class="rcard"><h3></h3><p class="rtask"></p></div><div class="mperson"></div><div class="gprog"></div><div class="mopts"></div>');
    body.querySelector("h3").textContent = m.t;
    body.querySelector(".rtask").textContent = m.task;
    const who = body.querySelector(".mperson"), list = body.querySelector(".mopts"), prog = body.querySelector(".gprog");
    const btns = m.opts.map(([title, text], k)=>{
      const b = document.createElement("button");
      b.className = "mopt";
      b.innerHTML = '<span class="ml">'+L[k]+'</span><span class="mt"><b></b><span></span></span>';
      b.querySelector("b").textContent = title;
      b.querySelector(".mt span").textContent = text;
      b.onclick = ()=> pick(k, b);
      list.appendChild(b);
      return b;
    });
    function show(){
      const [id, text] = m.people[i], el = elfById(id);
      who.innerHTML = '<img src="'+elfImg(el)+'" alt=""><div><b style="color:'+el.ink+'">'+el.name+'</b><p></p></div>';
      who.querySelector("p").textContent = text;
      who.classList.remove("pop"); void who.offsetWidth; who.classList.add("pop");
      prog.textContent = (i + 1) + " / " + m.people.length + " · WHICH ONE IS BEST FOR " + el.name + "?";
    }
    let busy = false;
    function pick(k, b){
      if (busy || used.has(k)) return;
      if (k === m.ans[i]){
        busy = true;
        used.add(k);
        const el = elfById(m.people[i][0]);
        b.classList.add("done");
        b.querySelector(".ml").innerHTML = '<img src="'+elfImg(el)+'" alt="">';
        i++;
        if (i < m.people.length){ cheer(); setTimeout(()=>{ busy = false; if (who.isConnected){ show(); who.scrollIntoView({behavior:"smooth", block:"center"}); } }, 900); }
        else setTimeout(()=>{ if (who.isConnected) finishReading(lv, day, "match"); }, 900);
      } else {
        b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad");
      }
    }
    show();
  }

  function readGap(day){
    const g = R.gap[day-1], lv = 3;
    screen("HARD · " + day + " DEC", ()=>dayMenu(lv, day));
    const L = "ABCDEFGH";
    const order = shuffle(g.s.map((_, k)=>k));
    const filled = new Set();
    let active = 0;
    body.insertAdjacentHTML("beforeend", '<div class="rcard"><h3></h3><p class="rtask">Some sentences are missing from the text. Tap a gap, then choose the sentence that fits. There is one extra sentence you don\'t need.</p><p class="rtext gtext"></p></div><div class="gprog"></div><div class="mopts gsents"></div>');
    body.querySelector("h3").textContent = g.t;
    const txt = body.querySelector(".gtext"), list = body.querySelector(".gsents"), prog = body.querySelector(".gprog");
    const gaps = [];
    g.text.split(/(\{\d\})/).forEach(part=>{
      const mm = part.match(/^\{(\d)\}$/);
      if (mm){
        const n = +mm[1] - 1, b = document.createElement("button");
        b.className = "gap"; b.textContent = " " + (n + 1) + " ";
        b.onclick = ()=>{ if (!filled.has(n)){ active = n; mark(); } };
        gaps[n] = b; txt.appendChild(b);
      } else txt.appendChild(document.createTextNode(part));
    });
    function mark(){
      gaps.forEach((b, n)=> b.classList.toggle("on", n === active && !filled.has(n)));
      prog.textContent = filled.size + " / " + gaps.length + (filled.size < gaps.length ? " · CHOOSE THE SENTENCE FOR GAP " + (active + 1) : "");
    }
    let busy = false;
    order.forEach((k, pos)=>{
      const b = document.createElement("button");
      b.className = "mopt";
      b.innerHTML = '<span class="ml">'+L[pos]+'</span><span class="mt"><span></span></span>';
      b.querySelector(".mt span").textContent = g.s[k];
      b.onclick = ()=>{
        if (busy || b.classList.contains("done")) return;
        if (g.ans[active] === k){
          busy = true;
          filled.add(active);
          const sp = document.createElement("span");
          sp.className = "gap ok"; sp.textContent = g.s[k];
          gaps[active].replaceWith(sp); gaps[active] = sp;
          b.classList.add("done");
          if (filled.size === gaps.length){ mark(); setTimeout(()=>{ if (txt.isConnected) finishReading(lv, day, "gap"); }, 1200); return; }
          cheer();
          active = gaps.findIndex((_, n)=>!filled.has(n));
          mark();
          setTimeout(()=>{ busy = false; if (txt.isConnected) gaps[active].scrollIntoView({behavior:"smooth", block:"center"}); }, 700);
        } else {
          b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad");
        }
      };
      list.appendChild(b);
    });
    mark();
  }

  function finishReading(lv, day, kind){
    kind = kind || "text";
    const wasOpen = streak().earned >= 1;
    const done = lsGet(RK.done, []), key = doneKey(lv, day, kind);
    const first = !done.includes(key);
    if (first){ done.push(key); lsSet(RK.done, done); }
    const days = lsGet(RK.days, []), today = todayStr();
    if (!days.includes(today)){ days.push(today); lsSet(RK.days, days); }
    const coins = first ? readCoins(lv, kind) : 0;
    K.add(coins);
    const added = deliver();
    updateCardsBtn();
    E.confetti();
    cheerEl.classList.remove("show");
    const back2 = lv >= 2 ? ()=>dayMenu(lv, day) : ()=>dayList(lv);
    screen("READING · " + RLEVELS[lv].name, back2);
    const el = cheerElf();
    body.innerHTML = '<div class="gwin"><div class="winelf"><img class="bigelf jump" src="'+elfImg(el)+'" alt=""><span class="bub" style="color:'+el.ink+'">'+phrase(el)+'</span></div><b>GREAT READING!</b>'+(first ? '<div class="earn">+'+C(coins)+'</div>' : '<p class="ginfo">YOU ALREADY GOT THE COINS FOR THIS ONE. TRY A NEW READING!</p>')+'</div>' + stripHTML();
    const w = body.querySelector(".gwin");
    const mk = (txt, cls, fn)=>{ const b = document.createElement("button"); b.className = "gbtn " + cls; b.innerHTML = txt; b.onclick = fn; body.appendChild(b); };
    mk("READ MORE", "", back2);
    if (tripOpen()) mk(ENVELOPE + " MY POSTCARDS", "blue", ()=>postcards());
    mk("MORE GAMES", "alt", menu);
    if (added.length){
      const first = !wasOpen;
      setTimeout(()=> first ? unlockPopup(added[0]) : newCardPopup(added[added.length-1]), 900);
    }
  }

  const pop = document.createElement("div");
  pop.className = "modal popup";
  pop.setAttribute("role","dialog");
  pop.setAttribute("aria-modal","true");
  pop.innerHTML = '<div class="card popcard"></div>';
  document.body.appendChild(pop);
  function showPop(html, btnText, fn){
    const c = pop.querySelector(".popcard");
    c.innerHTML = html;
    const b = document.createElement("button");
    b.className = "gbtn"; b.innerHTML = btnText;
    b.onclick = ()=>{ pop.classList.remove("show"); fn(); };
    c.appendChild(b);
    pop.classList.add("show");
    E.confetti();
  }
  function unlockPopup(card){
    const el = elfById(card.by);
    showPop('<img class="bigelf jump" src="'+elfImg(el)+'" alt=""><h2>YOU UNLOCKED A SURPRISE!</h2><p>'+el.name+' IS TRAVELLING AROUND THE WORLD!</p><p class="rule">IF YOU READ 2 DAYS IN A ROW, YOU GET A POSTCARD!</p>',
      ENVELOPE + " OPEN MY FIRST POSTCARD", ()=>{ openOv(()=>postcardView(card)); });
  }
  function newCardPopup(card){
    const el = elfById(card.by);
    showPop('<div class="bigenv">'+ENVELOPE+'</div><h2>YOU HAVE A NEW POSTCARD!</h2><p>'+el.name+' SENT YOU A POSTCARD FROM '+P.PLACES[card.i].city.toUpperCase()+'.</p>',
      "OPEN IT!", ()=>{ openOv(()=>postcardView(card)); });
  }

  function postcards(){
    screen("MY POSTCARDS", E.isOver() ? null : menu);
    const cards = myCards();
    if (!E.isOver()) body.insertAdjacentHTML("beforeend", stripHTML());
    if (E.isTest()){
      const t = document.createElement("div");
      t.className = "testrow";
      t.innerHTML = '<span>TEST:</span>';
      const b1 = document.createElement("button"); b1.textContent = "UNLOCK POP-UP"; b1.onclick = ()=> unlockPopup({ i:0, by:buddyId() });
      const b2 = document.createElement("button"); b2.textContent = "NEW POSTCARD POP-UP"; b2.onclick = ()=> newCardPopup({ i:1, by:buddyId() });
      t.append(b1, b2);
      body.appendChild(t);
    }
    const g = document.createElement("div");
    g.className = "pcgrid";
    const got = cards.filter(c=>c.i < FINAL).map(c=>c.i);
    const slots = got.concat(P.PLACES.map((_, i)=>i).filter(i=>i < FINAL && !got.includes(i)), [FINAL]);
    slots.forEach(i=>{
      const pl = P.PLACES[i], c = cards.find(x=>x.i === i);
      const b = document.createElement("button");
      if (c){
        b.className = "pcmini" + (c.seen ? "" : " new");
        b.innerHTML = '<span class="pcimg">'+P.SCENES[i]+'</span><b>'+pl.city.toUpperCase()+'</b>';
        b.onclick = ()=> postcardView(c);
      } else {
        b.className = "pcmini lock";
        b.innerHTML = '<span class="pcimg q">'+(i === FINAL ? "24 DEC" : "?")+'</span><b>'+(i === FINAL ? "HOME" : "???")+'</b>';
        b.disabled = true;
      }
      g.appendChild(b);
    });
    body.appendChild(g);
  }

  function sentenceCase(t){
    return t.toLowerCase()
      .replace(/(^|[.!?]\s+)([a-z])/g, (m, a, b)=> a + b.toUpperCase())
      .replace(/\bi('m)?\b/g, (m, x)=> "I" + (x || ""));
  }

  function postcardView(card){
    const pl = P.PLACES[card.i], el = elfById(card.by);
    screen(pl.city.toUpperCase(), postcards);
    if (!E.isTest()){
      const all = lsGet(RK.cards, []);
      const me = all.find(x=>x.i === card.i);
      if (me && !me.seen){ me.seen = true; lsSet(RK.cards, all); updateCardsBtn(); }
      const oc = OVERCARDS && OVERCARDS.find(x=>x.i === card.i);
      if (oc) oc.seen = true;
    }
    const lines = ["Dear friend,", pl.hello, pl.text];
    if (!pl.final && P.LINES[el.id]) lines.push(P.LINES[el.id](pl));
    lines.push(sentenceCase(el.say[card.i % el.say.length]));
    const sign = "Love,<br><b>" + el.name.charAt(0) + el.name.slice(1).toLowerCase() + "</b>";
    const wrap = document.createElement("div");
    wrap.className = "pcwrap";
    wrap.innerHTML =
      '<div class="pc"><div class="pcface pcfront">'+P.SCENES[card.i]+'<span class="pcbanner">'+(pl.final ? "Home sweet home!" : "Greetings from "+pl.city)+'</span><img class="pcelf" src="'+elfImg(el)+'" alt=""></div>' +
      '<div class="pcface pcback"><div class="pctop"><div class="postmark">'+pl.city.toUpperCase()+'<br>DEC 2026</div><div class="stamp">'+P.SCENES[card.i]+'<small>'+pl.country.toUpperCase()+'</small></div></div>' +
      '<div class="pcmsg">'+lines.map(l=>'<p>'+l+'</p>').join("")+'<p>'+sign+'</p></div>' +
      '<div class="addr"><span>To: my friend</span><span>El Palau School</span></div></div></div>';
    body.appendChild(wrap);
    const pc = wrap.querySelector(".pc");
    const turn = document.createElement("button");
    turn.className = "gbtn"; turn.textContent = "↻ TURN OVER";
    turn.onclick = ()=> pc.classList.toggle("flip");
    pc.onclick = ()=> pc.classList.toggle("flip");
    body.appendChild(turn);
    const back = document.createElement("button");
    back.className = "gbtn alt"; back.innerHTML = ENVELOPE + " ALL MY POSTCARDS";
    back.onclick = postcards;
    body.appendChild(back);
  }

  const cardsBtn = document.getElementById("cardsBtn");
  if (cardsBtn){
    cardsBtn.innerHTML = ENVELOPE + " POSTCARDS";
    cardsBtn.addEventListener("click", ()=> openOv(postcards));
  }

  function finaleElves(){
    const ids = K.owned().slice();
    const b = K.buddy();
    if (b && ids.includes(b)) ids.splice(ids.indexOf(b), 1), ids.unshift(b);
    const list = ids.map(id=>K.PETS.find(p=>p.id===id)).filter(Boolean);
    return list.length ? list : ["jingle","holly"].map(id=>K.PETS.find(p=>p.id===id)).filter(Boolean);
  }
  function fillAllCards(senders){
    const cards = lsGet(RK.cards, []), have = new Set(cards.map(c=>c.i));
    const order = cardOrder().concat([FINAL]);
    let k = 0;
    order.forEach(i=>{ if (!have.has(i)){ cards.push({ i, by: senders[k++ % senders.length].id, seen:false }); } });
    if (location.hash !== "#end") lsSet(RK.cards, cards);
    return cards;
  }
  var OVERCARDS = null;

  function deerSVG(x, rudolph){
    const legs = [6,12,27,33].map((dx,n)=>'<rect class="leg'+(n%2?' b':'')+'" x="'+(x+dx)+'" y="66" width="3.4" height="17" rx="1.5" fill="#6b3f20"/>').join("");
    return '<g>' + legs +
      '<ellipse cx="'+(x+20)+'" cy="62" rx="20" ry="9" fill="#8a5530"/><path d="M'+(x+1)+' 58q-6-3-5 3" stroke="#8a5530" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path d="M'+(x+32)+' 60L'+(x+38)+' 44" stroke="#8a5530" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M'+(x+38)+' 38q-3-9-9-12M'+(x+33)+' 31l-6 0M'+(x+41)+' 37q2-10 8-13M'+(x+46)+' 30l5-2" stroke="#4a2c14" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="'+(x+42)+'" cy="41" rx="8" ry="5.5" fill="#8a5530"/><circle cx="'+(x+41)+'" cy="39" r="1.3" fill="#1d1208"/>' +
      '<circle cx="'+(x+50)+'" cy="42" r="'+(rudolph?3.2:2)+'" fill="'+(rudolph?'#ff3b30':'#2a1a10')+'"'+(rudolph?' filter="url(#rglow)"':'')+'/>' +
      '<path d="M'+(x+30)+' 56h12" stroke="#d8392f" stroke-width="3"/><circle cx="'+(x+36)+'" cy="57" r="2" fill="#f2b632"/></g>';
  }
  const SLEIGH_SVG = '<svg viewBox="0 0 260 110" aria-hidden="true"><defs><filter id="rglow" x="-2" y="-2" width="5" height="5"><feGaussianBlur stdDeviation="2.2"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
    '<path d="M134 64L176 52M134 64L216 52" stroke="#f2b632" stroke-width="1.6"/>' +
    deerSVG(160, false) + deerSVG(204, true) +
    '<path d="M118 47L170 42M118 47L214 42" stroke="#6b3f20" stroke-width="1.2"/>' +
    '<path d="M8 98H136Q152 98 150 86" stroke="#f2b632" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M30 84v14M110 84v14" stroke="#f2b632" stroke-width="3.5"/>' +
    '<ellipse cx="114" cy="46" rx="15" ry="15" fill="#d8392f"/><path d="M104 52h22" stroke="#1d2a4d" stroke-width="4"/>' +
    '<path d="M110 40q12-2 16 8" stroke="#d8392f" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="127" cy="48" r="3.4" fill="#fbf7ee"/>' +
    '<circle cx="109.6" cy="25" r="2.4" fill="#fbf7ee"/><circle cx="126.4" cy="25" r="2.4" fill="#fbf7ee"/>' +
    '<circle cx="118" cy="26.5" r="7.6" fill="#f6d2ae"/>' +
    '<path d="M110.6 27Q109.5 41 118 43.5Q126.5 41 125.4 27Q122.5 32.5 118 32Q113.5 32.5 110.6 27z" fill="#fbf7ee"/>' +
    '<ellipse cx="115.6" cy="30.4" rx="3.1" ry="1.7" fill="#fbf7ee"/><ellipse cx="120.4" cy="30.4" rx="3.1" ry="1.7" fill="#fbf7ee"/>' +
    '<circle cx="118" cy="28.6" r="1.6" fill="#f3a2a0"/><circle cx="115.3" cy="25.4" r="0.95" fill="#1d2a4d"/><circle cx="120.7" cy="25.4" r="0.95" fill="#1d2a4d"/>' +
    '<path d="M114 13Q107 12 103.5 18" stroke="#d8392f" stroke-width="4.2" stroke-linecap="round" fill="none"/><circle cx="103" cy="18.6" r="2.9" fill="#fbf7ee"/>' +
    '<path d="M111 20.5C111 11 117.5 7.5 122.5 9.5C126 11 126 16 125.4 20.5z" fill="#d8392f"/>' +
    '<rect x="109.6" y="18.4" width="16.8" height="4.6" rx="2.3" fill="#fbf7ee"/>' +
    '<path d="M6 30Q2 86 34 88H130Q150 88 147 66L145 54Q134 51 130 60H42Q30 60 28 42Q27 26 6 30Z" fill="#d8392f"/>' +
    '<path d="M6 30Q2 86 34 88H130Q150 88 147 66L145 54Q134 51 130 60H42Q30 60 28 42Q27 26 6 30Z" fill="none" stroke="#f2b632" stroke-width="3"/>' +
    '<path d="M24 72q40 8 110 0" stroke="#a5241c" stroke-width="2.5" fill="none"/><path d="M60 66l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#f2b632"/></svg>';
  function skySVG(){
    let st = "";
    for (let i=0;i<34;i++) st += '<circle cx="'+((i*97+31)%400)+'" cy="'+((i*53+7)%200)+'" r="'+(0.8+(i%3)*0.6)+'" fill="#fff" opacity="'+(0.5+(i%4)*0.15)+'"/>';
    const tree = (x,y,k)=>'<path d="M'+x+' '+(y-30*k)+'l'+(11*k)+' '+(18*k)+'h'+(-5*k)+'l'+(9*k)+' '+(14*k)+'h'+(-30*k)+'l'+(9*k)+' '+(-14*k)+'h'+(-5*k)+'z" fill="#1f5a45"/>';
    return '<svg class="sky" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="mglow"><stop offset=".55" stop-color="#fff3c4" stop-opacity=".45"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>' + st +
      '<circle cx="305" cy="72" r="70" fill="url(#mglow)"/><circle cx="305" cy="72" r="36" fill="#fff3c4"/><circle cx="294" cy="64" r="6" fill="#f0e2a8"/><circle cx="318" cy="84" r="4" fill="#f0e2a8"/>' +
      '<path d="M0 262Q120 226 230 252T400 238V340H0z" fill="#c9d8ea"/>' + tree(350,252,1.1) + tree(380,246,.8) + tree(28,262,.9) +
      '<path d="M0 288Q140 262 260 284T400 276V340H0z" fill="#eef4fb"/>' +
      '<g transform="translate(300 236)"><rect x="-2" y="0" width="4" height="40" fill="#fbf7ee"/><path d="M-2 4h4v4h-4zM-2 14h4v4h-4zM-2 24h4v4h-4z" fill="#d8392f"/><rect x="2" y="6" width="44" height="12" rx="2" fill="#8a5530"/><text x="24" y="15" font-size="7" font-weight="800" text-anchor="middle" fill="#fbf7ee" font-family="Nunito,sans-serif">NORTH POLE</text></g></svg>';
  }

  function finale(){
    const sec = document.getElementById("finale");
    if (!sec) return;
    const elves = finaleElves();
    OVERCARDS = fillAllCards(elves);
    document.getElementById("gClose").innerHTML = "✕ CLOSE";
    sec.innerHTML =
      '<div class="fstage" id="fstage"></div>' +
      '<div class="ftext"><h2 class="fade">THE ELVES ARE BACK AT THE <em>NORTH POLE</em></h2>' +
      '<p class="ret fade">THE ELVES WILL RETURN<b>DECEMBER 2027</b></p>' +
      '<p class="kb fade">KEEP BEING GOOD! ⭐</p></div>' +
      '<div class="fbtns fade"><button class="gbtn" id="fCards">'+ENVELOPE+' MY POSTCARDS</button><button class="gbtn alt" id="fAlbum">📸 THE ELVES\' PRANKS</button><button class="gbtn gold" id="fThanks">⭐ THANK YOU!</button></div>' +
      '<button class="freplay fade" id="fReplay">↻ WATCH AGAIN</button>';
    const badge = ()=>{
      const n = OVERCARDS.filter(c=>!c.seen).length;
      const b = document.getElementById("fCards");
      const old = b.querySelector(".n"); if (old) old.remove();
      if (n) b.insertAdjacentHTML("beforeend", '<span class="n">'+n+'</span>');
    };
    badge();
    document.getElementById("fCards").onclick = ()=> openOv(postcards);
    document.getElementById("gClose").addEventListener("click", badge);
    document.getElementById("fAlbum").onclick = ()=>{ document.body.classList.add("album"); scrollTo(0,0); };
    document.getElementById("fReplay").onclick = ()=> play(elves);
    document.getElementById("fThanks").onclick = thanks;
    play(elves);
  }

  let showToken = 0;
  function play(elves){
    const my = ++showToken;
    const stage = document.getElementById("fstage");
    const fades = [...document.querySelectorAll("#finale .fade")];
    fades.forEach(f=>f.classList.remove("in"));
    stage.innerHTML = skySVG() + '<div class="sleigh" id="sleigh"></div>';
    const sl = stage.querySelector("#sleigh");
    const n = elves.length;
    const rows = n > 6 ? 2 : 1, perRow = Math.ceil(n / rows), w = n > 6 ? 11 : n > 3 ? 13 : 15;
    const seats = elves.map((el, i)=>{
      const s = document.createElement("div");
      const row = rows === 2 && i >= perRow ? 1 : 0, k = row ? i - perRow : i, m = row ? n - perRow : perRow;
      s.className = "seat";
      s.style.width = w + "%";
      s.style.left = (m === 1 ? 16 : 6 + k * ((32 - w) / (m - 1))) + "%";
      if (rows === 2 && row === 0){ s.style.bottom = "46%"; s.style.left = (parseFloat(s.style.left) + 2) + "%"; }
      sl.appendChild(s);
      return s;
    });
    seats.slice().reverse().forEach(s=> rows === 2 && s.style.bottom === "46%" && sl.insertBefore(s, sl.firstChild));
    sl.insertAdjacentHTML("beforeend", SLEIGH_SVG);
    const walkers = elves.map((el, i)=>{
      const w = document.createElement("div");
      w.className = "felf bob";
      w.style.left = (n === 1 ? 6 : 1 + i * (Math.min(4.6 * (n - 1), 22) / (n - 1))) + "%";
      w.style.animationDelay = (-i * .13) + "s";
      w.innerHTML = '<img src="'+elfImg(el)+'" alt="'+el.name+'">';
      stage.appendChild(w);
      return w;
    });
    const later = (ms, fn)=> setTimeout(()=>{ if (my === showToken) fn(); }, ms);
    const reveal = (start)=> fades.forEach((f, i)=> later(start + i * 800, ()=> f.classList.add("in")));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches){
      walkers.forEach((w, i)=>{ seats[i].appendChild(w.querySelector("img")); w.remove(); });
      reveal(0);
      return;
    }
    const sr = stage.getBoundingClientRect();
    const step = Math.min(520, 3400 / n);
    walkers.forEach((w, i)=>{
      later(700 + i * step, ()=>{
        w.classList.remove("bob");
        const a = w.getBoundingClientRect(), b = seats[i].getBoundingClientRect();
        const dx = b.left - a.left, dy = b.bottom - a.bottom, k = b.width / a.width;
        const anim = w.animate([
          { transform:"translate(0,0)" },
          { transform:"translate("+dx*0.5+"px,"+(Math.min(dy, 0) - sr.height*0.22)+"px) scale("+((1+k)/2)+") rotate(-12deg)", offset:.5 },
          { transform:"translate("+dx+"px,"+dy+"px) scale("+k+")" }
        ], { duration:620, easing:"ease-in-out", fill:"forwards" });
        w.style.transformOrigin = "0 100%";
        anim.onfinish = ()=>{ if (my !== showToken) return; seats[i].appendChild(w.querySelector("img")); w.remove();
          seats[i].animate([{transform:"translateY(0)"},{transform:"translateY(8%)"},{transform:"translateY(0)"}],{duration:220}); };
      });
    });
    const go = 700 + n * step + 600;
    later(go, ()=>{
      sl.classList.add("fly");
      const fly = sl.animate([
        { transform:"translate(0,0) rotate(0)" },
        { transform:"translate(-3%,2%) rotate(2deg)", offset:.08 },
        { transform:"translate(4%,-30%) rotate(-10deg)", offset:.3 },
        { transform:"translate(12%,-150%) rotate(-12deg) scale(.72)", offset:.65 },
        { transform:"translate(60%,-330%) rotate(-6deg) scale(.35)" }
      ], { duration:3600, easing:"ease-in", fill:"forwards" });
      const trail = setInterval(()=>{
        if (my !== showToken || fly.playState === "finished"){ clearInterval(trail); return; }
        const r = sl.getBoundingClientRect(), s2 = stage.getBoundingClientRect();
        const sp = document.createElement("i");
        sp.className = "spark";
        sp.style.left = (r.left - s2.left + r.width * .06 + Math.random()*6) + "px";
        sp.style.top = (r.top - s2.top + r.height * .86 + Math.random()*6) + "px";
        stage.appendChild(sp);
        setTimeout(()=> sp.remove(), 1000);
      }, 70);
    });
    reveal(go + 1800);
  }
  function thanks(){
    let st = "";
    for (let i=0;i<60;i++) st += '<circle cx="'+((i*97+31)%400)+'" cy="'+((i*61+13)%700)+'" r="'+(0.7+(i%3)*0.6)+'" fill="#fff" opacity="'+(0.35+(i%4)*0.15)+'"/>';
    const d = document.createElement("div");
    d.className = "thanks";
    d.setAttribute("role","dialog"); d.setAttribute("aria-modal","true"); d.setAttribute("aria-label","Thank you");
    d.innerHTML =
      '<svg class="tsky" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' +
      '<linearGradient id="au1" x1="0" x2="1"><stop offset="0" stop-color="#5ff0a8" stop-opacity="0"/><stop offset=".5" stop-color="#5ff0a8" stop-opacity=".55"/><stop offset="1" stop-color="#7ab8ff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="au2" x1="0" x2="1"><stop offset="0" stop-color="#b48cff" stop-opacity="0"/><stop offset=".5" stop-color="#b48cff" stop-opacity=".4"/><stop offset="1" stop-color="#5ff0a8" stop-opacity="0"/></linearGradient>' +
      '<filter id="aub"><feGaussianBlur stdDeviation="9"/></filter></defs>' + st +
      '<g filter="url(#aub)"><path class="au a1" d="M-40 150Q80 60 200 140T440 110" stroke="url(#au1)" stroke-width="46" fill="none"/>' +
      '<path class="au a2" d="M-40 230Q110 160 220 220T440 190" stroke="url(#au2)" stroke-width="34" fill="none"/></g>' +
      '<path d="M0 610Q120 575 230 600T400 588V700H0z" fill="#c9d8ea"/><path d="M0 640Q150 615 270 636T400 630V700H0z" fill="#eef4fb"/></svg>' +
      '<button class="tclose" aria-label="Close">×</button>' +
      '<div class="tin">' +
        '<h2 class="tf">Thank you!</h2>' +
        '<div class="tf tblock"><span class="tlab">THE IDEA</span><p class="tnames">Martina · Lucía · Claudia<br>Pau · Daniel</p><p class="tsm">from the Wednesday Advanced group, who gave us the idea of a digital advent calendar</p></div>' +
        '<div class="tf tblock"><span class="tlab">THE ELF SITTERS</span><p class="tnames">Teacher Anna · Teacher Carla<br>Teacher Carmen · Anaïs</p><p class="tsm">for looking after the elves at Christmas</p></div>' +
        '<div class="tf tblock"><span class="tlab">AND YOU</span><p class="tsm big">for opening the doors with us every day</p></div>' +
        '<p class="tf tsign">El Palau School · Christmas 2026</p>' +
      '</div>';
    document.body.appendChild(d);
    document.body.style.overflow = "hidden";
    const shut = ()=>{ d.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", esc); };
    const esc = e=>{ if (e.key === "Escape") shut(); };
    document.addEventListener("keydown", esc);
    d.querySelector(".tclose").onclick = shut;
    d.querySelector(".tclose").focus();
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches;
    d.querySelectorAll(".tf").forEach((el, i)=> setTimeout(()=> el.classList.add("in"), quick ? 0 : 300 + i * 700));
  }

  if (E.isOver()) finale();
  else {
    const late = deliver();
    updateCardsBtn();
    if (late.length) setTimeout(()=> newCardPopup(late[late.length-1]), 1200);
  }
})();
