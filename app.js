"use strict";

// ---------- helpers ----------
const $ = (sel, root = document) => root.querySelector(sel);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function randInt(max) {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] % max;
}
const randDigits = (n) => Array.from({ length: n }, () => randInt(10));

const state = { digits: 3, game: "siamsi", busy: false };

const GAMES = [
  { id: "siamsi",   ico: "🏮", name: "เซียมซี",        hint: "ตั้งจิตอธิษฐาน แล้วกดเขย่า (บนมือถือเขย่าเครื่องได้เลย)" },
  { id: "balls",    ico: "🔴", name: "ลูกบอลกลิ้ง",    hint: "ลูกบอลจะหมุนแล้วหยุดทีละลูก" },
  { id: "wheel",    ico: "🎡", name: "วงล้อหมุนเลข",   hint: "หมุนวงล้อทีละหลักจนครบ" },
  { id: "slot",     ico: "🎰", name: "สล็อตตัวเลข",    hint: "ดึงคันโยก แล้วรอวงล้อหยุด" },
  { id: "cards",    ico: "🃏", name: "เปิดไพ่ทายเลข",  hint: "แตะไพ่ทีละใบเพื่อเปิดดูเลข" },
  { id: "dice",     ico: "🎲", name: "ทอยลูกเต๋า",     hint: "ลูกเต๋าสิบหน้า หน้าละเลข 0 ถึง 9" },
  { id: "scratch",  ico: "🎫", name: "ขูดบัตรนำโชค",   hint: "ใช้นิ้วหรือเมาส์ขูดช่องสีทอง" },
  { id: "birthday", ico: "🎂", name: "เลขจากวันเกิด",  hint: "คำนวณเลขประจำวันจากวันเกิดของคุณ (ได้เลขเดิมทั้งวัน)" },
];

// ---------- result + history ----------
const HISTORY_KEY = "luckydraw-history";

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch { return []; }
}

function renderHistory() {
  const list = $("#historyList");
  const items = loadHistory();
  if (!items.length) {
    list.innerHTML = '<li class="empty">ยังไม่มีประวัติ ลองเล่นสักเกมดูสิ</li>';
    return;
  }
  list.innerHTML = items
    .map((h) => `<li><span><span class="nums">${h.nums}</span></span><span class="muted">${h.game} · ${h.time}</span></li>`)
    .join("");
}

function showResult(digits, extra = "") {
  const game = GAMES.find((g) => g.id === state.game);
  const card = $("#resultCard");
  const balls = $("#resultBalls");
  card.hidden = false;
  balls.className = "balls" + (digits.length === 6 ? " six" : "");
  balls.innerHTML = digits
    .map((d, i) => `<div class="ball" style="animation-delay:${i * 0.08}s">${d}</div>`)
    .join("");
  $("#resultFrom").textContent = `จาก${game.name}${extra ? " · " + extra : ""}`;
  $("#copyMsg").textContent = "";
  card.dataset.nums = digits.join("");

  const now = new Date();
  const items = loadHistory();
  items.unshift({
    nums: digits.join(""),
    game: game.name,
    time: now.toLocaleString("th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
  });
  localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 20)));
  renderHistory();
  card.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// ---------- games ----------
const games = {};

