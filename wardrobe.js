window.WARDROBE = (function(){
  const PJ = "#fbfbf7", PJL = "#d9d2c3";
  const SLOTS = [
    { id:"head",  name:"HEAD",  vb:"16 -2 82 46" },
    { id:"face",  name:"FACE",  vb:"33 37 34 22" },
    { id:"neck",  name:"NECK",  vb:"30 56 40 30" },
    { id:"body",  name:"BODY",  vb:"16 58 68 46" },
    { id:"waist", name:"BELT",  vb:"30 72 40 16" },
    { id:"hands", name:"HANDS", vb:"12 76 76 20" },
    { id:"legs",  name:"LEGS",  vb:"33 86 34 22" },
    { id:"feet",  name:"FEET",  vb:"20 92 60 18" },
    { id:"held",  name:"HOLD",  vb:"58 54 42 52" }
  ];

  const sleeves = c => `<path d="M38 70L25 85M62 70L75 85" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`;
  const tunic = c => sleeves(c) + `<path d="M37 64H63L68 96L63.5 92L59 96L54.5 92L50 96L45.5 92L41 96L36.5 92L32 96Z" fill="${c}"/><path d="M38 64L44 71L50 64L56 71L62 64z" fill="#fbf7ee"/>`;
  const elfHat = c => `<path d="M28 37Q33 6 64 4Q84 4 91 19Q74 12 69 37z" fill="${c}"/><rect x="26" y="31" width="48" height="9" rx="4.5" fill="#fbf7ee"/><circle cx="91" cy="19" r="6" fill="#fbf7ee" stroke="#e3dccb"/>`;
  const scarf = c => `<rect x="36" y="62" width="28" height="6" rx="3" fill="${c}"/><rect x="55" y="66" width="6" height="15" rx="2" fill="${c}"/><path d="M40 62v6M46 62v6M52 62v6M55 72h6M55 77h6" stroke="#fff" stroke-width="1.6"/>`;
  const mitten = (c, x, d) => `<g transform="rotate(${41 * d} ${x} 87)"><ellipse cx="${x}" cy="88.5" rx="5.5" ry="6.5" fill="${c}"/><circle cx="${x + 4.8 * d}" cy="87" r="2.6" fill="${c}"/><rect x="${x - 5.5}" y="80" width="11" height="3.8" rx="1.6" fill="#fff" stroke="#e4ddca" stroke-width=".8"/></g>`;
  const tights = c => `<rect x="40" y="88" width="7" height="16" fill="#fff" stroke="#e4ddca" stroke-width=".8"/><rect x="53" y="88" width="7" height="16" fill="#fff" stroke="#e4ddca" stroke-width=".8"/><path d="M40 91h7M40 96h7M40 101h7M53 91h7M53 96h7M53 101h7" stroke="${c}" stroke-width="2.6"/>`;
  const elfShoes = c => `<path d="M48.5 108.5H38Q31.5 108.5 29.5 104.8Q28.6 102.4 30 101Q32 103.4 35.5 103Q37 102 38.5 102H48.5Q49.2 105.2 48.5 108.5z" fill="${c}"/><path d="M51.5 108.5H62Q68.5 108.5 70.5 104.8Q71.4 102.4 70 101Q68 103.4 64.5 103Q63 102 61.5 102H51.5Q50.8 105.2 51.5 108.5z" fill="${c}"/><path d="M39 102.6h9M52 102.6h9" stroke="rgba(255,255,255,.35)" stroke-width="1.1"/><circle cx="30" cy="100.6" r="2" fill="#f2b632"/><circle cx="70" cy="100.6" r="2" fill="#f2b632"/>`;
  const glove = (x, d = 0) => `<g transform="rotate(${41 * d} ${x} 87)"><circle cx="${x}" cy="86" r="5.5" fill="#7b4fc9"/>` + [-3.5,-1.2,1.2,3.5].map(dx=>`<rect x="${x+dx-1.1}" y="88" width="2.2" height="6.5" rx="1.1" fill="#7b4fc9"/>`).join("") + `<rect x="${x - 5.5}" y="80" width="11" height="3.4" rx="1.5" fill="#5b36a0"/></g>`;
  const belt = c => `<rect x="35" y="79" width="30" height="5" fill="${c}"/><rect x="46" y="78" width="8" height="7" rx="1" fill="none" stroke="#f2b632" stroke-width="2"/>`;

  const DYES = [["BLACK","#2a2420"],["BROWN","#8a5530"],["BLONDE","#f2d16b"],["RED","#c8461f"],["WHITE","#f4f0e6"],["PINK","#ff7eb6"],["BLUE","#4f8ee8"],["GREEN","#3fae6a"],["PURPLE","#8a5cd6"],["ORANGE","#f08a24"]].map(([color, hex])=>({
    id:"dye-" + color.toLowerCase(), slot:"hc", word:"HAIR DYE", color, hex, vb:"0 0 40 40",
    draw:()=>`<rect x="15" y="4" width="10" height="7" rx="2" fill="#3b2a1e"/><path d="M13 13h14l3 6v15a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V19z" fill="${hex}" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/><rect x="13" y="21" width="14" height="9" rx="2" fill="#fff" opacity=".85"/><path d="M16 25.5h8" stroke="${hex}" stroke-width="2.4" stroke-linecap="round"/>`
  }));

  const ITEMS = [
    { id:"hat-green",  slot:"head", word:"HAT", color:"GREEN",  covers:true, draw:()=>elfHat("#2f9e5b") },
    { id:"hat-red",    slot:"head", word:"HAT", color:"RED",    covers:true, draw:()=>elfHat("#d8392f") },
    { id:"hat-blue",   slot:"head", word:"HAT", color:"BLUE",   covers:true, draw:()=>elfHat("#3d63c9") },
    { id:"hat-purple", slot:"head", word:"HAT", color:"PURPLE", covers:true, draw:()=>elfHat("#7b4fc9") },
    { id:"santa-hat",  slot:"head", word:"SANTA HAT", color:"RED", covers:true,
      draw:()=>`<path d="M28 37Q31 10 55 11Q77 14 82 40L74 38Q71 24 61 22Q68 30 72 37z" fill="#d8392f"/><rect x="24" y="30" width="52" height="11" rx="5.5" fill="#fff" stroke="#e8e8e8"/><circle cx="80" cy="42" r="6.5" fill="#fff" stroke="#e8e8e8"/>` },
    { id:"woolly-hat", slot:"head", word:"WOOLLY HAT", color:"RED", covers:true,
      draw:()=>`<path d="M28 38Q27 15 50 15Q73 15 72 38z" fill="#d8392f"/><path d="M31 27Q50 20 69 27M29 33Q50 27 71 33" stroke="#fff" stroke-width="3" fill="none"/><rect x="26" y="33" width="48" height="8" rx="4" fill="#a5241c"/><circle cx="50" cy="13" r="7" fill="#fff" stroke="#e8e8e8"/>` },
    { id:"antlers", slot:"head", word:"ANTLERS", color:"BROWN",
      draw:()=>`<path d="M30 38Q50 18 70 38" stroke="#6b3f20" stroke-width="3" fill="none"/><path d="M36 30L30 12M33 21L23 17M32 15L37 6M64 30L70 12M67 21L77 17M68 15L63 6" stroke="#9b6a3c" stroke-width="3.4" stroke-linecap="round" fill="none"/>` },
    { id:"earmuffs", slot:"head", word:"EARMUFFS", color:"PINK",
      draw:()=>`<path d="M29 44Q29 21 50 21Q71 21 71 44" stroke="#e05597" stroke-width="3.5" fill="none"/><circle cx="29" cy="46" r="7.5" fill="#ffd1e6" stroke="#ff7eb6" stroke-width="2"/><circle cx="71" cy="46" r="7.5" fill="#ffd1e6" stroke="#ff7eb6" stroke-width="2"/>` },
    { id:"holly-crown", slot:"head", word:"HOLLY CROWN", color:"GREEN",
      draw:()=>[[33,32,-40],[40,27,-20],[48,25,0],[56,26,20],[64,30,40]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="6" ry="3" fill="${r%40 ? "#3a9a63" : "#2f9e5b"}" transform="rotate(${r} ${x} ${y})"/>`).join("") + `<circle cx="44" cy="26" r="2.3" fill="#d8392f"/><circle cx="52" cy="24.5" r="2.3" fill="#d8392f"/><circle cx="60" cy="27" r="2.3" fill="#d8392f"/>` },

    { id:"glasses", slot:"face", word:"GLASSES", color:"BLACK",
      draw:()=>`<g fill="none" stroke="#2a2420" stroke-width="1.8"><circle cx="43" cy="48" r="5.5"/><circle cx="57" cy="48" r="5.5"/><path d="M48.5 48h3"/></g>` },
    { id:"sunglasses", slot:"face", word:"SUNGLASSES", color:"BLACK",
      draw:()=>`<rect x="36.5" y="44" width="13" height="8" rx="3" fill="#2a2420"/><rect x="50.5" y="44" width="13" height="8" rx="3" fill="#2a2420"/><path d="M49 46.5h2" stroke="#2a2420" stroke-width="2"/><path d="M39 46l3-1M53 46l3-1" stroke="#fff" stroke-width="1.2" opacity=".7"/>` },
    { id:"red-nose", slot:"face", word:"RED NOSE", color:"RED",
      draw:()=>`<circle cx="50" cy="52" r="4.6" fill="#e3261f"/><circle cx="48.6" cy="50.6" r="1.4" fill="#fff" opacity=".85"/>` },

    { id:"scarf-red",  slot:"neck", word:"SCARF", color:"RED",  draw:()=>scarf("#d8392f") },
    { id:"scarf-blue", slot:"neck", word:"SCARF", color:"BLUE", draw:()=>scarf("#3d63c9") },
    { id:"tinsel",     slot:"neck", word:"TINSEL", color:"GOLD",
      draw:()=>`<path d="M36 65q14 8 28 0" stroke="#f2b632" stroke-width="7" fill="none" stroke-dasharray="1.4 1.6"/>` },
    { id:"bow-tie",    slot:"neck", word:"BOW TIE", color:"RED",
      draw:()=>`<path d="M50 66l-8-5v10zM50 66l8-5v10z" fill="#d8392f"/><circle cx="50" cy="66" r="2.4" fill="#a5241c"/>` },
    { id:"collar",     slot:"neck", word:"COLLAR", color:"GREEN",
      draw:()=>`<path d="M37 64Q50 71 63 64" stroke="#2f9e5b" stroke-width="3.2" fill="none"/>` + [[43,68.5],[50,70.5],[57,68.5]].map(([x,y])=>`<path d="M${x-3} ${y+3}q0-5 3-5t3 5z" fill="#f2b632"/><circle cx="${x}" cy="${y+3.4}" r=".9" fill="#b8862a"/>`).join("") },

    { id:"jacket-green", slot:"body", word:"JACKET", color:"GREEN", draw:()=>tunic("#2f9e5b") },
    { id:"jacket-red",   slot:"body", word:"JACKET", color:"RED",   draw:()=>tunic("#d8392f") },
    { id:"jacket-blue",  slot:"body", word:"JACKET", color:"BLUE",  draw:()=>tunic("#3d63c9") },
    { id:"jumper-red",   slot:"body", word:"JUMPER", color:"RED",
      draw:()=>sleeves("#d8392f") + `<path d="M36 64H64L65 95Q50 97 35 95Z" fill="#d8392f"/><path d="M35 90l3.75-3 3.75 3 3.75-3 3.75 3 3.75-3 3.75 3 3.75-3 3.75 3" stroke="#fff" stroke-width="1.8" fill="none"/><path d="M50 68l-7 14h14z" fill="#2f9e5b"/><rect x="48.5" y="82" width="3" height="3" fill="#8a5530"/><circle cx="50" cy="67.5" r="1.8" fill="#f2b632"/><circle cx="47" cy="77" r="1" fill="#f2b632"/><circle cx="53" cy="74" r="1" fill="#fff"/><path d="M42 64q8 4 16 0" stroke="#fff" stroke-width="2" fill="none"/>` },
    { id:"jumper-green", slot:"body", word:"JUMPER", color:"GREEN",
      draw:()=>sleeves("#2f9e5b") + `<path d="M36 64H64L65 95Q50 97 35 95Z" fill="#2f9e5b"/><path d="M35 90l3.75-3 3.75 3 3.75-3 3.75 3 3.75-3 3.75 3 3.75-3 3.75 3" stroke="#fff" stroke-width="1.8" fill="none"/><path d="M45 71l-3-5M44 69l-3 0M55 71l3-5M56 69l3 0" stroke="#6b3f20" stroke-width="1.5" stroke-linecap="round"/><ellipse cx="50" cy="77" rx="6" ry="7" fill="#9b6a3c"/><circle cx="47.5" cy="75" r="1" fill="#2a2420"/><circle cx="52.5" cy="75" r="1" fill="#2a2420"/><circle cx="50" cy="80.5" r="2.2" fill="#e3261f"/><path d="M42 64q8 4 16 0" stroke="#fff" stroke-width="2" fill="none"/>` },
    { id:"coat-blue",    slot:"body", word:"COAT", color:"BLUE",
      draw:()=>sleeves("#3d63c9") + `<path d="M36 63H64L68 101H32Z" fill="#3d63c9"/><rect x="47.5" y="63" width="5" height="38" fill="#fff"/><rect x="31.5" y="97" width="37" height="5" rx="2.5" fill="#fff"/><path d="M38 63q12 6 24 0" stroke="#fff" stroke-width="3" fill="none"/><circle cx="44" cy="72" r="1.6" fill="#f2b632"/><circle cx="44" cy="80" r="1.6" fill="#f2b632"/><circle cx="44" cy="88" r="1.6" fill="#f2b632"/>` },

    { id:"belt-black", slot:"waist", word:"BELT", color:"BLACK", draw:()=>belt("#2a2420") },
    { id:"belt-brown", slot:"waist", word:"BELT", color:"BROWN", draw:()=>belt("#6b3f20") },

    { id:"mittens-red",   slot:"hands", word:"MITTENS", color:"RED",   draw:()=>mitten("#d8392f", 24, 1) + mitten("#d8392f", 76, -1), vb:"14 77 36 20", iconDraw:()=>mitten("#d8392f", 24, 1) + mitten("#d8392f", 40, -1) },
    { id:"mittens-green", slot:"hands", word:"MITTENS", color:"GREEN", draw:()=>mitten("#2f9e5b", 24, 1) + mitten("#2f9e5b", 76, -1), vb:"14 77 36 20", iconDraw:()=>mitten("#2f9e5b", 24, 1) + mitten("#2f9e5b", 40, -1) },
    { id:"gloves",        slot:"hands", word:"GLOVES", color:"PURPLE",
      draw:()=>glove(24, 1) + glove(76, -1), vb:"14 77 36 20", iconDraw:()=>glove(24, 1) + glove(40, -1) },

    { id:"tights-red",   slot:"legs", word:"TIGHTS", color:"RED",   draw:()=>tights("#d8392f"), iconExtra:`<rect x="39" y="85" width="22" height="5" rx="1.5" fill="#d8392f"/><rect x="47" y="88" width="6" height="4" fill="#fff"/>` },
    { id:"tights-green", slot:"legs", word:"TIGHTS", color:"GREEN", draw:()=>tights("#2f9e5b"), iconExtra:`<rect x="39" y="85" width="22" height="5" rx="1.5" fill="#2f9e5b"/><rect x="47" y="88" width="6" height="4" fill="#fff"/>` },
    { id:"tights-blue",  slot:"legs", word:"TIGHTS", color:"BLUE",  draw:()=>tights("#3d63c9"), iconExtra:`<rect x="39" y="85" width="22" height="5" rx="1.5" fill="#3d63c9"/><rect x="47" y="88" width="6" height="4" fill="#fff"/>` },
    { id:"socks",        slot:"legs", word:"SOCKS", color:"ORANGE",
      draw:()=>`<rect x="40" y="95" width="7" height="10" fill="#f07a24"/><rect x="53" y="95" width="7" height="10" fill="#f07a24"/><rect x="39.5" y="93.5" width="8" height="3" rx="1" fill="#fff"/><rect x="52.5" y="93.5" width="8" height="3" rx="1" fill="#fff"/>`,
      iconExtra:`<ellipse cx="42" cy="105" rx="5" ry="2.6" fill="#f07a24"/><ellipse cx="58" cy="105" rx="5" ry="2.6" fill="#f07a24"/>` },

    { id:"shoes-green", vb:"26 94 48 16", slot:"feet", word:"SHOES", color:"GREEN", draw:()=>elfShoes("#1f7342") },
    { id:"shoes-red", vb:"26 94 48 16",   slot:"feet", word:"SHOES", color:"RED",   draw:()=>elfShoes("#a5241c") },
    { id:"boots", vb:"24 92 52 17",       slot:"feet", word:"BOOTS", color:"BLACK",
      draw:()=>`<path d="M39 95h9v9h1q4 0 4 3H36q-1-3 3-3z" fill="#2a2420"/><path d="M52 95h9v9h1q4 0 4 3H49q-1-3 3-3z" fill="#2a2420"/><rect x="38.5" y="94" width="10" height="3" rx="1.5" fill="#fff"/><rect x="51.5" y="94" width="10" height="3" rx="1.5" fill="#fff"/>` },
    { id:"slippers", vb:"24 92 52 17",    slot:"feet", word:"SLIPPERS", color:"PINK",
      draw:()=>`<ellipse cx="42" cy="105" rx="8" ry="4" fill="#ff9ccb"/><ellipse cx="58" cy="105" rx="8" ry="4" fill="#ff9ccb"/><circle cx="38" cy="103" r="3" fill="#fff"/><circle cx="62" cy="103" r="3" fill="#fff"/>` },

    { id:"candy-cane", slot:"held", word:"CANDY CANE", color:"RED",
      draw:()=>`<path d="M80 100V72a5 5 0 0 0-10 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M80 100V72a5 5 0 0 0-10 0" stroke="#d8392f" stroke-width="4" fill="none" stroke-dasharray="3 3"/>` },
    { id:"present", slot:"held", word:"PRESENT", color:"BLUE", vb:"58 68 34 30",
      draw:()=>`<rect x="70" y="80" width="16" height="14" rx="1.5" fill="#3d63c9"/><rect x="76.5" y="80" width="3" height="14" fill="#f2b632"/><path d="M78 80c-3-4-7-2-4 0zM78 80c3-4 7-2 4 0z" fill="#f2b632"/>` },
    { id:"wand", slot:"held", word:"MAGIC WAND", color:"GOLD",
      draw:()=>`<path d="M77 86L88 68" stroke="#8a5530" stroke-width="2.5" stroke-linecap="round"/><path d="M89 59l2 4.2 4.6.6-3.4 3.2.9 4.6L89 69.4 84.9 71.6l.9-4.6-3.4-3.2 4.6-.6z" fill="#f2b632"/>` },
    { id:"mug", slot:"held", vb:"68 66 22 28", word:"MUG", color:"RED",
      draw:()=>`<path d="M72 78h11v10a3 3 0 0 1-3 3h-5a3 3 0 0 1-3-3z" fill="#d8392f"/><path d="M83 81h2a2.5 2.5 0 0 1 0 5h-2" stroke="#d8392f" stroke-width="2" fill="none"/><ellipse cx="77.5" cy="78" rx="5.5" ry="1.5" fill="#6b3f20"/><path d="M75 75c-1.5-2 1.5-3 0-5M79 75c-1.5-2 1.5-3 0-5" stroke="#cfc6b4" stroke-width="1.2" fill="none"/>` },
    { id:"cookie", slot:"held", vb:"70 72 20 20", word:"COOKIE", color:"BROWN",
      draw:()=>`<circle cx="80" cy="82" r="7" fill="#b36b33"/><circle cx="78" cy="80" r="1.2" fill="#fff"/><circle cx="82" cy="80" r="1.2" fill="#fff"/><path d="M77 84q3 2 6 0" stroke="#fff" stroke-width="1.2" fill="none"/>` },
    { id:"bell", slot:"held", vb:"69 74 22 24", word:"BELL", color:"GOLD",
      draw:()=>`<path d="M74 92q0-12 6-12t6 12z" fill="#f2b632"/><rect x="72.5" y="91" width="15" height="2.5" rx="1.2" fill="#d89a1c"/><circle cx="80" cy="95" r="1.8" fill="#b8862a"/><path d="M80 80v-3" stroke="#d8392f" stroke-width="2"/>` }
  ];
  ITEMS.push(...DYES);
  const byId = id => ITEMS.find(i=>i.id === id);
  const HAIRK = ()=> window.ELFKIT.HAIR;
  const hairOf = (p, look)=>{
    const o = look || {}, d = o.hc ? byId(o.hc) : null;
    return { style: HAIRK().style(o.hs || HAIRK().of(p)), color: d ? d.hex : (p.hair || "#8a5530") };
  };
  function headIcon(p, style, color){
    const sk = p.skin;
    const S = HAIRK().style(style);
    return '<svg viewBox="8 4 84 74" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + S.back(color) + `<path d="M31 45L14 35L31 55z" fill="${sk}"/><path d="M69 45L86 35L69 55z" fill="${sk}"/><circle cx="50" cy="46" r="21" fill="${sk}"/>` + S.side(color) + `<ellipse cx="43" cy="48" rx="2.8" ry="3.4" fill="#2a2420"/><ellipse cx="57" cy="48" rx="2.8" ry="3.4" fill="#2a2420"/><path d="M46 55.5q4 4 8 0" stroke="#7a3b2e" stroke-width="2" fill="none" stroke-linecap="round"/>` + S.top(color) + '</svg>';
  }

  function svg(p, look){
    const o = look || {};
    const it = slot => o[slot] ? byId(o[slot]) : null;
    const sk = p.skin, L = p.legend && window.ELFKIT ? window.ELFKIT.LEGEND : null;
    const H = hairOf(p, o), hair = H.color;
    let s = L ? L.back : "";
    s += H.style.back(hair);
    s += `<rect x="40" y="88" width="7" height="16" rx="2" fill="${PJ}" stroke="${PJL}"/><rect x="53" y="88" width="7" height="16" rx="2" fill="${PJ}" stroke="${PJL}"/>`;
    if (it("legs")) s += it("legs").draw();
    if (it("feet")) s += it("feet").draw();
    else s += `<ellipse cx="43" cy="105" rx="6" ry="3.4" fill="${PJ}" stroke="${PJL}"/><ellipse cx="57" cy="105" rx="6" ry="3.4" fill="${PJ}" stroke="${PJL}"/>`;
    if (it("body")) s += it("body").draw();
    else s += `<path d="M38 70L25 85M62 70L75 85" stroke="${PJL}" stroke-width="9.5" stroke-linecap="round"/><path d="M38 70L25 85M62 70L75 85" stroke="${PJ}" stroke-width="7.5" stroke-linecap="round"/><path d="M37 64H63L65 95H35Z" fill="${PJ}" stroke="${PJL}" stroke-width="1.5"/><path d="M50 67V94" stroke="#e8e1d1" stroke-width="1.2"/><circle cx="50" cy="73" r="1.4" fill="#cfc6b4"/><circle cx="50" cy="81" r="1.4" fill="#cfc6b4"/><circle cx="50" cy="89" r="1.4" fill="#cfc6b4"/><path d="M42 64q8 4 16 0" stroke="${PJL}" stroke-width="1.5" fill="none"/>`;
    if (it("waist")) s += it("waist").draw();
    if (it("neck")) s += it("neck").draw();
    s += `<circle cx="24" cy="87" r="5" fill="${sk}"/><circle cx="76" cy="87" r="5" fill="${sk}"/>`;
    if (it("hands")) s += it("hands").draw();
    if (it("held")) s += it("held").draw();
    s += `<path d="M31 45L14 35L31 55z" fill="${sk}"/><path d="M69 45L86 35L69 55z" fill="${sk}"/><circle cx="50" cy="46" r="21" fill="${sk}"/>`;
    s += H.style.side(hair);
    s += `<ellipse cx="43" cy="48" rx="2.8" ry="3.4" fill="#2a2420"/><ellipse cx="57" cy="48" rx="2.8" ry="3.4" fill="#2a2420"/><circle cx="44" cy="46.8" r="1" fill="#fff"/><circle cx="58" cy="46.8" r="1" fill="#fff"/>`;
    s += `<circle cx="37" cy="54" r="3.8" fill="#f3a7a0" opacity=".7"/><circle cx="63" cy="54" r="3.8" fill="#f3a7a0" opacity=".7"/>`;
    if ((p.acc || []).includes("beard")) s += `<path d="M31 49Q31 76 50 78Q69 76 69 49Q62 60 50 58Q38 60 31 49z" fill="#fbfbfb" stroke="#e3e3e3"/><path d="M42 57q8-5 16 0q-8 3-16 0z" fill="#fff" stroke="#e3e3e3"/>`;
    else s += `<path d="M46 55.5q4 4 8 0" stroke="#7a3b2e" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    if (it("face")) s += it("face").draw();
    const head = it("head");
    if (!head || !head.covers) s += H.style.top(hair);
    if (head) s += head.draw();
    if (L) s += L.front;
    return '<svg viewBox="0 0 100 112" xmlns="http://www.w3.org/2000/svg">' + s + '</svg>';
  }
  const url = (p, look) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(p, look));
  function icon(item){
    const vb = item.vb || SLOTS.find(s=>s.id === item.slot).vb;
    return '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + (item.iconExtra || "") + (item.iconDraw ? item.iconDraw() : item.draw()) + '</svg>';
  }
  return { SLOTS, ITEMS, DYES, byId, svg, url, icon, headIcon, hairOf };
})();
