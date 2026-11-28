(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var qa = function (s) { return Array.prototype.slice.call(d.querySelectorAll(s)); };
  var tb = d.getElementById('theme');
  function setTheme(t, save) {
    root.dataset.theme = t;
    if (tb) { tb.setAttribute('aria-pressed', String(t === 'dark')); tb.setAttribute('aria-label', t === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'); }
    if (save) { try { localStorage.setItem('theme', t); } catch (e) {} }
  }
  setTheme(root.dataset.theme || 'light', false);
  if (tb) tb.addEventListener('click', function () { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true); });
  var bg = d.getElementById('burger'), nav = d.getElementById('nav');
  if (bg && nav) bg.addEventListener('click', function () {
    var o = nav.classList.toggle('open');
    bg.setAttribute('aria-expanded', String(o)); bg.setAttribute('aria-label', o ? 'Закрыть меню' : 'Открыть меню');
  });
  // Изюминка: вывеска качается по нажатию
  var sg = d.getElementById('sign'), sbd = d.getElementById('signb');
  if (sg && sbd) sbd.addEventListener('click', function () { sg.classList.remove('swing'); void sg.offsetWidth; sg.classList.add('swing'); });
  // Бот-помощник. Сейчас отвечает по данным сайта (список KB ниже).
  // Чтобы подключить настоящую ИИ-модель, укажите адрес вашего сервера в BOT_API (см. README): ключ в браузер вставлять нельзя.
  var BOT_API = '';
  var FALL = 'Не нашёл точного ответа. Могу рассказать про адрес, цены, запись или время работы. Или позвоните: +375 33 668-82-24.';
  var KB = [
    [['где', 'адрес', 'находи', 'добрат', 'метро', 'остановк', 'улиц', 'проехат'], 'Мы на улице Чюрлёниса, 24, первый этаж. Остановка «Чюрлёниса» в 380 метрах, до метро «Малиновка» около километра (1,04 км по данным Яндекс Карт).'],
    [['врем', 'час', 'работ', 'до скольк', 'открыт', 'график', 'закрыва'], 'Запись предварительная, с 10:00 до 22:00 (так написано на плакате у двери). Дни недели уточняйте по телефону +375 33 668-82-24.'],
    [['запис', 'онлайн', 'qr', 'свободн', 'окошк'], 'Записаться можно по телефону +375 33 668-82-24, в Instagram @barber_alexander_minsk, онлайн через кнопку в карточке на Яндекс Картах или по QR-коду на двери. Свободное время подтвердит барбер.'],
    [['цен', 'сколько стоит', 'стоимост', 'прайс', 'руб'], 'Мужская стрижка 55 Br, детская стрижка 45 Br, моделирование бороды 45 Br. Актуальную цену подтвердит барбер.'],
    [['дет', 'ребен', 'сын', 'малыш', 'возраст'], 'Детская стрижка для ребят от 5 до 12 лет стоит 45 Br.'],
    [['бород', 'бритье', 'контур', 'распар'], 'Моделирование бороды стоит 45 Br: форма и контур бороды, распаривание, бритьё.'],
    [['фейд', 'градиент', 'ножниц', 'дизайн', 'мужск', 'стрижк'], 'Мужская стрижка стоит 55 Br: фейд (плавный переход от светлого к тёмному), стрижка ножницами, удлинённый дизайн.'],
    [['длит', 'долго', 'минут'], 'Длительность каждой услуги мы пока не знаем. Уточните при записи.'],
    [['оплат', 'карт', 'наличн'], 'Про способы оплаты в данных ничего нет. Уточните по телефону.'],
    [['телефон', 'позвон', 'номер', 'контакт', 'instagram', 'инстаграм', 'инст', 'связ'], 'Телефон: +375 33 668-82-24 (барбер Александр). Instagram: @barber_alexander_minsk.'],
    [['барбер', 'мастер', 'александр'], 'Принимает барбер Александр: +375 33 668-82-24.'],
    [['парк', 'вход', 'коляск', 'пандус'], 'Про парковку и доступность входа в данных ничего нет. Уточните по телефону.'],
    [['привет', 'здравств', 'добрый', 'хай'], 'Здравствуйте! Спросите про адрес, цены, запись или время работы.']
  ];
  var log = d.getElementById('log');
  if (log) {
    var form = d.getElementById('cform'), inp = d.getElementById('cin');
    var add = function (txt, who) { var m = d.createElement('div'); m.className = 'msg ' + who; m.textContent = txt; log.appendChild(m); log.scrollTop = log.scrollHeight; return m; };
    var norm = function (s) { return s.toLowerCase().replace(/ё/g, 'е'); };
    var local = function (q) {
      var t = norm(q), best = 0, ans = '';
      KB.forEach(function (e) { var sc = 0; e[0].forEach(function (k) { if (t.indexOf(norm(k)) > -1) sc++; }); if (sc > best) { best = sc; ans = e[1]; } });
      return ans || FALL;
    };
    var ask = function (q) {
      add(q, 'me');
      if (!BOT_API) { add(local(q), 'bot'); return; }
      var w = add('Печатает…', 'bot');
      fetch(BOT_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q, context: KB.map(function (e) { return e[1]; }).join('\n') }) })
        .then(function (r) { return r.json(); }).then(function (j) { w.textContent = j.answer || local(q); }).catch(function () { w.textContent = local(q); });
    };
    form.addEventListener('submit', function (e) { e.preventDefault(); var q = inp.value.trim(); if (!q) return; inp.value = ''; ask(q); });
    qa('.qk').forEach(function (b) { b.addEventListener('click', function () { ask(b.textContent); }); });
    add('Здравствуйте! Я помощник барбершопа. Спросите про адрес, цены, запись или время работы.', 'bot');
  }
  // Калькулятор визита. Время услуг (data-t, минуты) в карточке не указано: когда владелец заполнит все, время посчитается само.
  var calc = d.getElementById('calc');
  if (calc) {
    var rows = qa('.svc'), sel = {}, head = d.getElementById('chead'), body = d.getElementById('cbody'), sum = d.getElementById('csum'),
        list = d.getElementById('clist'), tot = d.getElementById('ctot'), tim = d.getElementById('ctime'), st = d.getElementById('cst');
    var ft = function (m) { var h = Math.floor(m / 60), r = m % 60; return (h ? h + ' ч ' : '') + (r || !h ? r + ' мин' : ''); };
    rows.forEach(function (li) { if (li.dataset.t) li.querySelector('.tm').textContent = 'около ' + ft(+li.dataset.t); });
    var by = function (nm) { return rows.filter(function (x) { return x.dataset.n === nm; })[0].dataset.p; };
    var draw = function () {
      var n = 0, p = 0, m = 0, all = true, names = [];
      rows.forEach(function (li) { if (sel[li.dataset.n]) { n++; p += +li.dataset.p; names.push(li.dataset.n); if (li.dataset.t) m += +li.dataset.t; else all = false; } });
      sum.textContent = n ? n + ' усл. · ' + p + ' Br' : 'ничего не выбрано';
      list.textContent = '';
      names.forEach(function (nm) { var li = d.createElement('li'), a = d.createElement('span'), b = d.createElement('b'); a.textContent = nm; b.textContent = by(nm) + ' Br'; li.appendChild(a); li.appendChild(b); list.appendChild(li); });
      tot.textContent = 'Итого: ' + p + ' Br';
      tim.textContent = n ? (all ? 'Примерное время: ' + ft(m) : 'Время — уточняйте при записи') : '';
    };
    var msg = function () {
      var a = [], p = 0; rows.forEach(function (li) { if (sel[li.dataset.n]) { a.push(li.dataset.n); p += +li.dataset.p; } });
      return a.length ? 'Здравствуйте! Хочу записаться на: ' + a.join(', ') + '. Примерная сумма ' + p + ' Br. Подскажите, пожалуйста, свободное время.' : '';
    };
    rows.forEach(function (li) { li.querySelector('.pick').addEventListener('click', function () {
      var k = li.dataset.n; sel[k] = !sel[k]; this.setAttribute('aria-pressed', String(!!sel[k])); draw();
    }); });
    head.addEventListener('click', function () { var o = body.hidden; body.hidden = !o; head.setAttribute('aria-expanded', String(o)); });
    d.getElementById('cclr').addEventListener('click', function () { sel = {}; qa('.pick').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); draw(); });
    var copy = function () {
      var t = msg(); if (!t) { st.textContent = 'Сначала отметьте услуги кнопкой «+».'; return false; }
      try { navigator.clipboard.writeText(t); } catch (e) {
        var x = d.createElement('textarea'); x.value = t; d.body.appendChild(x); x.select();
        try { d.execCommand('copy'); } catch (e2) {} d.body.removeChild(x);
      }
      st.textContent = 'Сообщение скопировано. Вставьте его в личные сообщения Instagram.'; return true;
    };
    d.getElementById('ccopy').addEventListener('click', copy);
    d.getElementById('ctg').addEventListener('click', function () { copy(); });
    draw();
  }
  // Появление и полоска прокрутки
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches, els = qa('.reveal');
  if (calm || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
    var p = d.getElementById('prog'), tick = false;
    var upd2 = function () { var h = root.scrollHeight - root.clientHeight; if (p) p.style.transform = 'scaleX(' + (h > 0 ? root.scrollTop / h : 0) + ')'; tick = false; };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd2); } }, { passive: true }); upd2();
  }
})();
