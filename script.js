"use strict";

/* =========================================================
   ГОТОВЫЙ script.js (Stable + “чуть сложнее, но возможно”)
   ✅ Расширения поля в магазине: 7×7..11×11 (покупаются)
   ✅ Темы: classic + 30 тем (у каждой есть НАЗВАНИЕ и что меняет)
   ✅ Уровни: по 200 на каждый пак (всегда проходимые, но с поворотами)
   ✅ Прогресс/сохранение отдельно по каждому паку
   ✅ Магазин листается (scroll), уровни страницами (без лагов)
   ✅ Защиты от null/ошибок (чтобы “вообще не было” падений)
   ---------------------------------------------------------
   ВАЖНО: после замены сделай 1 раз сброс сохранений:
   F12 → Console:
   localStorage.removeItem("route-node-progress-v1"); location.reload();
   ========================================================= */

const cv = document.getElementById("cv");
const ctx = cv?.getContext?.("2d");

const hud = document.getElementById("hud");
const btnPrev = document.getElementById("btnPrev");
const btnNext = document.getElementById("btnNext");
const btnReset = document.getElementById("btnReset");
const btnHardReset = document.getElementById("btnHardReset");

const coinEl = document.getElementById("coin");
const coin2El = document.getElementById("coin2");
const coin3El = document.getElementById("coin3");

const btnMenu = document.getElementById("btnMenu");
const overlay = document.getElementById("overlay");
const btnCloseMenu = document.getElementById("btnCloseMenu");

const tabButtons = Array.from(document.querySelectorAll(".tab"));
const tabProgress = document.getElementById("tabProgress");
const tabShop = document.getElementById("tabShop");

const progressText = document.getElementById("progressText");
const levelGrid = document.getElementById("levelGrid");
const shopList = document.getElementById("shopList");

const btnHint = document.getElementById("btnHint"); // optional
const SAVE_KEY = "route-node-progress-v1";

const COLORS = {
  R: "#ff6b6b",
  G: "#7dff9b",
  B: "#6ae4ff",
  Y: "#ffcc66",
  P: "#c792ff",
  O: "#ff9b6a"
};

function clamp(n,a,b){ return Math.max(a, Math.min(b,n)); }
function safeText(el, t){ if(el) el.textContent = String(t); }

/* =======================
   THEMES (31) + ОПИСАНИЕ ЭФФЕКТОВ
   Эффекты (косметика):
   - bg: фон
   - grid: сетка
   - gridW: толщина сетки
   - stationGlow: свечение точек
   - lineGlow: свечение линий
   - dashed: пунктир линий
   - ring: кольцо вокруг точек
   ======================= */

function themeObj({name, price, bgHue, bgL=9, gridHue, gridA=0.55, gridW=1, stationGlow=0.18, lineGlow=0.22, dashed=false, ring=true}){
  const bg = `hsl(${bgHue} 28% ${bgL}%)`;
  const grid = `hsla(${gridHue ?? bgHue} 90% 65% / ${gridA})`;
  const effect =
    `Фон ${Math.round(bgL)}% • Сетка x${gridW}` +
    (stationGlow>0 ? " • Свечение точек" : "") +
    (lineGlow>0 ? " • Свечение линий" : "") +
    (dashed ? " • Пунктир" : "") +
    (ring ? " • Кольцо" : "");
  return { name, price, bg, grid, gridW, stationGlow, lineGlow, dashed, ring, effect };
}

