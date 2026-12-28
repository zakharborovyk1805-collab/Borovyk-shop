const tg = window.Telegram && window.Telegram.WebApp;
if (tg) { tg.ready(); tg.expand(); }

const vibro = () => { if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred("light"); };

const advices = [
  "🍄 Порада Боровика: Заглянь у «Таємний Бокс» — там часто ховаються рідкісні пети та Robux!",
  "🌲 Порада Боровика: Перед покупкою геймпасу перевір, чи відкритий у тебе доступ до трейдів.",
  "⭐ Порада Боровика: Оплата через Telegram Stars проходить миттєво і без зайвих комісій!",
  "🔥 Порада Боровика: Слідкуй за вкладкою «Хіти» — найпопулярніші бусти розбирають найшвидше.",
  "🛡️ Порада Боровика: Завжди перевіряй правильність свого нікнейму в Roblox перед замовленням."
];
let lastAdv = -1;

function nextAdvice() {
  vibro();
  let i;
  do { i = Math.floor(Math.random() * advices.length); } while (i === lastAdv);
  lastAdv = i;
  document.getElementById("adv-txt").textContent = advices[i];
}

function openM(id) { vibro(); document.getElementById(id).style.display = "flex"; }
function closeM(id) { vibro(); document.getElementById(id).style.display = "none"; }

function goSupport() {
  vibro();
  const url = "https://t.me";
  if (tg && tg.openTelegramLink) tg.openTelegramLink(url);
  else window.open(url, "_blank");
}

const items = [
  { id: 1, t: "Таємний Бокс Боровика", d: "Випадковий приз (Robux / Бандл / Пет)", p: 99, ico: "🎁", bg: "#c95b12", tag: "ХІТ", tc: "hit", c: ["hit"] },
  { id: 2, t: "Killstreak Glove (Gamepass)", d: "Slap Battles (Подарунок)", p: 260, ico: "💀", bg: "#991b1b", tag: "ХІТ", tc: "hit", c: ["hit"] },
  { id: 3, t: "Killstreak Effect (Rivals)", d: "Rivals (Ефект вбивств)", p: 240, ico: "🔥", bg: "#b91c1c", tag: "ТОП", tc: "top", c: ["hit"] },
  { id: 4, t: "250 Kills Streak Boost", d: "Slap Battles (Буст у грі)", p: 180, ico: "⚡", bg: "#991b1b", tag: "", tc: "", c: [] },
  { id: 5, t: "Набір Виживання в Лісі", d: "99 Ночей у лісі (Стартовий пак)", p: 150, ico: "🏕️", bg: "#166534", tag: "ТОП", tc: "top", c: ["99n"] }
];

let favs = JSON.parse(localStorage.getItem("b_favs") || "[]");
let cart = [];
let cat = "all";
let sort = 0;

function toggleFav(id) {
  vibro();
  favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
  localStorage.setItem("b_favs", JSON.stringify(favs));
  draw();
}

function setCat(c, el) {
  vibro();
  cat = c;
  document.querySelectorAll(".cat").forEach(b => b.classList.remove("active"));
  el.classList.add("active");
  draw();
}

function flipSort() {
  vibro();
  sort = sort === 0 ? 1 : sort === 1 ? -1 : 0;
  draw();
}

function addCart(id) {
  vibro();
  const it = items.find(x => x.id === id);
  if (it) { cart.push(it); updCart(); }
}

function buyNow(id) {
  vibro();
  const it = items.find(x => x.id === id);
  if (it) { cart = [it]; updCart(); showCart(); }
}

function updCart() {
  const bar = document.getElementById("f-cart");
  if (!cart.length) { bar.style.display = "none"; return; }
  const sum = cart.reduce((a, b) => a + b.p, 0);
  document.getElementById("c-cnt").textContent = cart.length;
  document.getElementById("c-sum").textContent = sum + " ⭐";
  bar.style.display = "flex";
}

function showCart() {
  const sum = cart.reduce((a, b) => a + b.p, 0);
  document.getElementById("c-list").innerHTML =
    cart.map(x => `• ${x.t} — <b>${x.p} ⭐</b>`).join("<br>") +
    `<br><br>Разом до сплати: <b>${sum} ⭐</b>`;
  openM("m-cart");
}

function pay() {
  vibro();
  const sum = cart.reduce((a, b) => a + b.p, 0);
  const data = JSON.stringify({ items: cart.map(x => x.t), total: sum });
  if (tg && tg.sendData) tg.sendData(data);
  else alert("Замовлення на " + sum + " ⭐ сформовано!");
  closeM("m-cart");
}

function draw() {
  const q = document.getElementById("q").value.toLowerCase().trim();
  let list = items.filter(x => {
    if (!x.t.toLowerCase().includes(q) && !x.d.toLowerCase().includes(q)) return false;
    if (cat === "fav") return favs.includes(x.id);
    if (cat === "all") return true;
    return x.c.includes(cat);
  });
  if (sort === 1) list.sort((a, b) => a.p - b.p);
  if (sort === -1) list.sort((a, b) => b.p - a.p);

  document.getElementById("grid").innerHTML = list.map(x => `
    <div class="card">
      <div>
        <div class="card-top">
          <button class="fav ${favs.includes(x.id) ? 'on' : ''}" onclick="toggleFav(${x.id})">❤️</button>
          ${x.tag ? `<span class="tag ${x.tc}">🔥 ${x.tag}</span>` : ''}
        </div>
        <div class="icon" style="background:${x.bg}">${x.ico}</div>
        <div class="title">${x.t}</div>
        <div class="desc">${x.d}</div>
      </div>
      <div class="actions">
        <button class="buy" onclick="buyNow(${x.id})">${x.p} ⭐</button>
        <button class="add" onclick="addCart(${x.id})">🛒</button>
      </div>
    </div>
  `).join("");
}

draw();