// เซียมซี
games.siamsi = (stage) => {
  stage.innerHTML = `
    <div class="cup-area">
      <svg class="cup" id="cup" viewBox="0 0 160 220" aria-label="กระบอกเซียมซี">
        <g stroke="#6b3f06" stroke-width="1.2">
          <rect x="52" y="20" width="7" height="100" fill="#f5c46b" transform="rotate(-10 55 120)"/>
          <rect x="64" y="10" width="7" height="110" fill="#f5c46b" transform="rotate(-4 67 120)"/>
          <rect x="76" y="2"  width="7" height="118" fill="#e9a23b"/>
          <rect x="88" y="12" width="7" height="108" fill="#f5c46b" transform="rotate(4 91 120)"/>
          <rect x="100" y="22" width="7" height="98" fill="#f5c46b" transform="rotate(10 103 120)"/>
        </g>
        <rect x="36" y="88" width="88" height="128" rx="8" fill="#b3261e" stroke="#7a1a14" stroke-width="2"/>
        <rect x="36" y="110" width="88" height="8" fill="#e9a23b"/>
        <rect x="36" y="186" width="88" height="8" fill="#e9a23b"/>
        <circle cx="80" cy="152" r="20" fill="#e9a23b"/>
        <text x="80" y="160" text-anchor="middle" font-size="22" fill="#7a1a14" font-family="serif">福</text>
      </svg>
      <div id="fallen"></div>
    </div>
    <button class="btn" id="shakeBtn">เขย่าเซียมซี</button>
    <div id="fortune"></div>`;

  const run = async () => {
    if (state.busy) return;
    state.busy = true;
    $("#shakeBtn").disabled = true;
    $("#fallen").innerHTML = "";
    $("#fortune").innerHTML = "";
    const cup = $("#cup");
    cup.classList.add("shaking");
    await sleep(1600);
    cup.classList.remove("shaking");

    const no = randInt(FORTUNES.length) + 1;
    const f = FORTUNES[no - 1];
    const digits = randDigits(state.digits);
    $("#fallen").innerHTML = `<div class="fallen">${no}</div>`;
    await sleep(800);
    $("#fortune").innerHTML = `
      <div class="fortune">
        <div class="no">ใบที่ ${no} <span class="lvl">${f.level}</span></div>
        <div>${f.text}</div>
        <div style="margin-top:6px">เลขนำโชค: <b style="font-size:20px;letter-spacing:3px">${digits.join("")}</b></div>
      </div>`;
    showResult(digits, `ใบที่ ${no}`);
    state.busy = false;
    $("#shakeBtn").disabled = false;
  };

  $("#shakeBtn").addEventListener("click", async () => {
    await enableShake();
    run();
  });
  shakeHandler = run;
};

// เขย่ามือถือ
let shakeHandler = null;
let shakeReady = false;
let lastShake = 0;
async function enableShake() {
  if (shakeReady || typeof DeviceMotionEvent === "undefined") return;
  try {
    if (typeof DeviceMotionEvent.requestPermission === "function") {
      if ((await DeviceMotionEvent.requestPermission()) !== "granted") return;
    }
  } catch { return; }
  shakeReady = true;
  window.addEventListener("devicemotion", (e) => {
    const a = e.accelerationIncludingGravity;
    if (!a || state.game !== "siamsi" || !shakeHandler) return;
    const force = Math.sqrt((a.x || 0) ** 2 + (a.y || 0) ** 2 + (a.z || 0) ** 2);
    const now = Date.now();
    if (force > 25 && now - lastShake > 2500) {
      lastShake = now;
      shakeHandler();
    }
  });
}
// Android ไม่ต้องขออนุญาต เปิดรอไว้เลย
if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission !== "function") {
  enableShake();
}

// ลูกบอลกลิ้ง
games.balls = (stage) => {
  stage.innerHTML = `
    <div class="roll-row" id="row">${'<div class="rball">?</div>'.repeat(state.digits)}</div>
    <button class="btn" id="go">ปล่อยลูกบอล</button>`;
  $("#go").addEventListener("click", async () => {
    if (state.busy) return;
    state.busy = true;
    $("#go").disabled = true;
    const result = randDigits(state.digits);
    const els = [...$("#row").children];
    els.forEach((el) => { el.className = "rball rolling"; });
    const timer = setInterval(() => {
      els.forEach((el) => { if (el.classList.contains("rolling")) el.textContent = randInt(10); });
    }, 70);
    await sleep(900);
    for (let i = 0; i < els.length; i++) {
      els[i].className = "rball done";
      els[i].textContent = result[i];
      await sleep(450);
    }
    clearInterval(timer);
    showResult(result);
    state.busy = false;
    $("#go").disabled = false;
  });
};

