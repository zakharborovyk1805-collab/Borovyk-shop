const URL = "https://" + "borovyk-shop" + ".onrender.com";
const CODES = { START: 10, BOROVYK: 15, LUCKY5: 5, BONUS10: 10, MEGA15: 15, SUPER20: 20, KING25: 25 };
const TIPS = [
  "💡 Порада Боровика: додай кілька товарів у кошик (+🛒) та оплати все одним чеком!",
  "🎟️ Секрет: введи промокод BOROVYK при оплаті та отримай знижку -15% на будь-що!",
  "🎰 Не забудь крутити Щоденний бонус у боті — там випадають промокоди до -20%!",
  "🎁 Спробуй Таємний Бокс Боровика за 99 ⭐ — усередині може бути бандл або Robux!",
  "👑 Зроби 3 покупки та отримай ранг Королівського Боровика із секретним кодом -25%!"
];
const BG = {
  hits: 'linear-gradient(135deg,#f59e0b,#b45309)',
  robux: 'linear-gradient(135deg,#f59e0b,#92400e)',
  rivals: 'linear-gradient(135deg,#ef4444,#7f1d1d)',
  forest: 'linear-gradient(135deg,#10b981,#064e3b)',
  brook: 'linear-gradient(135deg,#3b82f6,#1e3a8a)',
  bf: 'linear-gradient(135deg,#8b5cf6,#4c1d95)',
  am: 'linear-gradient(135deg,#ec4899,#831843)',
  mm2: 'linear-gradient(135deg,#dc2626,#450a0a)',
  ps99: 'linear-gradient(135deg,#06b6d4,#164e63)',
  bb: 'linear-gradient(135deg,#f97316,#7c2d12)',
  ttd: 'linear-gradient(135deg,#6366f1,#312e81)'
};

let sel = null, cur = 'all', busy = 0, srt = 0, cart = [], tipIdx = 0;
let favs = JSON.parse(localStorage.getItem('bfavs') || '[]');
let ordersCount = parseInt(localStorage.getItem('borders') || '0');

window.onload = () => {
  if (window.Telegram && window.Telegram.WebApp) window.Telegram.WebApp.expand();
  updRank();
  nextTip();
  if (typeof P !== 'undefined') draw();
};

function nextTip() {
  const el = document.getElementById('tipText');
  if (el) { el.innerText = TIPS[tipIdx % TIPS.length]; tipIdx++; }
}

function getRankInfo() {
  if (ordersCount >= 3) return { name: '👑 Королівський Боровик', next: 'Максимальний ранг! Твій секретний промокод: KING25 (-25%)' };
  if (ordersCount >= 1) return { name: '🍄 Грибник', next: 'Покупок: ' + ordersCount + '/3. Ще ' + (3 - ordersCount) + ' до рангу Королівського Боровика (-25%)!' };
  return { name: '🌱 Новачок лісу', next: 'Покупок: 0/3. Зроби першу покупку, щоб стати Грибником!' };
}

function updRank() {
  const rb = document.getElementById('rankBtn');
  if (rb) rb.innerText = getRankInfo().name;
}

function rankModal() {
  const r = getRankInfo();
  document.getElementById('imt').innerText = '🏆 Твій лісовий статус';
  document.getElementById('imp').innerText = 'Поточний ранг: ' + r.name + '\n\n' + r.next + '\n\n• 0 покупок — 🌱 Новачок лісу\n• 1–2 покупки — 🍄 Грибник\n• 3+ покупки — 👑 Королівський Боровик (код KING25 на -25%)';
  document.getElementById('im').style.display = 'flex';
}

function infoModal() {
  document.getElementById('imt').innerText = '🛡️ Гарантії Borovyk Shop';
  document.getElementById('imp').innerText = '• Офіційна оплата через Telegram Stars ⭐\n• Замовлення одразу надходить адміну з вашим ніком\n• Видача подарунком або трейдом у грі протягом 5–15 хв';
  document.getElementById('im').style.display = 'flex';
}

function helpModal() {
  document.getElementById('imt').innerText = '💬 Підтримка покупців';
  document.getElementById('imp').innerText = 'Закрийте вікно магазину, натисніть «💬 Написати адміну» в меню бота та надішліть ваше запитання!';
  document.getElementById('im').style.display = 'flex';
}

function toggleSort() {
  srt = (srt + 1) % 3;
  document.getElementById('sb').innerText = srt === 1 ? '⬆️ Дешевші' : srt === 2 ? '⬇️ Дорожчі' : '↕️ Ціна';
  draw();
}

function toggleFav(name) {
  favs = favs.includes(name) ? favs.filter(x => x !== name) : [...favs, name];
  localStorage.setItem('bfavs', JSON.stringify(favs));
  draw();
}

function addCart(n, p) {
  cart.push({ n, p });
  updCart();
  if (window.Telegram && window.Telegram.WebApp) window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
}

function updCart() {
  const b = document.getElementById('cbar');
  if (!cart.length) { b.style.display = 'none'; return; }
  b.style.display = 'flex';
  document.getElementById('ccnt').innerText = '🛒 Кошик (' + cart.length + ' шт.)';
  document.getElementById('csum').innerText = cart.reduce((s, x) => s + x.p, 0) + ' ⭐ →';
}