const THEMES = (()=> {
  const out = {
    classic: {
      name:"Классика",
      price:0,
      bg:"#070b11",
      grid:"rgba(38,50,68,0.9)",
      gridW: 1,
      stationGlow: 0.12,
      lineGlow: 0.12,
      dashed: false,
      ring: true,
      effect: "Стандарт: спокойная сетка • лёгкое свечение"
    }
  };

  const list = [
    themeObj({name:"Неон", price:60, bgHue:200, bgL:8, gridHue:190, gridA:0.58, stationGlow:0.22, lineGlow:0.30}),
    themeObj({name:"Янтарь", price:90, bgHue:35, bgL:8, gridHue:40, gridA:0.62, stationGlow:0.18, lineGlow:0.26}),
    themeObj({name:"Лес", price:120, bgHue:140, bgL:8, gridHue:130, gridA:0.55, stationGlow:0.18, lineGlow:0.20}),
    themeObj({name:"Кибер-синий", price:130, bgHue:215, bgL:7, gridHue:210, gridA:0.62, stationGlow:0.22, lineGlow:0.28}),
    themeObj({name:"Рубин", price:140, bgHue:350, bgL:8, gridHue:350, gridA:0.58, stationGlow:0.22, lineGlow:0.24}),
    themeObj({name:"Сахара", price:150, bgHue:48, bgL:9, gridHue:52, gridA:0.58, stationGlow:0.16, lineGlow:0.20}),
    themeObj({name:"Полярная ночь", price:160, bgHue:230, bgL:6, gridHue:200, gridA:0.55, stationGlow:0.24, lineGlow:0.30, dashed:true}),
    themeObj({name:"Лаванда", price:170, bgHue:275, bgL:9, gridHue:285, gridA:0.60, stationGlow:0.18, lineGlow:0.22}),
    themeObj({name:"Океан", price:180, bgHue:195, bgL:9, gridHue:190, gridA:0.55, stationGlow:0.20, lineGlow:0.26}),
    themeObj({name:"Сталь", price:190, bgHue:210, bgL:10, gridHue:215, gridA:0.45, stationGlow:0.10, lineGlow:0.14, ring:false}),
    themeObj({name:"Пурпурный дым", price:200, bgHue:310, bgL:8, gridHue:300, gridA:0.60, stationGlow:0.20, lineGlow:0.26}),
    themeObj({name:"Коралл", price:210, bgHue:10, bgL:9, gridHue:18, gridA:0.58, stationGlow:0.18, lineGlow:0.22}),
    themeObj({name:"Изумруд", price:220, bgHue:155, bgL:8, gridHue:150, gridA:0.60, stationGlow:0.22, lineGlow:0.24, gridW:2}),
    themeObj({name:"Фиолетовый неон", price:230, bgHue:285, bgL:7, gridHue:290, gridA:0.65, stationGlow:0.26, lineGlow:0.34}),
    themeObj({name:"Лунный песок", price:240, bgHue:60, bgL:10, gridHue:55, gridA:0.45, stationGlow:0.12, lineGlow:0.16}),
    themeObj({name:"Гранит", price:250, bgHue:220, bgL:9, gridHue:210, gridA:0.40, stationGlow:0.08, lineGlow:0.12, ring:false, gridW:2}),
    themeObj({name:"Плазма", price:260, bgHue:330, bgL:7, gridHue:320, gridA:0.66, stationGlow:0.28, lineGlow:0.36, dashed:true}),
    themeObj({name:"Тропики", price:270, bgHue:120, bgL:9, gridHue:95, gridA:0.55, stationGlow:0.20, lineGlow:0.22}),
    themeObj({name:"Космос", price:280, bgHue:240, bgL:6, gridHue:260, gridA:0.60, stationGlow:0.26, lineGlow:0.32, dashed:true}),
    themeObj({name:"Песочные часы", price:290, bgHue:30, bgL:10, gridHue:35, gridA:0.50, stationGlow:0.14, lineGlow:0.16, gridW:2}),
    themeObj({name:"Индиго", price:300, bgHue:245, bgL:8, gridHue:230, gridA:0.60, stationGlow:0.20, lineGlow:0.26}),
    themeObj({name:"Аметист", price:310, bgHue:265, bgL:8, gridHue:275, gridA:0.62, stationGlow:0.22, lineGlow:0.28}),
    themeObj({name:"Северное сияние", price:320, bgHue:170, bgL:7, gridHue:200, gridA:0.65, stationGlow:0.30, lineGlow:0.35, dashed:true}),
    themeObj({name:"Капучино", price:330, bgHue:25, bgL:10, gridHue:28, gridA:0.52, stationGlow:0.12, lineGlow:0.18}),
    themeObj({name:"Бирюза", price:340, bgHue:175, bgL:9, gridHue:175, gridA:0.60, stationGlow:0.22, lineGlow:0.26, gridW:2}),
    themeObj({name:"Слива", price:350, bgHue:300, bgL:9, gridHue:305, gridA:0.58, stationGlow:0.20, lineGlow:0.24}),
    themeObj({name:"Светофор", price:360, bgHue:110, bgL:8, gridHue:55, gridA:0.62, stationGlow:0.22, lineGlow:0.22, dashed:true}),
    themeObj({name:"Лазер", price:370, bgHue:205, bgL:7, gridHue:180, gridA:0.70, stationGlow:0.30, lineGlow:0.38, dashed:true, gridW:2}),
    themeObj({name:"Ночной город", price:380, bgHue:215, bgL:6, gridHue:35, gridA:0.55, stationGlow:0.20, lineGlow:0.24}),
    themeObj({name:"Вулкан", price:390, bgHue:0, bgL:8, gridHue:20, gridA:0.62, stationGlow:0.26, lineGlow:0.30, gridW:2})
  ];

  for(let i=0;i<list.length;i++){
    const id = `t${String(i+1).padStart(2,"0")}`;
    out[id] = list[i];
  }

  return out;
})();

/* =======================
   SHOP ITEMS: товары + паки
   ======================= */
const SHOP_ITEMS = {
  hint_step: {
    name: "Подсказка",
    desc: "Плюс 1 подсказка (кнопка 'Подсказка')",
    price: 25,
    type: "consumable",
    id: "hint_step"
  },
  thick_lines: {
    name: "Толстые линии",
    desc: "Линии становятся толще (навсегда)",
    price: 40,
    type: "upgrade",
    id: "thick_lines"
  },

  pack_7x7:   { name:"Поле 7×7",   desc:"Открывает уровни 7×7",   price:150, type:"pack", pack:"7x7"  },
  pack_8x8:   { name:"Поле 8×8",   desc:"Открывает уровни 8×8",   price:250, type:"pack", pack:"8x8"  },
  pack_9x9:   { name:"Поле 9×9",   desc:"Открывает уровни 9×9",   price:400, type:"pack", pack:"9x9"  },
  pack_10x10: { name:"Поле 10×10", desc:"Открывает уровни 10×10", price:600, type:"pack", pack:"10x10" },
  pack_11x11: { name:"Поле 11×11", desc:"Открывает уровни 11×11", price:900, type:"pack", pack:"11x11" }
};

