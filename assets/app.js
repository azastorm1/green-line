/* PRISMA — каталог и корзина. Чистый JavaScript, без библиотек.
 * Товары лежат в assets/products.js, картинки — в assets/img/p/. */
(function () {
  'use strict';

  // ---------- НАСТРОЙКИ МАГАЗИНА ----------
  // Telegram-аккаунт, куда приходят заказы из корзины: юзернейм без @
  var TELEGRAM = 'user4013530';
  var IMG = document.currentScript ? new URL('img/p/', document.currentScript.src).href : 'assets/img/p/';   // папка картинок рядом с app.js
  // Товары с бо́льшим числом вариантов показывают выпадающий список вместо кнопок
  var MAX_CHIPS = 4;

  var CATS = window.PRISMA_CATEGORIES || [];
  var PRODUCTS = window.PRISMA_PRODUCTS || [];

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };
  var norm = function (s) { return String(s).toLowerCase().replace(/ё/g, 'е'); };
  var money = function (n) { return Number(n).toLocaleString('ru-RU') + ' сум'; };

  // ---------- ДАННЫЕ ----------
  var BY_ID = {}, BY_CODE = {};
  PRODUCTS.forEach(function (p) {
    BY_ID[p.id] = p;
    p._s = norm([p.brand, p.name, p.cat, p.note].join(' '));
    p.v.forEach(function (v, i) {
      BY_CODE[v.code] = { p: p, v: v, i: i };
      v._s = norm(v.name || ''); v._c = norm(v.code);
    });
  });
  var priceOf = function (p, v) { return v.price != null ? v.price : p.price; };
  // from: true — минимальная цена, показываем «от …»
  var fromOf = function (p, v) { return v.price != null ? !!v.from : !!p.from; };
  var priceText = function (p, v) { var pr = priceOf(p, v); return pr == null ? 'Цена по запросу' : (fromOf(p, v) ? 'от ' : '') + money(pr); };
  var imgOf = function (v) { return IMG + v.img + '.webp'; };
  var label = function (p, v) { return (p.brand ? p.brand + ' ' : '') + p.name + (v.name ? ', ' + v.name : ''); };

  // ---------- КАТАЛОГ ----------
  var state = { cat: 'all', q: '' };
  var chosen = {};   // id товара → номер выбранного варианта

  function renderChips() {
    var counts = {};
    PRODUCTS.forEach(function (p) { counts[p.cat] = (counts[p.cat] || 0) + 1; });
    var list = [['all', 'Все', PRODUCTS.length]].concat(CATS.filter(function (c) { return counts[c]; }).map(function (c) { return [c, c, counts[c]]; }));
    $('filters').innerHTML = list.map(function (f) {
      return '<button type="button" class="chip" data-cat="' + esc(f[0]) + '" aria-pressed="' + (f[0] === state.cat) + '">' + esc(f[1]) + '<span>' + f[2] + '</span></button>';
    }).join('');
  }

  function variantsHtml(p, sel) {
    if (p.v.length < 2) return '';
    if (p.v.length > MAX_CHIPS) {
      return '<select class="vselect" data-pid="' + esc(p.id) + '" aria-label="Вариант: ' + esc(p.name) + '">' +
        p.v.map(function (v, i) { return '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + esc(v.name) + '</option>'; }).join('') +
        '</select>';
    }
    return '<div class="variants" role="group" aria-label="Вариант: ' + esc(p.name) + '">' +
      p.v.map(function (v, i) {
        return '<button type="button" class="vchip" data-pid="' + esc(p.id) + '" data-i="' + i + '" aria-pressed="' + (i === sel) + '">' + esc(v.name) + '</button>';
      }).join('') + '</div>';
  }

  function cardHtml(p) {
    var sel = chosen[p.id] || 0, v = p.v[sel];
    return '<article class="card" data-pid="' + esc(p.id) + '">' +
      '<div class="card-img"><img src="' + esc(imgOf(v)) + '" alt="' + esc(label(p, v)) + '" width="900" height="900" loading="lazy" decoding="async"></div>' +
      '<div class="card-body">' +
        (p.brand ? '<p class="card-brand">' + esc(p.brand) + '</p>' : '') +
        '<h3 class="card-name">' + esc(p.name) + '</h3>' +
        (p.note ? '<p class="card-note">' + esc(p.note) + '</p>' : '') +
        variantsHtml(p, sel) +
        '<div class="card-foot">' +
          '<div><div class="price">' + priceText(p, v) + '</div><div class="code">Арт. ' + esc(v.code) + '</div></div>' +
          '<button type="button" class="add" data-pid="' + esc(p.id) + '" aria-label="В корзину: ' + esc(label(p, v)) + '">В корзину</button>' +
        '</div>' +
      '</div></article>';
  }

  // поиск: каждое слово должно найтись в названии товара или в одном и том же его варианте
  // (иначе «iphone 15 pro max» находил бы чехол, где есть только «15 Pro» и «17 Pro Max»);
  // артикул совпадает только целиком: «pr-154» или «154», но не «15»
  function inVariant(v, w) { return v._s.indexOf(w) !== -1 || v._c === w || v._c === 'pr-' + w; }
  function matchVariant(p, words) {
    var best = -1, bestScore = -1;
    p.v.forEach(function (v, i) {
      var score = 0;
      for (var k = 0; k < words.length; k++) {
        if (inVariant(v, words[k])) score++;
        else if (p._s.indexOf(words[k]) === -1) return;
      }
      if (score > bestScore) { best = i; bestScore = score; }
    });
    return { i: best, score: bestScore };
  }

  function renderGrid() {
    var words = norm(state.q).split(/\s+/).filter(Boolean);
    var list = PRODUCTS.filter(function (p) {
      if (state.cat !== 'all' && p.cat !== state.cat) return false;
      if (!words.length) return true;
      var m = matchVariant(p, words);
      if (m.i < 0) return false;
      // сразу показываем совпавший вариант (например, нужную модель iPhone)
      if (m.score > 0) chosen[p.id] = m.i;
      return true;
    });
    $('grid').innerHTML = list.map(cardHtml).join('');
    $('gridEmpty').hidden = list.length > 0;
  }

  // смена варианта: картинка, артикул и цена меняются на месте, без перерисовки всей сетки
  function choose(p, i) {
    var card = $('grid').querySelector('.card[data-pid="' + CSS.escape(p.id) + '"]');
    if (!card || !p.v[i]) return;
    chosen[p.id] = i;
    var v = p.v[i], img = card.querySelector('.card-img img');
    if (img.getAttribute('src') !== imgOf(v)) {
      img.classList.add('swap');
      var next = new Image();
      next.onload = next.onerror = function () { img.src = next.src; img.classList.remove('swap'); };
      next.src = imgOf(v);
    }
    img.alt = label(p, v);
    card.querySelector('.code').textContent = 'Арт. ' + v.code;
    card.querySelector('.price').textContent = priceText(p, v);
    card.querySelector('.add').setAttribute('aria-label', 'В корзину: ' + label(p, v));
    card.querySelectorAll('.vchip').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.i === i); });
  }

  $('filters').addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    state.cat = b.dataset.cat;
    this.querySelectorAll('.chip').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    renderGrid();
  });
  var searchTimer;
  $('search').addEventListener('input', function () {
    var q = this.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { state.q = q; renderGrid(); }, 120);
  });
  $('resetSearch').addEventListener('click', function () {
    $('search').value = '';
    state.q = ''; state.cat = 'all';
    renderChips(); renderGrid();
    $('search').focus();
  });
  $('grid').addEventListener('click', function (e) {
    var b = e.target.closest('.vchip');
    if (b) { choose(BY_ID[b.dataset.pid], +b.dataset.i); return; }
    var add = e.target.closest('.add');
    var p = add && BY_ID[add.dataset.pid];
    if (!p) return;
    var v = p.v[chosen[p.id] || 0];
    setQty(v.code, (cart[v.code] || 0) + 1);
    toast(label(p, v) + ' — в корзине');
  });
  $('grid').addEventListener('change', function (e) {
    if (e.target.classList.contains('vselect')) choose(BY_ID[e.target.dataset.pid], +e.target.value);
  });

  renderChips();
  renderGrid();

  // ---------- ВИТРИНА ----------
  // Товары витрины по id из products.js: [id, подпись-метка]. Порядок = порядок на сайте.
  var SHOWCASE = [
    ['max-headphones', 'Наушники'], ['greenlion-active12', 'Часы'], ['knit-case', 'Чехлы'],
    ['awei-t230', 'Наушники'], ['hoco-dy12', 'Часы'], ['kzdoo-airskin', 'Чехлы'],
    ['momax-clip', 'Наушники'], ['gs-wear', 'Часы'], ['greenlion-delgado', 'Чехлы']
  ];
  // цена витрины: самая низкая из вариантов, «от», если у вариантов цены разные
  function showPrice(p) {
    var ps = p.v.map(function (v) { return priceOf(p, v); }).filter(function (x) { return x != null; });
    if (!ps.length) return 'По запросу';
    var min = Math.min.apply(null, ps);
    var from = ps.some(function (x) { return x !== min; }) || p.v.some(function (v) { return fromOf(p, v); });
    return (from ? 'от ' : '') + money(min);
  }
  function variantsWord(p) {
    var n = p.v.length, m10 = n % 10, m100 = n % 100;
    var f = m10 === 1 && m100 !== 11 ? 0 : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? 1 : 2;
    return n + ' ' + (p.cat === 'Чехлы и стёкла' ? ['модель телефона', 'модели телефонов', 'моделей телефонов'] : ['вариант', 'варианта', 'вариантов'])[f];
  }
  // витрина есть только на главной (на preview/ её нет)
  if ($('showTrack')) {
    var showItems = SHOWCASE.filter(function (s) { return BY_ID[s[0]]; });
    $('showTrack').innerHTML = showItems.map(function (s) {
      var p = BY_ID[s[0]], v = p.v[0], one = p.v.length === 1;
      return '<article class="show-card">' +
        '<span class="show-tag">' + esc(s[1]) + '</span>' +
        '<div class="show-img"><img src="' + esc(imgOf(v)) + '" alt="' + esc(label(p, v)) + '" width="900" height="900" loading="lazy" decoding="async"></div>' +
        (p.brand ? '<p class="show-brand">' + esc(p.brand) + '</p>' : '') +
        '<h3 class="show-name">' + esc(p.name) + '</h3>' +
        '<p class="show-sub">' + (one ? esc(p.note || '\u00a0') : variantsWord(p)) + '</p>' +
        '<div class="show-foot"><span class="show-price">' + showPrice(p) + '</span>' +
        '<button type="button" class="show-btn" data-pid="' + esc(p.id) + '">' + (one ? 'В корзину' : 'Выбрать') + '</button></div>' +
        '</article>';
    }).join('');
    if (!showItems.length) $('showcase').hidden = true;

    $('showTrack').addEventListener('click', function (e) {
      var b = e.target.closest('.show-btn');
      var p = b && BY_ID[b.dataset.pid];
      if (!p) return;
      if (p.v.length === 1) {
        setQty(p.v[0].code, (cart[p.v[0].code] || 0) + 1);
        toast(label(p, p.v[0]) + ' — в корзине');
        return;
      }
      // несколько вариантов — открываем товар в каталоге, чтобы выбрать цвет или модель
      $('search').value = ''; state.q = ''; state.cat = p.cat;
      renderChips(); renderGrid();
      var card = $('grid').querySelector('.card[data-pid="' + CSS.escape(p.id) + '"]');
      if (!card) return;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
      var first = card.querySelector('.vchip, .vselect');
      if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 400);
    });
    document.querySelectorAll('.show-arrow').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = $('showTrack'), c = t.querySelector('.show-card');
        t.scrollBy({ left: +b.dataset.dir * (c ? c.offsetWidth + 16 : 300) * 2, behavior: 'smooth' });
      });
    });
  }

  // ---------- КОРЗИНА ----------
  // Хранится в браузере покупателя (localStorage): { артикул варианта: количество }
  var CART_KEY = 'prisma-cart';
  var cart = (function () {
    try {
      var c = JSON.parse(localStorage.getItem(CART_KEY));
      if (!c || typeof c !== 'object' || Array.isArray(c)) return {};
      Object.keys(c).forEach(function (code) {   // товары, которых больше нет в каталоге, отбрасываются
        var q = Math.floor(c[code]);
        if (BY_CODE[code] && q > 0) c[code] = Math.min(q, 99); else delete c[code];
      });
      return c;
    } catch (e) { return {}; }
  })();
  var tg = TELEGRAM.trim().replace(/^@/, '');
  var tgReady = /^[A-Za-z0-9_]{5,32}$/.test(tg);

  function cartLines() {
    return Object.keys(cart).map(function (code) { var r = BY_CODE[code]; return { p: r.p, v: r.v, q: cart[code] }; });
  }
  function lineSum(l) { var pr = priceOf(l.p, l.v); return pr == null ? null : pr * l.q; }
  function sumText(l) { var s = lineSum(l); return s == null ? 'по запросу' : (fromOf(l.p, l.v) ? 'от ' : '') + money(s); }
  // итог по товарам с ценой; «от», если среди них есть минимальные цены; «+ по запросу», если у части товаров цены нет
  function cartTotal(ls) {
    var t = { sum: 0, known: 0, unknown: 0, from: false };
    ls.forEach(function (l) {
      var s = lineSum(l);
      if (s == null) { t.unknown++; return; }
      t.known++; t.sum += s;
      if (fromOf(l.p, l.v)) t.from = true;
    });
    return t;
  }
  function totalText(t) {
    return t.known ? (t.from ? 'от ' : '') + money(t.sum) + (t.unknown ? ' + по запросу' : '') : 'по запросу';
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* приватный режим — корзина живёт до перезагрузки */ }
    renderCart();
  }
  function setQty(code, q) {
    if (q > 0) cart[code] = Math.min(q, 99); else delete cart[code];
    saveCart();
  }

  function renderCart() {
    var ls = cartLines();
    var n = ls.reduce(function (s, l) { return s + l.q; }, 0);
    $('cartCount').textContent = n;
    $('cartCount').classList.toggle('zero', n === 0);
    $('cartEmpty').hidden = ls.length > 0;
    $('cartList').hidden = $('cartFoot').hidden = ls.length === 0;
    $('cartList').innerHTML = ls.map(function (l) {
      var code = esc(l.v.code), name = esc(label(l.p, l.v));
      return '<li class="cart-line">' +
        '<span class="cart-thumb"><img src="' + esc(imgOf(l.v)) + '" alt="" width="72" height="72"></span>' +
        '<div><div class="cart-meta">' + (l.p.brand ? esc(l.p.brand) + ' · ' : '') + 'Арт. ' + code + '</div>' +
          '<div class="cart-name">' + esc(l.p.name) + '</div>' +
          (l.v.name ? '<div class="cart-var">' + esc(l.v.name) + '</div>' : '') + '</div>' +
        '<button type="button" class="cart-del" data-act="del" data-code="' + code + '" aria-label="Удалить: ' + name + '">×</button>' +
        '<div class="cart-qty" role="group" aria-label="Количество: ' + name + '">' +
          '<button type="button" data-act="dec" data-code="' + code + '" aria-label="Меньше">−</button>' +
          '<span>' + l.q + '</span>' +
          '<button type="button" data-act="inc" data-code="' + code + '" aria-label="Больше">+</button></div>' +
        '<div class="cart-sum">' + sumText(l) + '</div>' +
        '</li>';
    }).join('');
    $('cartTotal').textContent = totalText(cartTotal(ls));
    updateOrderLink();
  }

  // открытие / закрытие
  var drawer = $('cart'), overlay = $('cartOverlay'), opener = $('cartOpen');
  function openCart() {
    drawer.classList.add('open'); overlay.classList.add('open');
    opener.setAttribute('aria-expanded', 'true');
    document.documentElement.style.overflow = 'hidden';
    $('cartClose').focus();
  }
  function closeCart() {
    if (!drawer.classList.contains('open')) return;
    drawer.classList.remove('open'); overlay.classList.remove('open');
    opener.setAttribute('aria-expanded', 'false');
    document.documentElement.style.overflow = '';
    opener.focus();
  }
  opener.addEventListener('click', openCart);
  $('cartClose').addEventListener('click', closeCart);
  overlay.addEventListener('click', closeCart);
  $('cartToCatalog').addEventListener('click', closeCart);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCart(); });
  drawer.addEventListener('keydown', function (e) {   // Tab не уходит за пределы открытой корзины
    if (e.key !== 'Tab') return;
    var f = [].filter.call(drawer.querySelectorAll('button, a[href], textarea'), function (el) { return !el.disabled && el.offsetParent !== null; });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  var toastTimer;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  // +, −, удалить
  $('cartList').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-act]');
    if (!b) return;
    var code = b.dataset.code, act = b.dataset.act, q = cart[code] || 0;
    setQty(code, act === 'inc' ? q + 1 : act === 'dec' ? q - 1 : 0);
    // список перерисован — возвращаем фокус на ту же кнопку (или на «Закрыть», если строки больше нет)
    var again = $('cartList').querySelector('button[data-act="' + act + '"][data-code="' + CSS.escape(code) + '"]');
    (again || $('cartClose')).focus();
  });
  $('cartClear').addEventListener('click', function () {
    cart = {};
    saveCart();
    $('cartClose').focus();
  });

  // заказ в Telegram: открывается чат магазина с готовым текстом заказа
  function orderText() {
    var ls = cartLines();
    var out = ['Здравствуйте! Хочу оформить заказ на сайте PRISMA:', ''];
    ls.forEach(function (l, i) {
      out.push((i + 1) + '. ' + label(l.p, l.v) + ' (арт. ' + l.v.code + ') × ' + l.q + (lineSum(l) == null ? '' : ' — ' + sumText(l)));
    });
    var t = cartTotal(ls);
    out.push('');
    if (t.known) out.push('Итого: ' + totalText(t));
    if (t.unknown) out.push(t.known ? 'Подскажите, пожалуйста, цену остальных товаров и наличие.' : 'Подскажите, пожалуйста, цену и наличие.');
    var note = $('cartNote').value.trim();
    if (note) out.push('Комментарий: ' + note);
    return out.join('\n');
  }
  // «Оформить» — обычная ссылка с актуальным текстом заказа: браузер открывает её сам,
  // поэтому её не блокируют ни защита от всплывающих окон, ни встроенные браузеры приложений
  function updateOrderLink() {
    if (tgReady) $('cartOrder').href = 'https://t.me/' + tg + '?text=' + encodeURIComponent(orderText());
  }
  if (!tgReady) {
    $('cartOrder').setAttribute('aria-disabled', 'true');
    $('cartHint').textContent = 'Контакт для заказов ещё не указан';
  }
  $('cartNote').addEventListener('input', updateOrderLink);
  $('cartOrder').addEventListener('click', function () {
    if (!tgReady) return;
    // копия текста в буфер — на случай, если приложение Telegram не подставит его само
    try {
      navigator.clipboard.writeText(orderText()).then(function () {
        $('cartHint').textContent = 'Текст заказа скопирован — если чат открылся пустым, просто вставьте его.';
      }, function () {});
    } catch (e) { /* буфер обмена недоступен — ссылка всё равно откроется */ }
  });
  // ссылки «Написать в Telegram» на странице
  if (tgReady) document.querySelectorAll('[data-tg]').forEach(function (a) {
    a.href = 'https://t.me/' + tg;
    a.target = '_blank';
    a.rel = 'noopener';
  });
  renderCart();
})();