function draw() {
  const g = document.getElementById('g');
  const q = document.getElementById('q').value.toLowerCase().trim();
  g.innerHTML = '';
  let list = P.filter(x => {
    const mc = cur === 'all' || (cur === 'fav' ? favs.includes(x[2]) : (cur === 'hits' ? x[5] !== '' : x[0] === cur));
    return mc && (x[2].toLowerCase().includes(q) || x[3].toLowerCase().includes(q));
  });
  if (srt === 1) list.sort((a, b) => a[4] - b[4]);
  if (srt === 2) list.sort((a, b) => b[4] - a[4]);

  list.forEach(x => {
    const c = document.createElement('div');
    c.className = 'card';
    const bg = x[5] ? '<div class="badge' + (x[5].includes('ТОП') ? ' top' : '') + '">' + x[5] + '</div>' : '';
    const pic = x[1].includes('.') ? '<img src="' + x[1] + '">' : x[1];
    const st = BG[x[0]] || BG.robux;
    const fv = favs.includes(x[2]) ? '❤️' : '🤍';

    c.innerHTML = '<div class="fav" onclick="toggleFav(\'' + x[2].replace(/'/g, "\\'") + '\')">' + fv + '</div>' +
      bg + '<div class="ico" style="background:' + st + '">' + pic + '</div>' +
      '<div class="name">' + x[2] + '</div><div class="info">' + x[3] + '</div>';

    const ab = document.createElement('div');
    ab.className = 'abtns';
    const b = document.createElement('div');
    b.className = 'btn';
    b.innerText = x[4] + ' ⭐';
    b.onclick = () => oo(x[2], x[4]);
    const cb = document.createElement('div');
    cb.className = 'cadd';
    cb.innerText = '+🛒';
    cb.onclick = () => addCart(x[2], x[4]);

    ab.appendChild(b);
    ab.appendChild(cb);
    c.appendChild(ab);
    g.appendChild(c);
  });
}

function cat(c, e) {
  cur = c;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  e.classList.add('active');
  draw();
}

function updPrice() {
  const code = document.getElementById('pr').value.trim().toUpperCase();
  const disc = CODES[code] || 0;
  const fin = Math.max(1, Math.round(sel.p * (100 - disc) / 100));
  document.getElementById('cb').innerText = 'Оплатити ' + fin + ' ⭐';
  document.getElementById('ph').innerText = disc > 0 ? '🎉 Промокод активовано! Знижка ' + disc + '%' : '⚠️ Перевірте нік без помилок перед оплатою';
}

function oo(n, p) {
  document.getElementById('cl').style.display = 'none';
  sel = { n, p, isCart: 0 };
  document.getElementById('mt').innerText = n;
  document.getElementById('mp').innerText = 'Вартість: ' + p + ' ⭐';
  document.getElementById('pr').value = '';
  updPrice();
  document.getElementById('m').style.display = 'flex';
}

function openCart() {
  const cl = document.getElementById('cl');
  cl.innerHTML = '';
  cl.style.display = 'block';
  let sum = 0;
  cart.forEach((x, i) => {
    sum += x.p;
    cl.innerHTML += '<div class="citem"><span>' + x.n + '</span><span>' + x.p + ' ⭐ <b style="color:#ef4444;margin-left:6px" onclick="remCart(' + i + ')">✕</b></span></div>';
  });
  sel = { n: cart.map(x => x.n).join(', '), p: sum, isCart: 1 };
  document.getElementById('mt').innerText = '🛒 Кошик (' + cart.length + ')';
  document.getElementById('mp').innerText = 'Разом: ' + sum + ' ⭐';
  document.getElementById('pr').value = '';
  updPrice();
  document.getElementById('m').style.display = 'flex';
}

function remCart(i) {
  cart.splice(i, 1);
  updCart();
  if (!cart.length) cm(); else openCart();
}

function cm() { document.getElementById('m').style.display = 'none'; }

async function pay() {
  if (busy) return;
  const nk = document.getElementById('nk').value.trim();
  if (!nk) return alert('Введіть нік у Roblox!');
  const pr = document.getElementById('pr').value.trim();
  const b = document.getElementById('cb');
  busy = 1;
  b.innerText = 'Зачекайте...';
  try {
    const r = await fetch(URL + '/create-invoice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: sel.n, price: sel.p, nick: nk, promo: pr })
    });
    const d = await r.json();
    if (d.url && window.Telegram && window.Telegram.WebApp) {
      cm();
      window.Telegram.WebApp.openInvoice(d.url, s => {
        if (s === 'paid') {
          ordersCount++;
          localStorage.setItem('borders', ordersCount);
          updRank();
          if (sel.isCart) { cart = []; updCart(); }
          window.Telegram.WebApp.showAlert('✅ Оплачено! Твій ранг оновлено: ' + getRankInfo().name);
        }
      });
    } else alert('Помилка рахунку');
  } catch (e) {
    alert('Сервер прокидається (25 сек), спробуйте ще раз!');
  } finally {
    busy = 0;
    updPrice();
  }
}
