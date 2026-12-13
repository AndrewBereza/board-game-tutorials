/* Сідай і грай: маршрутизація, сторінки та рушій «ведучого».
 *
 * Сценарій гри — це функція-генератор game.guide(ctx). Вона по одному
 * видає (yield) кроки, а у відповідь отримує номер обраного варіанта.
 * Щоб повернутись назад чи відновити партію після перезавантаження,
 * рушій просто програє сценарій наново зі збереженими відповідями.
 */
(function () {
  'use strict';

  var SG = window.SG;
  var app = document.getElementById('app');
  var PAWN_COLORS = ['#d8412f', '#2463c9', '#e9a400', '#7a3fb8', '#1f2a2e', '#2f9e5b', '#e07a1f', '#2f8fa8'];
  var STORE_PREFIX = 'sidai-i-hrai:';

  /* ---------- дрібні помічники ---------- */

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // **жирний** — єдина розмітка в текстах сценаріїв
  function rich(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }

  function paras(t) {
    if (!t) return '';
    return (Array.isArray(t) ? t : [t]).map(function (p) {
      return '<p>' + rich(p) + '</p>';
    }).join('');
  }

  function pawn(color) {
    return '<svg class="pawn" viewBox="0 0 24 28" aria-hidden="true" style="color:' + esc(color) + '">' +
      '<circle cx="12" cy="7.5" r="5.5" fill="currentColor"/>' +
      '<path d="M3.5 26.5c0-8 3.2-12.5 8.5-12.5s8.5 4.5 8.5 12.5z" fill="currentColor"/></svg>';
  }

  function plural(n, one, few, many) {
    var d = n % 10, h = n % 100;
    if (d === 1 && h !== 11) return one;
    if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return few;
    return many;
  }

  function token(game, key, count) {
    var t = (game.tokens || {})[key] || { label: key, color: '#888' };
    return '<span class="tok" style="--c:' + esc(t.color) + '">' +
      (count > 1 ? '<b>' + count + '×</b> ' : '') + esc(t.label) + '</span>';
  }

  function recipes(game, list) {
    if (!list || !list.length) return '';
    return '<div class="recipes">' + list.map(function (r) {
      return '<div class="recipe">' +
        '<div class="recipe-name">' + rich(r.name) + '</div>' +
        '<div class="recipe-cost">' + (r.cost || []).map(function (c) {
          return token(game, c[0], c[1]);
        }).join('') + (r.costText ? '<span class="recipe-text">' + rich(r.costText) + '</span>' : '') + '</div>' +
        (r.note ? '<div class="recipe-note">' + rich(r.note) + '</div>' : '') +
        '</div>';
    }).join('') + '</div>';
  }

  function playersLabel(game) {
    var a = game.players[0], b = game.players[1];
    return a === b ? a + ' ' + plural(a, 'гравець', 'гравці', 'гравців') : a + '–' + b + ' гравців';
  }

  function weightPips(n) {
    var out = '';
    for (var i = 1; i <= 5; i++) out += '<i class="' + (i <= n ? 'on' : '') + '"></i>';
    return '<span class="pips" aria-hidden="true">' + out + '</span>';
  }

  /* ---------- збереження партії ---------- */

  var memory = {};

  function loadSession(id) {
    if (memory[id] !== undefined) return memory[id];
    var s = null;
    try {
      s = JSON.parse(localStorage.getItem(STORE_PREFIX + id));
    } catch (e) { s = null; }
    if (!s || !Array.isArray(s.players) || !Array.isArray(s.answers)) s = null;
    memory[id] = s;
    return s;
  }

  function saveSession(id, s) {
    memory[id] = s;
    try {
      if (s) localStorage.setItem(STORE_PREFIX + id, JSON.stringify(s));
      else localStorage.removeItem(STORE_PREFIX + id);
    } catch (e) { /* сховище недоступне: партія живе, доки відкрита сторінка */ }
  }

  /* ---------- рушій ведучого ---------- */

  function makeCtx(names) {
    var players = names.map(function (name, i) {
      return { name: name, color: PAWN_COLORS[i % PAWN_COLORS.length], i: i };
    });
    return { players: players, n: players.length };
  }

  function replay(game, sess) {
    var it = game.guide(makeCtx(sess.players));
    var r = it.next();
    for (var k = 0; k < sess.answers.length; k++) {
      if (r.done) { sess.answers.length = k; break; }
      var step = r.value || {};
      var max = step.choices ? step.choices.length - 1 : 0;
      if (sess.answers[k] > max) throw new Error('збережена відповідь не пасує до сценарію');
      r = it.next(sess.answers[k]);
    }
    return { step: r.value || {}, done: !!r.done, no: sess.answers.length + 1 };
  }

  function safeReplay(game, sess) {
    try {
      return replay(game, sess);
    } catch (e) {
      sess.answers = [];
      saveSession(game.id, sess);
      return replay(game, sess);
    }
  }

  // ведучий може вміти менше складів, ніж сама гра (наприклад, без соло-режиму)
  function guideRange(game) {
    return game.guidePlayers || game.players;
  }

  function stepsBeforeFirstTurn(game) {
    var names = [];
    for (var i = 0; i < guideRange(game)[0]; i++) names.push('Гравець ' + (i + 1));
    try {
      var it = game.guide(makeCtx(names));
      var r = it.next(), count = 0;
      while (!r.done && count < 200) {
        if (game.setupChapters.indexOf(r.value.chapter) === -1) break;
        count++;
        r = it.next(0);
      }
      return count;
    } catch (e) { return 0; }
  }

  /* ---------- сторінка: головна ---------- */

  // на головній ігри йдуть за алфавітом: цифри, латинка, потім українська абетка
  function byTitle(games) {
    return games.slice().sort(function (a, b) { return a.title.localeCompare(b.title, 'uk'); });
  }
  function gameBox(game) {
    var steps = stepsBeforeFirstTurn(game);
    return '<a class="box" href="#' + game.id + '" data-name="' + esc((game.title + ' ' + game.original).toLowerCase()) + '" style="--tint:' + esc(game.tint) + '">' +
      '<span class="box-spine" aria-hidden="true"></span>' +
      '<span class="box-main">' +
      (game.cover ? '<span class="box-cover">' + SG.cover(game.cover) + '</span>' : '') +
      '<span class="box-row">' +
      '<span class="box-body">' +
        '<span class="box-original">' + esc(game.original) + '</span>' +
        '<span class="box-title">' + esc(game.title) + '</span>' +
        '<span class="box-blurb">' + esc(game.blurb) + '</span>' +
        '<span class="box-meta">' +
          '<span>' + playersLabel(game) + '</span>' +
          '<span>' + esc(game.time) + '</span>' +
          '<span class="box-weight">' + weightPips(game.weight) + esc(game.weightLabel) + '</span>' +
        '</span>' +
        (steps ? '<span class="box-steps">' + steps + ' ' + plural(steps, 'крок', 'кроки', 'кроків') + ' до першого ходу</span>' : '') +
      '</span>' +
      '<span class="box-go" aria-hidden="true">→</span>' +
      '</span></span>' +
      '</a>';
  }

  var searchQuery = '';

  function applySearch() {
    var q = searchQuery.trim().toLowerCase(), shown = 0;
    var boxes = app.querySelectorAll('.box');
    for (var i = 0; i < boxes.length; i++) {
      var ok = !q || boxes[i].getAttribute('data-name').indexOf(q) !== -1;
      boxes[i].hidden = !ok;
      if (ok) shown++;
    }
    var empty = app.querySelector('.search-empty');
    if (empty) empty.hidden = shown > 0;
  }

  function viewHome() {
    document.title = 'Сідай і грай: правила настільних ігор покроково, без читання книги правил';
    app.innerHTML =
      '<div class="page">' +
      '<header class="top"><span class="brand">' + pawn('#ffc93c') + 'Сідай і грай</span></header>' +
      '<section class="hero">' +
        '<div class="hero-text">' +
          '<h1>Правила читати не треба. <em>Сідайте й грайте.</em></h1>' +
          '<p class="lead">Розкладіть коробку на столі та відкрийте цю сторінку. Ведучий каже, що робити просто зараз: одна дія на екрані, а правило з’являється тоді, коли воно знадобилось.</p>' +
          '<a class="btn btn-main" href="#games">Обрати гру</a>' +
        '</div>' +
        '<div class="hero-demo" aria-hidden="true">' +
          '<div class="demo-card demo-back"><span class="scard-no">Крок 8</span><div class="demo-h">Друге поселення і дорога</div></div>' +
          '<div class="demo-card demo-front">' +
            '<div class="scard-top"><span class="scard-no">Крок 9</span><span class="who">' + pawn(PAWN_COLORS[0]) + 'Ходить Оля</span></div>' +
            '<div class="demo-h">Кинь два кубики</div>' +
            '<p>Що випало? Від цього залежить, що буде далі.</p>' +
            '<div class="demo-choices"><span>Випало 7</span><span>Будь-яке інше число</span></div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="section" id="games">' +
        '<h2>Яка гра лежить перед вами?</h2>' +
        '<label class="search" for="game-search"><span class="search-label">Пошук серед ' + SG.games.length + ' ' + plural(SG.games.length, 'гри', 'ігор', 'ігор') + '</span>' +
        '<input id="game-search" type="search" autocomplete="off" placeholder="Назва українською або англійською" value="' + esc(searchQuery) + '"></label>' +
        '<div class="boxes">' + byTitle(SG.games).map(gameBox).join('') + '</div>' +
        '<p class="search-empty" hidden>Такої гри тут поки немає. <a href="' + esc(ASK_HREF) + '">Попросити додати</a></p>' +
      '</section>' +
      '<section class="section">' +
        '<h2>Як це працює</h2>' +
        '<ol class="how">' +
          '<li><b>Оберіть гру</b><span>Ту, що вже стоїть на столі. Книгу правил можна не відкривати.</span></li>' +
          '<li><b>Скажіть, скільки вас</b><span>Впишіть імена, і ведучий сам стежитиме, чий зараз хід.</span></li>' +
          '<li><b>Робіть те, що на картці</b><span>Зробили, натиснули «Далі». Потрібне правило ведучий пояснить саме в ту мить, коли воно стане у пригоді.</span></li>' +
        '</ol>' +
      '</section>' +
      footer() +
      '</div>';
    applySearch();
  }

  // лист із проханням додати гру: відкриває поштову програму з готовою темою
  var ASK_HREF = 'mailto:andrew1.bereza@gmail.com' +
    '?subject=' + encodeURIComponent('Додайте гру на «Сідай і грай»') +
    '&body=' + encodeURIComponent('Яку гру додати:\n\nЧому саме її (за бажанням):\n');

  function footer() {
    return '<footer class="foot">' +
      '<p class="foot-ask">Не знайшли своєї гри? <a href="' + esc(ASK_HREF) + '">Напишіть, яку додати</a></p>' +
      '<p class="foot-ask"><a href="igry/">Усі ігри списком</a></p>' +
      '<p>Неофіційний посібник від гравців для гравців. Назви ігор належать їхнім видавцям, правила переказано своїми словами. У спірній ситуації останнє слово за книгою правил із коробки.</p>' +
      '</footer>';
  }

  /* ---------- сторінка: гра ---------- */

  // «Що є що в коробці»: як розпізнати компоненти, які згадує ведучий
  function partsOf(game) { return (SG.parts || {})[game.id] || []; }
  function partsRows(game) {
    return '<dl class="rows parts">' + partsOf(game).map(function (r) {
      return '<div><dt>' + rich(r[0].charAt(0).toUpperCase() + r[0].slice(1)) + '</dt><dd>' + rich(r[1]) + '</dd></div>';
    }).join('') + '</dl>';
  }

  function sheetHtml(game, withParts) {
    var parts = withParts && partsOf(game).length
      ? '<section class="sheet-sec sheet-parts" id="sheet-parts"><h3>Що є що в коробці</h3>' + partsRows(game) + '</section>' : '';
    return parts + game.sheet.map(function (sec) {
      var body = '';
      if (sec.rows) {
        body += '<dl class="rows">' + sec.rows.map(function (r) {
          return '<div><dt>' + rich(r[0]) + '</dt><dd>' + rich(r[1]) + '</dd></div>';
        }).join('') + '</dl>';
      }
      if (sec.recipes) body += recipes(game, sec.recipes);
      if (sec.list) {
        body += '<ul class="plain">' + sec.list.map(function (x) {
          return '<li>' + rich(x) + '</li>';
        }).join('') + '</ul>';
      }
      return '<section class="sheet-sec"><h3>' + esc(sec.title) + '</h3>' + body + '</section>';
    }).join('');
  }

  function viewGame(game) {
    document.title = game.title + ' · Сідай і грай';
    var sess = loadSession(game.id);
    var cta;
    if (sess) {
      var st = safeReplay(game, sess);
      cta = '<a class="btn btn-main" href="#' + game.id + '-guide">Продовжити з кроку ' + st.no + '</a>' +
        '<button class="btn btn-ghost" data-act="restart" type="button">Почати нову партію</button>';
    } else {
      cta = '<a class="btn btn-main" href="#' + game.id + '-guide">Веди мене за руку</a>';
    }
    app.innerHTML =
      '<div class="page" style="--tint:' + esc(game.tint) + '">' +
      '<header class="top"><a class="brand" href="#">' + pawn('#ffc93c') + 'Сідай і грай</a></header>' +
      '<section class="ghead">' +
        '<div class="ghead-text">' +
        '<a class="crumb" href="#games">← Усі ігри</a>' +
        '<p class="ghead-original">' + esc(game.original) + '</p>' +
        '<h1>' + esc(game.title) + '</h1>' +
        '<p class="lead">' + esc(game.blurb) + '</p>' +
        '<p class="chips">' +
          '<span>' + playersLabel(game) + '</span>' +
          '<span>' + esc(game.time) + '</span>' +
          '<span>' + esc(game.age) + '</span>' +
          '<span>' + weightPips(game.weight) + 'складність: ' + esc(game.weightLabel) + '</span>' +
        '</p>' +
        '<div class="cta">' + cta + '</div>' +
        '<p class="cta-note">Дістаньте коробку. Ведучий проведе від розкладання компонентів до першого раунду і далі.</p>' +
        '</div>' +
        (game.cover ? '<div class="ghead-cover">' + SG.cover(game.cover) + '</div>' : '') +
      '</section>' +
      '<section class="panel">' +
        '<h2>Суть за хвилину</h2>' +
        '<div class="gist">' + game.gist.map(function (g) {
          return '<div><h3>' + esc(g.h) + '</h3><p>' + rich(g.t) + '</p></div>';
        }).join('') + '</div>' +
      '</section>' +
      (partsOf(game).length
        ? '<section class="panel" id="' + game.id + '-parts"><h2>Що є що в коробці</h2>' +
          '<p class="parts-note">Як упізнати компоненти, які називає ведучий.</p>' + partsRows(game) + '</section>'
        : '') +
      (game.gallery && game.gallery.length
        ? '<section class="panel"><h2>Наочно</h2><div class="gallery">' + game.gallery.map(SG.visual).join('') + '</div></section>'
        : '') +
      '<section class="panel" id="' + game.id + '-sheet">' +
        '<h2>Шпаргалка</h2>' +
        '<div class="sheet">' + sheetHtml(game) + '</div>' +
      '</section>' +
      '<section class="panel">' +
        '<h2>Де новачки помиляються</h2>' +
        '<ul class="pitfalls">' + game.pitfalls.map(function (p) {
          return '<li>' + rich(p) + '</li>';
        }).join('') + '</ul>' +
      '</section>' +
      footer() +
      '</div>';
  }

  /* ---------- сторінка: збір гравців ---------- */

  var lobby = {};

  function lobbyState(game) {
    if (!lobby[game.id]) {
      lobby[game.id] = { n: game.defaultPlayers || guideRange(game)[0], names: [] };
    }
    return lobby[game.id];
  }

  function readLobbyInputs(game) {
    var st = lobbyState(game);
    var inputs = app.querySelectorAll('.name-input');
    for (var i = 0; i < inputs.length; i++) st.names[i] = inputs[i].value;
  }

  function viewLobby(game) {
    document.title = game.title + ' · гравці';
    var st = lobbyState(game);
    var counts = '';
    var range = guideRange(game);
    for (var n = range[0]; n <= range[1]; n++) {
      counts += '<button type="button" class="seg' + (n === st.n ? ' on' : '') + '" data-act="count" data-n="' + n + '" aria-pressed="' + (n === st.n) + '">' + n + '</button>';
    }
    var names = '';
    for (var i = 0; i < st.n; i++) {
      names += '<label class="name-row" for="player-' + i + '">' + pawn(PAWN_COLORS[i]) +
        '<input class="name-input" id="player-' + i + '" type="text" maxlength="16" autocomplete="off" placeholder="Гравець ' + (i + 1) + '" value="' + esc(st.names[i] || '') + '"></label>';
    }
    app.innerHTML =
      '<div class="guide" style="--tint:' + esc(game.tint) + '">' +
      '<header class="gbar"><a class="gbar-exit" href="#' + game.id + '">← Назад</a>' +
        '<div class="gbar-mid"><span class="gbar-game">' + esc(game.title) + '</span></div><span></span></header>' +
      '<form class="scard lobby" data-form="lobby">' +
        '<div class="scard-top"><span class="scard-no">Перед початком</span></div>' +
        '<h1 tabindex="-1">Скільки вас за столом?</h1>' +
        '<div class="segs" role="group" aria-label="Кількість гравців">' + counts + '</div>' +
        (game.guideNote ? '<p class="lobby-hint">' + esc(game.guideNote) + '</p>' : '') +
        '<p class="lobby-hint">Впишіть імена по колу за годинниковою стрілкою, так, як сидите. Можна й не вписувати.</p>' +
        '<div class="names">' + names + '</div>' +
        '<button class="btn btn-main btn-wide" type="submit">Почати</button>' +
      '</form>' +
      '</div>';
  }

  /* ---------- сторінка: ведучий ---------- */

  var lastDir = 'fwd';

  function whoBadge(step) {
    if (!step.who) return '';
    if (step.who === 'all') return '<span class="who who-all">Усі разом</span>';
    return '<span class="who">' + pawn(step.who.color) + (step.whoLabel ? esc(step.whoLabel) + ' ' : 'Ходить ') + esc(step.who.name) + '</span>';
  }

  function viewGuide(game) {
    var sess = loadSession(game.id);
    if (!sess) return viewLobby(game);
    var st = safeReplay(game, sess);
    var step = st.step;
    document.title = game.title + ' · крок ' + st.no;

    var todo = '';
    if (step.todo && step.todo.length) {
      todo = '<ul class="todo">' + step.todo.map(function (t, i) {
        var id = 'todo-' + st.no + '-' + i;
        return '<li><input type="checkbox" id="' + id + '"><label for="' + id + '">' + rich(t) + '</label></li>';
      }).join('') + '</ul>';
    }

    var actions, single = false;
    if (st.done) {
      actions =
        '<button class="btn btn-main btn-wide" type="button" data-act="sheet">Відкрити шпаргалку</button>' +
        '<button class="btn btn-ghost btn-wide" type="button" data-act="restart-guide">Почати нову партію</button>' +
        '<a class="btn btn-ghost btn-wide" href="#">До списку ігор</a>';
    } else if (step.choices && step.choices.length) {
      actions = '<div class="choices">' + step.choices.map(function (c, i) {
        var o = typeof c === 'string' ? { label: c } : c;
        return '<button class="choice' + (o.quiet ? ' choice-quiet' : '') + '" type="button" data-act="answer" data-i="' + i + '">' +
          (o.pawn ? pawn(o.pawn) : '<span class="choice-key" aria-hidden="true">' + (i + 1) + '</span>') +
          '<span class="choice-label">' + rich(o.label) + (o.hint ? '<small>' + rich(o.hint) + '</small>' : '') + '</span>' +
          '<span class="choice-go" aria-hidden="true">→</span></button>';
      }).join('') + '</div>';
    } else {
      single = true;
      actions = '<div class="sticky-next">' +
        (st.no > 1 ? '<button class="back-sq" type="button" data-act="back" aria-label="Крок назад">←</button>' : '') +
        '<button class="btn btn-main btn-wide" type="button" data-act="answer" data-i="0">' +
        esc(step.nextLabel || (step.todo ? 'Готово, далі' : 'Далі')) + '</button></div>';
    }

    app.innerHTML =
      '<div class="guide" style="--tint:' + esc(game.tint) + '">' +
      '<header class="gbar">' +
        '<a class="gbar-exit" href="#' + game.id + '">← Вийти</a>' +
        '<div class="gbar-mid"><span class="gbar-game">' + esc(game.title) + '</span>' +
          (step.chapter ? '<span class="gbar-chapter">' + esc(step.chapter) + '</span>' : '') + '</div>' +
        '<button class="gbar-sheet" type="button" data-act="sheet">Шпаргалка</button>' +
      '</header>' +
      '<article class="scard' + (st.done ? ' scard-final' : '') + '" data-dir="' + lastDir + '">' +
        '<div class="scard-top"><span class="scard-no">' + (st.done ? 'Фініш' : 'Крок ' + st.no) + '</span>' + whoBadge(step) + '</div>' +
        '<h1 tabindex="-1">' + rich(step.title || '') + '</h1>' +
        '<div class="scard-body">' +
          paras(step.text) +
          (step.visual ? SG.visual(step.visual) : '') +
          todo +
          recipes(game, step.recipes) +
          (step.rule ? '<div class="note note-rule"><b>Правило</b>' + paras(step.rule) + '</div>' : '') +
          (step.tip ? '<div class="note note-tip"><b>Порада новачку</b>' + paras(step.tip) + '</div>' : '') +
          (partsOf(game).length && !st.done && (game.setupChapters || []).indexOf(step.chapter) >= 0
            ? '<button class="parts-link" type="button" data-act="parts">Не знаєте, який це компонент? Що є що в коробці</button>' : '') +
          (step.more ? '<details class="more"><summary>' + esc(step.more.label || 'Докладніше') + '</summary>' + paras(step.more.text) + '</details>' : '') +
        '</div>' +
      '</article>' +
      '<nav class="gactions" aria-label="Керування">' +
        actions +
        (st.no > 1 && !single ? '<button class="back" type="button" data-act="back">← Крок назад</button>' : '') +
      '</nav>' +
      '<dialog class="sheet-dialog" id="sheet-dialog" aria-label="Шпаргалка">' +
        '<div class="sheet-dialog-head"><h2>Шпаргалка: ' + esc(game.title) + '</h2>' +
        '<button type="button" class="dialog-close" data-act="sheet-close" aria-label="Закрити шпаргалку">Закрити</button></div>' +
        '<div class="sheet">' + sheetHtml(game, true) + '</div>' +
      '</dialog>' +
      '</div>';
  }

  /* ---------- маршрути ---------- */

  function route() {
    var hash = decodeURIComponent(location.hash.replace(/^#/, ''));
    var guide = /-guide$/.test(hash);
    var id = hash.replace(/-(guide|sheet)$/, '');
    var game = SG.find(id);
    return { hash: hash, game: game, guide: !!game && guide };
  }

  function render(opts) {
    var r = route();
    if (r.guide) viewGuide(r.game);
    else if (r.game) viewGame(r.game);
    else viewHome();

    if (opts && opts.keepScroll) return;
    var target = r.hash && !r.guide ? document.getElementById(r.hash) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
    if (r.guide) {
      var h = app.querySelector('.scard h1');
      if (h) h.focus({ preventScroll: true });
    }
  }

  /* ---------- події ---------- */

  function answer(i) {
    var r = route();
    if (!r.guide) return;
    var sess = loadSession(r.game.id);
    if (!sess) return;
    var st = safeReplay(r.game, sess);
    if (st.done) return;
    var max = st.step.choices ? st.step.choices.length - 1 : 0;
    if (i < 0 || i > max) return;
    sess.answers.push(i);
    saveSession(r.game.id, sess);
    lastDir = 'fwd';
    render();
  }

  function back() {
    var r = route();
    if (!r.guide) return;
    var sess = loadSession(r.game.id);
    if (!sess || !sess.answers.length) return;
    sess.answers.pop();
    saveSession(r.game.id, sess);
    lastDir = 'back';
    render();
  }

  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) {
      // клік по тлу діалогу закриває шпаргалку
      if (e.target.tagName === 'DIALOG') e.target.close();
      return;
    }
    var act = el.getAttribute('data-act');
    var r = route();
    if (act === 'answer') answer(Number(el.getAttribute('data-i')));
    else if (act === 'back') back();
    else if (act === 'sheet') {
      var d = document.getElementById('sheet-dialog');
      if (d && d.showModal) d.showModal();
      else if (r.game) location.hash = r.game.id + '-sheet';
    } else if (act === 'parts') {
      var pd = document.getElementById('sheet-dialog');
      if (pd) { pd.showModal(); pd.scrollTop = 0; var sh = pd.querySelector('.sheet'); if (sh) sh.scrollTop = 0; }
    } else if (act === 'sheet-close') {
      document.getElementById('sheet-dialog').close();
    } else if (act === 'count' && r.game) {
      readLobbyInputs(r.game);
      lobbyState(r.game).n = Number(el.getAttribute('data-n'));
      render({ keepScroll: true });
    } else if (act === 'restart' && r.game) {
      saveSession(r.game.id, null);
      location.hash = r.game.id + '-guide';
    } else if (act === 'restart-guide' && r.game) {
      saveSession(r.game.id, null);
      lastDir = 'fwd';
      render();
    }
  });

  app.addEventListener('input', function (e) {
    if (e.target.id !== 'game-search') return;
    searchQuery = e.target.value;
    applySearch();
  });

  app.addEventListener('submit', function (e) {
    e.preventDefault();
    var r = route();
    if (!r.game) return;
    readLobbyInputs(r.game);
    var st = lobbyState(r.game);
    var names = [];
    for (var i = 0; i < st.n; i++) {
      var name = (st.names[i] || '').trim();
      names.push(name || 'Гравець ' + (i + 1));
    }
    saveSession(r.game.id, { players: names, answers: [] });
    lastDir = 'fwd';
    render();
  });

  document.addEventListener('keydown', function (e) {
    var r = route();
    if (!r.guide || e.altKey || e.ctrlKey || e.metaKey) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'summary') return;
    var dialog = document.getElementById('sheet-dialog');
    if (dialog && dialog.open) return;
    var sess = loadSession(r.game.id);
    if (!sess) return;
    if (e.key === 'ArrowLeft') { back(); return; }
    var st = safeReplay(r.game, sess);
    if (st.done) return;
    if (st.step.choices) {
      var n = Number(e.key);
      if (n >= 1 && n <= st.step.choices.length) answer(n - 1);
    } else if (e.key === 'ArrowRight' || (e.key === 'Enter' && tag !== 'button' && tag !== 'a')) {
      answer(0);
    }
  });

  window.addEventListener('hashchange', function () {
    lastDir = 'fwd';
    render();
  });

  render();
})();