// วงล้อ
games.wheel = (stage) => {
  stage.innerHTML = `
    <div class="wheel-box"><div class="pointer"></div><canvas id="wheel" width="600" height="600"></canvas></div>
    <div class="picked" id="picked">${"<span></span>".repeat(state.digits)}</div>
    <button class="btn" id="go">หมุนวงล้อ</button>`;
  const canvas = $("#wheel");
  const ctx = canvas.getContext("2d");
  const c = 300, r = 290, seg = (Math.PI * 2) / 10;
  for (let i = 0; i < 10; i++) {
    const start = -Math.PI / 2 + i * seg;
    ctx.beginPath();
    ctx.moveTo(c, c);
    ctx.arc(c, c, r, start, start + seg);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? "#e9a23b" : "#b3261e";
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(start + seg / 2);
    ctx.fillStyle = i % 2 ? "#7a1a14" : "#fff";
    ctx.font = "500 64px Kanit, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(i), r * 0.72, 0);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(c, c, 40, 0, Math.PI * 2);
  ctx.fillStyle = "#7a1a14";
  ctx.fill();

  let rotation = 0;
  $("#go").addEventListener("click", async () => {
    if (state.busy) return;
    state.busy = true;
    $("#go").disabled = true;
    const slots = [...$("#picked").children];
    slots.forEach((s) => { s.textContent = ""; s.className = ""; });
    const result = [];
    for (let i = 0; i < state.digits; i++) {
      const d = randInt(10);
      const jitter = (Math.random() - 0.5) * 24;
      const target = (360 - (d + 0.5) * 36 + jitter + 360) % 360;
      const delta = (target - (rotation % 360) + 360) % 360;
      rotation += 360 * 4 + delta;
      canvas.style.transform = `rotate(${rotation}deg)`;
      await sleep(2100);
      result.push(d);
      slots[i].textContent = d;
      slots[i].className = "filled";
      await sleep(250);
    }
    showResult(result);
    state.busy = false;
    $("#go").disabled = false;
  });
};

// สล็อต
games.slot = (stage) => {
  const ITEM = 80, LOOPS = 6;
  const strip = Array.from({ length: LOOPS * 10 }, (_, i) => `<div>${i % 10}</div>`).join("");
  stage.innerHTML = `
    <div class="slot" id="slot">${`<div class="reel"><div class="strip">${strip}</div></div>`.repeat(state.digits)}</div>
    <div><button class="btn" id="go">ดึงคันโยก</button></div>`;
  const strips = [...document.querySelectorAll("#slot .strip")];
  const current = strips.map(() => 0);
  $("#go").addEventListener("click", async () => {
    if (state.busy) return;
    state.busy = true;
    $("#go").disabled = true;
    const result = randDigits(state.digits);
    strips.forEach((s, i) => {
      s.style.transition = "none";
      s.style.transform = `translateY(-${current[i] * ITEM}px)`;
    });
    void strips[0]?.offsetHeight; // reflow
    strips.forEach((s, i) => {
      const dur = 1.4 + i * 0.35;
      const idx = (LOOPS - 1) * 10 + result[i];
      s.style.transition = `transform ${dur}s cubic-bezier(.2,.7,.25,1)`;
      s.style.transform = `translateY(-${idx * ITEM}px)`;
      current[i] = result[i];
    });
    await sleep((1.4 + (state.digits - 1) * 0.35) * 1000 + 150);
    showResult(result);
    state.busy = false;
    $("#go").disabled = false;
  });
};

// เปิดไพ่
games.cards = (stage) => {
  const deal = () => {
    stage.innerHTML = `
      <div class="cards" id="cards">${`<button class="fcard"><div class="face back">福</div><div class="face front"></div></button>`.repeat(state.digits)}</div>
      <button class="btn ghost" id="reset">สับไพ่ใหม่</button>`;
    const result = [];
    [...$("#cards").children].forEach((card, i) => {
      card.addEventListener("click", () => {
        if (card.classList.contains("flipped")) return;
        const d = randInt(10);
        result[i] = d;
        card.querySelector(".front").textContent = d;
        card.classList.add("flipped");
        if (result.filter((x) => x !== undefined).length === state.digits) {
          setTimeout(() => showResult(result), 600);
        }
      });
    });
    $("#reset").addEventListener("click", deal);
  };
  deal();
};

// ลูกเต๋า
games.dice = (stage) => {
  stage.innerHTML = `
    <div class="dice" id="dice">${'<div class="die">?</div>'.repeat(state.digits)}</div>
    <button class="btn" id="go">ทอยลูกเต๋า</button>`;
  $("#go").addEventListener("click", async () => {
    if (state.busy) return;
    state.busy = true;
    $("#go").disabled = true;
    const result = randDigits(state.digits);
    const els = [...$("#dice").children];
    els.forEach((el) => { el.className = "die rolling"; });
    const timer = setInterval(() => {
      els.forEach((el) => { if (el.classList.contains("rolling")) el.textContent = randInt(10); });
    }, 90);
    await sleep(1200);
    for (let i = 0; i < els.length; i++) {
      els[i].className = "die done";
      els[i].textContent = result[i];
      await sleep(300);
    }
    clearInterval(timer);
    showResult(result);
    state.busy = false;
    $("#go").disabled = false;
  });
};

// ขูดบัตร
games.scratch = (stage) => {
  const newTicket = () => {
    const result = randDigits(state.digits);
    const revealed = new Array(state.digits).fill(false);
    let reported = false;
    stage.innerHTML = `
      <div class="ticket">
        <div class="ticket-title">บัตรนำโชค ขูดให้ครบทุกช่อง</div>
        <div class="scratch-row" id="srow">
          ${result.map((d) => `<div class="scell"><div class="num">${d}</div><canvas width="128" height="152"></canvas></div>`).join("")}
        </div>
      </div>
      <div class="row center">
        <button class="btn ghost" id="revealAll">เปิดทั้งหมด</button>
        <button class="btn ghost" id="newTicket">ขอบัตรใบใหม่</button>
      </div>`;

    const check = () => {
      if (!reported && revealed.every(Boolean)) {
        reported = true;
        showResult(result);
      }
    };

    [...document.querySelectorAll("#srow canvas")].forEach((cv, i) => {
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#d4a24a";
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = "#b8862f";
      for (let k = 0; k < 40; k++) ctx.fillRect(randInt(cv.width), randInt(cv.height), 4, 4);
      ctx.fillStyle = "#6b3f06";
      ctx.font = "500 26px Kanit, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("ขูด", cv.width / 2, cv.height / 2 + 9);

      let drawing = false, moves = 0;
      const scratchAt = (e) => {
        const rect = cv.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * cv.width;
        const y = ((e.clientY - rect.top) / rect.height) * cv.height;
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(x, y, 18, 0, Math.PI * 2);
        ctx.fill();
        if (++moves % 6 === 0) testCleared();
      };
      const testCleared = () => {
        if (revealed[i]) return;
        const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
        let clear = 0;
        for (let p = 3; p < data.length; p += 16) if (data[p] === 0) clear++;
        if (clear / (data.length / 16) > 0.45) reveal();
      };
      const reveal = () => {
        revealed[i] = true;
        cv.style.transition = "opacity .3s";
        cv.style.opacity = "0";
        cv.style.pointerEvents = "none";
        check();
      };
      cv._reveal = reveal;
      cv.addEventListener("pointerdown", (e) => { drawing = true; cv.setPointerCapture(e.pointerId); scratchAt(e); });
      cv.addEventListener("pointermove", (e) => { if (drawing) scratchAt(e); });
      cv.addEventListener("pointerup", () => { drawing = false; testCleared(); });
      cv.addEventListener("pointercancel", () => { drawing = false; });
    });

    $("#revealAll").addEventListener("click", () => {
      document.querySelectorAll("#srow canvas").forEach((cv, i) => { if (!revealed[i]) cv._reveal(); });
    });
    $("#newTicket").addEventListener("click", newTicket);
  };
  newTicket();
};

// เลขจากวันเกิด
function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const THAI_DAYS = ["อาทิตย์", "จันทร์", "อังคาร", "พุธ", "พฤหัสบดี", "ศุกร์", "เสาร์"];

games.birthday = (stage) => {
  stage.innerHTML = `
    <div class="form">
      <label>วันเกิด<input type="date" id="bday" /></label>
      <label>ชื่อเล่น (ไม่ใส่ก็ได้)<input type="text" id="bname" placeholder="ต้น" maxlength="30" /></label>
      <p class="err" id="berr"></p>
    </div>
    <button class="btn" id="go">คำนวณเลขนำโชค</button>
    <div id="binfo"></div>`;
  $("#bday").addEventListener("input", () => { $("#berr").textContent = ""; });
  $("#go").addEventListener("click", () => {
    const val = $("#bday").value;
    if (!val) {
      $("#berr").textContent = "เลือกวันเกิดก่อน";
      return;
    }
    const today = new Date();
    const todayKey = today.toISOString().slice(0, 10);
    const name = $("#bname").value.trim();
    const rng = mulberry32(hashString(`${val}|${name}|${todayKey}|${state.digits}`));
    const result = Array.from({ length: state.digits }, () => Math.floor(rng() * 10));
    const dow = THAI_DAYS[new Date(val + "T00:00:00").getDay()];
    $("#binfo").innerHTML = `<div class="fortune">คนเกิดวัน<b>${dow}</b> เลขนำโชคประจำวันนี้ของคุณคือ <b style="font-size:20px;letter-spacing:3px">${result.join("")}</b><br><span class="small">เลขจะเปลี่ยนใหม่ทุกวัน</span></div>`;
    showResult(result, `วัน${dow}`);
  });
};

// ---------- wiring ----------
function renderGameList() {
  $("#gameList").innerHTML = GAMES.map(
    (g) => `<button class="game${g.id === state.game ? " active" : ""}" data-game="${g.id}"><span class="ico">${g.ico}</span>${g.name}</button>`
  ).join("");
}

function renderStage() {
  const g = GAMES.find((x) => x.id === state.game);
  $("#stageTitle").textContent = `${g.ico} ${g.name} · ${state.digits} ตัว`;
  $("#stageHint").textContent = g.hint;
  state.busy = false;
  shakeHandler = null;
  games[g.id]($("#stage"));
}

$("#gameList").addEventListener("click", (e) => {
  const btn = e.target.closest(".game");
  if (!btn || state.busy) return;
  state.game = btn.dataset.game;
  renderGameList();
  renderStage();
});

$("#digitPills").addEventListener("click", (e) => {
  const btn = e.target.closest(".pill");
  if (!btn || state.busy) return;
  state.digits = Number(btn.dataset.digits);
  document.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p === btn));
  renderStage();
});

$("#copyBtn").addEventListener("click", async () => {
  const nums = $("#resultCard").dataset.nums || "";
  try {
    await navigator.clipboard.writeText(nums);
    $("#copyMsg").textContent = `คัดลอก ${nums} แล้ว`;
  } catch {
    $("#copyMsg").textContent = `คัดลอกไม่ได้ เลขของคุณคือ ${nums}`;
  }
});

$("#clearHistory").addEventListener("click", () => {
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
});

renderGameList();
renderStage();
renderHistory();
