(function(){
  const K_COINS = "palau-elves-coins", K_PETS = "palau-elves-pets", K_BUDDY = "palau-elves-buddy", K_FIRST = "palau-elves-firstelf", K_LOOKS = "palau-elves-looks";
  const madridDay = ()=>{ try{ return new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()); }catch(e){ return new Date().toISOString().slice(0,10); } };
  const get = (k, def)=>{ try{ const v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); }catch(e){ return def; } };
  const set = (k, v)=>{ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };

  const HAT = '<svg class="ci hat-ic" viewBox="0 0 120 120" aria-hidden="true"><path d="M18 92Q36 20 96 16Q80 40 92 92z" fill="#2f9e5b"/><rect x="10" y="86" width="90" height="20" rx="10" fill="#d8392f"/><circle cx="98" cy="16" r="12" fill="#fbf7ee"/></svg>';
  const COIN = '<svg class="ci" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#f2b632" stroke="#c48f1c" stroke-width="2"/><path d="M10 5l1.5 3 3.3.4-2.4 2.3.6 3.3L10 12.4 7 14l.6-3.3-2.4-2.3 3.3-.4z" fill="#fff6d6"/></svg>';

  const star = (x, y, r, c) => `<path d="M${x} ${y-r}L${x+r*.3} ${y-r*.3}L${x+r} ${y}L${x+r*.3} ${y+r*.3}L${x} ${y+r}L${x-r*.3} ${y+r*.3}L${x-r} ${y}L${x-r*.3} ${y-r*.3}z" fill="${c}"/>`;
  const twinkle = (x, y, r, c, delay) => `<g>${star(x, y, r, c)}<animate attributeName="opacity" values="0;1;0" dur="1.8s" begin="${delay}s" repeatCount="indefinite"/></g>`;
  const LEGEND = {
    back: `<defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#f2b632"/><stop offset="1" stop-color="#c98a12"/></linearGradient><radialGradient id="la"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".6" stop-color="#ffe17a" stop-opacity=".45"/><stop offset="1" stop-color="#ffe17a" stop-opacity="0"/></radialGradient></defs><ellipse cx="50" cy="58" rx="49" ry="54" fill="url(#la)"/><path d="M37 66Q28 90 24 104H76Q72 90 63 66z" fill="#7b4fc9"/><path d="M24 104H76" stroke="#f2b632" stroke-width="3"/>`,
    front: twinkle(12, 22, 4.5, "#fff", 0) + twinkle(90, 50, 3.5, "#fff6c8", .6) + twinkle(10, 72, 3, "#fff", 1.1) + twinkle(88, 96, 4, "#fff", .3) + twinkle(30, 8, 3, "#fff6c8", 1.4) + twinkle(14, 100, 2.6, "#fff6c8", .9)
  };

  const SB = c => `<path d="M29.5 40Q28 52 35 51Q33 45 38 39zM70.5 40Q72 52 65 51Q67 45 62 39z" fill="${c}"/>`;
  const TOP = c => `<path d="M29.5 42Q30 22 50 22Q70 22 70.5 42Q64 30 50 30Q36 30 29.5 42z" fill="${c}"/><path d="M48 23q4-6 9-3" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const circles = (pts, r, c) => pts.map(([x, y])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("");
  const braid = (x, c) => circles([[x,57],[x,64],[x,71],[x,78]], 3.6, c) + `<path d="M${x-3} 57.5q3 3 6 0M${x-3} 64.5q3 3 6 0M${x-3} 71.5q3 3 6 0" stroke="rgba(0,0,0,.18)" stroke-width="1" fill="none"/><rect x="${x-3}" y="81.5" width="6" height="3" rx="1.5" fill="#d8392f"/><path d="M${x-2.5} 84.5l2.5 5 2.5-5z" fill="${c}"/>`;
  const HAIR = {
    STYLES: [
      { id:"short",    name:"SHORT",     back:()=>"",  side:SB, top:TOP },
      { id:"long",     name:"LONG",      back:c=>`<path d="M30 40Q22 66 35 70Q32 52 37 42zM70 40Q78 66 65 70Q68 52 63 42z" fill="${c}"/>`, side:SB, top:TOP },
      { id:"verylong", name:"VERY LONG", back:c=>`<path d="M30 38Q15 82 31 93Q29 64 37 42zM70 38Q85 82 69 93Q71 64 63 42z" fill="${c}"/>`, side:SB, top:TOP },
      { id:"ponytail", name:"PONYTAIL",  back:c=>`<path d="M62 30Q88 30 84 60Q82 74 75 82Q79 62 68 46z" fill="${c}"/>`, side:SB, top:c=>TOP(c) + `<circle cx="67" cy="31" r="3" fill="#d8392f"/>` },
      { id:"braids",   name:"BRAIDS",    back:()=>"",  side:c=>SB(c) + braid(31, c) + braid(69, c), top:TOP },
      { id:"pigtails", name:"PIGTAILS",  back:()=>"",  side:c=>SB(c) + `<path d="M32 50Q17 51 15 68Q24 66 34 57zM68 50Q83 51 85 68Q76 66 66 57z" fill="${c}"/>` + circles([[31.5,52.5],[68.5,52.5]], 2.4, "#d8392f"), top:TOP },
      { id:"curly",    name:"CURLY",     back:c=>circles([[29,52],[28.5,59],[31,65],[71,52],[71.5,59],[69,65]], 4.4, c), side:c=>circles([[30.5,40],[29.5,47],[69.5,40],[70.5,47]], 4.4, c), top:c=>TOP(c) + circles([[32,35],[37,28],[44,24],[51,22.5],[58,24],[64,28],[68.5,35]], 5.6, c) },
      { id:"afro",     name:"AFRO",      back:c=>`<circle cx="50" cy="40" r="22" fill="${c}"/>` + circles(Array.from({length:14}, (_, k)=>{ const a = Math.PI * (k / 13) * 1.25 - Math.PI * 1.125; return [+(50 + 22 * Math.cos(a)).toFixed(1), +(42 + 22 * Math.sin(a)).toFixed(1)]; }), 8, c), side:c=>circles([[29.5,45],[70.5,45]], 5, c), top:c=>circles([[50,24],[39,27],[61,27]], 8, c) },
      { id:"bun",      name:"BUN",       back:()=>"",  side:SB, top:c=>`<circle cx="50" cy="19" r="8" fill="${c}"/><path d="M42 22h16" stroke="#d8392f" stroke-width="2.4" stroke-linecap="round"/>` + TOP(c) },
      { id:"mohawk",   name:"MOHAWK",    back:()=>"",  side:()=>"", top:c=>`<path d="M40 31L42 15L47 26L50 9L53 26L58 15L60 31Q50 26 40 31z" fill="${c}"/>` },
      { id:"bald",     name:"BALD",      back:()=>"",  side:()=>"", top:()=>`<ellipse cx="42" cy="32" rx="6" ry="2.6" fill="#fff" opacity=".35" transform="rotate(-20 42 32)"/>` }
    ],
    style(id){ return this.STYLES.find(x=>x.id === id) || this.STYLES[0]; },
    of(o){ return o.hs || (o.long ? "long" : "short"); }
  };

  function elfSVG(o){
    const sk = o.skin, body = o.body, shoes = o.shoes || "#1f7342", band = o.band || "#fbf7ee";
    const acc = o.acc || [];
    let s = o.legend ? LEGEND.back : "";
    s += `<path d="M46 106H34c-6 0-9-4-7-7 2 2 4 2 6 0h13z" fill="${shoes}"/><path d="M54 106h12c6 0 9-4 7-7-2 2-4 2-6 0H54z" fill="${shoes}"/>`;
    s += `<rect x="40" y="90" width="7" height="14" fill="#fff"/><rect x="53" y="90" width="7" height="14" fill="#fff"/>`;
    s += `<path d="M40 94h7M40 100h7M53 94h7M53 100h7" stroke="${o.legs || "#d8392f"}" stroke-width="3"/>`;
    s += `<path d="M38 70L25 85M62 70L75 85" stroke="${body}" stroke-width="8" stroke-linecap="round"/>`;
    const HS = HAIR.style(HAIR.of(o));
    if (o.hair) s += HS.back(o.hair);
    s += `<path d="M37 64H63L68 96L63.5 92L59 96L54.5 92L50 96L45.5 92L41 96L36.5 92L32 96Z" fill="${body}"/>`;
    s += `<rect x="35" y="79" width="30" height="5" fill="${o.belt || "#3b2a1e"}"/><rect x="46" y="78" width="8" height="7" rx="1" fill="none" stroke="#f2b632" stroke-width="2"/>`;
    s += `<path d="M38 64L44 71L50 64L56 71L62 64z" fill="${o.collar || band}"/>`;
    s += `<circle cx="24" cy="87" r="5" fill="${sk}"/><circle cx="76" cy="87" r="5" fill="${sk}"/>`;
    s += `<path d="M31 45L14 35L31 55z" fill="${sk}"/><path d="M69 45L86 35L69 55z" fill="${sk}"/>`;
    s += `<circle cx="50" cy="46" r="21" fill="${sk}"/>`;
    if (o.hair) s += HS.side(o.hair);
    s += `<ellipse cx="43" cy="48" rx="2.8" ry="3.4" fill="#2a2420"/><ellipse cx="57" cy="48" rx="2.8" ry="3.4" fill="#2a2420"/>`;
    s += `<circle cx="44" cy="46.8" r="1" fill="#fff"/><circle cx="58" cy="46.8" r="1" fill="#fff"/>`;
    s += `<circle cx="37" cy="54" r="3.8" fill="#f3a7a0" opacity=".7"/><circle cx="63" cy="54" r="3.8" fill="#f3a7a0" opacity=".7"/>`;
    if (acc.includes("freckles")) s += `<g fill="#b86f4a">${[[35,51],[38,53],[35,55],[65,51],[62,53],[65,55]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".9"/>`).join("")}</g>`;
    if (acc.includes("beard")){
      s += `<path d="M31 49Q31 76 50 78Q69 76 69 49Q62 60 50 58Q38 60 31 49z" fill="#fbfbfb" stroke="#e3e3e3"/>`;
      s += `<path d="M42 57q8-5 16 0q-8 3-16 0z" fill="#fff" stroke="#e3e3e3"/>`;
    } else {
      s += `<path d="M46 55.5q4 4 8 0" stroke="#7a3b2e" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    }
    if (acc.includes("glasses")) s += `<g fill="none" stroke="#2a2420" stroke-width="1.8"><circle cx="43" cy="48" r="5.5"/><circle cx="57" cy="48" r="5.5"/><path d="M48.5 48h3"/></g>`;
    if (o.tip === "left"){
      s += `<path d="M72 37Q67 6 36 4Q16 4 9 19Q26 12 31 37z" fill="${o.hat}"/>`;
    } else {
      s += `<path d="M28 37Q33 6 64 4Q84 4 91 19Q74 12 69 37z" fill="${o.hat}"/>`;
    }
    const tipX = o.tip === "left" ? 9 : 91;
    s += `<rect x="26" y="31" width="48" height="9" rx="4.5" fill="${band}"/>`;
    if (acc.includes("bell")) s += `<path d="M${tipX-5} 24q0-8 5-8t5 8z" fill="#f2b632"/><circle cx="${tipX}" cy="24" r="1.6" fill="#b8862a"/>`;
    else if (acc.includes("starpom")) s += star(tipX, 19, 8, "#fff6c8") + star(tipX, 19, 5, "#f2b632");
    else s += `<circle cx="${tipX}" cy="19" r="6" fill="${o.pom || "#fbf7ee"}"/>`;
    if (acc.includes("holly")) s += `<ellipse cx="33" cy="30" rx="6" ry="3" fill="#2f9e5b" transform="rotate(-30 33 30)"/><ellipse cx="42" cy="30" rx="6" ry="3" fill="#3a9a63" transform="rotate(30 42 30)"/><circle cx="37" cy="33" r="2.3" fill="#d8392f"/><circle cx="40" cy="34" r="2.3" fill="#d8392f"/>`;
    if (acc.includes("bow")) s += `<path d="M60 35l-8-5v10zM60 35l8-5v10z" fill="#ff7eb6"/><circle cx="60" cy="35" r="2.5" fill="#e05597"/>`;
    if (acc.includes("scarf")) s += `<rect x="36" y="62" width="28" height="6" rx="3" fill="${o.scarf}"/><rect x="55" y="66" width="6" height="15" rx="2" fill="${o.scarf}"/><path d="M40 62v6M46 62v6M52 62v6M55 72h6M55 77h6" stroke="#fff" stroke-width="1.6"/>`;
    if (acc.includes("tinsel")) s += `<path d="M36 65q14 8 28 0" stroke="#f2b632" stroke-width="7" fill="none" stroke-dasharray="1.4 1.6"/>`;
    if (acc.includes("buttons")) s += `<circle cx="50" cy="72" r="2.6" fill="#f2b632"/><circle cx="50" cy="89" r="2.6" fill="#f2b632"/>`;
    if (acc.includes("flake")) s += `<g stroke="#fff" stroke-width="1.6" stroke-linecap="round"><path d="M50 67v10M45.7 69.5l8.6 5M45.7 74.5l8.6-5"/></g>`;
    if (acc.includes("wand")) s += `<path d="M77 86L88 68" stroke="#8a5530" stroke-width="2.5" stroke-linecap="round"/><path d="M89 59l2 4.2 4.6.6-3.4 3.2.9 4.6L89 69.4 84.9 71.6l.9-4.6-3.4-3.2 4.6-.6z" fill="#f2b632"/>`;
    if (acc.includes("cookie")) s += `<circle cx="22" cy="83" r="7" fill="#b36b33"/><circle cx="20" cy="81" r="1.2" fill="#fff"/><circle cx="24" cy="81" r="1.2" fill="#fff"/><path d="M19 85q3 2 6 0" stroke="#fff" stroke-width="1.2" fill="none"/>`;
    if (acc.includes("mug")) s += `<path d="M72 78h11v10a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3z" fill="#d8392f"/><path d="M83 81h2a2.5 2.5 0 0 1 0 5h-2" stroke="#d8392f" stroke-width="2" fill="none"/><ellipse cx="77.5" cy="78" rx="5.5" ry="1.5" fill="#6b3f20"/><path d="M75 75c-1.5-2 1.5-3 0-5M79 75c-1.5-2 1.5-3 0-5" stroke="#cfc6b4" stroke-width="1.2" fill="none"/>`;
    if (acc.includes("candycane")) s += `<path d="M78 98V72a5 5 0 0 0-10 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M78 98V72a5 5 0 0 0-10 0" stroke="#d8392f" stroke-width="4" fill="none" stroke-dasharray="3 3"/>`;
    if (acc.includes("headphones")) s += `<path d="M28 46Q27 16 50 15Q73 16 72 46" stroke="#2a2420" stroke-width="3" fill="none"/><rect x="23" y="40" width="9" height="14" rx="4" fill="${o.phones}"/><rect x="68" y="40" width="9" height="14" rx="4" fill="${o.phones}"/>`;
    if (acc.includes("present")) s += `<rect x="15" y="80" width="14" height="12" rx="1.5" fill="#3d63c9"/><rect x="20.5" y="80" width="3" height="12" fill="#f2b632"/><path d="M22 80c-3-4-7-2-4 0zM22 80c3-4 7-2 4 0z" fill="#f2b632"/>`;
    if (o.legend) s += `<path d="M40 34l1.5-11 5 6 3.5-9 3.5 9 5-6 1.5 11z" fill="#ffe17a" stroke="#c98a12" stroke-width="1.1" stroke-linejoin="round"/><circle cx="50" cy="30" r="2" fill="#d8392f"/><circle cx="44.5" cy="31" r="1.3" fill="#3d63c9"/><circle cx="55.5" cy="31" r="1.3" fill="#2f9e5b"/><circle cx="50" cy="20" r="1.3" fill="#fff"/>` + LEGEND.front;
    return '<svg viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg">' + s + '</svg>';
  }

  const PETS = [
    { id:"jingle", ink:"#b8322a", about:"LOVES BELLS", say:["DING DING! WELL DONE!", "JINGLE JINGLE!", "HOORAY!", "YOU ROCK!"],  name:"JINGLE",  price:15,  skin:"#f6d2ae", hat:"#2f9e5b", band:"#d8392f", body:"#d8392f", hs:"long", hair:"#8a5530", acc:["bell"] },
    { id:"holly", ink:"#1f7342", about:"VERY KIND", say:["I'M SO PROUD OF YOU!", "LOVELY!", "YOU'RE SO CLEVER!", "GOOD JOB, FRIEND!"],   name:"HOLLY",   price:20,  skin:"#e8b48a", hat:"#d8392f", body:"#2f9e5b", hs:"short", hair:"#6b3f20", tip:"left", acc:["holly"] },
    { id:"pepper", ink:"#2a4596", about:"LOVES SPORTS", say:["GOAL!", "HIGH FIVE!", "LET'S GO!", "YOU'RE A CHAMPION!"],  name:"PEPPER",  price:30,  skin:"#c98f63", hat:"#3d63c9", body:"#3d63c9", hs:"braids", hair:"#2a2420", shoes:"#2a4596", legs:"#3d63c9", acc:["scarf"], scarf:"#d8392f" },
    { id:"ginger", ink:"#8a4a20", about:"ALWAYS HUNGRY", say:["YUMMY!", "COOKIE TIME!", "DELICIOUS!", "SWEET AS A COOKIE!"],  name:"GINGER",  price:40,  skin:"#f3c9a8", hat:"#8a5530", band:"#f2b632", body:"#b36b33", hs:"curly", hair:"#d9692a", shoes:"#6b3f20", acc:["freckles","cookie"] },
    { id:"twinkle", ink:"#5a36a0", about:"A MAGIC ELF", say:["MAGIC!", "ABRACADABRA!", "SPARKLE, SPARKLE!", "YOU'RE A STAR!"], name:"TWINKLE", price:50,  skin:"#f6d2ae", hat:"#7b4fc9", body:"#7b4fc9", hs:"pigtails", hair:"#f2d16b", shoes:"#5a36a0", legs:"#7b4fc9", tip:"left", acc:["wand"] },
    { id:"coco", ink:"#6b3f20", about:"LOVES HOT CHOCOLATE", say:["NICE AND EASY!", "SO COOL!", "WARM HUGS!", "MMM, PERFECT!"],    name:"COCO",    price:60,  skin:"#8d5a3b", hat:"#6b3f20", band:"#fbf7ee", body:"#2f9e5b", hs:"afro", hair:"#2a2420", acc:["mug"] },
    { id:"buttons", ink:"#2a7a4a", about:"VERY SMART", say:["CORRECT!", "EXCELLENT!", "VERY SMART!", "TOP OF THE CLASS!"], name:"BUTTONS", price:70,  skin:"#e8b48a", hat:"#2f9e5b", body:"#2f9e5b", hs:"ponytail", hair:"#8a5530", acc:["buttons","glasses"] },
    { id:"snowy", ink:"#2f7fb5", about:"A BIT SHY", say:["BRRR... BRILLIANT!", "SNOW-TASTIC!", "OH! WELL DONE!", "COOL!"],   name:"SNOWY",   price:85,  skin:"#f6d2ae", hat:"#8cc4e8", band:"#ffffff", body:"#5aa6d6", hs:"verylong", hair:"#f4f0e6", shoes:"#3b7fb0", legs:"#5aa6d6", tip:"left", acc:["flake"] },
    { id:"sparkle", ink:"#c2357a", about:"LOVES PINK", say:["FABULOUS!", "WOW, WOW, WOW!", "SO PRETTY!", "YOU SHINE!"], name:"SPARKLE", price:100, skin:"#c98f63", hat:"#ff7eb6", body:"#ff7eb6", hs:"curly", hair:"#2a2420", shoes:"#e05597", legs:"#ff7eb6", acc:["bow","candycane"] },
    { id:"tinsel", ink:"#a86400", about:"A PARTY ELF", say:["PARTY TIME!", "WOO-HOO!", "LET'S DANCE!", "SHINY!"],  name:"TINSEL",  price:120, skin:"#f3c9a8", hat:"#f2b632", band:"#d8392f", body:"#e09a1e", hs:"short", hair:"#d9692a", shoes:"#a5241c", acc:["tinsel","present"] },
    { id:"blitz", ink:"#c4570f", about:"LOVES MUSIC", say:["ROCK ON!", "YEAH!", "AWESOME!", "THAT'S MY SONG!"],   name:"BLITZ",   price:140, skin:"#8d5a3b", hat:"#f07a24", body:"#f07a24", hs:"long", hair:"#2a2420", shoes:"#2a2420", legs:"#f07a24", acc:["headphones"], phones:"#3d63c9" },
    { id:"grandpa", ink:"#a5241c", about:"THE OLDEST ELF", say:["OH HO HO!", "SPLENDID!", "VERY GOOD!", "WELL DONE, KIDDO!"], name:"GRANDPA", price:160, skin:"#f3c9a8", hat:"#d8392f", body:"#a5241c", hs:"bald", hair:"#e9e9e9", tip:"left", acc:["beard","glasses"] },
    { id:"aurora", legend:true, ink:"#a8740a", about:"THE LEGENDARY ELF", say:["LEGENDARY!", "YOU'RE PURE GOLD!", "SHINE ON, SUPERSTAR!", "MAGNIFICENT!"], name:"AURORA", price:5000, skin:"#f6d2ae", hat:"url(#lg)", band:"#fffdf2", body:"url(#lg)", hs:"verylong", hair:"#fff1b8", shoes:"#b8860b", legs:"#f2b632", belt:"#7b4fc9", collar:"#fffdf2", acc:["starpom"] }
  ];

  let defaultHat = "";
  const listeners = [];
  const K = {
    COIN, HAT, PETS, elfSVG, LEGEND, HAIR,
    elfURL: p => {
      const look = K.look(p.id);
      return (look && window.WARDROBE) ? window.WARDROBE.url(p, look) : "data:image/svg+xml;charset=utf-8," + encodeURIComponent(elfSVG(p));
    },
    look: id => get(K_LOOKS, {})[id] || null,
    setLook(id, outfit){
      const all = get(K_LOOKS, {});
      if (outfit) all[id] = outfit; else delete all[id];
      set(K_LOOKS, all);
      K.refresh();
    },
    coins: ()=> get(K_COINS, 0),
    owned: ()=> get(K_PETS, []),
    buddy: ()=> get(K_BUDDY, null),
    firstElfDay: ()=> get(K_FIRST, null) || (get(K_PETS, []).length ? "2026-11-01" : null),
    add(n){
      if (!n) return;
      set(K_COINS, K.coins() + n);
      K.refresh(true);
    },
    buy(id){
      const p = PETS.find(x=>x.id===id);
      if (!p || K.owned().includes(id) || K.coins() < p.price) return false;
      set(K_COINS, K.coins() - p.price);
      if (!K.owned().length) set(K_FIRST, madridDay());
      set(K_PETS, K.owned().concat(id));
      set(K_BUDDY, id);
      K.refresh();
      return true;
    },
    choose(id){ if (K.owned().includes(id)){ set(K_BUDDY, id); K.refresh(); } },
    setHat(url){ defaultHat = url; K.refresh(); },
    onChange(fn){ listeners.push(fn); },
    refresh(bump){
      const n = document.getElementById("coinNum");
      if (n) n.textContent = K.coins();
      const pill = document.getElementById("coinPill");
      if (bump && pill) pill.animate([{transform:"scale(1)"},{transform:"scale(1.25)"},{transform:"scale(1)"}],{duration:450});
      const img = document.getElementById("hatImg");
      const b = PETS.find(p=>p.id===K.buddy());
      if (img){
        img.src = b ? K.elfURL(b) : defaultHat;
        img.classList.toggle("buddy", !!b);
        img.alt = b ? "Your elf " + b.name : "";
      }
      listeners.forEach(fn=>fn());
    }
  };
  window.ELFKIT = K;
})();