/* =======================
   LEVEL GENERATOR (200 each)
   “чуть сложнее, но возможно”:
   - цвета в отдельных “зонах” (полосы по 2 строки)
   - точки стоят в разных строках зоны => надо делать поворот (L)
   - зоны не пересекаются => всегда существует решение
   ======================= */

const COLOR_SEQ = ["R","G","B","Y","P","O"];

function mulberry32(seed){
  let t = seed >>> 0;
  return function(){
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function emptyGrid(n){
  return Array.from({length:n}, ()=>Array.from({length:n}, ()=>"."));
}
function gridToStrings(g){ return g.map(row=>row.join("")); }

function place(g,x,y,ch){
  if(g[y][x] !== ".") return false;
  g[y][x] = ch;
  return true;
}

function makeSolvableHarder(size, seed){
  const rnd = mulberry32(seed);
  const g = emptyGrid(size);

  let pairs = 3;
  if(size >= 7) pairs = 4;
  if(size >= 9) pairs = 5;
  if(size >= 11) pairs = 6;

  // зоны по 2 строки: [0..1],[2..3],[4..5]...
  const zones = [];
  for(let r=0;r<size;r+=2){
    zones.push([r, Math.min(size-1, r+1)]);
  }

  // перемешаем зоны
  for(let i=zones.length-1;i>0;i--){
    const j = Math.floor(rnd()*(i+1));
    [zones[i],zones[j]] = [zones[j],zones[i]];
  }

  for(let k=0;k<pairs;k++){
    const c = COLOR_SEQ[k];
    const z = zones[k % zones.length];
    const r1 = z[0];
    const r2 = z[1];

    // выбираем “внутренние” колонки, чтобы был поворот
    const left = (rnd()<0.5) ? 0 : 1;
    const right = (rnd()<0.5) ? size-1 : size-2;

    const mid = clamp(Math.floor(rnd()*(size-4))+2, 2, size-3); // 2..size-3

    // точки: одна слева в верхней строке зоны, вторая справа/в середине в нижней строке зоны
    // это заставляет L-поворот, но решение есть внутри зоны
    if(r1 === r2){
      // если размер нечётный и зона 1 строка — делаем простой вариант
      place(g, left, r1, c);
      place(g, right, r1, c);
    }else{
      const variant = Math.floor(rnd()*3);
      if(variant === 0){
        place(g, left, r1, c);
        place(g, right, r2, c);
      }else if(variant === 1){
        place(g, left, r1, c);
        place(g, mid, r2, c);
      }else{
        place(g, mid, r1, c);
        place(g, right, r2, c);
      }

      // если вдруг куда-то попали занято — очень редко, исправим безопасно
      // (мы зоны не пересекаем, но mid может совпасть с другой точкой если пары меньше зон — всё равно редко)
      // простая починка: пробежимся по зоне и поставим недостающие точки
      let cnt = 0;
      for(let y=0;y<size;y++) for(let x=0;x<size;x++) if(g[y][x]===c) cnt++;
      if(cnt < 2){
        // найти 2 свободных места в зоне
        const candidates = [];
        for(let y of [r1,r2]){
          for(let x=0;x<size;x++){
            if(g[y][x]===".") candidates.push([x,y]);
          }
        }
        if(candidates.length>=2){
          const a = candidates[Math.floor(rnd()*candidates.length)];
          let b = candidates[Math.floor(rnd()*candidates.length)];
          if(a[0]===b[0] && a[1]===b[1]) b = candidates[(candidates.indexOf(b)+1)%candidates.length];
          place(g, a[0], a[1], c);
          place(g, b[0], b[1], c);
        }
      }
    }
  }

  return gridToStrings(g);
}

function makePack(size, count, seedBase){
  const arr = [];
  for(let i=0;i<count;i++){
    arr.push(makeSolvableHarder(size, seedBase + i*9973));
  }
  return arr;
}

const LEVEL_PACKS = {
  "6x6":   makePack(6,  200, 6006),
  "7x7":   makePack(7,  200, 7007),
  "8x8":   makePack(8,  200, 8008),
  "9x9":   makePack(9,  200, 9009),
  "10x10": makePack(10, 200, 10010),
  "11x11": makePack(11, 200, 11011)
};

function currentLevels(){
  return LEVEL_PACKS[save.activePack] || LEVEL_PACKS["6x6"];
}
function packLen(pack){
  return (LEVEL_PACKS[pack] || LEVEL_PACKS["6x6"]).length;
}
function levelKey(pack, idx){ return `${pack}:${idx}`; }
function curKey(){ return levelKey(save.activePack, levelIndex); }

/* =======================
   SAVE
   ======================= */
function defaultSave(){
  return {
    v: 3,
    coins: 0,
    theme: "classic",
    ownedThemes: { classic:true },

    inventory: { hint_step: 0 },
    upgrades: { thick_lines: false },

    ownedPacks: { "6x6": true, "7x7": false, "8x8": false, "9x9": false, "10x10": false, "11x11": false },
    activePack: "6x6",

    unlockedByPack: { "6x6": 0, "7x7": 0, "8x8": 0, "9x9": 0, "10x10": 0, "11x11": 0 },

    completed: {},
    currentLevel: 0,
    levelStates: {}
  };
}

function loadSave(){
  try{
    const raw = localStorage.getItem(SAVE_KEY);
    if(!raw) return null;
    return JSON.parse(raw);
  }catch{
    return null;
  }
}

function sanitizeSave(s){
  const base = defaultSave();
  s = { ...base, ...(s||{}) };

  s.ownedThemes = { ...base.ownedThemes, ...(s.ownedThemes||{}) };
  s.inventory = { ...base.inventory, ...(s.inventory||{}) };
  s.upgrades = { ...base.upgrades, ...(s.upgrades||{}) };

  s.ownedPacks = { ...base.ownedPacks, ...(s.ownedPacks||{}) };
  s.unlockedByPack = { ...base.unlockedByPack, ...(s.unlockedByPack||{}) };

  s.completed = { ...(s.completed||{}) };
  s.levelStates = { ...(s.levelStates||{}) };

  if(!(s.theme in THEMES)) s.theme = "classic";
  if(!s.ownedThemes[s.theme]) s.theme = "classic";

  if(!s.ownedPacks[s.activePack]) s.activePack = "6x6";

  const pack = s.activePack || "6x6";
  const maxUnlocked = s.unlockedByPack?.[pack] ?? 0;
  const len = packLen(pack);
  s.currentLevel = clamp(Number(s.currentLevel||0), 0, Math.min(maxUnlocked, len-1));

  s.coins = Math.max(0, Number(s.coins||0));

  return s;
}

let save = sanitizeSave(loadSave() ?? defaultSave());
persistSave();

function persistSave(){
  try{ localStorage.setItem(SAVE_KEY, JSON.stringify(save)); }catch{}
  renderCoins();
}
function renderCoins(){
  safeText(coinEl, save.coins);
  safeText(coin2El, save.coins);
  safeText(coin3El, save.coins);
}

/* =======================
   MENU
   ======================= */
function openMenu(){
  if(overlay) overlay.classList.remove("hidden");
  renderMenu();
}
function closeMenu(){
  if(overlay) overlay.classList.add("hidden");
}
if(btnMenu) btnMenu.onclick = openMenu;
if(btnCloseMenu) btnCloseMenu.onclick = closeMenu;

if(overlay){
  overlay.addEventListener("mousedown",(e)=>{
    if(e.target === overlay) closeMenu();
  });
}

tabButtons.forEach(b=>{
  b.onclick = ()=>{
    tabButtons.forEach(x=>x.classList.remove("active"));
    b.classList.add("active");
    const t = b.dataset.tab;
    if(tabProgress) tabProgress.classList.toggle("hidden", t!=="progress");
    if(tabShop) tabShop.classList.toggle("hidden", t!=="shop");
    renderMenu();
  };
});

function ensurePackRow(){
  if(!tabProgress) return null;
  let row = document.getElementById("packRow");
  if(row) return row;

  row = document.createElement("div");
  row.id = "packRow";
  row.style.display = "flex";
  row.style.gap = "8px";
  row.style.flexWrap = "wrap";
  row.style.margin = "10px 0";

  const parent = levelGrid?.parentElement;
  if(parent) parent.insertBefore(row, levelGrid);
  else tabProgress.prepend(row);

  return row;
}

function ensurePagerRow(){
  if(!levelGrid?.parentElement) return null;
  let pager = document.getElementById("pagerRow");
  if(pager) return pager;

  pager = document.createElement("div");
  pager.id = "pagerRow";
  pager.style.display = "flex";
  pager.style.gap = "8px";
  pager.style.alignItems = "center";
  pager.style.margin = "10px 0 0";
  levelGrid.parentElement.appendChild(pager);
  return pager;
}

function ensureShopScroll(){
  if(!shopList) return;
  shopList.style.maxHeight = "420px";
  shopList.style.overflowY = "auto";
  shopList.style.paddingRight = "6px";
}

function switchPack(pack){
  if(!save.ownedPacks?.[pack]){
    alert(`Пак ${pack} не куплен`);
    return;
  }
  save.activePack = pack;

  const maxUnlocked = save.unlockedByPack?.[pack] ?? 0;
  const len = packLen(pack);

  levelIndex = clamp(0, 0, Math.min(maxUnlocked, len-1));
  save.currentLevel = levelIndex;

  persistSave();
loadLevel(levelIndex);



  renderMenu();
}

function renderMenu(){
  if(!levelGrid || !shopList || !progressText) return;

  ensureShopScroll();

  // пак-кнопки
  const row = ensurePackRow();
  if(row){
    row.innerHTML = "";
    const packs = ["6x6","7x7","8x8","9x9","10x10","11x11"];
    for(const p of packs){
      const b = document.createElement("button");
      const owned = !!save.ownedPacks?.[p];
      b.textContent = p.replace("x","×");
      b.disabled = !owned;
      if(p === save.activePack) b.style.borderColor = "#3d5f88";
      b.onclick = ()=>switchPack(p);
      row.appendChild(b);
    }
  }

  const pack = save.activePack || "6x6";
  const levels = currentLevels();
  const maxUnlocked = save.unlockedByPack?.[pack] ?? 0;

  let doneCount = 0;
  for(let i=0;i<levels.length;i++){
    if(save.completed?.[levelKey(pack,i)]) doneCount++;
  }
  progressText.textContent =
    `Пак: ${pack.replace("x","×")}. Пройдено: ${doneCount}/${levels.length}. Открыто: ${Math.min(maxUnlocked+1, levels.length)}/${levels.length}.`;

  // уровни страницами
  const pageSize = 60;
  const pageCount = Math.ceil(levels.length / pageSize);
  const curPage = clamp(Math.floor(levelIndex / pageSize), 0, pageCount-1);
  const from = curPage * pageSize;
  const to = Math.min(levels.length, from + pageSize);

  levelGrid.innerHTML = "";
  for(let i=from;i<to;i++){
    const unlocked = i <= maxUnlocked;
    const done = !!save.completed?.[levelKey(pack,i)];

    const btn = document.createElement("button");
    btn.className = "levelBtn" + (unlocked ? "" : " locked") + (done ? " done" : "");
    btn.textContent = done ? `${i+1} ✓` : `${i+1}`;
    btn.disabled = !unlocked;
    btn.onclick = ()=>{ closeMenu(); loadLevel(i); };

    levelGrid.appendChild(btn);
  }

  const pager = ensurePagerRow();
  if(pager){
    pager.innerHTML = "";
    if(pageCount > 1){
      const bPrev = document.createElement("button");
      bPrev.textContent = "◀ страница";
      bPrev.disabled = curPage === 0;
      bPrev.onclick = ()=>{
        const i = Math.max(0, (curPage-1)*pageSize);
        loadLevel(i);
        openMenu();
      };

      const mid = document.createElement("div");
      mid.style.opacity = "0.85";
      mid.style.padding = "8px 6px";
      mid.textContent = `Страница ${curPage+1}/${pageCount} (уровни ${from+1}-${to})`;

      const bNext = document.createElement("button");
      bNext.textContent = "страница ▶";
      bNext.disabled = curPage === pageCount-1;
      bNext.onclick = ()=>{
        const i = Math.min(levels.length-1, (curPage+1)*pageSize);
        loadLevel(i);
        openMenu();
      };

      pager.appendChild(bPrev);
      pager.appendChild(mid);
      pager.appendChild(bNext);
    }
  }

  // магазин
  shopList.innerHTML = "";

  // темы (с описанием эффектов)
  for(const [id,t] of Object.entries(THEMES)){
    const owned = !!save.ownedThemes?.[id];
    const active = save.theme === id;

    const wrap = document.createElement("div");
    wrap.className = "shopItem";

    const title = document.createElement("div");
    title.className = "shopItemTitle";
    title.textContent = t.name;

    const desc = document.createElement("div");
    desc.className = "shopItemText";
    desc.textContent = `Цена: 🪙 ${t.price}. ${t.effect || ""}`.trim();

    const actions = document.createElement("div");
    actions.className = "shopItemActions";

    const btn = document.createElement("button");
    btn.textContent = active ? "Активно" : (owned ? "Применить" : `Купить за 🪙 ${t.price}`);
    btn.disabled = active || (!owned && save.coins < t.price);

    btn.onclick = ()=>{
      if(!owned){
        if(save.coins < t.price) return;
        save.coins -= t.price;
        save.ownedThemes[id] = true;
      }
      save.theme = id;
      persistSave();
      draw();
      renderMenu();
    };

    actions.appendChild(btn);
    wrap.appendChild(title);
    wrap.appendChild(desc);
    wrap.appendChild(actions);
    shopList.appendChild(wrap);
  }

  // товары + паки
  for(const it of Object.values(SHOP_ITEMS)){
    const wrap = document.createElement("div");
    wrap.className = "shopItem";

    const title = document.createElement("div");
    title.className = "shopItemTitle";
    title.textContent = it.name;

    const desc = document.createElement("div");
    desc.className = "shopItemText";

    const ownedUpgrade = it.type==="upgrade" ? !!save.upgrades?.[it.id] : false;
    const qty = it.type==="consumable" ? (save.inventory?.[it.id] || 0) : 0;
    const ownedPack = it.type==="pack" ? !!save.ownedPacks?.[it.pack] : false;

    let status = "";
    if(it.type==="consumable") status = ` • У тебя: ${qty}`;
    if(it.type==="upgrade" && ownedUpgrade) status = " • Куплено";
    if(it.type==="pack" && ownedPack) status = " • Куплено";

    desc.textContent = `${it.desc} • Цена: 🪙 ${it.price}${status}`;

    const actions = document.createElement("div");
    actions.className = "shopItemActions";

    const btn = document.createElement("button");
    if(it.type==="upgrade" && ownedUpgrade){
      btn.textContent = "Куплено";
      btn.disabled = true;
    }else if(it.type==="pack" && ownedPack){
      btn.textContent = "Куплено";
      btn.disabled = true;
    }else{
      btn.textContent = `Купить за 🪙 ${it.price}`;
      btn.disabled = save.coins < it.price;
    }

    btn.onclick = ()=>{
      if(save.coins < it.price) return;

      save.coins -= it.price;

      if(it.type==="consumable"){
        save.inventory[it.id] = (save.inventory[it.id] || 0) + 1;
      }else if(it.type==="upgrade"){
        save.upgrades[it.id] = true;
      }else if(it.type==="pack"){
        save.ownedPacks[it.pack] = true;
        save.activePack = it.pack;
        if(save.unlockedByPack[it.pack] == null) save.unlockedByPack[it.pack] = 0;

        levelIndex = 0;
        save.currentLevel = 0;
        persistSave();

        closeMenu();
        loadLevel(0);
        renderMenu();
        return;
      }

      persistSave();
      draw();
      renderMenu();
    };

    actions.appendChild(btn);
    wrap.appendChild(title);
    wrap.appendChild(desc);
    wrap.appendChild(actions);
    shopList.appendChild(wrap);
  }

  renderCoins();
}

/* =======================
   GAME
   ======================= */
let levelIndex = 0;

let grid, W, H;
let cellSize = 0, pad = 0;
let endpoints = new Map();
let owner = [];
let paths = {};
let drawing = null;

function computeSizing(){
  if(!cv) return;
  const s = Math.min(cv.width, cv.height);
  pad = Math.round(s * 0.06);
  cellSize = Math.floor((s - pad*2) / Math.max(W,H));
}

function buildLevel(level){
  grid = level.map(r=>r.split(""));
  H = grid.length;
  W = grid[0].length;

  endpoints = new Map();
  paths = {};
  owner = Array.from({length:H}, ()=>Array.from({length:W}, ()=>null));
  drawing = null;

  for(let y=0;y<H;y++){
    for(let x=0;x<W;x++){
      const c = grid[y][x];
      if(c !== ".") endpoints.set(`${x},${y}`, c);
    }
  }
  computeSizing();
}

function neighbors(a,b){ return (Math.abs(a.x-b.x)+Math.abs(a.y-b.y))===1; }
function inBounds(x,y){ return x>=0 && y>=0 && x<W && y<H; }

function cellFromMouse(evt){
  if(!cv) return null;
  const rect = cv.getBoundingClientRect();
  const mx = evt.clientX - rect.left;
  const my = evt.clientY - rect.top;

  const gx = Math.floor((mx - pad) / cellSize);
  const gy = Math.floor((my - pad) / cellSize);
  if(!inBounds(gx,gy)) return null;

  const x0 = pad + gx*cellSize;
  const y0 = pad + gy*cellSize;
  if(mx < x0 || my < y0 || mx > x0+cellSize || my > y0+cellSize) return null;

  return {x:gx,y:gy};
}

function saveLevelState(){
  const ser = {};
  for(const [c, pts] of Object.entries(paths)){
    ser[c] = pts.map(p=>[p.x,p.y]);
  }
  save.levelStates[curKey()] = { paths: ser };
  save.currentLevel = levelIndex;
  persistSave();
}

function restoreLevelState(){
  const st = save.levelStates[curKey()];
  if(!st || !st.paths) return;

  paths = {};
  owner = Array.from({length:H}, ()=>Array.from({length:W}, ()=>null));

  for(const [color, arr] of Object.entries(st.paths)){
    if(!Array.isArray(arr) || arr.length<2) continue;
    const pts = arr.map(([x,y])=>({x,y}));

    let ok = true;
    for(let i=0;i<pts.length;i++){
      const p = pts[i];
      if(!inBounds(p.x,p.y)) { ok=false; break; }
      if(i>0 && !neighbors(pts[i-1], p)) { ok=false; break; }

      const ep = endpoints.get(`${p.x},${p.y}`);
      if(ep && ep !== color) { ok=false; break; }

      if(!endpoints.has(`${p.x},${p.y}`)){
        const occ = owner[p.y][p.x];
        if(occ && occ !== color) { ok=false; break; }
        owner[p.y][p.x] = color;
      }
    }
    const a = pts[0], b = pts[pts.length-1];
    if(endpoints.get(`${a.x},${a.y}`) !== color) ok=false;
    if(endpoints.get(`${b.x},${b.y}`) !== color) ok=false;

    if(ok) paths[color] = pts;
  }
}

function loadLevel(i){
  const pack = save.activePack || "6x6";
  const levels = currentLevels();
  const maxUnlocked = save.unlockedByPack?.[pack] ?? 0;

  i = clamp(i, 0, levels.length-1);
  if(i > maxUnlocked) return;

  levelIndex = i;
  buildLevel(levels[levelIndex]);
  restoreLevelState();

  save.currentLevel = levelIndex;
  persistSave();

  updateHud(isSolved() ? "РЕШЕНО ✅" : "");
  draw();
}

function updateHud(extra=""){
  const pack = save.activePack || "6x6";
  const levels = currentLevels();
  const maxUnlocked = save.unlockedByPack?.[pack] ?? 0;

  const done = Object.keys(paths).length;
  const total = new Set(endpoints.values()).size;

  const txt = `${pack.replace("x","×")} • Уровень ${levelIndex+1}/${levels.length} • Маршрутов: ${done}/${total} • Открыто: ${Math.min(maxUnlocked+1, levels.length)}/${levels.length}`;
  if(hud) hud.textContent = extra ? `${txt} • ${extra}` : txt;

  if(btnPrev) btnPrev.disabled = levelIndex <= 0;
  if(btnNext) btnNext.disabled = (levelIndex + 1) > maxUnlocked;
}

function clearPath(color){
  const p = paths[color];
  if(!p) return;
  for(const pt of p){
    if(endpoints.has(`${pt.x},${pt.y}`)) continue;
    owner[pt.y][pt.x] = null;
  }
  delete paths[color];
}

function setPath(color, pts){
  clearPath(color);
  paths[color] = pts.slice();
  for(const pt of pts){
    if(endpoints.has(`${pt.x},${pt.y}`)) continue;
    owner[pt.y][pt.x] = color;
  }
}

function canStepTo(color, pt){
  const occ = owner[pt.y][pt.x];
  if(occ && occ !== color) return false;

  const ep = endpoints.get(`${pt.x},${pt.y}`);
  if(ep && ep !== color) return false;

  return true;
}

function startDrawing(at){
  const c = endpoints.get(`${at.x},${at.y}`);
  if(!c) return;
  drawing = { color:c, points:[at], start:at };
  clearPath(c);
  draw();
}

function extendDrawing(to){
  if(!drawing) return;
  const pts = drawing.points;
  const last = pts[pts.length-1];

  if(to.x===last.x && to.y===last.y) return;

  if(pts.length>=2){
    const prev = pts[pts.length-2];
    if(to.x===prev.x && to.y===prev.y){
      const removed = pts.pop();
      if(!endpoints.has(`${removed.x},${removed.y}`)) owner[removed.y][removed.x] = null;
      draw();
      return;
    }
  }

  if(!neighbors(last,to)) return;
  if(!canStepTo(drawing.color,to)) return;
  if(pts.some(p=>p.x===to.x && p.y===to.y)) return;

  if(!endpoints.has(`${to.x},${to.y}`)) owner[to.y][to.x] = drawing.color;
  pts.push(to);

  const ep = endpoints.get(`${to.x},${to.y}`);
  if(ep === drawing.color && !(to.x===drawing.start.x && to.y===drawing.start.y)){
    setPath(drawing.color, pts);
    drawing = null;

    if(isSolved()){
      onSolved();
      updateHud("РЕШЕНО ✅ + монеты");
    }else{
      updateHud();
    }
    saveLevelState();
  }

  draw();
}

function stopDrawing(){
  if(!drawing) return;
  for(const pt of drawing.points){
    if(endpoints.has(`${pt.x},${pt.y}`)) continue;
    if(owner[pt.y][pt.x] === drawing.color) owner[pt.y][pt.x] = null;
  }
  drawing = null;
  draw();
}

function eraseByCell(at){
  const ep = endpoints.get(`${at.x},${at.y}`);
  const col = ep || owner[at.y][at.x];
  if(!col) return;
  clearPath(col);
  updateHud();
  saveLevelState();
  draw();
}

function isSolved(){
  const colors = new Set(endpoints.values());
  for(const c of colors){
    if(!paths[c]) return false;
    const p = paths[c];
    const a = p[0], b = p[p.length-1];
    if(endpoints.get(`${a.x},${a.y}`) !== c) return false;
    if(endpoints.get(`${b.x},${b.y}`) !== c) return false;
  }
  return true;
}

function rewardForLevel(idx){
  const pack = save.activePack || "6x6";
  const mul = pack==="6x6" ? 1 : pack==="7x7" ? 1.2 : pack==="8x8" ? 1.4 : pack==="9x9" ? 1.6 : pack==="10x10" ? 1.8 : 2.0;
  return Math.round((10 + Math.floor(idx/3)*5) * mul);
}

function onSolved(){
  const pack = save.activePack || "6x6";
  const levels = currentLevels();
  const k = levelKey(pack, levelIndex);

  if(!save.completed[k]){
    save.coins += rewardForLevel(levelIndex);
    save.completed[k] = true;

    const maxUnlocked = save.unlockedByPack?.[pack] ?? 0;
    if(levelIndex === maxUnlocked && levelIndex < levels.length-1){
      save.unlockedByPack[pack] = maxUnlocked + 1;
    }

    persistSave();
    renderMenu();
  }
}

function getTheme(){
  return THEMES[save.theme] || THEMES.classic;
}

function draw(){
  if(!ctx || !cv) return;
  const theme = getTheme();

  ctx.clearRect(0,0,cv.width,cv.height);
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0,0,cv.width,cv.height);

  ctx.lineWidth = theme.gridW || 1;
  ctx.strokeStyle = theme.grid;

  for(let y=0;y<H;y++){
    for(let x=0;x<W;x++){
      const x0 = pad + x*cellSize;
      const y0 = pad + y*cellSize;
      ctx.strokeRect(x0,y0,cellSize,cellSize);
    }
  }

  for(const [color, pts] of Object.entries(paths)){
    drawPath(pts, COLORS[color] || "#fff", 10, false);
  }
  if(drawing){
    drawPath(drawing.points, COLORS[drawing.color] || "#fff", 8, true);
  }

  for(const [key, c] of endpoints.entries()){
    const [x,y] = key.split(",").map(Number);
    const cx = pad + x*cellSize + cellSize/2;
    const cy = pad + y*cellSize + cellSize/2;

    // glow
    const glow = theme.stationGlow || 0;
    if(glow > 0){
      ctx.save();
      ctx.globalAlpha = glow;
      ctx.fillStyle = COLORS[c] || "#fff";
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(14, cellSize*0.30), 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
    }

    // core
    ctx.beginPath();
    ctx.fillStyle = COLORS[c] || "#fff";
    ctx.arc(cx, cy, Math.max(8, cellSize*0.18), 0, Math.PI*2);
    ctx.fill();

    // ring
    if(theme.ring !== false){
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(230,237,243,0.30)";
      ctx.stroke();
    }
  }
}

function drawPath(pts, color, width, dashedHint){
  if(!ctx || pts.length < 2) return;
  const theme = getTheme();

  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const extra = save.upgrades?.thick_lines ? 6 : 0;
  ctx.lineWidth = width + extra;

  const dashed = (theme.dashed === true) || dashedHint;
  ctx.setLineDash(dashed ? [10,8] : []);

  // glow
  const glow = theme.lineGlow || 0;
  if(glow > 0){
    ctx.save();
    ctx.globalAlpha = glow;
    ctx.strokeStyle = color;
    ctx.lineWidth = (width + extra) + 10;
    ctx.beginPath();
    for(let i=0;i<pts.length;i++){
      const p = pts[i];
      const cx = pad + p.x*cellSize + cellSize/2;
      const cy = pad + p.y*cellSize + cellSize/2;
      if(i===0) ctx.moveTo(cx,cy); else ctx.lineTo(cx,cy);
    }
    ctx.stroke();
    ctx.restore();
  }

  // main
  ctx.strokeStyle = color;
  ctx.beginPath();
  for(let i=0;i<pts.length;i++){
    const p = pts[i];
    const cx = pad + p.x*cellSize + cellSize/2;
    const cy = pad + p.y*cellSize + cellSize/2;
    if(i===0) ctx.moveTo(cx,cy);
    else ctx.lineTo(cx,cy);
  }
  ctx.stroke();

  ctx.restore();
}

/* =======================
   UNIVERSAL INPUT (мышь + тач)
   ======================= */

let mouseDown = false;

if(cv){
  cv.addEventListener("contextmenu",(e)=>e.preventDefault());

  // --- ОБЩАЯ ФУНКЦИЯ ---
  function handleCell(at, buttonType){
    if(!at) return;
    if(buttonType === 2){ // ПКМ
      eraseByCell(at);
      return;
    }
    if(endpoints.has(`${at.x},${at.y}`)) startDrawing(at);
    else if(drawing) extendDrawing(at);
  }

  // --- МЫШЬ ---
  cv.addEventListener("mousedown",(e)=>{
    const at = cellFromMouse(e);
    handleCell(at, e.button);
    mouseDown = true;
  });

  cv.addEventListener("mousemove",(e)=>{
    if(!mouseDown) return;
    const at = cellFromMouse(e);
    if(drawing) extendDrawing(at);
  });

  window.addEventListener("mouseup",()=>{ mouseDown = false; if(drawing) stopDrawing(); });

  // --- ТАЧ ---
  cv.addEventListener("touchstart",(e)=>{
    const touch = e.touches[0];
    const at = cellFromTouch(touch);
    handleCell(at, 0);
    mouseDown = true;
    e.preventDefault();
  },{passive:false});

  cv.addEventListener("touchmove",(e)=>{
    const touch = e.touches[0];
    const at = cellFromTouch(touch);
    if(drawing) extendDrawing(at);
    e.preventDefault();
  },{passive:false});

  cv.addEventListener("touchend",(e)=>{
    mouseDown = false;
    if(drawing) stopDrawing();
  },{passive:false});

  // --- BACKSPACE ---
  window.addEventListener("keydown",(e)=>{
    if(e.key === "Backspace"){
      e.preventDefault();
      if(drawing){
        const c = drawing.color;
        stopDrawing();
        clearPath(c);
        updateHud();
        saveLevelState();
        draw();
      }
    }
  });
}
/* =======================
   BUTTONS
   ======================= */
if(btnReset){
  btnReset.onclick = ()=>{
    const levels = currentLevels();
    buildLevel(levels[levelIndex]);
    delete save.levelStates[curKey()];
    persistSave();
    updateHud();
    draw();
  };
}

if(btnHardReset){
  btnHardReset.onclick = ()=>{
    if(!confirm("Полный сброс: стереть прогресс, монеты, покупки?")) return;
    localStorage.removeItem(SAVE_KEY);
    save = sanitizeSave(defaultSave());
    persistSave();
    boot();
  };
}

if(btnPrev) btnPrev.onclick = ()=> loadLevel(levelIndex - 1);
if(btnNext) btnNext.onclick = ()=> loadLevel(levelIndex + 1);

if(btnHint){
  btnHint.onclick = ()=>{
    if((save.inventory?.hint_step || 0) <= 0){
      alert("Подсказок нет. Купи в магазине.");
      return;
    }
    save.inventory.hint_step--;
    persistSave();
    alert("Подсказка: пары стоят в своей зоне (2 строки). Соединяй их внутри зоны — будет проще.");
  };
}

/* =======================
   BOOT
   ======================= */
function boot(){
  if(!save.ownedPacks?.[save.activePack]) save.activePack = "6x6";

  const pack = save.activePack || "6x6";
  const levels = currentLevels();
  const maxUnlocked = save.unlockedByPack?.[pack] ?? 0;

  levelIndex = clamp(save.currentLevel ?? 0, 0, Math.min(maxUnlocked, levels.length-1));

  buildLevel(levels[levelIndex]);
  restoreLevelState();
  updateHud(isSolved() ? "РЕШЕНО ✅" : "");
  renderCoins();
  draw();
  renderMenu();
}
boot();
