/* Схеми та обкладинки. Усі малюнки зібрані кодом із простих фігур SVG:
 * це власні схематичні зображення, а не арт із коробок.
 *
 * SG.visual('catan-spot')            -> <figure> зі схемою та підписом
 * SG.visual({ id: 'gh-spawn', n: 3 }) -> схема з параметрами
 * SG.cover('catan-cover')            -> лише <svg> для обкладинки
 */
(function () {
  'use strict';

  var SG = window.SG;
  var INK = 'currentColor';
  var CARD = '#fbf8f0';
  var RED = '#c23a26';
  var GREEN = '#2f7d4a';
  var FONT = "'Golos Text', system-ui, sans-serif";

  /* ---------- цеглинки ---------- */

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function f(n) { return Math.round(n * 10) / 10; }
  function el(tag, attrs, inner) {
    var s = '<' + tag;
    for (var k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) s += ' ' + k + '="' + attrs[k] + '"';
    return s + (inner === undefined ? '/>' : '>' + inner + '</' + tag + '>');
  }
  function svg(w, h, label, body) {
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" font-family="' + FONT + '">' + body + '</svg>';
  }
  function txt(x, y, s, o) {
    o = o || {};
    return el('text', {
      x: f(x), y: f(y), 'font-size': o.size || 12, 'text-anchor': o.anchor || 'middle',
      'font-weight': o.bold ? 700 : 400, fill: o.fill || INK, opacity: o.opacity
    }, esc(s));
  }
  function rect(x, y, w, h, o) {
    o = o || {};
    return el('rect', {
      x: f(x), y: f(y), width: f(w), height: f(h), rx: o.rx, fill: o.fill || 'none',
      'fill-opacity': o.fo, stroke: o.stroke, 'stroke-width': o.sw, 'stroke-dasharray': o.dash,
      'stroke-opacity': o.so, opacity: o.opacity
    });
  }
  function circ(cx, cy, r, o) {
    o = o || {};
    return el('circle', {
      cx: f(cx), cy: f(cy), r: r, fill: o.fill || 'none', 'fill-opacity': o.fo,
      stroke: o.stroke, 'stroke-width': o.sw, 'stroke-dasharray': o.dash, opacity: o.opacity
    });
  }
  function ell(cx, cy, rx, ry, o) {
    o = o || {};
    return el('ellipse', { cx: f(cx), cy: f(cy), rx: rx, ry: ry, fill: o.fill || 'none', stroke: o.stroke, 'stroke-width': o.sw, opacity: o.opacity });
  }
  function line(x1, y1, x2, y2, o) {
    o = o || {};
    return el('line', {
      x1: f(x1), y1: f(y1), x2: f(x2), y2: f(y2), stroke: o.stroke || INK,
      'stroke-width': o.sw || 1.5, 'stroke-linecap': 'round', 'stroke-dasharray': o.dash, opacity: o.opacity
    });
  }
  function poly(pts, o) {
    o = o || {};
    return el('polygon', {
      points: pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' '),
      fill: o.fill || 'none', 'fill-opacity': o.fo, stroke: o.stroke, 'stroke-width': o.sw,
      'stroke-linejoin': 'round', 'stroke-opacity': o.so, 'stroke-dasharray': o.dash, opacity: o.opacity
    });
  }
  function path(d, o) {
    o = o || {};
    return el('path', { d: d, fill: o.fill || 'none', stroke: o.stroke, 'stroke-width': o.sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: o.opacity });
  }
  function hexPts(cx, cy, r) {
    var pts = [];
    for (var k = 0; k < 6; k++) {
      var a = Math.PI / 180 * (60 * k - 90);
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return pts;
  }
  function hex(cx, cy, r, o) { return poly(hexPts(cx, cy, r), o); }
  function arrow(x1, y1, x2, y2, o) {
    o = o || {};
    var color = o.stroke || INK, a = Math.atan2(y2 - y1, x2 - x1), s = o.head || 7;
    var bx = x2 - s * Math.cos(a), by = y2 - s * Math.sin(a);
    var px = Math.sin(a) * s * 0.55, py = -Math.cos(a) * s * 0.55;
    return line(x1, y1, bx, by, { stroke: color, sw: o.sw || 1.8, dash: o.dash, opacity: o.opacity }) +
      poly([[x2, y2], [bx + px, by + py], [bx - px, by - py]], { fill: color, opacity: o.opacity });
  }
  // фішка гравця: (x, y) це центр основи
  function pawn(x, y, color, s) {
    s = s || 1;
    return el('g', { transform: 'translate(' + f(x - 12 * s) + ' ' + f(y - 27 * s) + ') scale(' + s + ')' },
      '<circle cx="12" cy="7.5" r="5.5" fill="' + color + '" stroke="' + CARD + '" stroke-width="1.2"/>' +
      '<path d="M3.5 26.5c0-8 3.2-12.5 8.5-12.5s8.5 4.5 8.5 12.5z" fill="' + color + '" stroke="' + CARD + '" stroke-width="1.2"/>');
  }
  function lead(x1, y1, x2, y2) { return line(x1, y1, x2, y2, { sw: 1, opacity: 0.55 }); }
  function num(n, x, y) {
    return circ(x, y, 9, { fill: CARD, stroke: INK, sw: 1.5 }) + txt(x, y + 4, n, { size: 11.5, bold: true });
  }
  function mark(ok, x, y) {
    var body = ok
      ? path('M' + f(x - 4) + ' ' + f(y) + ' l3 3.2 l5.2 -6', { stroke: '#fff', sw: 2 })
      : line(x - 3.4, y - 3.4, x + 3.4, y + 3.4, { stroke: '#fff', sw: 2 }) + line(x - 3.4, y + 3.4, x + 3.4, y - 3.4, { stroke: '#fff', sw: 2 });
    return circ(x, y, 9, { fill: ok ? GREEN : RED, stroke: CARD, sw: 1.5 }) + body;
  }

  // ланцюжок фаз зліва направо, за бажанням із петлею назад
  function flow(label, items, loopText) {
    var W = 340, n = items.length, gap = n > 3 ? 10 : 16;
    var bw = (W - 10 - (n - 1) * gap) / n, y = 10, bh = 54, out = '';
    var size = n > 3 ? 9.6 : 11.5;
    items.forEach(function (it, i) {
      var x = 5 + i * (bw + gap);
      out += rect(x, y, bw, bh, { rx: 10, fill: '#fff', stroke: INK, sw: 1.5 });
      out += txt(x + bw / 2, y + 24, it.t, { size: size, bold: true });
      out += txt(x + bw / 2, y + 41, it.s, { size: 10, opacity: 0.7 });
      if (i < n - 1) out += arrow(x + bw + 2, y + bh / 2, x + bw + gap - 1, y + bh / 2, { head: 6 });
    });
    var H = y + bh + 10;
    if (loopText) {
      var xl = 5 + (n - 1) * (bw + gap) + bw / 2, xf = 5 + bw / 2, yl = y + bh + 16;
      out += path('M' + f(xl) + ' ' + (y + bh) + ' V' + yl + ' H' + f(xf), { stroke: INK, sw: 1.5, opacity: 0.6 });
      out += arrow(xf, yl, xf, y + bh + 2, { head: 6, sw: 1.5, opacity: 0.6 });
      out += txt(W / 2, yl + 15, loopText, { size: 10.5, opacity: 0.7 });
      H = yl + 24;
    }
    return svg(W, H, label, out);
  }


  // фази стовпчиком: для ланцюжків, де в рядок слова не вміщаються
  function ladder(label, items, loopText) {
    var W = 340, bh = 32, gap = 9, x = 8, bw = loopText ? 292 : 324, out = '';
    items.forEach(function (it, i) {
      var y = 6 + i * (bh + gap);
      out += rect(x, y, bw, bh, { rx: 9, fill: '#fff', stroke: INK, sw: 1.5 });
      out += circ(x + 18, y + bh / 2, 10, { fill: INK }) + txt(x + 18, y + bh / 2 + 4, i + 1, { size: 11.5, bold: true, fill: CARD });
      out += txt(x + 36, y + 14, it.t, { anchor: 'start', size: 11.5, bold: true });
      out += txt(x + 36, y + 26, it.s, { anchor: 'start', size: 10, opacity: 0.7 });
      if (i < items.length - 1) out += arrow(x + 18, y + bh + 1, x + 18, y + bh + gap - 1, { head: 5, sw: 1.5 });
    });
    var H = 6 + items.length * (bh + gap);
    if (loopText) {
      var yTop = 6 + bh / 2, yBot = 6 + (items.length - 1) * (bh + gap) + bh / 2, xr = 311;
      out += path('M' + (x + bw) + ' ' + yBot + ' H' + xr + ' V' + yTop, { stroke: INK, sw: 1.5, opacity: 0.6 });
      out += arrow(xr, yTop, x + bw + 2, yTop, { head: 6, sw: 1.5, opacity: 0.6 });
      out += el('text', { x: 332, y: (yTop + yBot) / 2, 'font-size': 10.5, 'text-anchor': 'middle', fill: INK, opacity: 0.7, transform: 'rotate(90 332 ' + (yTop + yBot) / 2 + ')' }, esc(loopText));
    }
    return svg(W, H, label, out);
  }


  // кілька рівноправних варіантів поруч: «одне з»
  function options(label, items) {
    var W = 340, n = items.length, gap = 22, bw = (W - 10 - (n - 1) * gap) / n, y = 10, bh = 58, out = '';
    items.forEach(function (it, i) {
      var x = 5 + i * (bw + gap);
      out += rect(x, y, bw, bh, { rx: 10, fill: '#fff', stroke: INK, sw: 1.5 });
      out += txt(x + bw / 2, y + 23, it.t, { size: n > 3 ? 10 : 11, bold: true });
      out += txt(x + bw / 2, y + 38, it.s, { size: 9.5, opacity: 0.7 });
      if (it.s2) out += txt(x + bw / 2, y + 50, it.s2, { size: 9.5, opacity: 0.7 });
      if (i < n - 1) out += txt(x + bw + gap / 2, y + bh / 2 + 4, 'або', { size: 10, opacity: 0.6 });
    });
    return svg(W, y + bh + 10, label, out);
  }

  /* ---------- Колонізатори ---------- */

  var LAND = { forest: '#2f7d4a', hills: '#b5523b', pasture: '#8fbf4d', fields: '#e0a82e', mountains: '#6d7a86', desert: '#d9c79a' };
  var DOTS = { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 8: 5, 9: 4, 10: 3, 11: 2, 12: 1 };

  function numberDisc(cx, cy, n, r, withDots) {
    var hot = n === 6 || n === 8, out = circ(cx, cy, r, { fill: CARD, stroke: INK, sw: 1 });
    out += txt(cx, cy + (withDots ? 2 : 4), n, { size: r > 11 ? 13 : 11, bold: true, fill: hot ? RED : INK });
    if (withDots) {
      var d = DOTS[n], x0 = cx - (d - 1) * 2;
      for (var i = 0; i < d; i++) out += circ(x0 + i * 4, cy + 8, 1.2, { fill: hot ? RED : INK });
    }
    return out;
  }
  function house(x, y, color, stroke) {
    return poly([[x - 7, y + 6], [x - 7, y - 2], [x, y - 9], [x + 7, y - 2], [x + 7, y + 6]], { fill: color, stroke: stroke || CARD, sw: 1.8 });
  }
  function road(x1, y1, x2, y2, color) {
    var t = 0.18, ax = x1 + (x2 - x1) * t, ay = y1 + (y2 - y1) * t, bx = x2 - (x2 - x1) * t, by = y2 - (y2 - y1) * t;
    return line(ax, ay, bx, by, { stroke: CARD, sw: 9 }) + line(ax, ay, bx, by, { stroke: color, sw: 5.5 });
  }

  function catanCover() {
    var r = 30, w = 52, out = '';
    var rows = [
      { y: 33, x0: 82, cells: [['pasture', 11], ['forest', 9], ['mountains', 4], ['fields', 10]] },
      { y: 78, x0: 56, cells: [['hills', 5], ['forest', 6], ['fields', 8], ['hills', 3], ['pasture', 12]] },
      { y: 123, x0: 82, cells: [['mountains', 9], ['hills', 10], ['forest', 4], ['pasture', 5]] }
    ];
    rows.forEach(function (row) {
      row.cells.forEach(function (c, i) {
        var cx = row.x0 + i * w;
        out += hex(cx, row.y, r - 1, { fill: LAND[c[0]], stroke: CARD, sw: 2 });
        out += numberDisc(cx, row.y, c[1], 10, false);
      });
    });
    out += road(160, 48, 186, 63, '#d8412f') + house(160, 48, '#d8412f');
    out += road(108, 108, 134, 93, '#2463c9') + house(108, 108, '#2463c9');
    out += house(212, 108, '#e9a400');
    return svg(320, 156, 'Острів із шестикутників з числами, поселеннями й дорогами', out);
  }

  var SPOT = { A: [114, 72], B: [193.7, 72], C: [153.8, 141], r: 46 };

  function catanSpot() {
    var s = SPOT, out = '';
    out += hex(s.A[0], s.A[1], s.r - 1, { fill: LAND.forest, stroke: CARD, sw: 2 });
    out += hex(s.B[0], s.B[1], s.r - 1, { fill: LAND.hills, stroke: CARD, sw: 2 });
    out += hex(s.C[0], s.C[1], s.r - 1, { fill: LAND.fields, stroke: CARD, sw: 2 });
    out += numberDisc(s.A[0], s.A[1], 6, 14, true) + numberDisc(s.B[0], s.B[1], 9, 14, true) + numberDisc(s.C[0], s.C[1], 5, 14, true);
    out += road(153.8, 95, 153.8, 49, '#d8412f') + house(153.8, 95, '#d8412f');
    out += lead(159, 66, 252, 52) + txt(256, 50, 'дорога', { anchor: 'start', bold: true }) + txt(256, 64, 'на ребрі', { anchor: 'start', size: 10.5, opacity: 0.7 });
    out += lead(163, 97, 252, 110) + txt(256, 108, 'поселення', { anchor: 'start', bold: true }) + txt(256, 122, 'на перехресті', { anchor: 'start', size: 10.5, opacity: 0.7 });
    return {
      svg: svg(340, 192, 'Поселення на стику трьох гексів і дорога на ребрі між ними', out),
      caption: 'Поселення стоїть там, де сходяться гекси, і бере ресурси з кожного з них. Дорога лежить на ребрі.'
    };
  }

  function catanDistance() {
    var s = SPOT, out = '', soft = { fill: INK, fo: 0.07, stroke: INK, so: 0.35, sw: 1.2 };
    out += hex(s.A[0], s.A[1], s.r - 1, soft) + hex(s.B[0], s.B[1], s.r - 1, soft) + hex(s.C[0], s.C[1], s.r - 1, soft);
    out += house(153.8, 95, '#d8412f');
    [[153.8, 49], [114, 118], [193.7, 118]].forEach(function (p) { out += mark(false, p[0], p[1]); });
    [[114, 26], [193.7, 26], [74.2, 95], [233.5, 95], [114, 164], [193.7, 164]].forEach(function (p) { out += mark(true, p[0], p[1]); });
    out += mark(false, 262, 60) + txt(276, 64, 'не можна', { anchor: 'start' });
    out += mark(true, 262, 88) + txt(276, 92, 'можна', { anchor: 'start' });
    return {
      svg: svg(340, 192, 'Правило відстані: сусідні перехрестя заборонені, через одне дозволені', out),
      caption: 'Поруч із чужим чи своїм поселенням ставити не можна. Найближче дозволене перехрестя за два ребра.'
    };
  }

  function catanDots() {
    var ways = [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1], out = '', base = 112, unit = 13;
    out += line(12, base, 328, base, { sw: 1, opacity: 0.4 });
    ways.forEach(function (wv, i) {
      var n = i + 2, x = 18 + i * 28, h = wv * unit, hot = n === 6 || n === 8;
      if (n === 7) out += rect(x, base - h, 22, h, { rx: 3, stroke: INK, sw: 1.2, dash: '3 3', so: 0.6 });
      else out += rect(x, base - h, 22, h, { rx: 3, fill: hot ? RED : INK, fo: hot ? 1 : 0.55 });
      out += txt(x + 11, base + 16, n, { size: 12, bold: true, fill: hot ? RED : INK, opacity: n === 7 ? 0.6 : 1 });
      out += txt(x + 11, base - h - 5, wv, { size: 10, opacity: 0.65 });
    });
    out += txt(187, 14, '7: розбійник', { size: 10.5, opacity: 0.7 });
    return {
      svg: svg(340, 136, 'Скільки комбінацій двох кубиків дає кожну суму від 2 до 12', out),
      caption: 'Скільки з 36 комбінацій двох кубиків дає кожне число. 6 і 8 приносять ресурси найчастіше.'
    };
  }

  /* ---------- Крила ---------- */

  var HAB = { forest: '#4f8a4c', grass: '#d2b04c', wet: '#4f8fb8' };
  function egg(x, y) { return ell(x, y, 3.6, 4.8, { fill: '#cfe6ee', stroke: INK, sw: 0.8 }); }
  function birdCard(x, y, w, h, color) {
    return rect(x, y, w, h, { rx: 4, fill: CARD, stroke: INK, sw: 1 }) +
      ell(x + w / 2, y + h * 0.55, w * 0.26, h * 0.2, { fill: color }) +
      circ(x + w / 2 + w * 0.2, y + h * 0.36, h * 0.12, { fill: color });
  }

  function wingCover() {
    var out = '', rows = [['forest', 3], ['grass', 2], ['wet', 4]];
    rows.forEach(function (row, ri) {
      var y = 10 + ri * 46;
      out += rect(12, y, 296, 40, { rx: 9, fill: HAB[row[0]], fo: 0.85 });
      for (var i = 0; i < 5; i++) {
        var x = 22 + i * 57;
        if (i < row[1]) {
          out += birdCard(x, y + 5, 48, 30, ['#7a5a3a', '#b03060', '#3c3f46', '#c0563f'][(i + ri) % 4]);
          if ((i + ri) % 2 === 0) out += egg(x + 8, y + 12) + egg(x + 16, y + 12);
        } else {
          out += rect(x, y + 5, 48, 30, { rx: 4, stroke: CARD, sw: 1.2, dash: '4 3', so: 0.8 });
        }
      }
    });
    return svg(320, 150, 'Планшет із трьома рядами середовищ і птахами в них', out);
  }

  function wingMat() {
    var out = '', costs = ['без яєць', '1 яйце', '1 яйце', '2 яйця', '2 яйця'];
    var rows = [['forest', 'Ліс', 'їжа'], ['grass', 'Луки', 'яйця'], ['wet', 'Водойми', 'карти']];
    out += txt(8, 26, 'ціна колонки', { anchor: 'start', size: 10, opacity: 0.7 });
    costs.forEach(function (c, i) { out += txt(109 + i * 50, 26, c, { size: 10, bold: i > 0 }); });
    rows.forEach(function (row, ri) {
      var y = 36 + ri * 54;
      out += rect(6, y, 328, 48, { rx: 8, fill: HAB[row[0]], fo: 0.2 });
      out += rect(6, y, 6, 48, { rx: 3, fill: HAB[row[0]] });
      out += txt(20, y + 22, row[1], { anchor: 'start', bold: true }) + txt(20, y + 37, row[2], { anchor: 'start', size: 10.5, opacity: 0.7 });
      for (var i = 0; i < 5; i++) out += rect(87 + i * 50, y + 5, 44, 38, { rx: 4, stroke: INK, sw: 1, dash: '4 3', so: 0.45 });
    });
    // ліс: два птахи, кубик дії на першій вільній клітинці, стрілка активації ліворуч
    out += birdCard(87, 41, 44, 38, '#7a5a3a') + birdCard(137, 41, 44, 38, '#c0563f');
    out += rect(201, 46, 16, 16, { rx: 3, fill: '#2463c9', stroke: CARD, sw: 1.5 });
    out += arrow(196, 73, 92, 73, { stroke: '#2463c9', sw: 2.2 });
    // луки: один птах із яйцями
    out += birdCard(87, 95, 44, 38, '#b03060') + egg(96, 104) + egg(105, 104);
    return {
      svg: svg(340, 200, 'Планшет гравця: три ряди, п’ять колонок, ціна колонок у яйцях', out),
      caption: 'Птах іде в крайню ліву вільну клітинку свого ряду. Кубик дії стає на першу вільну клітинку й рухається ліворуч, активуючи птахів.'
    };
  }

  function wingCard() {
    var out = rect(110, 8, 130, 184, { rx: 10, fill: '#fff', stroke: INK, sw: 1.5 });
    out += circ(126, 26, 6, { fill: HAB.forest }) + circ(141, 26, 6, { fill: HAB.grass }) + circ(156, 26, 6, { fill: HAB.wet });
    out += circ(126, 46, 4.5, { fill: '#c0563f' }) + circ(138, 46, 4.5, { fill: '#c9a227' });
    out += rect(172, 20, 56, 5, { rx: 2, fill: INK, fo: 0.3 }) + rect(172, 30, 38, 4, { rx: 2, fill: INK, fo: 0.18 });
    out += rect(150, 56, 80, 68, { rx: 6, fill: INK, fo: 0.07 });
    out += ell(188, 96, 20, 13, { fill: INK, opacity: 0.3 }) + circ(204, 82, 8, { fill: INK, opacity: 0.3 }) + poly([[211, 80], [220, 83], [211, 86]], { fill: INK, opacity: 0.3 });
    out += circ(128, 74, 10, { fill: CARD, stroke: INK, sw: 1.2 }) + txt(128, 78.5, '5', { size: 12.5, bold: true });
    out += path('M119 99 a9 9 0 0 0 18 0 z', { fill: INK, opacity: 0.45 }) + egg(121, 117) + egg(130, 117) + egg(139, 117);
    out += rect(113, 138, 124, 51, { rx: 7, fill: '#a8743f', fo: 0.3 });
    out += txt(175, 153, 'КОЛИ АКТИВОВАНО', { size: 8.5, bold: true });
    out += rect(124, 161, 102, 4, { rx: 2, fill: INK, fo: 0.25 }) + rect(124, 171, 80, 4, { rx: 2, fill: INK, fo: 0.25 });
    out += lead(101, 26, 118, 26) + txt(98, 30, 'середовище', { anchor: 'end', size: 11 });
    out += lead(101, 48, 120, 47) + txt(98, 52, 'їжа', { anchor: 'end', size: 11 });
    out += lead(101, 74, 117, 74) + txt(98, 78, 'очки', { anchor: 'end', size: 11 });
    out += lead(101, 108, 117, 108) + txt(98, 112, 'гніздо, яйця', { anchor: 'end', size: 11 });
    out += lead(238, 164, 249, 164) + txt(252, 168, 'властивість', { anchor: 'start', size: 11 });
    return {
      svg: svg(340, 200, 'Схема карти птаха з підписами частин', out),
      caption: 'Де що шукати на карті птаха.'
    };
  }

  function wingRounds() {
    var out = '';
    for (var r = 0; r < 4; r++) {
      var x0 = 16 + r * 82, have = 8 - r;
      out += txt(x0 + 32, 16, 'Раунд ' + (r + 1), { size: 11.5, bold: true });
      for (var i = 0; i < 8; i++) {
        var x = x0 + (i % 4) * 17, y = 26 + Math.floor(i / 4) * 17;
        out += i < have
          ? rect(x, y, 13, 13, { rx: 3, fill: '#2463c9' })
          : rect(x, y, 13, 13, { rx: 3, stroke: INK, sw: 1, dash: '2 2', so: 0.5 });
      }
      out += txt(x0 + 32, 78, have + ' ходів', { size: 11, opacity: 0.75 });
    }
    return {
      svg: svg(340, 88, 'Кубики дій по раундах: 8, 7, 6 і 5', out),
      caption: 'Після кожного раунду один кубик лишається на планшеті цілей, тому ходів стає менше.'
    };
  }

  /* ---------- Тераформування Марса ---------- */

  var MARS = { temp: '#e2572b', oxy: '#4c9a3f', sea: '#3f7fbf', city: '#8a8f98', soil: '#c8553a' };

  function marsCover() {
    var out = circ(160, 232, 205, { fill: MARS.soil });
    out += circ(70, 118, 16, { fill: '#000', opacity: 0.1 }) + circ(262, 96, 11, { fill: '#000', opacity: 0.1 }) + circ(236, 134, 7, { fill: '#000', opacity: 0.1 });
    var r = 19, w = 33;
    [[110, 76, MARS.sea], [143, 76, MARS.oxy], [176, 76, MARS.city], [126.5, 104.5, MARS.sea], [159.5, 104.5, MARS.oxy]].forEach(function (h) {
      out += hex(h[0], h[1], r - 1, { fill: h[2], stroke: CARD, sw: 1.8 });
    });
    out += hex(192.5, 104.5, r - 1, { stroke: CARD, sw: 1.5, dash: '4 3' }) + hex(209, 76, r - 1, { stroke: CARD, sw: 1.5, dash: '4 3' });
    out += rect(170, 70, 5, 12, { fill: CARD }) + rect(177, 66, 5, 16, { fill: CARD });
    out += circ(143, 76, 5, { fill: CARD, opacity: 0.85 }) + circ(159.5, 104.5, 5, { fill: CARD, opacity: 0.85 });
    void w;
    return svg(320, 150, 'Поверхня Марса з плитками океану, озеленення та міста', out);
  }

  function marsParams() {
    var out = '', x0 = 116, x1 = 326;
    function track(y, name, color, steps, from, to) {
      out += txt(8, y + 4, name, { anchor: 'start', bold: true });
      out += rect(x0, y - 5, x1 - x0, 10, { rx: 5, fill: color, fo: 0.25 });
      for (var i = 1; i < steps; i++) {
        var x = x0 + (x1 - x0) * i / steps;
        out += line(x, y - 4, x, y + 4, { stroke: color, sw: 1, opacity: 0.7 });
      }
      out += circ(x1, y, 7, { fill: color, stroke: CARD, sw: 1.5 });
      out += circ(x0, y, 7, { fill: CARD, stroke: INK, sw: 2 });
      out += txt(x0 - 6, y + 23, from, { anchor: 'start', size: 10.5 }) + txt(x1 + 6, y + 23, to, { anchor: 'end', size: 10.5, bold: true });
      out += txt((x0 + x1) / 2, y + 23, steps + ' кроків', { size: 10.5, opacity: 0.65 });
    }
    track(22, 'Температура', MARS.temp, 19, '−30 °C', '+8 °C');
    track(68, 'Кисень', MARS.oxy, 14, '0 %', '14 %');
    out += txt(8, 118, 'Океани', { anchor: 'start', bold: true });
    for (var i = 0; i < 9; i++) out += hex(x0 + 6 + i * 25.5, 114, 10, { fill: MARS.sea, fo: 0.2, stroke: MARS.sea, sw: 1.5 });
    out += txt((x0 + x1) / 2, 142, '9 плиток', { size: 10.5, opacity: 0.65 });
    return {
      svg: svg(340, 150, 'Три показники тераформування: температура, кисень, океани', out),
      caption: 'Три показники треба довести до краю. Кожен крок будь-якого з них дає тому, хто його зробив, +1 до рейтингу тераформування.'
    };
  }

  function marsCard() {
    var out = rect(105, 22, 130, 176, { rx: 10, fill: '#fff', stroke: INK, sw: 1.5 });
    out += rect(113, 30, 26, 26, { rx: 5, fill: '#e3b100', stroke: INK, sw: 1.2 }) + txt(126, 48, '12', { size: 13, bold: true });
    out += rect(143, 34, 44, 18, { rx: 4, fill: MARS.temp, fo: 0.3 }) + txt(165, 47, 'O₂ 5 %', { size: 9.5, bold: true });
    out += circ(202, 43, 9, { fill: '#8a6a4b' }) + circ(222, 43, 9, { fill: MARS.oxy });
    out += rect(113, 62, 114, 14, { rx: 3, fill: MARS.oxy, fo: 0.55 });
    out += rect(113, 80, 114, 48, { rx: 4, fill: INK, fo: 0.07 });
    out += rect(113, 132, 114, 58, { rx: 4, stroke: INK, sw: 1, so: 0.4 });
    out += rect(121, 140, 32, 22, { rx: 3, fill: '#8a6a4b', fo: 0.4 }) + rect(160, 144, 44, 4, { rx: 2, fill: INK, fo: 0.25 }) + rect(160, 154, 30, 4, { rx: 2, fill: INK, fo: 0.25 });
    out += circ(213, 176, 11, { fill: CARD, stroke: INK, sw: 1.5 }) + txt(213, 180.5, '1', { size: 12.5, bold: true });
    out += lead(165, 17, 165, 33) + txt(165, 12, 'вимога', { size: 11 });
    out += lead(101, 43, 112, 43) + txt(98, 47, 'ціна', { anchor: 'end', size: 11 });
    out += lead(232, 43, 246, 43) + txt(249, 47, 'мітки', { anchor: 'start', size: 11 });
    out += lead(101, 152, 112, 152) + txt(98, 156, 'ефект', { anchor: 'end', size: 11 });
    out += lead(225, 176, 246, 176) + txt(249, 180, 'очки', { anchor: 'start', size: 11 });
    return {
      svg: svg(340, 206, 'Схема карти проєкту з підписами частин', out),
      caption: 'Де що шукати на карті проєкту.'
    };
  }

  function marsGen() {
    return {
      svg: flow('Фази покоління: черга, дослідження, дії, виробництво', [
        { t: 'Черга', s: 'жетон далі' }, { t: 'Дослідження', s: '4 карти' },
        { t: 'Дії', s: '1–2 або пас' }, { t: 'Виробництво', s: 'ресурси' }
      ], 'наступне покоління'),
      caption: 'Так іде кожне покоління. У першому поколінні черги й дослідження немає: починаєте одразу з дій.'
    };
  }

  /* ---------- Похмура Гавань ---------- */

  function standee(cx, cy, elite) {
    return ell(cx, cy + 9, 11, 5, { fill: elite ? '#e9a400' : '#fff', stroke: INK, sw: 1 }) +
      rect(cx - 7, cy - 16, 14, 25, { rx: 6, fill: '#5a4a42' }) +
      circ(cx - 3, cy - 8, 1.5, { fill: CARD }) + circ(cx + 3, cy - 8, 1.5, { fill: CARD });
  }

  function ghCover() {
    var out = '', r = 22, w = 38.1, soft = { fill: INK, fo: 0.08, stroke: INK, so: 0.3, sw: 1 };
    function c(row, i) { return [(row === 1 ? 61 : 42) + i * w, 44 + row * 33]; }
    for (var row = 0; row < 3; row++) for (var i = 0; i < 7; i++) { var p = c(row, i); out += hex(p[0], p[1], r - 1, soft); }
    var door = c(1, 6);
    out += hex(door[0], door[1], r - 1, { fill: '#8a5a3c', fo: 0.75, stroke: INK, so: 0.4, sw: 1 });
    var coin = c(2, 2);
    out += circ(coin[0], coin[1], 6, { fill: '#e9a400', stroke: INK, sw: 1 });
    var h1 = c(1, 1), h2 = c(2, 0);
    out += pawn(h1[0], h1[1] + 12, '#2463c9') + pawn(h2[0], h2[1] + 12, '#d8412f');
    var m1 = c(0, 4), m2 = c(1, 4), m3 = c(2, 5);
    out += standee(m1[0], m1[1], false) + standee(m2[0], m2[1], true) + standee(m3[0], m3[1], false);
    return svg(320, 150, 'Кімната з шестикутних клітинок: герої, монстри на білих і жовтих підставках, двері', out);
  }

  function ghCard() {
    var out = rect(110, 10, 120, 194, { rx: 10, fill: '#fff', stroke: INK, sw: 1.5 });
    out += rect(134, 18, 72, 5, { rx: 2, fill: INK, fo: 0.3 });
    out += rect(118, 30, 104, 64, { rx: 6, fill: '#8a5a3c', fo: 0.22 }) + txt(170, 58, 'Атака 3', { size: 13, bold: true });
    out += rect(124, 72, 12, 16, { rx: 2, fill: CARD, stroke: INK, sw: 1.2 }) + line(127, 77, 133, 83, { sw: 1.4 }) + line(127, 83, 133, 77, { sw: 1.4 });
    out += poly([[206, 72], [208.6, 78.4], [215.5, 78.9], [210.2, 83.4], [211.9, 90.1], [206, 86.4], [200.1, 90.1], [201.8, 83.4], [196.5, 78.9], [203.4, 78.4]], { fill: '#e9a400', stroke: INK, sw: 1 });
    out += rect(118, 120, 104, 76, { rx: 6, fill: '#8a5a3c', fo: 0.1 }) + txt(170, 163, 'Рух 4', { size: 13, bold: true });
    out += circ(170, 107, 15, { fill: CARD, stroke: INK, sw: 2 }) + txt(170, 112, '27', { size: 14, bold: true });
    out += lead(101, 52, 117, 52) + txt(98, 56, 'верхня дія', { anchor: 'end', size: 11 });
    out += lead(101, 80, 123, 80) + txt(98, 84, 'втрата', { anchor: 'end', size: 11 });
    out += lead(101, 158, 117, 158) + txt(98, 162, 'нижня дія', { anchor: 'end', size: 11 });
    out += lead(217, 81, 240, 81) + txt(243, 85, 'досвід', { anchor: 'start', size: 11 });
    out += lead(186, 107, 240, 107) + txt(243, 111, 'ініціатива', { anchor: 'start', size: 11 });
    return {
      svg: svg(340, 214, 'Схема карти здібностей: верхня дія, ініціатива, нижня дія', out),
      caption: 'Де що шукати на карті здібностей.'
    };
  }

  function ghTwo() {
    var out = '';
    function card(x, initiative, top) {
      out += rect(x, 30, 100, 128, { rx: 9, fill: '#fff', stroke: INK, sw: 1.5 });
      out += rect(x + 8, 38, 84, 44, { rx: 5, fill: top ? '#e9a400' : INK, fo: top ? 0.6 : 0.06 });
      out += rect(x + 8, 106, 84, 44, { rx: 5, fill: top ? INK : '#e9a400', fo: top ? 0.06 : 0.6 });
      out += txt(x + 50, top ? 65 : 133, top ? 'граю верх' : 'граю низ', { size: 12, bold: true });
      out += circ(x + 50, 94, 13, { fill: CARD, stroke: INK, sw: top ? 2.5 : 1.2 }) + txt(x + 50, 98.5, initiative, { size: 13, bold: true });
    }
    card(58, '15', true);
    card(182, '62', false);
    out += txt(108, 20, 'провідна карта', { size: 11.5, bold: true });
    out += txt(232, 20, 'друга карта', { size: 11.5, opacity: 0.7 });
    out += txt(170, 176, 'ходиш з ініціативою 15', { size: 11, opacity: 0.75 });
    return {
      svg: svg(340, 184, 'Дві карти: з провідної грається верхня дія, з другої нижня', out),
      caption: 'З однієї карти граєш верхню дію, з другої нижню. Число провідної карти стає твоєю ініціативою.'
    };
  }

  function ghSpawn(spec) {
    var n = spec && spec.n, out = '';
    out += rect(30, 14, 48, 48, { fill: '#1f2a2e' }) + rect(78, 14, 48, 48, { fill: '#fff' }) + rect(30, 62, 96, 48, { fill: '#e9a400' });
    out += rect(30, 14, 96, 96, { stroke: INK, sw: 2 }) + line(78, 14, 78, 62, { sw: 2 }) + line(30, 62, 126, 62, { sw: 2 });
    out += txt(54, 44, '2', { size: 17, bold: true, fill: CARD }) + txt(102, 44, '3', { size: 17, bold: true }) + txt(78, 92, '4', { size: 17, bold: true });
    if (n === 2) out += rect(27, 11, 54, 54, { rx: 4, stroke: RED, sw: 4 });
    if (n === 3) out += rect(75, 11, 54, 54, { rx: 4, stroke: RED, sw: 4 });
    if (n === 4) out += rect(27, 59, 102, 54, { rx: 4, stroke: RED, sw: 4 });
    out += txt(78, 128, 'цифра це кількість героїв', { size: 10.5, opacity: 0.7 });
    [['#1f2a2e', 'чорна: не ставити'], ['#fff', 'біла: звичайний'], ['#e9a400', 'жовта: елітний']].forEach(function (row, i) {
      var y = 30 + i * 30;
      out += rect(152, y, 16, 16, { rx: 3, fill: row[0], stroke: INK, sw: 1.2 }) + txt(176, y + 12.5, row[1], { anchor: 'start', size: 12 });
    });
    var part = { 2: 'верхня ліва', 3: 'верхня права', 4: 'нижня' }[n];
    return {
      svg: svg(340, 136, 'Значок монстра на схемі сценарію, поділений на три частини', out),
      caption: 'Приклад значка: удвох цього монстра немає, утрьох він звичайний, учотирьох елітний.' + (part ? ' Ваша частина ' + part + ', вона обведена.' : '')
    };
  }

  /* ---------- Замок Рейвенлофт ---------- */

  var STONE = '#4a4458';
  function tile(x, y, size, o) {
    o = o || {};
    var out = rect(x, y, size, size, { rx: 3, fill: STONE, opacity: o.opacity }), c = size / 4;
    for (var i = 1; i < 4; i++) {
      out += line(x + i * c, y + 2, x + i * c, y + size - 2, { stroke: CARD, sw: 0.8, opacity: 0.25 });
      out += line(x + 2, y + i * c, x + size - 2, y + i * c, { stroke: CARD, sw: 0.8, opacity: 0.25 });
    }
    return out;
  }
  function bones(x, y) {
    return ell(x - 5, y + 3, 6, 3, { fill: CARD }) + ell(x + 5, y + 4, 6, 3, { fill: CARD }) + circ(x, y - 2, 4.5, { fill: CARD });
  }
  function monster(x, y, r) {
    return circ(x, y, r, { fill: RED, stroke: CARD, sw: 1.5 }) + circ(x - r * 0.35, y - 1, 1.5, { fill: CARD }) + circ(x + r * 0.35, y - 1, 1.5, { fill: CARD });
  }

  function rlCover() {
    var out = tile(40, 12, 60) + tile(100, 12, 60) + tile(100, 72, 60) + tile(160, 72, 60) + tile(220, 72, 60);
    out += rect(220, 12, 60, 60, { rx: 3, stroke: STONE, sw: 1.5, dash: '5 4' }) + txt(250, 47, '?', { size: 20, bold: true, opacity: 0.5 });
    out += pawn(62, 50, '#2463c9') + pawn(122, 50, '#e9a400') + pawn(137, 110, '#7a3fb8');
    out += bones(197, 109) + monster(197, 102, 9);
    out += poly([[166, 102], [176, 96], [176, 108]], { fill: CARD });
    out += poly([[226, 102], [236, 96], [236, 108]], { fill: '#111', stroke: CARD, sw: 1 });
    out += monster(257, 117, 8);
    return svg(320, 144, 'Підземелля з квадратних плиток: герої, монстри, невідкрита плитка', out);
  }

  function rlTurn() {
    return {
      svg: flow('Три фази ходу: герой, дослідження, лиходії', [
        { t: 'Герой', s: 'рух і атака' }, { t: 'Дослідження', s: 'нова плитка' }, { t: 'Лиходії', s: 'подія, монстри' }
      ], 'хід наступного гравця'),
      caption: 'Кожен гравець проходить усі три фази, і лише тоді хід переходить далі.'
    };
  }

  function rlTile() {
    var out = '', s = 104, c = 26;
    out += txt(82, 22, 'плитка, де стоїш', { size: 11, opacity: 0.75 }) + txt(186, 22, 'нова плитка', { size: 11, bold: true });
    out += tile(30, 30, s) + tile(134, 30, s);
    out += rect(134, 30, s, s, { rx: 3, stroke: '#e9a400', sw: 2.5 });
    out += pawn(30 + 3.5 * c, 30 + 1.5 * c + 11, '#2463c9');
    out += poly([[140, 30 + 2 * c], [156, 30 + 2 * c - 9], [156, 30 + 2 * c + 9]], { fill: CARD });
    out += bones(134 + 2.5 * c, 30 + 2.5 * c + 4) + monster(134 + 2.5 * c, 30 + 2.5 * c - 3, 9);
    out += num(1, 166, 30 + 2 * c - 20) + num(2, 134 + 3.5 * c, 30 + 2.5 * c - 18);
    out += poly([[30, 160], [44, 152], [44, 168]], { fill: '#fff', stroke: INK, sw: 1.2 }) + txt(52, 164, 'білий: без події', { anchor: 'start', size: 11.5 });
    out += poly([[176, 160], [190, 152], [190, 168]], { fill: '#111', stroke: INK, sw: 1.2 }) + txt(198, 164, 'чорний: тягни подію', { anchor: 'start', size: 11.5 });
    return {
      svg: svg(340, 178, 'Нова плитка прикладена до краю: трикутник дивиться на стару плитку, монстр на купі кісток', out),
      caption: '1. Трикутник нової плитки дивиться на плитку, з якої прийшов герой. 2. Монстр стає на купу кісток.'
    };
  }

  function rlRange() {
    var out = '', s = 52, x0 = 92, y0 = 8;
    for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
      var diag = r !== 1 && c !== 1, x = x0 + c * s, y = y0 + r * s;
      out += tile(x + 1, y + 1, s - 2, { opacity: diag ? 0.3 : 1 });
      if (r === 1 && c === 1) out += monster(x + s / 2, y + s / 2, 11);
      else out += mark(!diag, x + s / 2, y + s / 2);
    }
    return {
      svg: svg(340, 172, 'Дев’ять плиток: від центральної рахуються лише чотири сусідні по прямій', out),
      caption: '«У межах 1 плитки» це плитки зверху, знизу, ліворуч і праворуч. По діагоналі плитки сусідніми не вважаються.'
    };
  }

  /* ---------- S.T.A.L.K.E.R. ---------- */

  var ZONE = '#5d6248';
  function enemy(cx, cy, dir) {
    var d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
    return circ(cx, cy, 10, { fill: '#5a4a42', stroke: CARD, sw: 1.5 }) +
      poly([[cx + d[0] * 15, cy + d[1] * 15], [cx + d[0] * 8 - d[1] * 5, cy + d[1] * 8 - d[0] * 5], [cx + d[0] * 8 + d[1] * 5, cy + d[1] * 8 + d[0] * 5]], { fill: '#5a4a42', stroke: CARD, sw: 1 });
  }
  function grid(x0, y0, cols, rows, c) {
    var out = '';
    for (var r = 0; r < rows; r++) for (var i = 0; i < cols; i++) {
      out += rect(x0 + i * c + 1, y0 + r * c + 1, c - 2, c - 2, { rx: 3, fill: ZONE, fo: 0.16, stroke: ZONE, sw: 1, so: 0.45 });
    }
    return out;
  }

  function stCover() {
    var c = 30, x0 = 10, y0 = 15, out = grid(x0, y0, 10, 4, c);
    function cell(i, r) { return [x0 + i * c + c / 2, y0 + r * c + c / 2]; }
    [[7, 0], [8, 0], [7, 1], [8, 1], [9, 0]].forEach(function (p) { out += rect(x0 + p[0] * c + 1, y0 + p[1] * c + 1, c - 2, c - 2, { rx: 3, fill: '#c2cf2f', fo: 0.55 }); });
    [2, 3, 4, 5].forEach(function (i) { out += rect(x0 + i * c + 1, y0 + 2 * c + 1, c - 2, c - 2, { rx: 3, fill: RED, fo: 0.28 }); });
    var e = cell(6, 2), a = cell(4, 0), s = cell(1, 3), at = cell(3, 3);
    out += enemy(e[0], e[1], 'left');
    out += circ(a[0], a[1], 11, { stroke: '#7a3fb8', sw: 1.5 }) + circ(a[0], a[1], 6.5, { stroke: '#7a3fb8', sw: 1.5 }) + circ(a[0], a[1], 2.2, { fill: '#7a3fb8' });
    out += line(x0 + 5 * c, y0 + 3 * c, x0 + 8 * c, y0 + 3 * c, { sw: 4 });
    out += circ(at[0], at[1], 8, { fill: '#e9c200', stroke: INK, sw: 1.2 });
    out += pawn(s[0], s[1] + 12, '#2463c9');
    return svg(320, 150, 'Карта з клітинок: сталкер, ворог з лінією огляду, аномалія, радіація', out);
  }

  function stLos() {
    var c = 36, x0 = 20, y0 = 10, out = grid(x0, y0, 5, 5, c);
    function cell(i, r) { return [x0 + i * c + c / 2, y0 + r * c + c / 2]; }
    [[0, 2], [1, 2], [3, 2], [4, 2], [2, 0], [2, 1], [2, 3]].forEach(function (p) {
      out += rect(x0 + p[0] * c + 1, y0 + p[1] * c + 1, c - 2, c - 2, { rx: 3, fill: RED, fo: 0.3 });
    });
    out += line(x0 + 2 * c, y0 + 4 * c, x0 + 3 * c, y0 + 4 * c, { sw: 5 });
    var e = cell(2, 2), seen = cell(4, 2), diag = cell(3, 1), wall = cell(2, 4);
    out += enemy(e[0], e[1], 'up');
    out += circ(seen[0], seen[1], 15, { stroke: RED, sw: 2.5 }) + pawn(seen[0], seen[1] + 12, '#2463c9', 0.9);
    out += circ(diag[0], diag[1], 15, { stroke: GREEN, sw: 2.5 }) + pawn(diag[0], diag[1] + 12, '#e9a400', 0.9);
    out += circ(wall[0], wall[1], 15, { stroke: GREEN, sw: 2.5 }) + pawn(wall[0], wall[1] + 12, '#7a3fb8', 0.9);
    out += rect(222, 36, 16, 16, { rx: 3, fill: RED, fo: 0.3, stroke: RED, sw: 1 }) + txt(246, 49, 'ворог бачить', { anchor: 'start', size: 11.5 });
    out += circ(230, 78, 8, { stroke: RED, sw: 2.5 }) + txt(246, 82, 'помічений', { anchor: 'start', size: 11.5 });
    out += circ(230, 110, 8, { stroke: GREEN, sw: 2.5 }) + txt(246, 114, 'у безпеці', { anchor: 'start', size: 11.5 });
    out += line(222, 142, 238, 142, { sw: 5 }) + txt(246, 146, 'стіна', { anchor: 'start', size: 11.5 });
    return {
      svg: svg(340, 200, 'Ворог бачить лише по прямій: сталкер на діагоналі й сталкер за стіною в безпеці', out),
      caption: 'Лінія видимості йде лише по прямій. На діагоналі та за стіною тебе не бачать. Як далеко бачить ворог, показує сітка огляду на його картці.'
    };
  }

  function stAttention() {
    var out = '', y = 62;
    out += circ(56, y, 18, { stroke: INK, sw: 1.5, dash: '4 3' }) + circ(170, y, 18, { fill: '#e9c200', stroke: INK, sw: 1.5 }) + circ(284, y, 18, { fill: RED, stroke: INK, sw: 1.5 });
    out += txt(56, y + 40, 'жетон на ПДА', { size: 11.5, bold: true }) + txt(170, y + 40, 'низька', { size: 11.5, bold: true }) + txt(284, y + 40, 'висока', { size: 11.5, bold: true });
    out += arrow(80, y - 7, 146, y - 7) + arrow(194, y - 7, 260, y - 7);
    out += txt(113, y - 16, 'рух', { size: 10.5 }) + txt(227, y - 16, 'тебе бачать', { size: 10.5 });
    out += arrow(260, y + 8, 194, y + 8, { opacity: 0.6, dash: '4 3' }) + arrow(146, y + 8, 80, y + 8, { opacity: 0.6, dash: '4 3' });
    out += txt(170, 20, 'гучний постріл одразу дає високу', { size: 10.5, opacity: 0.7 });
    out += txt(170, y + 60, 'пунктир: кінець раунду, якщо тебе ніхто не бачить', { size: 10.5, opacity: 0.7 });
    return {
      svg: svg(340, 130, 'Жетон уваги: на ПДА, низька, висока, і як він переходить між станами', out),
      caption: 'Увага росте від твоїх дій і падає лише на один крок за раунд. Вороги йдуть туди, де лежить жетон.'
    };
  }

  function stRound() {
    return {
      svg: flow('Фази раунду: подія, гравці, вороги й Зона', [
        { t: 'Подія', s: '1 карта з колоди' }, { t: 'Гравці', s: 'по 2 ходи' }, { t: 'Вороги й Зона', s: 'активація' }
      ], 'наступний раунд'),
      caption: 'Щораунду з колоди подій іде одна карта. Коли колода скінчиться, час вийшов.'
    };
  }

  function stRad() {
    var out = '', segs = [['0–3', 0, '#cfd8c0'], ['4–7', 1, '#e9d58a'], ['8–11', 2, '#e9b45a'], ['12–15', 3, '#e2823b'], ['16', 4, '#c23a26']];
    segs.forEach(function (s, i) {
      var w = i < 4 ? 64 : 56, x = 14 + i * 66;
      out += rect(x, 28, w, 22, { rx: 5, fill: s[2] });
      out += txt(x + w / 2, 20, s[0], { size: 11.5, bold: true });
      if (!s[1]) out += txt(x + w / 2, 72, 'без кидка', { size: 10.5, opacity: 0.7 });
      for (var k = 0; k < s[1]; k++) out += rect(x + w / 2 - (s[1] * 13 - 3) / 2 + k * 13, 60, 10, 10, { rx: 2, fill: INK, fo: 0.75 });
    });
    out += txt(170, 94, 'вгорі доза, під нею кубики опромінення', { size: 10.5, opacity: 0.7 });
    return {
      svg: svg(340, 100, 'Доза радіації та кількість кубиків опромінення', out),
      caption: 'Що вища доза, то більше кубиків кидаєш наприкінці раунду. Кожен успіх забирає 1 здоров’я.'
    };
  }


  /* ---------- Дюна: Імперіум ---------- */

  var SAND = { light: '#ecc77a', mid: '#d9a352', dark: '#b97a3a', spice: '#d2601a' };
  function cube(x, y, color, s) { s = s || 14; return rect(x, y, s, s, { rx: 3, fill: color, stroke: CARD, sw: 1.2 }); }
  function sword(x, y) {
    return line(x, y - 11, x, y + 6, { sw: 2.6 }) + line(x - 5, y + 3, x + 5, y + 3, { sw: 2.2 }) + line(x, y + 6, x, y + 11, { sw: 3.4 });
  }

  function duneCover() {
    var out = circ(248, 44, 24, { fill: '#f6dd9c' });
    out += path('M0 96 Q60 58 130 86 T250 78 T320 92 V150 H0 Z', { fill: SAND.light });
    out += path('M0 118 Q70 84 150 110 T320 104 V150 H0 Z', { fill: SAND.mid });
    out += path('M0 138 Q90 112 180 132 T320 128 V150 H0 Z', { fill: SAND.dark });
    [[42, 104], [58, 110], [50, 116], [212, 100], [226, 106], [276, 118], [118, 124]].forEach(function (p) { out += circ(p[0], p[1], 2.4, { fill: SAND.spice }); });
    out += pawn(96, 100, '#d8412f') + pawn(168, 112, '#2463c9') + pawn(288, 106, '#1f2a2e', 0.85);
    return svg(320, 150, 'Піщані дюни під сонцем, агенти та розсипи прянощів', out);
  }

  function duneCombat() {
    var out = '';
    out += cube(30, 34, '#d8412f', 18) + cube(54, 34, '#d8412f', 18) + cube(78, 34, '#d8412f', 18);
    out += txt(63, 76, '3 загони', { size: 11.5, bold: true }) + txt(63, 91, 'кожен дає 2', { size: 10.5, opacity: 0.7 });
    out += txt(124, 49, '+', { size: 18, bold: true });
    out += sword(158, 43) + sword(180, 43);
    out += txt(169, 76, '2 мечі', { size: 11.5, bold: true }) + txt(169, 91, 'кожен дає 1', { size: 10.5, opacity: 0.7 });
    out += txt(222, 49, '=', { size: 18, bold: true });
    out += circ(278, 43, 24, { fill: '#fff', stroke: INK, sw: 2 }) + txt(278, 50, '8', { size: 20, bold: true });
    out += txt(278, 91, 'сила в бою', { size: 10.5, opacity: 0.7 });
    return {
      svg: svg(340, 100, 'Сила в бою: три загони по два плюс два мечі дорівнює вісім', out),
      caption: 'Сила в бою: по 2 за кожен свій загін у конфлікті та по 1 за кожен меч. Без жодного загону сила дорівнює нулю, скільки б мечів не було.'
    };
  }


  function duneRound() {
    return {
      svg: ladder('П’ять фаз раунду', [
        { t: 'Початок раунду', s: 'нова карта конфлікту, кожен бере 5 карт' },
        { t: 'Ходи гравців', s: 'по колу: відправити агента або розкрити карти' },
        { t: 'Бій', s: 'порівняння сили, нагороди з карти конфлікту' },
        { t: 'Видобуток', s: 'прянощі на вільні локації видобутку' },
        { t: 'Відкликання', s: 'перевірка кінця гри, агенти повертаються' }
      ], 'наступний раунд'),
      caption: 'Так іде кожен раунд. Раундів щонайбільше десять: стільки карт у колоді конфліктів.'
    };
  }

  function duneTurn() {
    var out = '';
    out += rect(6, 8, 160, 150, { rx: 10, fill: '#fff', stroke: INK, sw: 1.5 }) + rect(174, 8, 160, 150, { rx: 10, fill: '#fff', stroke: INK, sw: 1.5 });
    out += txt(86, 28, 'Відправити агента', { size: 11.5, bold: true }) + txt(254, 28, 'Розкрити карти', { size: 11.5, bold: true });
    // ліворуч: одна карта + агент -> локація
    out += rect(24, 46, 34, 48, { rx: 4, fill: CARD, stroke: INK, sw: 1.2 }) + poly([[33, 56], [41, 56], [37, 49]], { fill: SAND.dark });
    out += pawn(78, 92, '#d8412f', 0.9);
    out += arrow(94, 72, 116, 72, { head: 6 });
    out += circ(138, 72, 17, { fill: SAND.light, stroke: INK, sw: 1.5 }) + poly([[134, 76], [142, 76], [138, 69]], { fill: SAND.dark });
    out += txt(86, 118, '1 карта і 1 агент', { size: 10.5 }) + txt(86, 132, 'ефект локації', { size: 10.5, opacity: 0.7 }) + txt(86, 146, 'і рамки агента', { size: 10.5, opacity: 0.7 });
    // праворуч: решта руки -> переконливість і мечі
    [0, 1, 2].forEach(function (i) { out += rect(190 + i * 14, 46 + i * 3, 34, 48, { rx: 4, fill: CARD, stroke: INK, sw: 1.2 }); });
    out += arrow(262, 72, 280, 72, { head: 6 });
    out += poly([[302, 52], [312, 62], [302, 72], [292, 62]], { fill: '#3d7a5a', stroke: INK, sw: 1 });
    out += sword(302, 88);
    out += txt(254, 118, 'уся решта руки', { size: 10.5 }) + txt(254, 132, 'переконливість: купити карти', { size: 10, opacity: 0.7 }) + txt(254, 146, 'мечі: сила в бою', { size: 10, opacity: 0.7 });
    return {
      svg: svg(340, 166, 'Два види ходу: відправити агента або розкрити карти', out),
      caption: 'Поки є агенти, відправляєш їх по одному. Коли вирішиш, що досить, розкриваєш решту руки, і на цьому твої ходи в раунді закінчуються.'
    };
  }

  function duneCard() {
    var out = rect(110, 22, 124, 178, { rx: 10, fill: '#fff', stroke: INK, sw: 1.5 });
    out += circ(126, 40, 7, { fill: SAND.mid }) + poly([[121, 62], [131, 62], [126, 53]], { fill: SAND.dark }) + rect(121, 69, 10, 10, { fill: '#3f8fd0' });
    out += rect(142, 34, 60, 6, { rx: 2, fill: INK, fo: 0.3 });
    out += poly([[218, 30], [228, 40], [218, 50], [208, 40]], { fill: '#3d7a5a', stroke: INK, sw: 1 }) + txt(218, 44, '3', { size: 11, bold: true, fill: '#fff' });
    out += rect(142, 50, 84, 40, { rx: 4, fill: INK, fo: 0.07 });
    out += rect(118, 98, 108, 42, { rx: 5, fill: SAND.light, fo: 0.6, stroke: INK, sw: 1, so: 0.4 });
    out += rect(128, 110, 60, 4, { rx: 2, fill: INK, fo: 0.3 }) + rect(128, 122, 44, 4, { rx: 2, fill: INK, fo: 0.3 });
    out += rect(118, 148, 108, 44, { rx: 5, fill: '#3d7a5a', fo: 0.2, stroke: INK, sw: 1, so: 0.4 });
    out += poly([[140, 162], [148, 170], [140, 178], [132, 170]], { fill: '#3d7a5a', stroke: INK, sw: 1 }) + txt(140, 174, '1', { size: 10, bold: true, fill: '#fff' });
    out += sword(170, 170);
    out += lead(101, 58, 118, 58) + txt(98, 56, 'значки', { anchor: 'end', size: 11 }) + txt(98, 69, 'агента', { anchor: 'end', size: 11 });
    out += lead(230, 40, 246, 40) + txt(249, 44, 'ціна', { anchor: 'start', size: 11 });
    out += lead(101, 118, 117, 118) + txt(98, 116, 'рамка', { anchor: 'end', size: 11 }) + txt(98, 129, 'агента', { anchor: 'end', size: 11 });
    out += lead(227, 170, 246, 170) + txt(249, 168, 'рамка', { anchor: 'start', size: 11 }) + txt(249, 181, 'розкриття', { anchor: 'start', size: 11 });
    return {
      svg: svg(340, 208, 'Схема карти: значки агента, ціна, рамка агента, рамка розкриття', out),
      caption: 'Значки агента кажуть, на які локації з цією картою можна піти. З двох рамок за хід працює лише одна.'
    };
  }

  /* ---------- Жах Аркгема ---------- */

  var NIGHT = '#2f4858';
  function hood(x, y, w, h) { return rect(x, y, w, h, { rx: 14, fill: NIGHT }); }
  function spot(x, y) { return circ(x, y, 11, { fill: CARD, fo: 0.16, stroke: CARD, sw: 1.2 }); }
  function doom(x, y) { return circ(x, y, 5, { fill: '#7a3fb8', stroke: CARD, sw: 1 }); }

  function ahCover() {
    var out = '';
    out += line(100, 48, 168, 48, { stroke: NIGHT, sw: 12 }) + line(220, 78, 220, 96, { stroke: NIGHT, sw: 12 }) + line(96, 78, 150, 104, { stroke: NIGHT, sw: 12 });
    out += hood(18, 16, 92, 64) + hood(160, 16, 120, 64) + hood(140, 92, 150, 48);
    [[42, 36], [84, 36], [64, 62], [186, 36], [254, 36], [220, 60], [170, 116], [215, 116], [260, 116]].forEach(function (p) { out += spot(p[0], p[1]); });
    out += circ(134, 48, 6, { fill: CARD, fo: 0.5 });
    out += doom(250, 30) + doom(260, 38) + doom(176, 110);
    out += pawn(42, 46, '#e9a400', 0.85) + pawn(215, 126, '#2463c9', 0.85);
    out += monster(220, 60, 8);
    out += circ(84, 34, 5, { stroke: '#e9c200', sw: 2 }) + line(88, 38, 92, 43, { stroke: '#e9c200', sw: 2.2 });
    return svg(320, 150, 'Нічна мапа міста з районами, вулицями, дослідниками, монстром і жетонами приреченості', out);
  }

  function ahTest() {
    var out = '', vals = [2, 5, 1, 6, 3];
    vals.forEach(function (v, i) {
      var x = 44 + i * 54, ok = v >= 5;
      out += rect(x, 14, 36, 36, { rx: 8, fill: ok ? GREEN : '#fff', stroke: INK, sw: 1.5 });
      out += txt(x + 18, 39, v, { size: 18, bold: true, fill: ok ? '#fff' : INK });
      if (ok) out += txt(x + 18, 66, 'успіх', { size: 10.5, bold: true, fill: GREEN });
    });
    out += txt(170, 88, 'вміння 5: кидаєш п’ять кубиків, тут два успіхи', { size: 10.5, opacity: 0.7 });
    return {
      svg: svg(340, 96, 'П’ять кубиків: результати 5 і 6 це успіхи', out),
      caption: 'Перевірка вмінь: кидаєш стільки кубиків, скільки значення вміння з модифікаторами. Кожна 5 або 6 це успіх.'
    };
  }



  function ahRound() {
    return {
      svg: flow('Чотири фази раунду: дії, монстри, зустрічі, міт', [
        { t: 'Дії', s: '2 різні дії' }, { t: 'Монстри', s: 'рух і атака' },
        { t: 'Зустрічі', s: 'карта зони' }, { t: 'Міт', s: '2 жетони' }
      ], 'наступний раунд'),
      caption: 'Чотири фази раунду. У фазах дій і зустрічей дослідники ходять у будь-якому порядку.'
    };
  }

  function ahDecks() {
    var out = '';
    function deck(x, title) {
      for (var i = 3; i >= 0; i--) out += rect(x + i * 2, 50 - i * 3, 70, 44, { rx: 5, fill: i ? CARD : '#fff', stroke: INK, sw: 1.2 });
      out += txt(x + 35, 76, title, { size: 10.5, bold: true });
    }
    deck(48, 'події');
    deck(222, 'монстри');
    out += arrow(83, 14, 83, 36, { head: 6 }) + txt(83, 10, 'доказ, прорив воріт', { size: 10 });
    out += arrow(83, 98, 83, 120, { head: 6 }) + txt(83, 133, 'приреченість', { size: 10 });
    out += arrow(257, 36, 257, 14, { head: 6, stroke: GREEN }) + txt(257, 10, 'переможений', { size: 10 });
    out += arrow(257, 98, 257, 120, { head: 6 }) + txt(257, 133, 'нова поява', { size: 10 });
    out += txt(170, 62, 'верх', { size: 10, opacity: 0.6 }) + txt(170, 98, 'низ', { size: 10, opacity: 0.6 });
    return {
      svg: svg(340, 140, 'Звідки беруть карти: верх і низ колод подій та монстрів', out),
      caption: 'Доказ і прорив воріт беруть верхню карту подій, приреченість нижню. Новий монстр виходить з низу колоди, а переможений повертається наверх.'
    };
  }

  /* ---------- Пандемія ---------- */

  var BUG = { blue: '#2463c9', yellow: '#e2ae00', black: '#1f2a2e', red: '#d8412f' };
  function city(x, y, color, r) { return circ(x, y, r || 8, { fill: color, stroke: CARD, sw: 1.8 }); }
  function bug(x, y, color) { return rect(x - 4.5, y - 4.5, 9, 9, { rx: 2, fill: color, stroke: CARD, sw: 1 }); }

  function panCover() {
    var out = '', nodes = {
      a: [40, 52, 'blue'], b: [92, 36, 'blue'], c: [134, 66, 'blue'], d: [76, 100, 'yellow'], e: [130, 122, 'yellow'],
      f: [186, 44, 'black'], g: [214, 92, 'black'], h: [262, 52, 'red'], i: [284, 108, 'red'], j: [180, 128, 'yellow']
    };
    [['a', 'b'], ['b', 'c'], ['a', 'd'], ['c', 'd'], ['d', 'e'], ['c', 'f'], ['f', 'g'], ['c', 'g'], ['f', 'h'], ['h', 'i'], ['g', 'i'], ['e', 'j'], ['j', 'g']].forEach(function (l) {
      out += line(nodes[l[0]][0], nodes[l[0]][1], nodes[l[1]][0], nodes[l[1]][1], { sw: 1.5, opacity: 0.4 });
    });
    for (var k in nodes) out += city(nodes[k][0], nodes[k][1], BUG[nodes[k][2]]);
    out += bug(146, 54, BUG.blue) + bug(156, 54, BUG.blue) + bug(151, 45, BUG.blue);
    out += bug(226, 80, BUG.black) + bug(236, 80, BUG.black);
    out += bug(88, 112, BUG.yellow) + bug(296, 96, BUG.red) + bug(274, 40, BUG.red);
    out += house(92, 18, '#fff', INK);
    out += pawn(100, 44, '#2f9e5b', 0.8) + pawn(196, 126, '#e07a1f', 0.8);
    return svg(320, 150, 'Мережа міст чотирьох кольорів із кубиками хвороб, дослідницькою станцією та фішками', out);
  }

  function panTurn() {
    return {
      svg: flow('Хід гравця: чотири дії, дві карти, зараження міст', [
        { t: '4 дії', s: 'рух, лікування' }, { t: '2 карти', s: 'з колоди гравців' }, { t: 'Зараження', s: 'нові кубики' }
      ], 'хід наступного гравця'),
      caption: 'Кожен хід складається з трьох кроків, завжди в такому порядку.'
    };
  }

  function panSetup() {
    var out = '';
    [3, 2, 1].forEach(function (n, g) {
      var x0 = 18 + g * 108;
      out += txt(x0 + 44, 16, '3 міста по ' + n, { size: 11.5, bold: true });
      for (var c = 0; c < 3; c++) {
        var x = x0 + 14 + c * 30, col = [BUG.blue, BUG.red, BUG.yellow, BUG.black][(g + c) % 4];
        out += city(x, 40, col, 9);
        for (var k = 0; k < n; k++) out += bug(x, 58 + k * 11, col);
      }
    });
    return {
      svg: svg(340, 96, 'Початкове зараження: три міста по три кубики, три по два, три по одному', out),
      caption: 'Дев’ять карт зараження на старті: перші три міста отримують по 3 кубики, наступні три по 2, останні три по 1.'
    };
  }

  function panOutbreak() {
    var out = '', cx = 120, cy = 80, n = [[40, 34], [200, 34], [40, 126], [200, 126]];
    n.forEach(function (p) {
      out += line(cx, cy, p[0], p[1], { sw: 1.5, opacity: 0.35 });
      var mx = cx + (p[0] - cx) * 0.38, my = cy + (p[1] - cy) * 0.38, ex = cx + (p[0] - cx) * 0.78, ey = cy + (p[1] - cy) * 0.78;
      out += arrow(mx, my, ex, ey, { stroke: RED, sw: 2.2 });
      out += city(p[0], p[1], BUG.blue, 10) + bug(p[0] + 16, p[1], BUG.blue);
    });
    out += city(cx, cy, BUG.blue, 13);
    out += bug(cx - 11, cy + 22, BUG.blue) + bug(cx, cy + 22, BUG.blue) + bug(cx + 11, cy + 22, BUG.blue);
    out += txt(cx, cy + 44, 'уже 3 кубики', { size: 10.5, opacity: 0.7 });
    out += circ(286, 62, 20, { fill: '#fff', stroke: RED, sw: 2.5 }) + txt(286, 68, '+1', { size: 15, bold: true, fill: RED });
    out += txt(286, 98, 'маркер', { size: 10.5, opacity: 0.7 }) + txt(286, 111, 'спалахів', { size: 10.5, opacity: 0.7 });
    return {
      svg: svg(340, 160, 'Спалах: місто з трьома кубиками не отримує четвертий, натомість кубик отримує кожне сусіднє місто', out),
      caption: 'Четвертий кубик того самого кольору в місто не кладуть. Натомість по одному кубику отримує кожне сусіднє місто, а маркер спалахів росте на 1.'
    };
  }

  function panEpidemic() {
    return {
      svg: ladder('Три кроки епідемії: посилення, зараження, загострення', [
        { t: 'Посилення', s: 'маркер рівня захворюваності на крок уперед' },
        { t: 'Зараження', s: 'нижня карта колоди зараження: 3 кубики в це місто' },
        { t: 'Загострення', s: 'скид зараження перетасувати й покласти зверху колоди' }
      ]),
      caption: 'Після епідемії міста, які вже хворіли, повертаються на верх колоди й невдовзі заразяться знову.'
    };
  }


  /* ---------- Доля Братства ---------- */

  var SHADOW = '#2b2630', FREE = '#3a78b5';
  function nazgul(x, y) {
    return path('M' + f(x - 7) + ' ' + f(y + 9) + ' Q' + f(x - 7) + ' ' + f(y - 10) + ' ' + f(x) + ' ' + f(y - 11) + ' Q' + f(x + 7) + ' ' + f(y - 10) + ' ' + f(x + 7) + ' ' + f(y + 9) + ' Z', { fill: SHADOW, stroke: CARD, sw: 1 });
  }
  function die(x, y, s, fill) { return rect(x, y, s, s, { rx: 3, fill: fill || '#fff', stroke: INK, sw: 1.2 }); }

  function lotrCover() {
    var out = '';
    out += path('M0 150 V118 Q40 92 84 112 T170 104 T262 112 T320 100 V150 Z', { fill: '#8fae5a' });
    out += poly([[112, 112], [140, 62], [168, 112]], { fill: '#8d8f98' }) + poly([[150, 112], [176, 74], [202, 112]], { fill: '#a6a8b0' });
    out += poly([[240, 112], [276, 40], [312, 112]], { fill: SHADOW }) + poly([[266, 60], [276, 40], [286, 60]], { fill: RED });
    out += ell(276, 22, 16, 8, { fill: '#e2ae00', stroke: SHADOW, sw: 1.5 }) + ell(276, 22, 2.5, 7, { fill: SHADOW });
    out += path('M40 120 Q80 96 120 122 T206 118 T258 108', { stroke: CARD, sw: 2.5 });
    out += path('M40 120 Q80 96 120 122 T206 118 T258 108', { stroke: INK, sw: 1.2, opacity: 0.6 });
    out += pawn(40, 122, '#2f9e5b', 0.8) + pawn(54, 126, '#e9a400', 0.7);
    out += rect(92, 118, 10, 10, { rx: 2, fill: FREE, stroke: CARD, sw: 1 }) + rect(210, 112, 10, 10, { rx: 2, fill: SHADOW, stroke: CARD, sw: 1 }) + rect(222, 112, 10, 10, { rx: 2, fill: SHADOW, stroke: CARD, sw: 1 });
    out += nazgul(190, 96);
    return svg(320, 150, 'Шлях від зелених пагорбів через гори до вогняної гори під оком', out);
  }

  function lotrTurn() {
    return {
      svg: flow('Хід гравця: дії, дві карти гравців, карти Тіні', [
        { t: 'Дії', s: '4 одним і 1 другим' }, { t: '2 карти', s: 'з колоди гравців' }, { t: 'Карти Тіні', s: 'за рівнем загрози' }
      ], 'хід наступного гравця'),
      caption: 'Три кроки ходу, завжди в такому порядку.'
    };
  }

  function lotrHope() {
    var out = '', x0 = 96, w = 26;
    out += txt(8, 34, 'Надія', { anchor: 'start', bold: true });
    for (var i = 0; i <= 8; i++) {
      var v = 8 - i, x = x0 + i * w;
      out += rect(x, 18, w - 3, 24, { rx: 5, fill: v === 0 ? RED : '#e2ae00', fo: v === 0 ? 0.9 : 0.25 + v * 0.07, stroke: INK, sw: v === 6 ? 2.5 : 0.8 });
      out += txt(x + (w - 3) / 2, 35, v, { size: 12, bold: true, fill: v === 0 ? '#fff' : INK });
    }
    out += txt(x0 + 2 * w + 11, 58, 'старт', { size: 10.5, opacity: 0.7 }) + txt(x0 + 8 * w + 11, 58, 'поразка', { size: 10.5, bold: true, fill: RED });
    out += txt(8, 96, 'Загроза', { anchor: 'start', bold: true });
    [2, 2, 3, 3, 4, 4, 5].forEach(function (v, k) {
      var x = x0 + k * 33;
      out += rect(x, 80, 29, 24, { rx: 5, fill: SHADOW, fo: 0.15 + k * 0.11, stroke: INK, sw: k === 0 ? 2.5 : 0.8 });
      out += txt(x + 14.5, 97, v, { size: 12, bold: true, fill: k > 3 ? '#fff' : INK });
    });
    out += txt(x0 + 14, 120, 'старт', { size: 10.5, opacity: 0.7 }) + txt(332, 120, 'скільки карт Тіні тягти', { anchor: 'end', size: 10.5, opacity: 0.7 });
    return {
      svg: svg(340, 128, 'Шкала надії від 8 до 0 і шкала загрози від 2 до 5', out),
      caption: 'Надія це ваше спільне життя: дійшла до нуля, гра програна. Загроза показує, скільки карт Тіні відкривають наприкінці кожного ходу.'
    };
  }

  function lotrSearch() {
    var out = '';
    out += rect(8, 10, 176, 124, { rx: 14, stroke: INK, sw: 1.2, dash: '5 4', so: 0.6 }) + txt(96, 126, 'регіон', { size: 10.5, opacity: 0.7 });
    out += circ(66, 64, 34, { fill: '#8fae5a', fo: 0.35, stroke: INK, sw: 1.2 }) + txt(66, 112, 'локація Фродо', { size: 10.5, opacity: 0.7 });
    out += pawn(56, 74, '#2f9e5b', 0.9);
    out += rect(70, 62, 11, 11, { rx: 2, fill: SHADOW, stroke: CARD, sw: 1 }) + rect(83, 62, 11, 11, { rx: 2, fill: SHADOW, stroke: CARD, sw: 1 });
    out += nazgul(134, 40) + nazgul(156, 70);
    out += arrow(192, 68, 214, 68, { head: 6 });
    for (var i = 0; i < 4; i++) out += die(222 + i * 27, 56, 22, i < 2 ? '#e7e3ee' : '#d9d9d9');
    out += txt(275, 44, '4 кубики пошуку', { size: 11.5, bold: true });
    out += txt(275, 96, '2 за назґŷлів у регіоні', { size: 10, opacity: 0.75 }) + txt(275, 110, '2 за загони Тіні в локації', { size: 10, opacity: 0.75 });
    return {
      svg: svg(340, 142, 'Пошуковий кидок: кубик за кожного назґŷла в регіоні та за кожен загін Тіні в локації Фродо', out),
      caption: 'Назґŷлів рахують по всьому регіону, загони Тіні лише в тій локації, де стоїть Фродо. Більше семи кубиків не кидають.'
    };
  }

  function lotrSkies() {
    return {
      svg: ladder('Чотири кроки карти «Небеса темніють»', [
        { t: 'Тінь росте', s: 'рівень загрози на крок уперед' },
        { t: 'Я бачу тебе!', s: 'Око вже біля Фродо: −2 надії. Інакше Око йде до нього' },
        { t: 'Під покровом темряви', s: '3 загони Тіні в названу локацію' },
        { t: 'Небезпека посилюється', s: 'скид Тіні перетасувати й покласти зверху колоди' }
      ]),
      caption: 'Після цього карту прибирають із гри. Іншу карту замість неї не тягнуть.'
    };
  }

  function lotrShadow() {
    var out = rect(16, 10, 178, 150, { rx: 10, fill: '#fff', stroke: INK, sw: 1.5 });
    out += rect(22, 16, 166, 66, { rx: 6, fill: RED, fo: 0.16 }) + rect(22, 88, 166, 66, { rx: 6, fill: SHADOW, fo: 0.16 });
    out += rect(30, 24, 12, 18, { fill: RED }) + txt(50, 38, 'Просування', { anchor: 'start', size: 12, bold: true });
    out += txt(30, 58, 'загони Тіні йдуть на крок', { anchor: 'start', size: 10 }) + txt(30, 71, 'уздовж лінії зіткнень', { anchor: 'start', size: 10 });
    out += rect(30, 96, 12, 18, { fill: SHADOW }) + txt(50, 110, 'Підкріплення', { anchor: 'start', size: 12, bold: true });
    out += txt(30, 130, '+1 загін Тіні в локацію', { anchor: 'start', size: 10 }) + txt(30, 143, 'і наказ Оку чи назґŷлам', { anchor: 'start', size: 10 });
    out += rect(236, 30, 70, 92, { rx: 8, fill: SHADOW, fo: 0.85, stroke: INK, sw: 1.5 }) + rect(262, 30, 16, 26, { fill: RED });
    out += txt(271, 138, 'сорочка наступної', { size: 10, opacity: 0.75 }) + txt(271, 151, 'карти в колоді', { size: 10, opacity: 0.75 });
    out += arrow(232, 50, 198, 46, { stroke: RED, sw: 2 });
    return {
      svg: svg(340, 168, 'Карта Тіні з двома половинами та сорочка наступної карти, яка вказує, котру половину виконувати', out),
      caption: 'Відкрив карту Тіні, глянь на сорочку наступної карти в колоді. Червоний прапор на ній означає верхню половину, чорний нижню.'
    };
  }


  /* ---------- Kinfire. Сходження ---------- */

  var KIN = { red: '#c8432f', green: '#3f9a4f', blue: '#2f6fc4', dark: '#2b2630', glow: '#f2c14e' };
  function wellCard(x, y, color, w, h) {
    w = w || 44; h = h || 54;
    return rect(x, y, w, h, { rx: 5, fill: '#fff', stroke: INK, sw: 1.2 }) + rect(x + 4, y + 4, w - 8, 9, { rx: 2, fill: color });
  }

  function kinCover() {
    var out = circ(160, 76, 62, { fill: KIN.glow, fo: 0.35 }) + circ(160, 76, 40, { fill: KIN.glow, fo: 0.45 });
    out += rect(138, 46, 44, 60, { rx: 6, fill: KIN.dark, stroke: CARD, sw: 2 }) + txt(160, 84, '?', { size: 22, bold: true, fill: KIN.glow });
    out += wellCard(70, 20, KIN.red) + wellCard(206, 20, KIN.blue) + wellCard(70, 80, KIN.green) + wellCard(206, 80, KIN.red);
    out += rect(20, 50, 40, 52, { rx: 5, fill: KIN.dark, fo: 0.8, stroke: CARD, sw: 1.5 }) + rect(16, 46, 40, 52, { rx: 5, fill: KIN.dark, stroke: CARD, sw: 1.5 });
    [[268, 60, KIN.red], [284, 60, KIN.green], [268, 76, KIN.blue], [284, 76, '#fff']].forEach(function (d) { out += die(d[0], d[1], 13, d[2]); });
    return svg(320, 150, 'Карта Володаря долілиць у центрі, довкола чотири карти Колодязя, колода та кубики', out);
  }

  function kinField() {
    var out = '';
    out += rect(148, 62, 44, 60, { rx: 6, fill: KIN.dark, stroke: INK, sw: 1.5 }) + txt(170, 99, '?', { size: 20, bold: true, fill: KIN.glow });
    out += wellCard(148, 4, KIN.red) + wellCard(148, 126, KIN.green) + wellCard(92, 65, KIN.blue) + wellCard(204, 65, KIN.red);
    out += rect(18, 69, 44, 54, { rx: 5, fill: KIN.dark, fo: 0.75, stroke: INK, sw: 1.2 }) + rect(14, 65, 44, 54, { rx: 5, fill: KIN.dark, stroke: INK, sw: 1.2 });
    out += txt(38, 136, 'колода', { size: 10.5 }) + txt(38, 149, 'Колодязя', { size: 10.5 });
    out += rect(282, 65, 44, 54, { rx: 5, stroke: INK, sw: 1.2, dash: '4 3', so: 0.6 }) + txt(304, 136, 'скид', { size: 10.5 }) + txt(304, 149, 'Колодязя', { size: 10.5 });
    out += circ(304, 28, 17, { fill: '#fff', stroke: RED, sw: 2.5 }) + txt(304, 33, '10', { size: 13, bold: true }) + txt(262, 32, 'здоров’я', { size: 10.5, opacity: 0.75 });
    out += txt(60, 20, 'Володар у центрі,', { size: 10.5, opacity: 0.75 }) + txt(60, 33, 'довкола 4 карти', { size: 10.5, opacity: 0.75 });
    return {
      svg: svg(340, 186, 'Розкладка: Володар долілиць у центрі, чотири карти Колодязя довкола, колода, скид і трекер здоров’я', out),
      caption: 'Так виглядає стіл. У свій хід обираєш одну з чотирьох карт довкола Володаря.'
    };
  }

  function kinCard() {
    var out = rect(110, 8, 120, 184, { rx: 10, fill: '#fff', stroke: INK, sw: 1.5 });
    out += rect(110, 8, 120, 26, { rx: 10, fill: KIN.red, fo: 0.85 }) + rect(110, 24, 120, 10, { fill: KIN.red, fo: 0.85 });
    out += circ(130, 30, 14, { fill: '#fff', stroke: INK, sw: 2 }) + txt(130, 35.5, '3', { size: 15, bold: true });
    out += rect(152, 16, 66, 5, { rx: 2, fill: '#fff', fo: 0.85 });
    out += rect(120, 52, 100, 46, { rx: 5, fill: INK, fo: 0.07 });
    out += rect(120, 106, 100, 44, { rx: 5, stroke: INK, sw: 1, so: 0.4 }) + rect(128, 116, 76, 4, { rx: 2, fill: INK, fo: 0.25 }) + rect(128, 126, 60, 4, { rx: 2, fill: INK, fo: 0.25 }) + rect(128, 136, 70, 4, { rx: 2, fill: INK, fo: 0.25 });
    out += rect(116, 160, 108, 26, { rx: 6, fill: KIN.green, fo: 0.3, stroke: KIN.green, sw: 1.5 });
    out += circ(134, 173, 9, { fill: KIN.green }) + txt(134, 177, '1', { size: 11.5, bold: true, fill: '#fff' });
    out += lead(101, 30, 115, 30) + txt(98, 34, 'сила', { anchor: 'end', size: 11 });
    out += lead(232, 20, 246, 20) + txt(249, 24, 'колір', { anchor: 'start', size: 11 });
    out += lead(101, 128, 119, 128) + txt(98, 132, 'властивості', { anchor: 'end', size: 11 });
    out += lead(226, 173, 246, 173) + txt(249, 177, 'посилення', { anchor: 'start', size: 11 });
    return {
      svg: svg(340, 200, 'Схема карти шукача: сила, колір, властивості, смужка посилення', out),
      caption: 'Верх карти працює, коли граєш її сам. Нижня смужка працює, коли картою підсилюєш чужу дію, і її колір може бути іншим.'
    };
  }

  function kinAttempt() {
    var out = '';
    out += rect(14, 14, 44, 56, { rx: 5, fill: '#fff', stroke: INK, sw: 1.2 }) + rect(18, 18, 36, 9, { rx: 2, fill: KIN.red }) + txt(36, 54, '3', { size: 20, bold: true });
    out += txt(36, 86, 'сила карти', { size: 10, opacity: 0.75 });
    out += txt(74, 48, '+', { size: 17, bold: true });
    out += rect(90, 30, 46, 22, { rx: 5, fill: KIN.red, fo: 0.3, stroke: KIN.red, sw: 1.5 }) + txt(113, 46, '1', { size: 13, bold: true });
    out += txt(113, 86, 'посилення', { size: 10, opacity: 0.75 });
    out += txt(152, 48, '+', { size: 17, bold: true });
    [KIN.red, KIN.green, KIN.red, '#fff'].forEach(function (c, i) { out += die(166 + (i % 2) * 22, 22 + Math.floor(i / 2) * 22, 18, c); });
    out += txt(187, 86, '3 збіги', { size: 10, opacity: 0.75 });
    out += txt(226, 48, '=', { size: 17, bold: true });
    out += circ(270, 42, 24, { fill: '#fff', stroke: INK, sw: 2 }) + txt(270, 49, '7', { size: 20, bold: true });
    out += txt(270, 86, 'прогрес', { size: 10, opacity: 0.75 });
    out += txt(170, 108, 'червоний виклик: рахуються червоні грані та біле Світло', { size: 10, opacity: 0.7 });
    return {
      svg: svg(340, 116, 'Прогрес: сила карти плюс посилення плюс кубики, що збіглися з кольором виклику', out),
      caption: 'Прогрес за спробу: сила зіграної карти, до двох посилень і кожен кубик кольору виклику. Набралося стільки, яка складність, і виклик подолано.'
    };
  }

  function kinSteps() {
    return {
      svg: ladder('Чотири кроки проходження виклику', [
        { t: 'Карта', s: 'за бажанням зіграй одну карту кольору виклику' },
        { t: 'Посилення', s: 'інші шукачі додають до двох карт' },
        { t: 'Кубики', s: 'кинь усі чотири, навіть якщо карту не грав' },
        { t: 'Підсумок', s: 'поклади прогрес: виклик подолано чи провалено' }
      ]),
      caption: 'Кожна спроба йде цими кроками. Прогрес на невдалому виклику залишається лежати до наступної спроби.'
    };
  }


  /* ---------- Манчкін ---------- */

  var MK = { door: '#8a5a3c', gold: '#e2ae00' };

  function mkCover() {
    var out = '';
    out += rect(40, 28, 70, 100, { rx: 8, fill: MK.door, stroke: CARD, sw: 2 });
    out += path('M58 112 V70 a17 17 0 0 1 34 0 V112 Z', { fill: CARD, opacity: 0.9 }) + circ(86, 94, 2.5, { fill: MK.door });
    out += rect(126, 28, 70, 100, { rx: 8, fill: MK.gold, stroke: CARD, sw: 2 });
    out += rect(143, 74, 36, 26, { rx: 4, fill: CARD, opacity: 0.9 }) + path('M143 76 a18 14 0 0 1 36 0 Z', { fill: CARD, opacity: 0.9 }) + rect(158, 80, 6, 8, { fill: MK.gold });
    out += monster(236, 62, 20) + poly([[222, 46], [226, 34], [232, 46]], { fill: RED }) + poly([[240, 46], [246, 34], [250, 46]], { fill: RED });
    out += die(222, 98, 28, '#fff') + circ(230, 106, 2.5, { fill: INK }) + circ(242, 118, 2.5, { fill: INK }) + circ(236, 112, 2.5, { fill: INK });
    out += circ(284, 112, 17, { fill: '#fff', stroke: INK, sw: 2 }) + txt(284, 118, '10', { size: 15, bold: true });
    return svg(320, 150, 'Колода дверей, колода скарбів, потвора, кубик і позначка десятого рівня', out);
  }

  function mkTurn() {
    return {
      svg: ladder('Чотири фази ходу', [
        { t: 'Виламуй двері', s: 'відкрий карту дверей: потвора, прокляття чи щось інше' },
        { t: 'Шукай собі пригоди', s: 'потвори не було? можеш зіграти потвору з руки' },
        { t: 'Обшукай кімнату', s: 'або замість пригод візьми ще карту дверей потай' },
        { t: 'Роздача слонів', s: 'у руці більше 5 карт? зайві грай або роздай' }
      ]),
      caption: 'Друга й третя фази виключають одна одну: або шукаєш пригоди, або обшукуєш кімнату. Після бою чи втечі кімнату не обшукують.'
    };
  }

  function mkFight() {
    var out = '';
    out += circ(52, 44, 24, { fill: '#fff', stroke: INK, sw: 2 }) + txt(52, 51, '4', { size: 20, bold: true }) + txt(52, 86, 'твій рівень', { size: 10.5, opacity: 0.75 });
    out += txt(92, 51, '+', { size: 18, bold: true });
    out += rect(108, 22, 44, 44, { rx: 8, fill: MK.gold, fo: 0.4, stroke: INK, sw: 1.5 }) + txt(130, 51, '5', { size: 20, bold: true }) + txt(130, 86, 'бонуси манаток', { size: 10.5, opacity: 0.75 });
    out += txt(172, 51, '=', { size: 18, bold: true });
    out += txt(198, 52, '9', { size: 24, bold: true, fill: GREEN });
    out += txt(226, 51, '>', { size: 22, bold: true });
    out += monster(280, 44, 24) + txt(280, 52, '8', { size: 20, bold: true, fill: '#fff' }) + txt(280, 86, 'рівень потвори', { size: 10.5, opacity: 0.75 });
    return {
      svg: svg(340, 96, 'Бойова сила гравця дев’ять проти потвори восьмого рівня', out),
      caption: 'Твоя бойова сила має бути строго більшою за силу потвори. За нічиєї перемагає потвора.'
    };
  }

  function mkGear() {
    var out = pawn(170, 118, '#2463c9', 2.6);
    function slot(x, y, w, label, n) {
      out += rect(x, y, w, 30, { rx: 7, fill: '#fff', stroke: INK, sw: 1.2 }) + txt(x + w / 2, y + 14, label, { size: 10.5, bold: true }) + txt(x + w / 2, y + 25, n, { size: 9.5, opacity: 0.7 });
    }
    slot(16, 8, 96, 'на голову', '1 річ');
    slot(228, 8, 96, 'обладунок', '1 річ');
    slot(16, 62, 96, 'у руки', '2 руки на все');
    slot(228, 62, 96, 'велика манатка', 'лише 1');
    slot(122, 126, 96, 'на ноги', '1 пара');
    out += lead(112, 28, 158, 56) + lead(228, 28, 182, 76) + lead(112, 78, 148, 92) + lead(228, 78, 196, 96);
    return {
      svg: svg(340, 162, 'Що можна носити: одна річ на голову, один обладунок, одна пара взуття, дві руки, одна велика манатка', out),
      caption: 'Носити можна скільки завгодно дрібних манаток, але працює лише по одній на кожне місце. Зайве лежить «у рюкзаку» боком і бонусів не дає.'
    };
  }

  /* ---------- Вибухові кошенята ---------- */

  function bombCat(x, y, r) {
    return poly([[x - r * 0.8, y - r * 0.5], [x - r * 0.55, y - r * 1.35], [x - r * 0.1, y - r * 0.85]], { fill: KIN.dark }) +
      poly([[x + r * 0.8, y - r * 0.5], [x + r * 0.55, y - r * 1.35], [x + r * 0.1, y - r * 0.85]], { fill: KIN.dark }) +
      circ(x, y, r, { fill: KIN.dark }) +
      circ(x - r * 0.35, y - r * 0.1, r * 0.16, { fill: '#f2c14e' }) + circ(x + r * 0.35, y - r * 0.1, r * 0.16, { fill: '#f2c14e' }) +
      path('M' + f(x + r * 0.7) + ' ' + f(y + r * 0.7) + ' q' + f(r * 0.6) + ' ' + f(r * 0.5) + ' ' + f(r * 0.9) + ' ' + f(-r * 0.1), { stroke: KIN.dark, sw: 2 }) +
      circ(x + r * 1.6, y + r * 0.6, r * 0.22, { fill: RED });
  }
  function ekCard(x, y, color, w, h) {
    w = w || 50; h = h || 68;
    return rect(x, y, w, h, { rx: 6, fill: '#fff', stroke: INK, sw: 1.5 }) + rect(x + 4, y + 4, w - 8, 10, { rx: 2, fill: color });
  }

  function ekCover() {
    var out = '';
    for (var i = 3; i >= 0; i--) out += rect(46 + i * 3, 40 - i * 3, 62, 86, { rx: 7, fill: i ? '#b3362a' : RED, stroke: CARD, sw: 1.5 });
    out += ekCard(134, 26, KIN.dark, 70, 98) + bombCat(166, 84, 17);
    out += ekCard(222, 34, GREEN, 58, 82) + path('M240 78 l8 9 l14 -18', { stroke: GREEN, sw: 4 });
    return svg(320, 150, 'Колода, карта з котом-бомбою та зелена карта знешкодження', out);
  }

  function ekTurn() {
    return {
      svg: flow('Хід: зіграй скільки завгодно карт, потім візьми одну з колоди', [
        { t: 'Грай карти', s: 'скільки хочеш, або жодної' }, { t: 'Тягни карту', s: 'це кінець ходу' }
      ], 'хід наступного гравця'),
      caption: 'Спершу граєш, потім тягнеш. Карта з колоди завжди завершує хід, і саме вона може виявитися вибуховим кошеням.'
    };
  }

  function ekSetup(spec) {
    var n = (spec && spec.n) || 4, out = '';
    out += txt(84, 16, 'гравців: ' + n, { size: 11.5, bold: true }) + txt(256, 16, 'кошенят: ' + (n - 1), { size: 11.5, bold: true });
    for (var i = 0; i < n; i++) out += pawn(84 - (n - 1) * 13 + i * 26, 62, ['#d8412f', '#2463c9', '#e9a400', '#7a3fb8', '#1f2a2e'][i], 1.1);
    out += arrow(160, 46, 188, 46, { head: 6 });
    for (var k = 0; k < n - 1; k++) out += bombCat(256 - (n - 2) * 17 + k * 34 - 4, 48, 10);
    out += txt(170, 92, 'у кожного на руці 7 карт і 1 знешкодження', { size: 10.5, opacity: 0.75 });
    return {
      svg: svg(340, 100, 'Вибухових кошенят у колоді на одне менше, ніж гравців', out),
      caption: 'Кошенят у колоді завжди на одне менше, ніж гравців. Тому рано чи пізно вибухнуть усі, крім одного.'
    };
  }

  function ekDefuse() {
    var out = ekCard(20, 18, KIN.dark) + bombCat(42, 58, 11);
    out += txt(88, 58, '+', { size: 18, bold: true });
    out += ekCard(106, 18, GREEN) + path('M120 56 l7 8 l12 -16', { stroke: GREEN, sw: 3.5 });
    out += arrow(170, 52, 204, 52, { head: 7 });
    for (var i = 4; i >= 0; i--) out += rect(224 + i * 3, 30 - i * 2.5, 52, 64, { rx: 6, fill: i ? '#b3362a' : RED, stroke: CARD, sw: 1.2 });
    out += rect(214, 58, 62, 6, { rx: 2, fill: KIN.dark, stroke: CARD, sw: 1 });
    out += txt(45, 104, 'кошеня', { size: 10.5, opacity: 0.75 }) + txt(131, 104, 'знешкодження', { size: 10.5, opacity: 0.75 }) + txt(262, 112, 'назад у колоду, будь-де', { size: 10.5, opacity: 0.75 });
    return {
      svg: svg(340, 120, 'Знешкоджене кошеня потай повертається в будь-яке місце колоди', out),
      caption: 'Знешкодив? Карту знешкодження у скид, а кошеня потай поклади в колоду куди захочеш: наверх, на дно чи рівно під карту сусіда.'
    };
  }


  /* ---------- Архетерика ---------- */

  var ARCH = '#8e2f45';
  function pips(x, y, s, n, color) {
    var c = color || INK, r = s * 0.09, a = x + s * 0.27, m = x + s * 0.5, b = x + s * 0.73, t = y + s * 0.27, mm = y + s * 0.5, bb = y + s * 0.73, out = '';
    var map = { 1: [[m, mm]], 2: [[a, t], [b, bb]], 3: [[a, t], [m, mm], [b, bb]], 4: [[a, t], [b, t], [a, bb], [b, bb]], 5: [[a, t], [b, t], [m, mm], [a, bb], [b, bb]], 6: [[a, t], [b, t], [a, mm], [b, mm], [a, bb], [b, bb]] };
    map[n].forEach(function (p) { out += circ(p[0], p[1], r, { fill: c }); });
    return rect(x, y, s, s, { rx: s * 0.18, fill: '#fff', stroke: INK, sw: 1.5 }) + out;
  }

  function archCover() {
    var out = circ(160, 78, 60, { fill: ARCH, fo: 0.14 });
    out += rect(134, 30, 52, 58, { rx: 4, fill: KIN.dark }) + rect(134, 70, 52, 10, { fill: ARCH }) + ell(160, 90, 44, 9, { fill: KIN.dark });
    out += line(232, 36, 214, 124, { stroke: KIN.dark, sw: 4 }) + circ(233, 33, 6, { fill: '#e2ae00' });
    out += pips(52, 62, 34, 5) + pips(92, 84, 34, 6);
    out += circ(272, 96, 24, { fill: '#fff', stroke: INK, sw: 1.5 }) + line(272, 96, 272, 79, { sw: 2 }) + line(272, 96, 284, 102, { sw: 2 });
    for (var h = 0; h < 12; h++) { var a = Math.PI / 6 * h; out += circ(272 + 19 * Math.sin(a), 96 - 19 * Math.cos(a), 1.2, { fill: INK }); }
    return svg(320, 150, 'Циліндр, тростина, дві гральні кістки та годинник', out);
  }

  function archTest() {
    var out = '', x0 = 20, st = 30;
    function X(v) { return x0 + (v - 2) * st; }
    out += rect(X(2), 52, X(12) - X(2), 10, { rx: 5, fill: INK, fo: 0.1 });
    for (var v = 2; v <= 12; v++) out += line(X(v), 49, X(v), 65, { sw: 1, opacity: 0.5 }) + txt(X(v), 80, v, { size: 10.5, opacity: 0.7 });
    [[3, 'Елементарно', '3+', GREEN], [5, 'Легко', '5+', '#7fae3a'], [8, 'Складно', '8+', '#e2ae00'], [10, 'Надскладно', '10+', '#e2823b'], [12, 'Відчай', '12', RED]].forEach(function (d, i) {
      var x = X(d[0]), up = i % 2 === 0;
      out += circ(x, 57, 8, { fill: d[3], stroke: CARD, sw: 1.5 });
      out += txt(d[0] === 12 ? x + 10 : x, up ? 18 : 36, d[1], { size: 10.5, bold: true, anchor: d[0] === 12 ? 'end' : 'middle' });
      out += line(x, up ? 22 : 40, x, 48, { sw: 1, opacity: 0.45 });
      out += txt(x, 96, d[2], { size: 11, bold: true });
    });
    return {
      svg: svg(340, 104, 'Шкала складності наративних тестів від 3+ до 12', out),
      caption: 'Наративний тест: кинь 2к6. Випало стільки, яка Складність, або більше, і дія вдалася. Складність називає Ведучий, зважаючи на Таланти й Тягарі персонажа.'
    };
  }

  function archFlip() {
    var out = pips(24, 20, 36, 2) + pips(66, 20, 36, 1) + txt(63, 78, 'випало 3', { size: 11, opacity: 0.75 });
    out += arrow(122, 38, 208, 38, { head: 7 }) + txt(165, 30, 'переворот', { size: 11, bold: true });
    out += pips(228, 20, 36, 5) + pips(270, 20, 36, 6) + txt(267, 78, 'стало 11', { size: 11, bold: true, fill: GREEN });
    out += txt(170, 100, 'кожну кістку перевертають протилежним боком: 2 стає 5, 1 стає 6', { size: 10, opacity: 0.7 });
    return {
      svg: svg(340, 108, 'Переворот: кістки 2 і 1 стають 5 і 6, результат 3 стає 11', out),
      caption: 'Переворот міняє результат на протилежний: 2 на 12, 3 на 11, 4 на 10 і так далі. Сімка залишається сімкою.'
    };
  }

  function archChart() {
    var out = '', x0 = 104, y0 = 44, cw = 37, ch = 22;
    out += txt(x0 + cw * 3, 14, 'Складність цілі', { size: 11.5, bold: true });
    out += el('text', { x: 16, y: y0 + ch * 3, 'font-size': 11.5, 'font-weight': 700, 'text-anchor': 'middle', fill: INK, transform: 'rotate(-90 16 ' + (y0 + ch * 3) + ')' }, 'Майстерність');
    for (var c = 1; c <= 6; c++) out += txt(x0 + (c - 0.5) * cw, 34, c, { size: 11.5, bold: true });
    for (var m = 1; m <= 6; m++) {
      out += txt(x0 - 16, y0 + (m - 0.5) * ch + 4, m, { size: 11.5, bold: true });
      for (var d = 1; d <= 6; d++) {
        var need = Math.max(3, 7 + d - m), x = x0 + (d - 1) * cw, y = y0 + (m - 1) * ch;
        out += rect(x + 1, y + 1, cw - 2, ch - 2, { rx: 4, fill: need <= 6 ? GREEN : need <= 8 ? '#e2ae00' : RED, fo: need <= 6 ? 0.16 + (7 - need) * 0.08 : need <= 8 ? 0.3 : 0.14 + (need - 8) * 0.07 });
        out += txt(x + cw / 2, y + ch / 2 + 4, need >= 12 ? '12' : need + '+', { size: 11 });
      }
    }
    out += txt(170, y0 + ch * 6 + 18, 'що треба викинути на 2к6, щоб атака чи реакція вдалася', { size: 10, opacity: 0.7 });
    return {
      svg: svg(340, 202, 'Чарт майстерності: що треба викинути залежно від майстерності атакуючого та складності цілі', out),
      caption: 'Тест Майстерності. Знайди рядок своєї Майстерності та стовпчик Складності цілі. Простіше запам’ятати так: 7 плюс Складність мінус Майстерність, але не менше ніж 3.'
    };
  }

  function archStress() {
    var out = '', segs = [['0–2', 3, '#cfd8c0', 'ясна'], ['3–6', 4, '#e9d58a', 'легкі'], ['7–9', 3, '#e9b45a', 'важкі'], ['10–11', 2, '#e2823b', 'межа'], ['12', 1, RED, '!']], x = 14;
    segs.forEach(function (sg) {
      var w = sg[1] * 24;
      out += rect(x, 28, w - 2, 22, { rx: 5, fill: sg[2] });
      out += txt(x + w / 2 - 1, 20, sg[0], { size: 11.5, bold: true });
      out += txt(x + w / 2 - 1, 66, sg[3], { size: 10.5, opacity: 0.75 });
      x += w;
    });
    out += txt(170, 88, 'ясна свідомість, легкі й важкі переживання, межа глузду, божевілля', { size: 10, opacity: 0.7 });
    return {
      svg: svg(340, 96, 'Шкала стресу від 0 до 12 з п’ятьма рівнями', out),
      caption: 'Стрес позначають на годиннику стресу в аркуші персонажа. На дванадцятій персонаж божеволіє: отримує Душевну Травму й бал Глибинного Стресу, а стрес падає до шести.'
    };
  }


  /* ---------- перша пачка з каталогу: УНО, Дуель, Доббл, Каркасон, Листи, Шл#к, Токіо ---------- */

  var UNO = { r: '#d8412f', y: '#e9b400', g: '#3f9a4f', b: '#2463c9', k: '#1f2a2e' };
  function unoCard(x, y, color, label, w, h) {
    w = w || 40; h = h || 58;
    return rect(x, y, w, h, { rx: 6, fill: color, stroke: CARD, sw: 2 }) +
      ell(x + w / 2, y + h / 2, w * 0.36, h * 0.38, { fill: '#fff' }) +
      txt(x + w / 2, y + h / 2 + 6, label, { size: 17, bold: true, fill: color === UNO.y ? '#8a6a00' : color });
  }

  function unoCover() {
    var out = '';
    out += unoCard(54, 50, UNO.b, '3') + unoCard(92, 40, UNO.g, '9') + unoCard(130, 34, UNO.r, '7') + unoCard(168, 40, UNO.y, '+2') ;
    out += rect(214, 46, 44, 62, { rx: 6, fill: UNO.k, stroke: CARD, sw: 2 });
    out += path('M236 77 L236 58 A19 19 0 0 1 255 77 Z', { fill: UNO.r }) + path('M236 77 L255 77 A19 19 0 0 1 236 96 Z', { fill: UNO.b }) + path('M236 77 L236 96 A19 19 0 0 1 217 77 Z', { fill: UNO.g }) + path('M236 77 L217 77 A19 19 0 0 1 236 58 Z', { fill: UNO.y });
    return svg(320, 150, 'Віяло кольорових карт із числами та чорна карта зміни кольору', out);
  }

  function unoMatch() {
    var out = txt(48, 16, 'на столі', { size: 10.5, opacity: 0.7 }) + unoCard(28, 24, UNO.r, '7');
    out += arrow(80, 53, 104, 53, { head: 6 });
    out += unoCard(116, 24, UNO.r, '2') + mark(true, 152, 28);
    out += unoCard(166, 24, UNO.g, '7') + mark(true, 202, 28);
    out += rect(216, 24, 40, 58, { rx: 6, fill: UNO.k, stroke: CARD, sw: 2 }) + circ(236, 53, 12, { fill: UNO.y }) + path('M236 53 L236 41 A12 12 0 0 1 248 53 Z', { fill: UNO.r }) + path('M236 53 L248 53 A12 12 0 0 1 236 65 Z', { fill: UNO.b }) + path('M236 53 L236 65 A12 12 0 0 1 224 53 Z', { fill: UNO.g }) + mark(true, 252, 28);
    out += unoCard(272, 24, UNO.b, '3') + mark(false, 308, 28);
    out += txt(136, 100, 'той самий', { size: 10 }) + txt(136, 112, 'колір', { size: 10 });
    out += txt(186, 100, 'те саме', { size: 10 }) + txt(186, 112, 'число', { size: 10 });
    out += txt(236, 100, 'чорна', { size: 10 }) + txt(236, 112, 'завжди', { size: 10 });
    out += txt(292, 100, 'не', { size: 10 }) + txt(292, 112, 'пасує', { size: 10 });
    return {
      svg: svg(340, 122, 'На червону сімку можна покласти червону карту, будь-яку сімку або чорну карту', out),
      caption: 'Класти можна карту того самого кольору, з тим самим числом чи символом або чорну. Нічого не пасує? Береш карту з колоди.'
    };
  }

  var AGE = { brown: '#8a5a3c', grey: '#8d8f98', blue: '#2f6fc4', green: '#3f9a4f', yellow: '#e2ae00', red: '#c8432f' };
  function smallCard(x, y, color, hidden) {
    return rect(x, y, 26, 34, { rx: 3, fill: hidden ? '#cfcabb' : '#fff', stroke: INK, sw: 1 }) + (hidden ? '' : rect(x + 2, y + 2, 22, 8, { rx: 1.5, fill: color }));
  }
  function pyramid(x0, y0, highlight) {
    var out = '', cols = ['brown', 'grey', 'blue', 'green', 'yellow', 'red'], k = 0;
    [2, 3, 4, 5, 6].forEach(function (n, r) {
      for (var i = 0; i < n; i++) {
        var x = x0 - n * 15 + i * 30 + 2, y = y0 + r * 19, hidden = r % 2 === 1;
        out += smallCard(x, y, AGE[cols[k++ % 6]], hidden);
        if (highlight && r === 4) out += rect(x - 1.5, y - 1.5, 29, 37, { rx: 4, stroke: GREEN, sw: 2.5 });
      }
    });
    return out;
  }

  function duelCover() {
    return svg(320, 150, 'Піраміда карт епохи: відкриті й закриті ряди', pyramid(160, 18, false));
  }
  function duelAccess() {
    var out = pyramid(120, 10, true);
    out += rect(232, 30, 16, 16, { rx: 3, stroke: GREEN, sw: 2.5 }) + txt(254, 43, 'можна брати', { anchor: 'start', size: 11 });
    out += rect(232, 60, 16, 16, { rx: 3, fill: '#cfcabb', stroke: INK, sw: 1 }) + txt(254, 73, 'долілиць', { anchor: 'start', size: 11 });
    out += txt(232, 104, 'карта звільняється,', { anchor: 'start', size: 10, opacity: 0.7 }) + txt(232, 117, 'коли забрали обидві,', { anchor: 'start', size: 10, opacity: 0.7 }) + txt(232, 130, 'що лежали на ній', { anchor: 'start', size: 10, opacity: 0.7 });
    return {
      svg: svg(340, 142, 'Брати можна лише карти, не накриті іншими', out),
      caption: 'Брати можна лише карту, яку не накриває жодна інша. Закриту карту перевертають, щойно вона звільнилася.'
    };
  }
  function duelWins() {
    return {
      svg: ladder('Три шляхи до перемоги', [
        { t: 'Військова перевага', s: 'маркер Конфлікту в столиці суперника: гру закінчено' },
        { t: 'Наукова перевага', s: '6 різних наукових символів: гру закінчено' },
        { t: 'За очками', s: 'інакше після ІІІ Епохи рахуєте переможні бали' }
      ]),
      caption: 'Стежте за суперником: і військова, і наукова перевага закінчують гру тієї ж миті.'
    };
  }

  function dobSymbol(kind, x, y, s, color) {
    if (kind === 'circle') return circ(x, y, s, { fill: color });
    if (kind === 'square') return rect(x - s, y - s, s * 2, s * 2, { rx: 2, fill: color });
    if (kind === 'tri') return poly([[x, y - s * 1.2], [x + s * 1.1, y + s * 0.9], [x - s * 1.1, y + s * 0.9]], { fill: color });
    if (kind === 'diamond') return poly([[x, y - s * 1.3], [x + s, y], [x, y + s * 1.3], [x - s, y]], { fill: color });
    if (kind === 'ring') return circ(x, y, s, { stroke: color, sw: 3.5 });
    return line(x - s, y - s, x + s, y + s, { stroke: color, sw: 4 }) + line(x - s, y + s, x + s, y - s, { stroke: color, sw: 4 });
  }
  function dobCard(cx, cy, list, hi) {
    var out = circ(cx, cy, 50, { fill: '#fff', stroke: INK, sw: 1.5 });
    list.forEach(function (it, i) {
      var a = Math.PI * 2 * i / (list.length - 1), x = i === 0 ? cx : cx + 31 * Math.cos(a), y = i === 0 ? cy : cy + 31 * Math.sin(a);
      if (it[0] === hi) out += circ(x, y, 15, { stroke: GREEN, sw: 2.5 });
      out += dobSymbol(it[0], x, y, it[2] || 8, it[1]);
    });
    return out;
  }
  function dobPairBody() {
    return dobCard(92, 70, [['tri', '#e2ae00', 9], ['circle', '#d8412f'], ['square', '#2463c9'], ['diamond', '#7a3fb8'], ['ring', '#3f9a4f'], ['cross', '#1f2a2e', 7], ['circle', '#e07a1f', 6]], 'diamond') +
      dobCard(228, 70, [['ring', '#d8412f', 9], ['square', '#3f9a4f', 7], ['cross', '#2463c9', 7], ['diamond', '#7a3fb8', 10], ['tri', '#1f2a2e', 7], ['circle', '#2f8fa8', 6], ['square', '#e9a400', 6]], 'diamond');
  }
  function dobCover() { return svg(320, 140, 'Дві круглі картки з символами, один символ спільний', dobPairBody()); }
  function dobPair() {
    return {
      svg: svg(320, 140, 'Дві картки, на яких збігається рівно один символ', dobPairBody()),
      caption: 'На будь-яких двох картках збігається рівно одне зображення. Воно може бути різного розміру, але форма й колір ті самі.'
    };
  }

  function carcTile(x, y, kind) {
    var s = 46, out = rect(x, y, s, s, { rx: 3, fill: '#8fbf4d', stroke: CARD, sw: 1.5 });
    if (kind === 'road') out += rect(x, y + s / 2 - 4, s, 8, { fill: '#e9dcb5' });
    if (kind === 'turn') out += path('M' + x + ' ' + (y + s / 2) + ' Q' + (x + s / 2) + ' ' + (y + s / 2) + ' ' + (x + s / 2) + ' ' + (y + s), { stroke: '#e9dcb5', sw: 8 });
    if (kind === 'city') out += path('M' + x + ' ' + y + ' H' + (x + s) + ' Q' + (x + s / 2) + ' ' + (y + s * 0.75) + ' ' + x + ' ' + y + ' Z', { fill: '#b5743b' });
    if (kind === 'cityfull') out += rect(x + 1, y + 1, s - 2, s - 2, { rx: 3, fill: '#b5743b' });
    if (kind === 'cloister') out += rect(x + 15, y + 17, 16, 14, { fill: '#c8432f' }) + poly([[x + 13, y + 17], [x + 23, y + 8], [x + 33, y + 17]], { fill: '#8a5a3c' });
    return out;
  }
  function carcCover() {
    var out = carcTile(66, 28, 'city') + carcTile(112, 28, 'cityfull') + carcTile(158, 28, 'road') + carcTile(204, 28, 'cloister');
    out += carcTile(66, 74, 'road') + carcTile(112, 74, 'turn') + carcTile(158, 74, 'city') + carcTile(204, 74, 'road');
    out += pawn(135, 62, '#d8412f', 0.8) + pawn(227, 60, '#2463c9', 0.8) + pawn(90, 104, '#e9a400', 0.8);
    return svg(320, 150, 'Плитки з дорогами, містом і монастирем та фігурки підданців', out);
  }
  function carcScore() {
    var out = '', rows = [['road', 'Дорога', '1 очко за плитку'], ['cityfull', 'Місто', '2 очки за плитку та герб'], ['cloister', 'Монастир', '9 очок, коли оточений'], ['', 'Поле', '3 очки за кожне завершене місто поруч']];
    rows.forEach(function (r, i) {
      var y = 6 + i * 40;
      out += carcTile(10, y - 5, r[0]).replace(/width="46" height="46"/, 'width="46" height="46"');
      out += txt(70, y + 16, r[1], { anchor: 'start', size: 12, bold: true }) + txt(70, y + 31, r[2], { anchor: 'start', size: 10.5, opacity: 0.75 });
    });
    return {
      svg: svg(340, 170, 'Очки за дорогу, місто, монастир і поле', out),
      caption: 'Дороги, міста й монастирі приносять очки, щойно завершені, і підданець повертається до вас. Поля рахують лише наприкінці гри.'
    };
  }

  function loveCover() {
    var out = rect(70, 40, 110, 74, { rx: 6, fill: '#fff', stroke: INK, sw: 1.5 }) + path('M70 42 L125 84 L180 42', { stroke: INK, sw: 1.5 });
    out += circ(125, 88, 13, { fill: '#c2447e', stroke: CARD, sw: 2 }) + path('M125 95 l-7 -8 a4 4 0 0 1 7 -4 a4 4 0 0 1 7 4 z', { fill: '#fff' });
    out += rect(200, 28, 56, 82, { rx: 7, fill: '#fff', stroke: INK, sw: 1.5 }) + circ(214, 42, 9, { fill: '#c2447e' }) + txt(214, 46.5, '9', { size: 12, bold: true, fill: '#fff' }) + rect(208, 58, 40, 30, { rx: 4, fill: INK, fo: 0.08 });
    return svg(320, 150, 'Конверт із сургучевою печаткою та карта персонажа з числом', out);
  }
  function loveTurn() {
    return {
      svg: flow('Хід: взяти карту з колоди, зіграти одну з двох', [
        { t: 'Візьми карту', s: 'тепер у руці дві' }, { t: 'Зіграй одну', s: 'виконай її властивість' }
      ], 'хід наступного гравця'),
      caption: 'У руці завжди одна карта. Береш другу, одну з двох граєш перед собою горілиць, і її властивість спрацьовує.'
    };
  }

  function ntCard(x, y, n) {
    return rect(x, y, 44, 62, { rx: 6, fill: '#fff', stroke: INK, sw: 1.5 }) + txt(x + 22, y + 38, n, { size: 19, bold: true });
  }
  function chip(x, y) { return circ(x, y, 7, { fill: RED, stroke: CARD, sw: 1.5 }); }
  function ntCover() {
    var out = '';
    for (var i = 2; i >= 0; i--) out += rect(84 + i * 3, 42 - i * 3, 50, 70, { rx: 6, fill: '#3a4a5a', stroke: CARD, sw: 1.5 });
    out += ntCard(164, 40, '24') + chip(174, 112) + chip(190, 116) + chip(206, 111);
    out += chip(248, 96) + chip(262, 104) + chip(244, 112);
    return svg(320, 150, 'Колода, відкрита карта з числом 24 і червоні фішки на ній', out);
  }
  function ntRuns() {
    var out = ntCard(10, 14, '24') + ntCard(58, 14, '25') + ntCard(106, 14, '26') + ntCard(174, 14, '31');
    out += rect(6, 10, 52, 70, { rx: 8, stroke: GREEN, sw: 2.5 });
    out += txt(80, 96, 'ряд: рахується лише 24', { size: 10.5 }) + txt(196, 96, '31', { size: 10.5 });
    out += chip(252, 36) + chip(270, 36) + chip(288, 36) + chip(261, 54) + chip(279, 54);
    out += txt(270, 96, 'фішки: −5', { size: 10.5 });
    out += txt(170, 122, '24 + 31 − 5 = 50 штрафних балів', { size: 12, bold: true });
    return {
      svg: svg(340, 132, 'Підрахунок: із ряду сусідніх карт рахується лише найменша, фішки віднімаються', out),
      caption: 'Карти з числами поспіль утворюють ряд, і з нього рахується лише найменша. Кожна фішка, що залишилась, знімає один бал. У кого балів найменше, той переміг.'
    };
  }

  function kotCover() {
    var out = '';
    [[20, 70, 26, 80], [50, 50, 30, 100], [84, 82, 24, 68], [232, 60, 28, 90], [264, 84, 30, 66]].forEach(function (b) {
      out += rect(b[0], b[1], b[2], b[3], { fill: '#56655e' });
      for (var k = 0; k < 3; k++) out += rect(b[0] + 5, b[1] + 8 + k * 16, 5, 7, { fill: '#f2c14e' }) + rect(b[0] + b[2] - 10, b[1] + 8 + k * 16, 5, 7, { fill: '#f2c14e' });
    });
    out += circ(160, 86, 40, { fill: '#3f9a4f', stroke: CARD, sw: 2 }) + poly([[132, 58], [138, 36], [150, 52]], { fill: '#3f9a4f' }) + poly([[188, 58], [182, 36], [170, 52]], { fill: '#3f9a4f' });
    out += circ(146, 78, 6, { fill: '#fff' }) + circ(174, 78, 6, { fill: '#fff' }) + circ(146, 78, 2.5, { fill: INK }) + circ(174, 78, 2.5, { fill: INK });
    out += path('M140 100 l8 8 l8 -8 l8 8 l8 -8 l8 8', { stroke: '#fff', sw: 3 });
    return svg(320, 150, 'Зелений монстр серед хмарочосів', out);
  }
  function kotDice() {
    var out = '', faces = [['1', 'бали за три'], ['2', 'однакові'], ['3', 'числа']];
    faces.forEach(function (fc, i) { out += die(14 + i * 40, 14, 32, '#1f2a2e') + txt(30 + i * 40, 37, fc[0], { size: 17, bold: true, fill: '#9be36b' }); });
    out += txt(70, 64, 'три однакові числа:', { size: 10 }) + txt(70, 77, 'стільки переможних балів', { size: 10 });
    out += die(150, 14, 32, '#1f2a2e') + poly([[169, 19], [160, 32], [166, 32], [163, 42], [173, 28], [167, 28]], { fill: '#f2c14e' }) + txt(166, 64, 'енергія', { size: 10 }) + txt(166, 77, 'на карти', { size: 10 });
    out += die(214, 14, 32, '#1f2a2e') + path('M230 40 l-9 -10 a5 5 0 0 1 9 -5 a5 5 0 0 1 9 5 z', { fill: '#e55' }) + txt(230, 64, 'серце', { size: 10 }) + txt(230, 77, '+1 життя', { size: 10 });
    out += die(278, 14, 32, '#1f2a2e') + line(288, 22, 286, 38, { stroke: '#fff', sw: 2.5 }) + line(294, 20, 294, 38, { stroke: '#fff', sw: 2.5 }) + line(300, 22, 302, 38, { stroke: '#fff', sw: 2.5 }) + txt(294, 64, 'лапа', { size: 10 }) + txt(294, 77, 'удар', { size: 10 });
    return {
      svg: svg(340, 88, 'Грані кубика: числа, енергія, серце, лапа', out),
      caption: 'Шість кубиків, до трьох кидків. Після останнього виконуєш усе, що випало. Лапа б’є тих, хто в Токіо, якщо ти поза містом, і всіх поза містом, якщо ти в Токіо.'
    };
  }


  /* ---------- Острів Котів ---------- */

  var CAT = { g: '#4f9a4c', b: '#2f6fc4', o: '#e07a1f', r: '#c8432f', p: '#7a3fb8', wood: '#d9c59a' };
  function gridCells(x0, y0, c, cells, color) {
    return cells.map(function (q) { return rect(x0 + q[0] * c + 1, y0 + q[1] * c + 1, c - 2, c - 2, { rx: 3, fill: color }); }).join('');
  }
  function shipGrid(x0, y0, c, cols, rows) {
    var out = rect(x0 - 4, y0 - 4, cols * c + 8, rows * c + 8, { rx: 10, fill: CAT.wood, stroke: INK, sw: 1.2 });
    for (var i = 0; i < cols; i++) for (var r = 0; r < rows; r++) out += rect(x0 + i * c + 1, y0 + r * c + 1, c - 2, c - 2, { rx: 3, fill: '#fff', fo: 0.45 });
    return out;
  }

  function catsCover() {
    var c = 20, x0 = 70, y0 = 28, out = shipGrid(x0, y0, c, 9, 5);
    out += gridCells(x0, y0, c, [[0, 0], [1, 0], [1, 1], [2, 1]], CAT.g) + gridCells(x0, y0, c, [[0, 1], [0, 2], [0, 3], [1, 2]], CAT.g);
    out += gridCells(x0, y0, c, [[3, 0], [4, 0], [5, 0], [4, 1]], CAT.o) + gridCells(x0, y0, c, [[5, 1], [6, 1], [6, 2], [6, 0]], CAT.b);
    out += gridCells(x0, y0, c, [[2, 2], [3, 2], [3, 3], [4, 3], [4, 4]], CAT.p) + gridCells(x0, y0, c, [[7, 2], [8, 2], [8, 3], [8, 4]], CAT.r);
    out += gridCells(x0, y0, c, [[1, 4], [2, 4]], '#e2ae00');
    return svg(320, 150, 'Корабель із клітинок, заповнений різнокольоровими фігурними плитками котів', out);
  }

  function catsDay() {
    return {
      svg: ladder('День на острові: шість кроків', [
        { t: 'Заповнити зони', s: 'коти з мішечка: по 2 на гравця в кожну зону' },
        { t: 'Риболовля', s: 'кожен бере 20 рибин' },
        { t: 'Дослідження', s: 'відбір 7 карт, потім оплата тих, що залишаєш' },
        { t: 'Читання завдань', s: 'сині карти: загальні вголос, особисті потай' },
        { t: 'Порятунок котів', s: 'швидкість задає чергу, потім по коту за хід' },
        { t: 'Рідкісні знахідки', s: 'ошакси та скарби, по карті за хід' }
      ], 'наступний день'),
      caption: 'Гра триває п’ять днів, і кожен іде цими кроками. Наприкінці дня коти, яких не врятували, залишають гру.'
    };
  }

  function catsFamily() {
    var c = 22, out = '';
    out += shipGrid(20, 24, c, 5, 4) + gridCells(20, 24, c, [[0, 0], [1, 0], [1, 1]], CAT.g) + gridCells(20, 24, c, [[2, 1], [2, 2], [3, 2]], CAT.g) + gridCells(20, 24, c, [[0, 2], [0, 3], [1, 3]], CAT.g);
    out += mark(true, 75, 16) + txt(75, 130, 'три зелені коти торкаються', { size: 10 }) + txt(75, 143, 'сторонами: родина, 8 очок', { size: 10, bold: true });
    out += shipGrid(196, 24, c, 5, 4) + gridCells(196, 24, c, [[0, 0], [1, 0]], CAT.b) + gridCells(196, 24, c, [[2, 1], [3, 1]], CAT.b) + gridCells(196, 24, c, [[1, 2], [0, 3], [1, 3]], CAT.b);
    out += mark(false, 251, 16) + txt(251, 130, 'сині коти торкаються', { size: 10 }) + txt(251, 143, 'лише кутами: не родина', { size: 10, bold: true });
    return {
      svg: svg(340, 152, 'Родина котів: плитки одного кольору, що торкаються сторонами, а не кутами', out),
      caption: 'Котяча родина це три або більше котів одного кольору, що торкаються сторонами. Дотик кутами не рахується ані для родин, ані для викладання плиток.'
    };
  }

  function catsZones() {
    var out = '';
    out += rect(120, 20, 100, 84, { rx: 12, fill: '#8fbf4d', fo: 0.5, stroke: INK, sw: 1.2 }) + txt(170, 66, 'острів', { size: 11, opacity: 0.75 });
    out += pawn(150, 52, '#d8412f', 0.7) + pawn(170, 48, '#2463c9', 0.7) + pawn(190, 52, '#e9a400', 0.7) + txt(170, 92, 'черговість ходів', { size: 9.5, opacity: 0.7 });
    out += gridCells(20, 30, 16, [[0, 0], [1, 0], [1, 1]], CAT.g) + gridCells(64, 44, 16, [[0, 0], [0, 1], [1, 1], [0, 2]], CAT.o) + gridCells(24, 76, 16, [[0, 0], [1, 0], [2, 0]], CAT.p);
    out += gridCells(244, 30, 16, [[0, 0], [1, 0], [0, 1]], CAT.b) + gridCells(286, 48, 16, [[0, 0], [1, 0], [1, 1], [1, 2]], CAT.r) + gridCells(240, 78, 16, [[0, 0], [1, 0]], CAT.g);
    out += txt(62, 128, 'ліва зона', { size: 11, bold: true }) + txt(62, 142, 'кошик і 3 рибини', { size: 10.5 });
    out += txt(278, 128, 'права зона', { size: 11, bold: true }) + txt(278, 142, 'кошик і 5 рибин', { size: 10.5 });
    return {
      svg: svg(340, 150, 'Острів посередині, ліворуч зона по 3 рибини за кота, праворуч по 5', out),
      caption: 'Щоб урятувати кота, потрібен вільний кошик і риба: 3 рибини за кота з лівої зони, 5 з правої.'
    };
  }


  /* ---------- Евердел ---------- */

  function evCover() {
    var out = rect(150, 70, 22, 70, { fill: '#8a5a3c' });
    out += circ(161, 52, 40, { fill: '#4f8a4c' }) + circ(128, 68, 24, { fill: '#5d9a52' }) + circ(194, 68, 24, { fill: '#5d9a52' });
    out += circ(150, 40, 5, { fill: '#e2ae00' }) + circ(176, 58, 5, { fill: '#c8432f' }) + circ(138, 64, 5, { fill: '#e2ae00' });
    out += path('M0 140 Q80 120 160 138 T320 132 V150 H0 Z', { fill: '#8fbf4d' });
    out += rect(30, 78, 34, 46, { rx: 4, fill: '#fff', stroke: INK, sw: 1.2 }) + rect(33, 81, 28, 8, { rx: 2, fill: '#4f8a4c' });
    out += rect(70, 84, 34, 46, { rx: 4, fill: '#fff', stroke: INK, sw: 1.2 }) + rect(73, 87, 28, 8, { rx: 2, fill: '#c8432f' });
    out += rect(222, 82, 34, 46, { rx: 4, fill: '#fff', stroke: INK, sw: 1.2 }) + rect(225, 85, 28, 8, { rx: 2, fill: '#2f6fc4' });
    out += rect(262, 78, 34, 46, { rx: 4, fill: '#fff', stroke: INK, sw: 1.2 }) + rect(265, 81, 28, 8, { rx: 2, fill: '#7a3fb8' });
    out += pawn(124, 140, '#e07a1f', 0.8) + pawn(204, 140, '#2463c9', 0.8);
    return svg(320, 150, 'Велике дерево, карти містечка довкола й фішки звірят', out);
  }
  function evTurn() {
    return {
      svg: options('Хід: одна з трьох дій', [
        { t: 'Фішка', s: 'постав на місцину,', s2: 'візьми ресурси' },
        { t: 'Карта', s: 'заплати й додай', s2: 'у містечко' },
        { t: 'Нова пора', s: 'забери фішки,', s2: 'отримай бонус' }
      ]),
      caption: 'У свій хід робиш рівно одну дію з трьох. Чекати чи пропускати не можна.'
    };
  }
  function evSeasons() {
    return {
      svg: ladder('Пори року одного гравця', [
        { t: 'Початок гри', s: '2 фішки звірят' },
        { t: 'Весна', s: '+1 фішка, спрацьовують усі зелені карти' },
        { t: 'Літо', s: '+1 фішка, візьми 2 карти з Левади' },
        { t: 'Осінь', s: '+2 фішки, спрацьовують усі зелені карти' },
        { t: 'Пас', s: 'коли нічого більше не можеш або не хочеш' }
      ]),
      caption: 'Кожен проходить пори року у власному темпі. Хтось може бути вже в осені, коли інший ще навесні.'
    };
  }

  /* ---------- Глибокий жаль ---------- */

  function drCover() {
    var out = rect(0, 62, 320, 88, { fill: '#1f3b57' }) + rect(0, 96, 320, 54, { fill: '#162c44' }) + rect(0, 124, 320, 26, { fill: '#0e1e30' });
    out += path('M0 62 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V70 H0 Z', { fill: '#1f3b57' });
    out += path('M122 60 h76 l-12 -18 h-52 Z', { fill: '#8a5a3c', stroke: CARD, sw: 1.5 }) + line(160, 42, 160, 14, { stroke: INK, sw: 2 }) + poly([[160, 14], [186, 30], [160, 38]], { fill: '#fff', stroke: INK, sw: 1 });
    out += line(190, 46, 214, 104, { stroke: CARD, sw: 1 });
    function fish(x, y, s, c) { return ell(x, y, 12 * s, 6 * s, { fill: c }) + poly([[x + 11 * s, y], [x + 19 * s, y - 6 * s], [x + 19 * s, y + 6 * s]], { fill: c }); }
    out += fish(60, 84, 1, '#8fc3d6') + fish(250, 86, 0.9, '#8fc3d6') + fish(96, 112, 1.2, '#6f9db8') + fish(214, 110, 1.1, '#b03060') + fish(150, 136, 1.5, '#7a3fb8');
    out += circ(143, 133, 2, { fill: '#e2ae00' });
    return svg(320, 150, 'Човен на хвилях, під ним три шари глибини з рибами', out);
  }
  function drDay() {
    return {
      svg: ladder('Чотири фази дня', [
        { t: 'Старт', s: 'ефект нового дня, човни підмотуються' },
        { t: 'Оновлення', s: 'кинь кубики, передай рятувальний круг' },
        { t: 'Оголошення намірів', s: 'море чи порт, вудилище й котушка' },
        { t: 'Дія', s: 'по одній дії по колу, доки всі не спасують' }
      ], 'наступний день'),
      caption: 'Гра триває шість днів, від понеділка до суботи. У перший день фаз «Старт» і «Оголошення намірів» немає: усі одразу в морі.'
    };
  }
  function drSea() {
    var out = '', cols = ['#2f6f9a', '#1f4f78', '#12304f'];
    ['I', 'II', 'III'].forEach(function (d, r) {
      var y = 14 + r * 40;
      out += rect(40, y, 250, 34, { rx: 6, fill: cols[r] }) + txt(22, y + 22, d, { size: 13, bold: true });
      for (var i = 0; i < 3; i++) {
        for (var k = 2; k >= 0; k--) out += rect(54 + i * 58 + k * 2, y + 5 - k, 34, 24, { rx: 3, fill: k ? '#cfd8e0' : '#fff', stroke: INK, sw: 0.8 });
      }
      out += rect(240, y + 5, 34, 24, { rx: 3, stroke: CARD, sw: 1.2, dash: '3 3' });
    });
    out += path('M312 20 h-16 l3 8 h10 Z', { fill: '#8a5a3c' }) + arrow(304, 34, 304, 62, { head: 5, sw: 1.5 });
    out += txt(114, 146, 'три косяки на кожній глибині', { size: 10.5, opacity: 0.75 }) + txt(257, 146, 'цвинтар', { size: 10.5, opacity: 0.75 });
    return {
      svg: svg(340, 152, 'Море: три глибини, на кожній три косяки риб і цвинтар', out),
      caption: 'Ловити можна на своїй глибині або мілкіше. Що глибше, то більша риба, дорожча і частіше химерна.'
    };
  }


  /* ---------- Ходу Героям Нема ---------- */

  function room(x, y, w, h, label, color) {
    return rect(x, y, w, h, { rx: 6, fill: color || '#56505f', stroke: CARD, sw: 1.5 }) + (label ? txt(x + w / 2, y + h - 6, label, { size: 9, fill: '#fff' }) : '');
  }
  function khCover() {
    var out = room(40, 18, 70, 50) + room(116, 18, 88, 50) + room(210, 18, 70, 50) + room(78, 74, 80, 54) + room(164, 74, 80, 54, '', '#7a5a2f');
    out += rect(192, 92, 24, 18, { rx: 3, fill: '#e2ae00', stroke: INK, sw: 1 }) + rect(192, 92, 24, 6, { rx: 2, fill: '#b98700' });
    out += monster(70, 42, 11) + monster(118, 100, 11) + circ(150, 46, 10, { fill: '#3f9a4f', stroke: CARD, sw: 1.5 }) + circ(146, 44, 1.6, { fill: '#fff' }) + circ(154, 44, 1.6, { fill: '#fff' });
    out += pawn(246, 62, '#2463c9', 0.85) + pawn(262, 62, '#e9a400', 0.85);
    return svg(320, 150, 'Кімнати підземелля з чудовиськами, скарбом і героями, що вдираються', out);
  }
  function khTurn() {
    return {
      svg: ladder('П’ять фаз ходу', [
        { t: 'Гра карт із руки', s: 'по одній карті, дії виконують твої чудовиська' },
        { t: 'Оновлення предметів', s: 'скинь карту з руки, щоб замінити предмети в ряду' },
        { t: 'Очищення та утримання', s: 'зігране у скид, добери до 5 карт' },
        { t: 'Вторгнення героїв', s: 'відкрий карти Гільдії, герої діють' },
        { t: 'Завершення ходу', s: 'жетон активного гравця ліворуч' }
      ]),
      caption: 'Герої вдираються після ходу кожного гравця, а не раз на коло.'
    };
  }
  function khChain() {
    var out = '', rows = [['Сховище', 'монета', 'Кузня', 'спорядження', '#e2ae00'], ['Цвинтар', 'кістка', 'Клітка', 'чудовисько', '#cfcabb'], ['Каналізація', 'жаба', 'Аптека', 'настоянка', '#3f9a4f'], ['Бібліотека', 'книга', 'Аудиторія', 'сувій', '#2f6fc4']];
    rows.forEach(function (r, i) {
      var y = 8 + i * 34;
      out += rect(4, y, 80, 26, { rx: 6, fill: '#fff', stroke: INK, sw: 1.2 }) + txt(44, y + 17, r[0], { size: 10, bold: true });
      out += arrow(87, y + 13, 104, y + 13, { head: 5 }) + circ(115, y + 13, 7, { fill: r[4], stroke: INK, sw: 1 }) + txt(125, y + 17, r[1], { anchor: 'start', size: 9.5 });
      out += arrow(160, y + 13, 177, y + 13, { head: 5 }) + rect(180, y, 68, 26, { rx: 6, fill: '#fff', stroke: INK, sw: 1.2 }) + txt(214, y + 17, r[2], { size: 10, bold: true });
      out += txt(338, y + 17, r[3], { anchor: 'end', size: 9.5, opacity: 0.75 });
    });
    return {
      svg: svg(340, 146, 'Чотири ланцюжки: кімната дає ресурс, ресурс несуть в іншу кімнату й міняють на предмет', out),
      caption: 'Активуй чудовиськом кімнату ліворуч, щоб створити ресурс. Перенеси його в кімнату праворуч і активуй її: ресурс скидається, а предмет іде у твій скид.'
    };
  }

  /* ---------- Новий Ковчег ---------- */

  function anCover() {
    var out = '', r = 17, w = 29.4, cols = { e: '#c9a46a', w: '#3f8fd0', r: '#8d8f98', k: '#e2ae00', g: '#8fbf4d' };
    var grid = ['ggeegwg', 'geekggr', 'ggeegeg', 'gwgeegg'];
    grid.forEach(function (row, ri) {
      for (var i = 0; i < row.length; i++) {
        var cx = 62 + i * w + (ri % 2 ? w / 2 : 0), cy = 30 + ri * 25.5;
        out += hex(cx, cy, r - 1, { fill: cols[row[i]], stroke: CARD, sw: 1.5 });
      }
    });
    out += circ(121, 30, 5, { fill: '#5a4a42' }) + circ(135.7, 55.5, 5, { fill: '#5a4a42' }) + circ(150.4, 81, 5, { fill: '#5a4a42' }) + circ(209, 81, 5, { fill: '#5a4a42' });
    return svg(320, 140, 'Мапа зоопарку з шестикутників: вольєри з тваринами, вода, скелі та кіоск', out);
  }
  function anRow() {
    var out = '', names = ['Карти', 'Тварини', 'Спонсори', 'Асоціація', 'Будівництво'];
    names.forEach(function (nm, i) {
      var x = 8 + i * 66, hot = i === 3;
      out += rect(x, 30, 58, 50, { rx: 6, fill: hot ? '#ffe9a8' : '#fff', stroke: INK, sw: hot ? 2.5 : 1.2 });
      out += txt(x + 29, 52, nm, { size: 8.6, bold: true }) + txt(x + 29, 70, 'сила ' + (i + 1), { size: 10, opacity: 0.75 });
    });
    out += path('M235 28 V12 H37 V24', { stroke: RED, sw: 2 }) + poly([[37, 29], [32, 21], [42, 21]], { fill: RED });
    out += txt(136, 9, 'зіграна карта йде на місце 1', { size: 10, fill: RED, bold: true });
    out += arrow(40, 92, 196, 92, { head: 6, opacity: 0.7 }) + txt(118, 106, 'решта зсуваються праворуч', { size: 10, opacity: 0.75 });
    return {
      svg: svg(340, 112, 'П’ять карт дій у ряд: сила дорівнює номеру місця, зіграна карта повертається на перше місце', out),
      caption: 'Сила дії дорівнює номеру місця, на якому лежить її карта. Зіграв карту, вона йде на місце 1, а ті, що лежали лівіше, зсуваються праворуч і стають сильнішими.'
    };
  }
  function anTracks() {
    var out = '';
    out += rect(14, 26, 312, 14, { rx: 7, fill: '#e2ae00', fo: 0.3 }) + rect(14, 58, 312, 14, { rx: 7, fill: '#3f9a4f', fo: 0.3 });
    out += txt(14, 20, 'привабливість', { anchor: 'start', size: 10.5, bold: true }) + txt(326, 90, 'збереження', { anchor: 'end', size: 10.5, bold: true });
    out += arrow(30, 33, 200, 33, { stroke: '#b98700', sw: 2.5 }) + circ(212, 33, 8, { fill: '#e2ae00', stroke: INK, sw: 1.5 });
    out += arrow(310, 65, 232, 65, { stroke: '#2f7d4a', sw: 2.5 }) + circ(220, 65, 8, { fill: '#3f9a4f', stroke: INK, sw: 1.5 });
    out += rect(196, 18, 36, 62, { rx: 6, stroke: RED, sw: 2, dash: '4 3' }) + txt(214, 104, 'зустрілись: кінець гри', { size: 10.5, bold: true, fill: RED });
    return {
      svg: svg(340, 112, 'Два лічильники рухаються назустріч: привабливість зліва направо, збереження справа наліво', out),
      caption: 'Лічильники привабливості та збереження йдуть назустріч одне одному. Коли вони опиняються в одній зоні підрахунку або розминаються, гра добігає кінця.'
    };
  }

  /* ---------- Загублені руїни Арнаку ---------- */

  function arCover() {
    var out = path('M0 150 V96 Q60 70 120 92 T240 84 T320 96 V150 Z', { fill: '#4f8a4c' });
    out += poly([[120, 110], [160, 34], [200, 110]], { fill: '#b8862f' }) + rect(150, 86, 20, 24, { fill: '#5a4a2a' }) + line(134, 84, 186, 84, { stroke: '#8a6a2a', sw: 2 }) + line(146, 60, 174, 60, { stroke: '#8a6a2a', sw: 2 });
    out += circ(52, 50, 20, { fill: '#fff', stroke: INK, sw: 2 }) + line(66, 64, 84, 82, { stroke: INK, sw: 5 });
    out += rect(236, 40, 40, 50, { rx: 4, fill: '#fff', stroke: INK, sw: 1.5 }) + line(244, 52, 268, 52, { sw: 1.5, opacity: 0.5 }) + line(244, 62, 268, 62, { sw: 1.5, opacity: 0.5 }) + line(244, 72, 262, 72, { sw: 1.5, opacity: 0.5 });
    out += pawn(96, 126, '#d8412f', 0.85) + pawn(222, 124, '#2463c9', 0.85);
    return svg(320, 150, 'Храм у джунглях, лупа, записник і фігурки археологів', out);
  }
  function arMain() {
    var out = '', items = [['Копати', 'на локації'], ['Відкрити', 'нову локацію'], ['Подолати', 'охоронця'], ['Купити', 'карту'], ['Зіграти', 'карту'], ['Дослідити', 'трек']];
    items.forEach(function (it, i) {
      var x = 8 + (i % 3) * 110, y = 8 + Math.floor(i / 3) * 56;
      out += rect(x, y, 104, 48, { rx: 8, fill: '#fff', stroke: INK, sw: 1.5 }) + txt(x + 52, y + 21, it[0], { size: 11.5, bold: true }) + txt(x + 52, y + 37, it[1], { size: 10, opacity: 0.7 });
    });
    out += txt(170, 134, 'плюс скільки завгодно додаткових дій зі значком блискавки', { size: 10, opacity: 0.75 });
    return {
      svg: svg(340, 142, 'Шість основних дій на вибір', out),
      caption: 'За хід виконуєш рівно одну основну дію. Додаткові дії з блискавкою можна робити до неї, під час і після. Немає основної дії? Пасуй.'
    };
  }
  function arTravel() {
    var out = '', y = 38;
    function ico(x, label, color) { return rect(x - 26, y - 16, 52, 32, { rx: 8, fill: color, stroke: INK, sw: 1.2 }) + txt(x, y + 4, label, { size: 10.5, bold: true, fill: '#fff' }); }
    out += ico(170, 'літак', '#7a3fb8');
    out += ico(100, 'корабель', '#2f6fc4') + ico(240, 'авто', '#c8432f');
    out += rect(144, 86, 52, 32, { rx: 8, fill: '#8a5a3c', stroke: INK, sw: 1.2 }) + txt(170, 106, 'чобіт', { size: 10.5, bold: true, fill: '#fff' });
    out += arrow(170, 56, 170, 82, { head: 6 }) + arrow(110, 56, 150, 84, { head: 6 }) + arrow(230, 56, 190, 84, { head: 6 });
    out += txt(170, 14, 'літак замінює будь-який транспорт', { size: 10.5 }) + txt(170, 134, 'будь-який транспорт оплачує чобіт; 2 монети = літак', { size: 10.5 });
    return {
      svg: svg(340, 142, 'Ієрархія транспорту: літак замінює все, корабель і авто замінюють чобіт', out),
      caption: 'Вартість подорожі платять символами транспорту з карт. Літак оплачує що завгодно, корабель і авто не замінюють одне одного, але кожен із них оплачує чобіт. За 2 монети завжди можна найняти пілота: це літак.'
    };
  }


  /* ---------- П'ять каст ---------- */

  var FT = { y: '#e2ae00', w: '#f4f2e7', g: '#3f9a4f', b: '#2f6fc4', r: '#c8432f', tileR: '#e7b8a6', tileB: '#b9cde8' };
  function ftTile(x, y, s, blue, figs) {
    var out = rect(x, y, s, s, { rx: 4, fill: blue ? FT.tileB : FT.tileR, stroke: INK, sw: 1 });
    (figs || []).forEach(function (c, i) { out += circ(x + s * (0.28 + (i % 2) * 0.44), y + s * (0.3 + Math.floor(i / 2) * 0.4), s * 0.13, { fill: FT[c], stroke: INK, sw: 0.8 }); });
    return out;
  }
  function ftCover() {
    var out = '', pal = ['yrg', 'bwg', 'rrb', 'ywb', 'ggr', 'bwy', 'wrb', 'ygg', 'rbw', 'gyr', 'bbw', 'ryg'];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 6; c++) out += ftTile(52 + c * 37, 18 + r * 39, 35, (r + c) % 3 === 0, pal[(r * 6 + c) % pal.length].split(''));
    return svg(320, 150, 'Поле з плиток двох кольорів, на кожній по три різнокольорові фігурки', out);
  }
  function ftMove() {
    var out = '', s = 46, y = 36, xs = [14, 76, 138, 200, 262];
    out += ftTile(xs[0], y, s, false, []) + ftTile(xs[1], y, s, true, ['y', 'g', 'r']) + ftTile(xs[2], y, s, false, ['w', 'b', 'y']) + ftTile(xs[3], y, s, true, ['g', 'r', 'w']) + ftTile(xs[4], y, s, false, ['b', 'b', 'g', 'b']);
    out += txt(xs[0] + s / 2, y + s / 2 + 4, 'взяв 4', { size: 10, opacity: 0.7 });
    for (var i = 0; i < 4; i++) out += arrow(xs[i] + s + 2, y + s / 2, xs[i + 1] - 2, y + s / 2, { head: 5, stroke: RED, sw: 2 });
    out += rect(xs[4] - 3, y - 3, s + 6, s + 6, { rx: 6, stroke: GREEN, sw: 2.5 });
    out += txt(170, 20, 'по одній фігурці на кожну плитку шляху', { size: 10.5 });
    out += txt(170, 104, 'остання фігурка синя, і на останній плитці вже є сині', { size: 10.5 });
    out += txt(170, 120, 'забираєш усіх синіх із цієї плитки й виконуєш дію їхньої касти', { size: 10.5, bold: true });
    return {
      svg: svg(340, 130, 'Рух фігурок: узяти всі з плитки, викладати по одній, остання має збігтися за кольором', out),
      caption: 'Узяв усі фігурки з плитки й розкладаєш по одній, рухаючись лише по прямих. На останній плитці вже має стояти фігурка того самого кольору, що й твоя остання.'
    };
  }
  function ftBid() {
    var out = '', vals = [0, 0, 0, 1, 3, 5, 8, 12, 18];
    vals.forEach(function (v, i) {
      var x = 14 + i * 35;
      out += rect(x, 30, 31, 34, { rx: 6, fill: '#e2ae00', fo: 0.12 + i * 0.09, stroke: INK, sw: 1 }) + txt(x + 15.5, 52, v, { size: 13, bold: true });
    });
    out += arrow(322, 22, 150, 22, { head: 6 }) + txt(236, 14, 'порядок ходів: від найдорожчого', { size: 10.5 });
    out += txt(170, 84, 'заплати стільки монет і стань на місце; дорожче місце ходить раніше', { size: 10, opacity: 0.75 });
    return {
      svg: svg(340, 92, 'Трек черговості ходів із цінами 0, 0, 0, 1, 3, 5, 8, 12, 18', out),
      caption: 'Щораунду кожен купує собі місце в черзі. Хто заплатив більше, той ходить раніше й матиме більший вибір на полі.'
    };
  }


  /* ---------- Земля ---------- */

  function earthGrid(x0, y0, c, numbers) {
    var out = '', k = 1, cols = ['#4f8a4c', '#8fbf4d', '#b9a36a', '#3f8f6a'];
    for (var r = 0; r < 4; r++) for (var i = 0; i < 4; i++) {
      var x = x0 + i * c, y = y0 + r * (c + 4);
      out += rect(x, y, c - 4, c, { rx: 4, fill: '#fff', stroke: INK, sw: 1 }) + rect(x + 2, y + 2, c - 8, 7, { rx: 2, fill: cols[(r + i) % 4] });
      if (numbers) out += txt(x + (c - 4) / 2, y + c - 6, k++, { size: 10, bold: true });
      else if ((r + i) % 3 === 0) out += circ(x + 8, y + c - 8, 3, { fill: '#4f8a4c' }) + circ(x + 16, y + c - 8, 3, { fill: '#4f8a4c' });
    }
    return out;
  }
  function earthCover() { return svg(320, 150, 'Поле з шістнадцяти карт чотири на чотири з паростками', earthGrid(104, 6, 30, false)); }
  function earthOrder() {
    var out = earthGrid(20, 8, 32, true);
    out += arrow(18, 150, 142, 150, { head: 6, stroke: RED, sw: 2 }) + arrow(156, 12, 156, 140, { head: 6, stroke: RED, sw: 2 });
    out += txt(176, 40, 'поле активують', { anchor: 'start', size: 11, bold: true }) + txt(176, 55, 'зліва направо,', { anchor: 'start', size: 11 }) + txt(176, 70, 'згори донизу', { anchor: 'start', size: 11 });
    out += txt(176, 100, 'острів і клімат:', { anchor: 'start', size: 11, bold: true }) + txt(176, 115, 'разом до поля', { anchor: 'start', size: 11 }) + txt(176, 130, 'або разом після', { anchor: 'start', size: 11 });
    return {
      svg: svg(340, 162, 'Порядок активації властивостей на полі чотири на чотири', out),
      caption: 'Властивості потрібного кольору спрацьовують по одному разу, суворо по порядку: рядок за рядком. Острів і клімат активують або перед полем, або після нього.'
    };
  }
  function earthActions() {
    var out = '', rows = [['Посадка', '#4f8a4c', 'посади до 2 карт,', 'візьми 4 і залиш 1', 'посади 1 карту,', 'візьми 1'], ['Компостування', '#c8432f', '5 ґрунту,', '2 карти в компост', '2 ґрунту або', '2 карти в компост'], ['Полив', '#3f8fd0', 'до 6 паростків,', '2 ґрунту', 'до 2 паростків', 'або 2 ґрунту'], ['Вирощування', '#e2ae00', 'візьми 4 карти,', 'до 2 приросту', 'візьми 2 карти', 'або до 2 приросту']];
    out += txt(170, 12, 'активний гравець', { size: 10.5, bold: true }) + txt(280, 12, 'усі інші', { size: 10.5, bold: true });
    rows.forEach(function (r, i) {
      var y = 20 + i * 38;
      out += rect(4, y, 332, 34, { rx: 7, fill: r[1], fo: 0.14 }) + rect(4, y, 6, 34, { rx: 3, fill: r[1] });
      out += txt(16, y + 21, r[0], { anchor: 'start', size: 11, bold: true });
      out += txt(170, y + 15, r[2], { size: 9.5 }) + txt(170, y + 27, r[3], { size: 9.5 });
      out += txt(280, y + 15, r[4], { size: 9.5 }) + txt(280, y + 27, r[5], { size: 9.5 });
    });
    return {
      svg: svg(340, 176, 'Чотири дії: що отримує активний гравець і що всі інші', out),
      caption: 'Активний гравець обирає одну дію й отримує сильніший ефект. Усі інші одразу виконують слабший. Потім кожен активує властивості цього кольору.'
    };
  }

  /* ---------- Таверни Тіфенталя ---------- */

  function tavCover() {
    var out = rect(40, 34, 180, 92, { rx: 8, fill: '#b98a5a', stroke: INK, sw: 1.5 }) + poly([[30, 36], [130, 6], [230, 36]], { fill: '#8a4a3c', stroke: INK, sw: 1.5 });
    [0, 1, 2].forEach(function (i) { out += rect(56 + i * 54, 50, 40, 26, { rx: 5, fill: '#fff', stroke: INK, sw: 1 }) + rect(59 + i * 54, 53, 34, 6, { rx: 2, fill: ['#c8432f', '#2f6fc4', '#3f9a4f'][i] }); });
    out += pips(60, 88, 24, 4) + pips(92, 88, 24, 6) + pips(124, 88, 24, 1);
    out += rect(246, 62, 40, 54, { rx: 6, fill: '#e2ae00', stroke: INK, sw: 1.5 }) + rect(246, 54, 40, 14, { rx: 7, fill: '#fff', stroke: INK, sw: 1.5 }) + path('M286 74 q18 4 0 28', { stroke: INK, sw: 3 });
    return svg(320, 150, 'Таверна зі столами, кубиками на них і кухлем пива', out);
  }
  function tavRound() {
    return {
      svg: ladder('Сім фаз вечора', [
        { t: 'Новий вечір у таверні', s: 'посуньте Місяць, візьміть бонус раунду' },
        { t: 'Які люди!', s: 'відкривай карти з колоди, доки всі столи не зайняті' },
        { t: 'Кельнерко!', s: 'кинь по кубику свого кольору за кожну кельнерку' },
        { t: 'Чого бажаєте?', s: 'драфт білих кубиків: бери 1, передавай ліворуч' },
        { t: 'Який вибір!', s: 'розклади кубики на місця дій' },
        { t: 'Час подавати!', s: 'по черзі кожен виконує всі свої дії' },
        { t: 'Зачиняємося!', s: 'усі відкриті карти у скид, кухоль ліворуч' }
      ]),
      caption: 'Гра триває вісім вечорів. Майже всі фази одночасні; по черзі ходять лише у фазі «Час подавати!».'
    };
  }
  function tavLoop() {
    return {
      svg: flow('Кубики дають талери й пиво, за них купуєш карти, карти приходять наступного вечора', [
        { t: 'Кубики', s: 'на гостей і дії' }, { t: 'Талери й пиво', s: 'згорають увечері' }, { t: 'Нова карта', s: 'на верх колоди' }
      ], 'наступного вечора вона вже на столі'),
      caption: 'Куплена карта лягає долілиць на верх твоєї колоди, тож гарантовано прийде наступного вечора. Невитрачені талери й пиво згорають, крім тих, що вмістились у сейф і льох.'
    };
  }

  /* ---------- Прадавній жах ---------- */

  function ehCover() {
    var out = circ(160, 78, 62, { fill: '#2f4858' }) + ell(160, 78, 62, 24, { stroke: CARD, sw: 1, opacity: 0.35 }) + ell(160, 78, 26, 62, { stroke: CARD, sw: 1, opacity: 0.35 });
    out += path('M118 60 q16 -16 34 -6 q6 14 -10 22 q-18 6 -24 -16 Z', { fill: '#4f8a4c' }) + path('M170 74 q20 -10 34 4 q2 18 -16 26 q-18 -4 -18 -30 Z', { fill: '#4f8a4c' });
    out += circ(140, 104, 9, { fill: '#7a3fb8', stroke: CARD, sw: 1.5 }) + circ(140, 104, 4, { fill: '#1f2a2e' }) + circ(196, 52, 9, { fill: '#7a3fb8', stroke: CARD, sw: 1.5 }) + circ(196, 52, 4, { fill: '#1f2a2e' });
    out += pawn(128, 72, '#e9a400', 0.8) + pawn(190, 96, '#d8412f', 0.8) + monster(232, 110, 9);
    out += circ(64, 40, 16, { fill: '#fff', stroke: RED, sw: 2.5 }) + txt(64, 45, '15', { size: 13, bold: true });
    return svg(320, 150, 'Земна куля з воротами, дослідниками й лічильником приреченості', out);
  }
  function ehRound() {
    return {
      svg: flow('Три фази раунду: дії, зустрічі, міт', [
        { t: 'Фаза дій', s: 'до 2 різних дій' }, { t: 'Фаза зустрічей', s: 'бій або 1 зустріч' }, { t: 'Фаза міту', s: '1 карта міту' }
      ], 'наступний раунд'),
      caption: 'У кожній фазі першим діє головний дослідник, далі за годинниковою стрілкою.'
    };
  }
  function ehCombat() {
    return {
      svg: ladder('Бій із монстром: дві перевірки', [
        { t: 'Перевірка волі', s: 'втрать розум: жах монстра мінус твої успіхи' },
        { t: 'Перевірка сили', s: 'втрать здоров’я: шкода монстра мінус твої успіхи' },
        { t: 'Поранення монстра', s: 'стільки, скільки успіхів у перевірці сили' }
      ]),
      caption: 'Кожна 5 або 6 на кубику це успіх. Монстр переможений, коли поранень стільки ж, скільки його стійкість. Поранення на ньому залишаються.'
    };
  }

  /* ---------- Коса ---------- */

  function scCover() {
    var out = '', cols = ['#8fbf4d', '#b9a36a', '#4f8a4c', '#dfe6ea', '#8d8f98', '#3f8fd0', '#c9a46a'];
    for (var r = 0; r < 3; r++) for (var i = 0; i < 6; i++) {
      var cx = 70 + i * 36 + (r % 2 ? 18 : 0), cy = 34 + r * 31;
      out += hex(cx, cy, 20, { fill: cols[(r * 2 + i) % 7], stroke: CARD, sw: 1.5 });
    }
    out += rect(134, 52, 20, 22, { rx: 4, fill: '#d8412f', stroke: CARD, sw: 1.5 }) + rect(138, 74, 4, 8, { fill: '#d8412f' }) + rect(146, 74, 4, 8, { fill: '#d8412f' });
    out += pawn(106, 44, '#d8412f', 0.6) + pawn(124, 104, '#d8412f', 0.6) + pawn(214, 74, '#2463c9', 0.6) + rect(224, 86, 18, 20, { rx: 4, fill: '#2463c9', stroke: CARD, sw: 1.5 });
    return svg(320, 132, 'Мапа з шестикутників різних місцевостей, робітники та мехи двох гравців', out);
  }
  function scTurn() {
    return {
      svg: ladder('Хід: фішка дії, верхня дія, нижня дія', [
        { t: 'Фішка дії', s: 'перестав на іншу секцію, ніж минулого ходу' },
        { t: 'Верхня дія', s: 'за бажанням: спершу заплати, потім отримай' },
        { t: 'Бій і пригода', s: 'якщо після переміщення зайшов до ворога чи на жетон' },
        { t: 'Нижня дія', s: 'за бажанням: ресурси за розвиток і монети' }
      ]),
      caption: 'Раундів немає: гравці просто ходять по черзі. Верхня дія завжди перед нижньою, і те, що дала верхня, можна одразу витратити на нижню.'
    };
  }
  function scScore() {
    var out = '', rows = [['0–6', 3, 2, 1], ['7–12', 4, 3, 2], ['13–18', 5, 4, 3]];
    out += txt(60, 16, 'популярність', { size: 10.5, bold: true }) + txt(150, 16, 'зірка', { size: 10.5, bold: true }) + txt(224, 16, 'територія', { size: 10.5, bold: true }) + txt(300, 16, '2 ресурси', { size: 10.5, bold: true });
    rows.forEach(function (r, i) {
      var y = 24 + i * 30;
      out += rect(6, y, 328, 26, { rx: 6, fill: '#e2ae00', fo: 0.12 + i * 0.14 });
      out += txt(60, y + 18, r[0], { size: 12, bold: true }) + txt(150, y + 18, r[1], { size: 13 }) + txt(224, y + 18, r[2], { size: 13 }) + txt(300, y + 18, r[3], { size: 13 });
    });
    out += txt(170, 128, 'монет за кожну зірку, територію та пару ресурсів', { size: 10, opacity: 0.75 });
    return {
      svg: svg(340, 136, 'Скільки монет дають зірки, території та ресурси залежно від популярності', out),
      caption: 'Популярність це множник фінального підрахунку. Та сама зірка дає 3 монети непопулярному гравцеві і 5 популярному. Фабрика рахується за три території.'
    };
  }

  /* ---------- Звір ---------- */

  function beastCover() {
    var out = path('M0 150 V40 Q80 10 160 34 T320 30 V150 Z', { fill: '#2f4a3a' });
    [[40, 70], [78, 52], [120, 84], [212, 60], [256, 86], [290, 58]].forEach(function (t) { out += poly([[t[0] - 12, t[1] + 16], [t[0], t[1] - 16], [t[0] + 12, t[1] + 16]], { fill: '#4f8a4c' }) + rect(t[0] - 2, t[1] + 16, 4, 8, { fill: '#5a4a2a' }); });
    out += circ(164, 80, 18, { fill: '#1f2a2e', stroke: CARD, sw: 1.5 }) + txt(164, 87, '?', { size: 20, bold: true, fill: '#e2ae00' });
    out += circ(128, 118, 6, { fill: '#c8432f', stroke: CARD, sw: 1 }) + circ(104, 110, 6, { fill: '#c8432f', stroke: CARD, sw: 1 }) + circ(196, 118, 6, { fill: '#c8432f', stroke: CARD, sw: 1 });
    out += pawn(60, 128, '#e9a400', 0.85) + pawn(246, 130, '#2463c9', 0.85);
    return svg(320, 150, 'Нічний ліс: мисливці, жетони слідів і Звір, якого не видно', out);
  }
  function beastRound() {
    return {
      svg: flow('Раунд: світанок, день, ніч', [
        { t: 'Світанок', s: 'відбір карт дій' }, { t: 'День', s: 'ходи: Звір перший' }, { t: 'Ніч', s: 'нагороди' }
      ], 'наступний раунд'),
      caption: 'Вдень ходять по колу, починаючи зі Звіра, доки всі не спасують поспіль. Уночі перевіряють нагороди за контракт і купують поліпшення.'
    };
  }
  function beastHidden() {
    var out = '';
    out += circ(40, 44, 16, { fill: '#1f2a2e', stroke: INK, sw: 1.5 }) + txt(40, 49, 'Звір', { size: 9.5, fill: '#fff', bold: true }) + txt(40, 78, 'остання відома', { size: 10, opacity: 0.75 }) + txt(40, 90, 'локація', { size: 10, opacity: 0.75 });
    ['Схід', 'Схід', 'Північ'].forEach(function (d, i) {
      var x = 92 + i * 54;
      out += rect(x, 22, 44, 56, { rx: 5, fill: '#3a4a5a', stroke: INK, sw: 1.2 }) + txt(x + 22, 55, '?', { size: 18, bold: true, fill: '#cfd8e0' });
    });
    out += txt(173, 94, 'карти переміщення долілиць', { size: 10, opacity: 0.75 });
    out += arrow(258, 50, 282, 50, { head: 6 }) + circ(304, 50, 12, { fill: '#c8432f', stroke: INK, sw: 1.2 }) + txt(304, 78, 'слід', { size: 10, bold: true });
    out += txt(170, 116, 'слід лягає там, де шлях Звіра', { size: 10.5, opacity: 0.8 }) + txt(170, 129, 'пройшов повз мисливця чи поселенця', { size: 10.5, opacity: 0.8 });
    return {
      svg: svg(340, 132, 'Прихований рух: фішка Звіра стоїть на останній відомій локації, далі йдуть закриті карти переміщення', out),
      caption: 'Фішка Звіра показує лише місце, де його бачили востаннє. Справжній шлях записано закритими картами. Атакувати Звіра можна тільки після розкриття.'
    };
  }


  /* ---------- Кам'яна доба ---------- */

  function saCover() {
    var out = path('M0 150 V110 Q80 88 160 106 T320 100 V150 Z', { fill: '#8fbf4d' });
    out += poly([[60, 110], [100, 44], [140, 110]], { fill: '#b98a5a', stroke: INK, sw: 1.5 }) + poly([[90, 110], [100, 84], [110, 110]], { fill: '#5a4a2a' });
    out += pips(176, 60, 30, 5) + pips(212, 72, 30, 3);
    out += rect(254, 86, 16, 16, { rx: 3, fill: '#8a5a3c' }) + rect(274, 90, 16, 16, { rx: 3, fill: '#c8754a' }) + rect(262, 106, 16, 16, { rx: 3, fill: '#8d8f98' }) + rect(282, 110, 16, 16, { rx: 3, fill: '#e2ae00' });
    out += pawn(156, 128, '#d8412f', 0.85) + pawn(40, 130, '#2463c9', 0.85) + pawn(226, 134, '#d8412f', 0.85);
    return svg(320, 150, 'Хатина, гральні кубики, фішки ресурсів і фігурки племені', out);
  }
  function saRound() {
    return {
      svg: flow('Три фази раунду', [
        { t: 'Розміщення', s: 'фігурки на локації' }, { t: 'Дії', s: 'забрати й отримати' }, { t: 'Годування', s: '1 їжа на фігурку' }
      ], 'маркер першого гравця ліворуч'),
      caption: 'Спершу всі по черзі розставляють фігурки, потім кожен по черзі збирає врожай з усіх своїх локацій, потім плем’я треба нагодувати.'
    };
  }
  function saDiv() {
    var out = '', rows = [['Мисливські угіддя', 'їжа', 2, '#c8432f'], ['Ліс', 'деревина', 3, '#8a5a3c'], ['Глинище', 'глина', 4, '#c8754a'], ['Каменярня', 'камінь', 5, '#8d8f98'], ['Річка', 'золото', 6, '#e2ae00']];
    out += txt(170, 12, 'кинь по кубику за фігурку, суму поділи й округли вниз', { size: 10.5, opacity: 0.8 });
    rows.forEach(function (r, i) {
      var y = 20 + i * 27;
      out += rect(6, y, 328, 23, { rx: 6, fill: r[3], fo: 0.16 }) + rect(6, y, 6, 23, { rx: 3, fill: r[3] });
      out += txt(20, y + 16, r[0], { anchor: 'start', size: 11, bold: true }) + txt(200, y + 16, r[1], { size: 10.5 }) + txt(300, y + 16, '÷ ' + r[2], { size: 13, bold: true });
    });
    return {
      svg: svg(340, 160, 'Дільники локацій: їжа 2, деревина 3, глина 4, камінь 5, золото 6', out),
      caption: 'Що цінніший ресурс, то більший дільник. Знаряддя додаються до суми вже після кидка: кожне раз за раунд.'
    };
  }


  /* ---------- Арідник ---------- */

  function ardCover() {
    var out = '', cols = ['#8fbf4d', '#4f8a4c', '#8d8f98', '#3f8fd0', '#8fbf4d', '#4f8a4c', '#8fbf4d', '#8d8f98', '#8fbf4d', '#4f8a4c', '#3f8fd0', '#8fbf4d'];
    for (var r = 0; r < 3; r++) for (var i = 0; i < 4; i++) {
      var cx = 100 + i * 40 + (r % 2 ? 20 : 0), cy = 36 + r * 34;
      out += hex(cx, cy, 22, { fill: cols[r * 4 + i], stroke: CARD, sw: 2 });
    }
    [[98, 34], [108, 40], [160, 70], [150, 76], [218, 106]].forEach(function (q) { out += ell(q[0], q[1], 6, 4.5, { fill: '#fff', stroke: INK, sw: 0.8 }); });
    out += pawn(180, 44, '#d8412f', 0.75) + pawn(120, 112, '#1f2a2e', 0.75);
    return svg(320, 142, 'Шестикутні плитки гір, лісів і полонин, овечки та фігурки вівчаря й духа', out);
  }
  function ardTurn() {
    return {
      svg: ladder('Хід по кроках', [
        { t: 'Виклади плитку', s: 'з руки, стороною до іншої плитки' },
        { t: 'Чорні властивості', s: 'цієї плитки, один раз, за бажанням' },
        { t: 'Обмін із духом', s: 'якщо після руху стоїш із ним на одній плитці' },
        { t: 'Білі властивості', s: 'плитки, де вівчар закінчив рух' },
        { t: 'Плитка з обрію', s: 'візьми в руку, обрій поповни' }
      ]),
      caption: 'Будь-коли у свій хід можна використати один знадіб і втілити скільки завгодно задумів.'
    };
  }
  function ardSpirits() {
    var out = '', rows = [['Арідник', '2 овечки', 'візьми знадіб'], ['Бог', '2 овечки', 'візьми задум'], ['Алей', '1 овечка', 'пересунь плитку'], ['Дрізд', 'скинь карту', '5 овечок'], ['Вовк', 'скинь карту', '3 кроки руху']];
    rows.forEach(function (r, i) {
      var y = 6 + i * 27;
      out += rect(6, y, 328, 23, { rx: 6, fill: '#fff', stroke: INK, sw: 1 });
      out += txt(18, y + 16, r[0], { anchor: 'start', size: 11.5, bold: true }) + txt(150, y + 16, r[1], { size: 10.5 }) + arrow(196, y + 12, 216, y + 12, { head: 5 }) + txt(272, y + 16, r[2], { size: 10.5 });
    });
    return {
      svg: svg(340, 146, 'П’ять духів: що віддаєш і що отримуєш', out),
      caption: 'Обмін можливий лише після руху цього ходу, коли вівчар і дух опинились на одній плитці. З кожним духом один раз за хід.'
    };
  }

  /* ---------- Турбо: Спека на Треку ---------- */

  function car(x, y, color, rot) {
    return el('g', { transform: 'translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')' },
      rect(-13, -6, 26, 12, { rx: 4, fill: color, stroke: CARD, sw: 1.2 }) + rect(-9, -9, 6, 3, { fill: INK }) + rect(3, -9, 6, 3, { fill: INK }) + rect(-9, 6, 6, 3, { fill: INK }) + rect(3, 6, 6, 3, { fill: INK }));
  }
  function heatCover() {
    var out = path('M20 120 H190 Q270 120 270 76 Q270 34 200 34 H60', { stroke: '#56655e', sw: 34 });
    out += path('M20 120 H190 Q270 120 270 76 Q270 34 200 34 H60', { stroke: CARD, sw: 1.5, dash: '8 8' });
    out += car(70, 114, '#d8412f') + car(120, 126, '#2463c9') + car(244, 104, '#e9a400', -55) + car(180, 34, '#3f9a4f', 180);
    out += rect(204, 100, 6, 40, { fill: '#fff' }) + circ(294, 40, 14, { fill: '#fff', stroke: RED, sw: 2.5 }) + txt(294, 45, '4', { size: 13, bold: true });
    return svg(320, 150, 'Гоночний трек із поворотом, чотири боліди й знак ліміту швидкості', out);
  }
  function heatRound() {
    return {
      svg: ladder('Раунд по кроках', [
        { t: 'Передача й карти', s: 'усі одночасно: стільки карт, яка передача' },
        { t: 'Відкриття і переміщення', s: 'від лідера: сума карт це швидкість' },
        { t: 'Адреналін, реакція, аеродинаміка', s: 'бонуси після руху' },
        { t: 'Перевірка поворотів', s: 'перевищив ліміт: плати картами турбо' },
        { t: 'Скидання й добирання', s: 'добери руку до 7 карт' }
      ], 'наступний раунд'),
      caption: 'Передачу й карти обирають усі разом і потай. Далі ходять по черзі, від переднього боліда до останнього.'
    };
  }
  function heatCycle() {
    return {
      svg: flow('Шлях карти турбо: двигун, скид, колода, рука', [
        { t: 'Двигун', s: 'запас турбо' }, { t: 'Скид', s: 'заплатив' }, { t: 'Колода', s: 'перетасував' }, { t: 'Рука', s: 'мертва карта' }
      ], 'охолодження повертає карту з руки у двигун'),
      caption: 'Картами турбо платять із двигуна. Згодом вони приходять у руку, де їх не можна ні зіграти, ні скинути. Позбутися їх можна лише охолодженням на низьких передачах.'
    };
  }

  /* ---------- Хора ---------- */

  function khoraCover() {
    var out = poly([[70, 50], [160, 14], [250, 50]], { fill: '#f4f2e7', stroke: INK, sw: 1.5 }) + rect(70, 50, 180, 10, { fill: '#f4f2e7', stroke: INK, sw: 1.5 });
    for (var i = 0; i < 5; i++) out += rect(82 + i * 38, 60, 14, 62, { fill: '#f4f2e7', stroke: INK, sw: 1.2 });
    out += rect(62, 122, 196, 10, { fill: '#f4f2e7', stroke: INK, sw: 1.5 });
    out += pips(18, 92, 30, 2) + pips(270, 92, 30, 5);
    return svg(320, 146, 'Грецький храм із колонами та дві гральні кістки', out);
  }
  function khoraRound() {
    return {
      svg: ladder('Сім фаз раунду', [
        { t: 'Оголошення події', s: 'відкрийте й прочитайте, ефекту поки немає' },
        { t: 'Податки', s: 'драхми за рівнем податків' },
        { t: 'Кубики', s: 'кинь, потай признач плитки дій, відкрий' },
        { t: 'Дія', s: 'плитки від 0 до 6, усі одночасно' },
        { t: 'Прогрес', s: 'підніми одну вертикаль міста на рівень' },
        { t: 'Звершення події', s: 'тепер подія спрацьовує' },
        { t: 'Досягнення', s: 'перевірте п’ять досягнень' }
      ]),
      caption: 'Гра триває дев’ять раундів, і кожен іде цими сімома фазами.'
    };
  }
  function khoraDice() {
    var out = pips(40, 20, 40, 4) + txt(60, 78, 'на кубику 4', { size: 11 });
    out += rect(120, 20, 58, 40, { rx: 6, fill: '#fff', stroke: INK, sw: 1.5 }) + txt(149, 37, 'Поліпшення', { size: 8.8, bold: true }) + txt(149, 53, '6', { size: 14, bold: true }) + txt(149, 78, 'плитка дії 6', { size: 11 });
    out += arrow(190, 40, 222, 40, { head: 7 });
    out += rect(232, 22, 96, 36, { rx: 8, fill: RED, fo: 0.12, stroke: RED, sw: 1.5 }) + txt(280, 38, 'різниця 2:', { size: 10.5 }) + txt(280, 52, '−2 громадян', { size: 11.5, bold: true, fill: RED });
    out += txt(170, 104, 'число на плитці не більше за кубик: дія безплатна', { size: 10.5, opacity: 0.8 });
    return {
      svg: svg(340, 114, 'Кубик 4 і плитка дії 6: різницю платять громадянами', out),
      caption: 'Слабким кубиком можна виконати й сильну дію, якщо доплатити різницю громадянами. Не можеш заплатити: плитка пропадає.'
    };
  }

  /* ---------- SETI ---------- */

  function setiCover() {
    var out = circ(160, 78, 14, { fill: '#e2ae00' });
    [30, 48, 68].forEach(function (r) { out += ell(160, 78, r * 1.9, r, { stroke: INK, sw: 1, opacity: 0.35 }); });
    out += circ(102, 70, 7, { fill: '#2f6fc4' }) + circ(232, 96, 9, { fill: '#c8432f' }) + circ(72, 108, 11, { fill: '#b98a5a' }) + ell(72, 108, 18, 4, { stroke: INK, sw: 1.2 }) + circ(258, 44, 6, { fill: '#3f9a4f' });
    out += rect(196, 58, 14, 8, { rx: 2, fill: '#fff', stroke: INK, sw: 1.2 }) + line(190, 62, 196, 62, { sw: 2 }) + line(210, 62, 216, 62, { sw: 2 });
    out += path('M20 30 a14 14 0 0 1 28 0 Z', { fill: '#fff', stroke: INK, sw: 1.5 }) + line(34, 30, 34, 44, { sw: 2 }) + line(26, 44, 42, 44, { sw: 2 });
    return svg(320, 150, 'Сонячна система з орбітами, планетами, зондом і радіотелескопом', out);
  }
  function setiMain() {
    var out = '', items = [['Запустити зонд', '2 кредити'], ['На орбіту', '1 кредит, 1 енергія'], ['Висадитися', '3 енергії'], ['Сканувати', '1 кредит, 2 енергії'], ['Аналізувати дані', '1 енергія'], ['Зіграти карту', 'її ціна'], ['Технологія', '6 репутації'], ['Спасувати', 'до кінця раунду']];
    items.forEach(function (it, i) {
      var x = 6 + (i % 2) * 166, y = 6 + Math.floor(i / 2) * 36;
      out += rect(x, y, 162, 31, { rx: 7, fill: '#fff', stroke: INK, sw: 1.3 }) + txt(x + 10, y + 20, it[0], { anchor: 'start', size: 10.5, bold: true }) + txt(x + 154, y + 20, it[1], { anchor: 'end', size: 9.5, opacity: 0.75 });
    });
    return {
      svg: svg(340, 152, 'Вісім основних дій та їхня ціна', out),
      caption: 'За хід рівно одна основна дія. Додаткові дії (рух зонда за енергію, скидання карти за бонус, обміни) можна робити скільки завгодно.'
    };
  }
  function setiPass() {
    return {
      svg: ladder('Що відбувається, коли пасуєш', [
        { t: 'Скинь карти', s: 'у руці залишається не більше ніж 4' },
        { t: 'Оберни Сонячну систему', s: 'лише якщо пасуєш першим у цьому раунді' },
        { t: 'Візьми карту кінця раунду', s: 'одну зі стосу цього раунду (раунди 1–4)' }
      ]),
      caption: 'Спасував, і до кінця раунду більше не ходиш. Коли спасували всі, кожен отримує дохід, і починається новий раунд.'
    };
  }

  /* ---------- Зомбіцид ---------- */

  function zed(x, y, r, c) { return circ(x, y, r, { fill: c || '#6f9a4a', stroke: CARD, sw: 1.5 }) + circ(x - r * 0.35, y - 1, r * 0.17, { fill: '#1f2a2e' }) + circ(x + r * 0.35, y - 1, r * 0.17, { fill: '#1f2a2e' }); }
  function zcCover() {
    var out = rect(20, 14, 280, 122, { rx: 6, fill: '#8d8f98' });
    out += rect(30, 24, 90, 44, { rx: 3, fill: '#b9a38a' }) + rect(200, 24, 90, 44, { rx: 3, fill: '#b9a38a' }) + rect(30, 92, 110, 34, { rx: 3, fill: '#b9a38a' }) + rect(180, 92, 110, 34, { rx: 3, fill: '#b9a38a' });
    out += line(120, 80, 200, 80, { stroke: '#fff', sw: 2, dash: '8 8' }) + line(160, 14, 160, 136, { stroke: '#fff', sw: 2, dash: '8 8' });
    out += zed(232, 80, 9) + zed(252, 76, 9) + zed(160, 40, 9) + zed(176, 34, 12, '#4f7a3a');
    out += pawn(70, 90, '#d8412f', 0.8) + pawn(88, 90, '#2463c9', 0.8) + pawn(106, 90, '#e9a400', 0.8);
    return svg(320, 150, 'Перехрестя вулиць між будівлями: герої з одного боку, зомбі з іншого', out);
  }
  function zcRound() {
    return {
      svg: flow('Раунд: фаза гравців, фаза зомбі, заключна фаза', [
        { t: 'Фаза гравців', s: 'по 3 дії на героя' }, { t: 'Фаза зомбі', s: 'атака, рух, поява' }, { t: 'Заключна фаза', s: 'шум геть' }
      ], 'жетон першого гравця ліворуч'),
      caption: 'Спершу діють усі герої, потім усі зомбі: ті, хто поруч із героєм, б’ють, решта йдуть на шум. Після цього з’являються нові.'
    };
  }
  function zcTargets() {
    var out = '';
    out += zed(60, 44, 18, '#4f7a3a') + txt(60, 82, 'товстун', { size: 11, bold: true }) + txt(60, 96, 'і потвора', { size: 10, opacity: 0.75 });
    out += arrow(92, 44, 128, 44, { head: 7 });
    out += zed(170, 44, 14) + txt(170, 82, 'блукач', { size: 11, bold: true });
    out += arrow(198, 44, 234, 44, { head: 7 });
    out += zed(276, 44, 11, '#9ac46a') + txt(276, 82, 'бігун', { size: 11, bold: true });
    out += txt(170, 120, 'у дальньому бою влучання розподіляються в такому порядку', { size: 10.5, opacity: 0.8 });
    return {
      svg: svg(340, 130, 'Пріоритет цілей у дальньому бою: товстун і потвора, блукач, бігун', out),
      caption: 'Стріляючи, цілей не обираєш: спершу влучання отримує товстун чи потвора, потім блукачі, останніми бігуни. У ближньому бою цілі обирає гравець.'
    };
  }

  /* ---------- Відважні: Нормандія ---------- */

  function d10(x, y, r, n) { return poly([[x, y - r], [x + r * 0.9, y - r * 0.1], [x, y + r], [x - r * 0.9, y - r * 0.1]], { fill: '#fff', stroke: INK, sw: 1.5 }) + txt(x, y + 4, n, { size: r * 0.7, bold: true }); }
  function squad(x, y, c, t) { return circ(x, y, 13, { fill: c, stroke: CARD, sw: 2 }) + txt(x, y + 4, t, { size: 11, bold: true, fill: '#fff' }); }
  function undCover() {
    var out = '', cols = ['#9db56a', '#c9bb8a', '#7f9a55', '#b7c98a', '#9db56a', '#c9bb8a', '#7f9a55', '#9db56a'];
    for (var i = 0; i < 8; i++) out += rect(30 + (i % 4) * 56, 22 + Math.floor(i / 4) * 56, 54, 54, { rx: 4, fill: cols[i] });
    out += squad(58, 104, '#5d6f2e', 'A') + squad(112, 50, '#5d6f2e', 'Б') + squad(226, 50, '#5c6470', 'A') + squad(226, 104, '#5c6470', 'Б');
    out += circ(170, 104, 8, { fill: '#e2ae00', stroke: INK, sw: 1.2 }) + txt(170, 108, '2', { size: 10, bold: true });
    out += d10(286, 76, 20, '0');
    return svg(320, 150, 'Поле з квадратів, фішки двох сторін, ключовий пункт і десятигранний кубик', out);
  }
  function undCycle() {
    return {
      svg: flow('Шлях карти: колода, рука, ігрова зона, скид', [
        { t: 'Колода', s: 'долілиць' }, { t: 'Рука', s: '4 карти' }, { t: 'Ігрова зона', s: 'дія карти' }, { t: 'Скид', s: 'кінець ходу' }
      ], 'колода скінчилась: перетасуй скид'),
      caption: 'Резерв лежить окремо горілиць: звідти карти потрапляють у скид дією «Поповнити». Втрати вилучаються з гри назавжди.'
    };
  }
  function undAttack() {
    var out = '', b = [['базовий захист', '4'], ['прикриття', '3'], ['відстань', '1']];
    b.forEach(function (it, i) {
      var x = 6 + i * 90;
      out += rect(x, 8, 72, 46, { rx: 8, fill: '#fff', stroke: INK, sw: 1.5 }) + txt(x + 36, 24, it[0], { size: 8.8, opacity: 0.8 }) + txt(x + 36, 45, it[1], { size: 17, bold: true });
      out += txt(x + 81, 37, i < 2 ? '+' : '=', { size: 15, bold: true });
    });
    out += rect(276, 8, 58, 46, { rx: 8, fill: RED, fo: 0.12, stroke: RED, sw: 1.5 }) + txt(305, 24, 'захист', { size: 8.8 }) + txt(305, 45, '8', { size: 17, bold: true, fill: RED });
    out += d10(40, 92, 17, '8') + mark(true, 62, 78) + d10(100, 92, 17, '0') + mark(true, 122, 78) + d10(160, 92, 17, '5') + mark(false, 182, 78);
    out += txt(262, 88, '8 і більше або «0»:', { size: 10.5 }) + txt(262, 103, 'влучання', { size: 11.5, bold: true });
    return {
      svg: svg(340, 120, 'Захист 4 плюс 3 плюс 1 дорівнює 8; кубики 8 і 0 влучають, 5 не влучає', out),
      caption: 'Достатньо одного вдалого кубика. Скільки б їх не влучило, ціль втрачає лише одну карту.'
    };
  }

  /* ---------- Знак Старших богів ---------- */

  function star(cx, cy, r, o) {
    var pts = [];
    for (var k = 0; k < 10; k++) { var a = Math.PI / 5 * k - Math.PI / 2, rr = k % 2 ? r * 0.42 : r; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
    return poly(pts, o);
  }
  function esCover() {
    var out = circ(86, 76, 50, { fill: '#fff', stroke: INK, sw: 2 });
    for (var k = 0; k < 12; k++) { var a = Math.PI / 6 * k; out += line(86 + 41 * Math.sin(a), 76 - 41 * Math.cos(a), 86 + 46 * Math.sin(a), 76 - 46 * Math.cos(a), { sw: k % 3 ? 1 : 2.2 }); }
    out += txt(86, 50, 'XII', { size: 11, bold: true }) + line(86, 76, 86, 57, { sw: 2.5 }) + line(86, 76, 100, 84, { sw: 2.5 }) + circ(86, 76, 3, { fill: INK });
    out += star(226, 64, 44, { fill: '#e2ae00', stroke: INK, sw: 1.5 }) + ell(226, 67, 12, 6.5, { fill: '#fff', stroke: INK, sw: 1.2 }) + circ(226, 67, 3.4, { fill: INK });
    out += pips(176, 112, 26, 3, GREEN) + pips(210, 116, 26, 5, GREEN) + pips(246, 112, 26, 2, RED);
    return svg(320, 150, 'Годинник зі стрілкою біля дванадцятої, знак Старших богів і кубики', out);
  }
  function esTurn() {
    return {
      svg: flow('Хід: переміщення, пригоди, час', [
        { t: 'Переміщення', s: 'карта або вхід' }, { t: 'Пригоди', s: 'кидай кубики' }, { t: 'Час', s: '+3 години' }
      ], 'після кожного четвертого ходу: опівніч'),
      caption: 'Опівночі спрацьовують ефекти карт і відкривається нова карта міту. Часу мало: кожен хід наближає пробудження Стародавнього.'
    };
  }
  function esRoll() {
    return {
      svg: ladder('Як проходити пригоду', [
        { t: 'Кинь кубики запасу', s: 'шість зелених, жовтий і червоний за предмети' },
        { t: 'Виконай одне завдання', s: 'поклади кубики на всі його символи' },
        { t: 'Не вийшло: скинь кубик', s: 'випав «жах»? спершу спрацьовує ефект жаху' },
        { t: 'Кидай решту знову', s: 'усі завдання закрито: успіх; кубиків немає: провал' }
      ]),
      caption: 'За один кидок закривається лише одне завдання. Кубики, покладені на карту, до кінця пригоди вже не кидаються.'
    };
  }

  /* ---------- Білий замок ---------- */

  function wcCover() {
    var roof = '#3d4a52', out = poly([[150, 134], [296, 134], [280, 108], [166, 108]], { fill: '#9a948a' });
    out += rect(176, 84, 94, 24, { fill: '#fff', stroke: INK, sw: 1.2 }) + poly([[160, 86], [286, 86], [272, 74], [174, 74]], { fill: roof });
    out += rect(192, 56, 62, 18, { fill: '#fff', stroke: INK, sw: 1.2 }) + poly([[178, 58], [268, 58], [256, 47], [190, 47]], { fill: roof });
    out += rect(206, 32, 34, 15, { fill: '#fff', stroke: INK, sw: 1.2 }) + poly([[192, 34], [254, 34], [223, 14]], { fill: roof });
    out += path('M16 128 Q78 84 140 128', { stroke: '#c8432f', sw: 6 }) + line(30, 128, 30, 138, { stroke: '#c8432f', sw: 4 }) + line(126, 128, 126, 138, { stroke: '#c8432f', sw: 4 });
    out += pips(34, 86, 22, 2) + pips(67, 78, 22, 4) + pips(100, 86, 22, 6);
    return svg(320, 150, 'Триярусний білий замок і червоний міст із трьома кубиками', out);
  }
  function wcBridge() {
    var out = rect(16, 30, 308, 48, { rx: 10, fill: '#c8432f', fo: 0.14, stroke: '#c8432f', sw: 1.5 }), vals = [1, 2, 4, 5, 6];
    vals.forEach(function (v, i) {
      var x = 34 + i * 61;
      out += pips(x, 40, 28, v) + mark(i === 0 || i === 4, x + 14, 18);
    });
    out += txt(18, 98, 'лівий край: нагорода ліхтаря', { anchor: 'start', size: 10, bold: true }) + txt(322, 98, 'правий: більше монет', { anchor: 'end', size: 10, bold: true });
    out += txt(170, 118, 'із середини брати не можна', { size: 10.5, opacity: 0.8 });
    return {
      svg: svg(340, 126, 'Міст із п’ятьма кубиками за зростанням: брати можна лише крайні', out),
      caption: 'Кубики лежать за зростанням. Узяв крайній: сусідній зсувається на його місце й стає доступним.'
    };
  }
  function wcTurn() {
    return {
      svg: ladder('Хід у Білому замку', [
        { t: 'Візьми кубик', s: 'з лівого або правого краю мосту' },
        { t: 'Поклади на клітинку', s: 'головне поле або свій планшет' },
        { t: 'Порівняй числа', s: 'більший: отримай різницю; менший: сплати' },
        { t: 'Ліхтар', s: 'лише якщо кубик був із лівого краю' },
        { t: 'Виконай дії', s: 'у будь-якому порядку' }
      ]),
      caption: 'У кожного три такі ходи за раунд і дев’ять за всю гру.'
    };
  }

  /* ---------- Зовнішнє Кільце ---------- */

  function orCover() {
    var out = path('M24 126 Q160 -4 296 126', { stroke: INK, sw: 1.5, opacity: 0.4 }), cols = ['#b98a5a', '#2f6fc4', '#c8432f', '#3f9a4f', '#8a6fc4'], rs = [9, 12, 8, 13, 9];
    [0.08, 0.29, 0.5, 0.71, 0.92].forEach(function (t, i) {
      var x = (1 - t) * (1 - t) * 24 + 2 * t * (1 - t) * 160 + t * t * 296, y = (1 - t) * (1 - t) * 126 + 2 * t * (1 - t) * -4 + t * t * 126;
      out += circ(x, y, rs[i], { fill: cols[i], stroke: CARD, sw: 2 });
    });
    out += poly([[132, 104], [176, 116], [132, 128], [142, 116]], { fill: '#fff', stroke: INK, sw: 1.5 }) + line(118, 110, 128, 112, { sw: 1.5, opacity: 0.5 }) + line(114, 116, 128, 116, { sw: 1.5, opacity: 0.5 }) + line(118, 122, 128, 120, { sw: 1.5, opacity: 0.5 });
    out += circ(214, 118, 9, { fill: '#e2ae00', stroke: INK, sw: 1.2 }) + circ(228, 124, 9, { fill: '#e2ae00', stroke: INK, sw: 1.2 });
    return svg(320, 150, 'Дуга з п’яти планет, корабель і кредити', out);
  }
  function orTurn() {
    return {
      svg: flow('Хід: планування, дії, зустріч', [
        { t: 'Планування', s: 'одне з трьох' }, { t: 'Дії', s: 'кожна раз на хід' }, { t: 'Зустріч', s: 'одне з чотирьох' }
      ], 'далі ходить сусід ліворуч'),
      caption: 'Планування: летіти, лагодитись або взяти 2 000 кредитів. Дії: угода, ринок, доставка. Зустріч: патруль, карта зустрічей, контакт або карта «ЗУСТРІЧ».'
    };
  }
  function orSkill() {
    var out = '', rows = [['Падаван', 'навички немає', 'крит'], ['Джедай', 'навичка є раз', 'крит або хіт'], ['Магістр', 'навичка двічі', 'крит, хіт або фокус']];
    rows.forEach(function (r, i) {
      var y = 6 + i * 30;
      out += rect(6, y, 328, 25, { rx: 6, fill: '#fff', stroke: INK, sw: 1.2 });
      out += txt(16, y + 17, r[0], { anchor: 'start', size: 11.5, bold: true }) + txt(128, y + 17, r[1], { size: 10, opacity: 0.8 }) + arrow(178, y + 12.5, 198, y + 12.5, { head: 5 }) + txt(266, y + 17, r[2], { size: 10.5, bold: true });
    });
    return {
      svg: svg(340, 98, 'Перевірка майстерності: що вважається успіхом для падавана, джедая й магістра', out),
      caption: 'Кидаєш два кубики, і досить одного успіху. Навички екіпажу рахуються разом із твоїми.'
    };
  }

  /* ---------- Рибокрай ---------- */

  function fish(x, y, l, c) { return ell(x, y, l, l * 0.42, { fill: c }) + poly([[x - l * 0.85, y], [x - l * 1.5, y - l * 0.42], [x - l * 1.5, y + l * 0.42]], { fill: c }) + circ(x + l * 0.55, y - l * 0.1, Math.max(1.2, l * 0.09), { fill: '#fff' }); }
  function finCover() {
    var out = rect(20, 12, 280, 44, { fill: '#bfe3f2' }) + rect(20, 56, 280, 36, { fill: '#6fa8cf' }) + rect(20, 92, 280, 46, { fill: '#2f4f7f' });
    out += fish(84, 34, 14, '#e9a400') + fish(190, 30, 9, '#d8412f') + fish(250, 44, 11, '#e9a400') + fish(140, 74, 20, '#2463c9') + fish(246, 76, 12, '#fff') + fish(110, 116, 26, '#8fb7d8') + fish(226, 118, 15, '#c8432f');
    out += circ(56, 70, 3, { stroke: '#fff', sw: 1.2 }) + circ(62, 58, 2, { stroke: '#fff', sw: 1.2 }) + circ(54, 48, 1.6, { stroke: '#fff', sw: 1.2 });
    return svg(320, 150, 'Океан із трьома зонами глибини та рибами різного розміру', out);
  }
  function finDive() {
    var out = '', cols = ['#2f6fc4', '#7a5bb5', '#3f9a4f'], heads = ['карти', 'ікринки', 'мальки'], bg = ['#cfeaf5', '#cfeaf5', '#cfeaf5', '#86b6d8', '#3c5c8c', '#3c5c8c'];
    for (var c = 0; c < 3; c++) {
      var x = 84 + c * 82;
      out += rect(x, 6, 78, 16, { rx: 5, fill: cols[c] }) + txt(x + 39, 18, heads[c], { size: 10, bold: true, fill: '#fff' });
      for (var r = 0; r < 6; r++) out += rect(x, 26 + r * 22, 78, 20, { rx: 3, fill: bg[r] });
    }
    out += txt(78, 62, 'сонячна', { anchor: 'end', size: 10.5, bold: true }) + txt(78, 106, 'сутінкова', { anchor: 'end', size: 10.5, bold: true }) + txt(78, 140, 'опівнічна', { anchor: 'end', size: 10.5, bold: true });
    out += fish(210, 58, 11, '#e9a400') + fish(212, 124, 13, '#fff');
    out += arrow(182, 28, 182, 156, { stroke: '#e9a400', sw: 3, head: 9 });
    out += txt(170, 174, 'дайвер іде до дна; бонус зони лише там, де є твоя риба', { size: 10, opacity: 0.85 });
    return {
      svg: svg(340, 182, 'Океан: три колонки на шість слотів, зони сонячна, сутінкова й опівнічна, шлях дайвера вниз', out),
      caption: 'Синя колонка дає карти, фіолетова ікринки, зелена мальків і рух. Бонус дна океану в кожній колонці бере лише перший дайвер за тиждень.'
    };
  }
  function finGrow() {
    return {
      svg: flow('Ікринка, мальок, зграя', [
        { t: 'Ікринка', s: 'одна на рибу' }, { t: 'Мальок', s: 'вилупився' }, { t: 'Зграя', s: 'три мальки' }
      ]),
      caption: 'Ікринка й мальок дають по 1 балу, зграя 6. Три мальки в одному слоті одразу стають зграєю.'
    };
  }

  /* ---------- Гранд-готель «Австрія» ---------- */

  function gahCover() {
    var out = rect(64, 30, 170, 104, { fill: '#f4ead2', stroke: INK, sw: 1.5 }) + poly([[54, 30], [244, 30], [226, 12], [72, 12]], { fill: '#7a2f2a' });
    var c = ['#2f6fc4', '#2f6fc4', '#c8432f', '#e2ae00', '#e2ae00', '#c8432f', '#c8432f', '#2f6fc4', '#2f6fc4', '#e2ae00', '#e2ae00', '#e2ae00', '#c8432f', '#2f6fc4', '#2f6fc4', '#c8432f', '#2f6fc4', '#e2ae00', '#c8432f', '#c8432f'];
    for (var i = 0; i < 20; i++) out += rect(76 + (i % 5) * 31, 40 + Math.floor(i / 5) * 23, 22, 15, { rx: 2, fill: c[i], stroke: INK, sw: 1 });
    out += rect(262, 100, 26, 20, { rx: 4, fill: '#fff', stroke: INK, sw: 1.5 }) + path('M288 104 q10 6 0 12', { stroke: INK, sw: 1.5 }) + line(254, 124, 296, 124, { sw: 2 });
    out += path('M269 92 q-4 -6 0 -12', { stroke: INK, sw: 1.2, opacity: 0.6 }) + path('M279 92 q-4 -6 0 -12', { stroke: INK, sw: 1.2, opacity: 0.6 });
    return svg(320, 150, 'Фасад готелю з синіми, червоними й жовтими вікнами та філіжанка кави', out);
  }
  function gahDice() {
    var out = '', items = [['Смаколики', 'струдлі й тортики'], ['Напої', 'вино й кава'], ['Номери', 'підготувати'], ['Імператор і гроші', 'розділи силу'], ['Персонал', 'знижка на карту'], ['Копія', 'будь-яка дія за 1 крону']];
    items.forEach(function (it, i) {
      var x = 6 + (i % 2) * 166, y = 6 + Math.floor(i / 2) * 40;
      out += rect(x, y, 162, 35, { rx: 7, fill: '#fff', stroke: INK, sw: 1.3 }) + pips(x + 6, y + 6, 23, i + 1) + txt(x + 37, y + 15, it[0], { anchor: 'start', size: 10.5, bold: true }) + txt(x + 37, y + 28, it[1], { anchor: 'start', size: 9.5, opacity: 0.75 });
    });
    return {
      svg: svg(340, 128, 'Шість комірок поля дій: число на кубику визначає дію', out),
      caption: 'Сила дії дорівнює кількості кубиків у комірці до того, як ти забрав свій. За 1 крону можна додати ще 1.'
    };
  }
  function gahGuest() {
    return {
      svg: ladder('Шлях гостя', [
        { t: 'Черга', s: 'візьми гостя: 3, 2, 1, 0 або 0 крон' },
        { t: 'Столик у кав’ярні', s: 'їх три; без вільного столика гостя не взяти' },
        { t: 'Замовлення', s: 'поклади на карту всі смаколики й напої' },
        { t: 'Номер', s: 'вільний, кольору гостя: ПО й винагорода' }
      ]),
      caption: 'Гість, який до кінця гри лишився в кав’ярні, коштує 5 ПО.'
    };
  }

  /* ---------- Ра ---------- */

  function raCover() {
    var out = circ(160, 62, 30, { fill: '#e2ae00', stroke: INK, sw: 1.5 });
    for (var k = 0; k < 12; k++) { var a = Math.PI / 6 * k; out += line(160 + 37 * Math.cos(a), 62 + 37 * Math.sin(a), 160 + 47 * Math.cos(a), 62 + 47 * Math.sin(a), { stroke: '#e2ae00', sw: 3 }); }
    out += txt(160, 70, '13', { size: 22, bold: true });
    out += poly([[20, 134], [66, 70], [112, 134]], { fill: '#d9c79a', stroke: INK, sw: 1.2 }) + line(66, 70, 78, 134, { sw: 1, opacity: 0.4 });
    out += path('M214 116 q40 22 84 0 l-8 14 h-68 z', { fill: '#b5523b', stroke: INK, sw: 1.2 }) + line(256, 86, 256, 122, { sw: 2 }) + poly([[256, 88], [282, 104], [256, 108]], { fill: '#fff', stroke: INK, sw: 1.2 });
    return svg(320, 150, 'Сонячний диск із числом, піраміда й сонячний човен', out);
  }
  function raTurn() {
    return {
      svg: options('Три дії на вибір', [
        { t: 'Взяти плитку', s: 'з мішечка на трек' }, { t: 'Закликати Ра', s: 'почати аукціон' }, { t: 'Плитка Бога', s: 'забрати з треку', s2: 'одну плитку' }
      ]),
      caption: 'За хід рівно одна дія. Плитка Ра з мішечка сама починає аукціон і наближає кінець епохи.'
    };
  }
  function raBoard() {
    var out = rect(6, 6, 160, 100, { rx: 9, fill: GREEN, fo: 0.1, stroke: GREEN, sw: 1.5 }) + rect(174, 6, 160, 100, { rx: 9, fill: RED, fo: 0.1, stroke: RED, sw: 1.5 });
    out += txt(86, 24, 'лишається до кінця гри', { size: 10.5, bold: true }) + txt(254, 24, 'зникає після епохи', { size: 10.5, bold: true });
    ['Монументи', 'Фараони', 'Ніл'].forEach(function (t, i) { out += txt(86, 46 + i * 18, t, { size: 11.5 }); });
    ['Бог', 'Золото', 'Цивілізація', 'Повінь'].forEach(function (t, i) { out += txt(254, 44 + i * 16, t, { size: 11.5 }); });
    return {
      svg: svg(340, 112, 'Ліворуч від планшета плитки, що лишаються, праворуч ті, що зникають після епохи', out),
      caption: 'Плитки кладуть із двох боків планшета гравця. Ліві працюють усю гру, праві дають очки один раз і скидаються.'
    };
  }

  /* ---------- El Grande ---------- */

  function cube(x, y, c) { return rect(x, y, 9, 9, { rx: 1.5, fill: c, stroke: CARD, sw: 1 }); }
  function egCover() {
    var out = poly([[24, 60], [96, 30], [140, 66], [112, 122], [40, 116]], { fill: '#d9c79a', stroke: CARD, sw: 2 }) + poly([[140, 66], [96, 30], [196, 18], [236, 62], [190, 92]], { fill: '#c9b382', stroke: CARD, sw: 2 }) + poly([[112, 122], [140, 66], [190, 92], [236, 62], [296, 96], [250, 134], [150, 138]], { fill: '#e0d3a8', stroke: CARD, sw: 2 });
    out += rect(150, 46, 30, 58, { fill: '#3d4a52' });
    for (var i = 0; i < 3; i++) out += rect(148 + i * 12, 38, 8, 10, { fill: '#3d4a52' });
    out += rect(160, 82, 10, 22, { rx: 5, fill: '#1f2a2e' });
    out += cube(52, 70, '#d8412f') + cube(64, 74, '#d8412f') + cube(60, 92, '#2463c9') + cube(84, 96, '#e9a400') + cube(206, 44, '#2463c9') + cube(218, 50, '#2463c9') + cube(200, 60, '#3f9a4f') + cube(236, 104, '#3f9a4f') + cube(250, 98, '#d8412f') + cube(212, 116, '#e9a400') + cube(224, 112, '#e9a400');
    out += pawn(104, 66, '#e2ae00', 1.1);
    return svg(320, 150, 'Мапа з трьох регіонів, замок посередині, кабальєро різних кольорів і король', out);
  }
  function egRound() {
    return {
      svg: ladder('Раунд El Grande', [
        { t: 'Відкриття карт дій', s: 'по одній з кожної з п’яти колод' },
        { t: 'Карти сили', s: 'по колу; числа не повторюються' },
        { t: 'Ходи', s: 'від найбільшої карти сили до найменшої' },
        { t: 'Завершення раунду', s: 'найменша карта бере маркер першого гравця' }
      ], 'після 3, 6, 9: підрахунок'),
      caption: 'У свій хід спершу запрошуєш кабальєро до двору за картою сили, потім береш карту дії.'
    };
  }
  function egFlow() {
    return {
      svg: flow('Шлях кабальєро: провінція, двір, поле', [
        { t: 'Провінція', s: 'загальний запас' }, { t: 'Двір', s: 'твій запас' }, { t: 'Поле', s: 'біля короля' }
      ]),
      caption: 'Карта сили переводить кабальєро з провінції у двір, карта дії з двору в регіони поруч із королем або в замок. Із замку вони виходять лише під час підрахунку.'
    };
  }

  /* ---------- Вранішнє сонце ---------- */

  function rsCover() {
    var d = '#1f2a2e', out = circ(160, 70, 46, { fill: '#c8432f' });
    out += poly([[20, 134], [70, 84], [110, 134]], { fill: '#8d8f98' }) + poly([[214, 134], [258, 78], [302, 134]], { fill: '#8d8f98' }) + poly([[246, 92], [258, 78], [270, 92], [262, 88], [258, 94], [253, 88]], { fill: '#fff' });
    out += rect(120, 62, 9, 72, { fill: d }) + rect(191, 62, 9, 72, { fill: d }) + rect(112, 78, 96, 7, { fill: d }) + path('M102 60 q58 -14 116 0 l-3 9 q-55 -12 -110 0 z', { fill: d });
    return svg(320, 150, 'Червоне сонце, ворота торії та гори', out);
  }
  function rsSeason() {
    return {
      svg: ladder('Пора року', [
        { t: 'Початок пори року', s: 'плитки битв, карти, сезонний дохід' },
        { t: 'Чайна церемонія', s: 'альянси на цю пору року' },
        { t: 'Фаза політики', s: '3 накази, камі, 2 накази, камі, 2 накази, камі' },
        { t: 'Фаза війни', s: 'битви за номерами жетонів черговості' },
        { t: 'Кінець пори року', s: 'монети й роніни скидаються' }
      ]),
      caption: 'Так минають весна, літо й осінь. Узимку вже не воюють, а лише рахують очки.'
    };
  }
  function rsWar() {
    return {
      svg: flow('Воєнні переваги зліва направо', [
        { t: 'Сеппуку', s: 'ПО і честь' }, { t: 'Полонений', s: 'вкради 1 ПО' }, { t: 'Роніни', s: '+1 сила кожен' }, { t: 'Поети', s: 'ПО за вбитих' }
      ]),
      caption: 'Монети за ширмою потай розкладають по чотирьох перевагах. Перед «Поетами імперії» визначають результат битви: найбільша сила забирає плитку.'
    };
  }

  /* ---------- Палео ---------- */

  function palCover() {
    var b = '#8a5a3a', out = ell(186, 84, 58, 36, { fill: b }) + circ(124, 74, 27, { fill: b }) + rect(156, 106, 15, 30, { rx: 4, fill: b }) + rect(212, 106, 15, 30, { rx: 4, fill: b });
    out += path('M108 86 q-14 24 0 44', { stroke: b, sw: 10 }) + path('M122 94 q-24 14 -36 -8', { stroke: '#fff', sw: 5 }) + circ(118, 66, 3, { fill: '#fff' }) + path('M242 74 q12 4 10 22', { stroke: b, sw: 4 });
    out += poly([[264, 134], [278, 96], [292, 134]], { fill: '#e2702a' }) + poly([[271, 134], [278, 112], [285, 134]], { fill: '#e2ae00' }) + line(258, 136, 298, 136, { sw: 3 });
    out += line(34, 136, 70, 38, { sw: 2.5 }) + poly([[70, 38], [62, 50], [74, 52]], { fill: '#9a948a', stroke: INK, sw: 1 });
    return svg(320, 150, 'Мамонт, спис і вогнище', out);
  }
  function palDay() {
    return {
      svg: flow('День: обери, відкрийте, розіграйте', [
        { t: 'Обери карту', s: 'одну з трьох' }, { t: 'Відкрийте', s: 'усі разом' }, { t: 'Розіграйте', s: 'один варіант' }
      ], 'і знову, доки всі не заснуть'),
      caption: 'Коли колоди скінчаться в усіх, настає ніч: годуйте людей і виконуйте карти завдань.'
    };
  }
  function palCard() {
    return {
      svg: ladder('Як читати дію на карті', [
        { t: 'Умови', s: 'очки сили, кмітливості чи майстерності племені' },
        { t: 'Вартість', s: 'скинь карти з колоди або віддай ресурси' },
        { t: 'Винагорода', s: 'ресурси в табір, люди, сни, винаходи, жетони' }
      ]),
      caption: 'Так зліва направо читають дію на синій карті. Замість неї можна допомогти іншому гравцеві або зігнорувати карту.'
    };
  }

  /* ---------- Робінзон Крузо ---------- */

  function rcCover() {
    var out = rect(20, 96, 280, 42, { rx: 8, fill: '#6fa8cf' }) + ell(160, 104, 104, 26, { fill: '#e0c98a' }) + circ(262, 34, 16, { fill: '#e2ae00' });
    out += path('M112 102 q2 -40 22 -60', { stroke: '#8a5a3a', sw: 6 });
    ['M134 42 q-26 -14 -46 6', 'M134 42 q26 -16 46 2', 'M134 42 q-10 -24 -32 -24', 'M134 42 q14 -24 36 -22'].forEach(function (d) { out += path(d, { stroke: GREEN, sw: 6 }); });
    out += poly([[172, 104], [200, 62], [228, 104]], { fill: '#b98a5a', stroke: INK, sw: 1.5 }) + poly([[194, 104], [200, 84], [206, 104]], { fill: '#1f2a2e' });
    out += poly([[66, 106], [74, 86], [82, 106]], { fill: '#e2702a' }) + line(60, 108, 88, 108, { sw: 3 });
    return svg(320, 150, 'Острів із пальмою, куренем і вогнищем посеред моря', out);
  }
  function rcRound() {
    return {
      svg: ladder('Шість фаз раунду', [
        { t: 'Події', s: 'карта події; у першому раунді пропускається' },
        { t: 'Моральний дух', s: 'перший гравець бере або скидає жетони рішучості' },
        { t: 'Видобуток', s: 'по ресурсу з кожного джерела плитки табору' },
        { t: 'Дії', s: 'сплануйте разом, розставте всі фішки, розіграйте' },
        { t: 'Погода', s: 'кубики погоди; хмари забирають дерево та їжу' },
        { t: 'Ніч', s: 'їжа кожному; без укриття поранення' }
      ]),
      caption: 'У першому сценарії дванадцять раундів. Жетон першого гравця щоночі переходить ліворуч.'
    };
  }
  function rcPawns() {
    return {
      svg: options('Одна фішка або дві', [
        { t: 'Одна фішка', s: 'кидай три кубики:', s2: 'поранення, успіх, пригода' }, { t: 'Дві фішки', s: 'гарантований успіх,', s2: 'кубики не кидаються' }
      ]),
      caption: 'Провал з однією фішкою все одно дає 2 жетони рішучості. Далекі клітинки вимагають по додатковій фішці за кожну плитку відстані.'
    };
  }

  /* ---------- Орлеан ---------- */

  function orlCover() {
    var out = path('M118 62 q42 -16 84 0 q30 52 0 76 q-42 12 -84 0 q-30 -24 0 -76 z', { fill: '#b98a5a', stroke: INK, sw: 1.5 }) + path('M124 62 q-6 -22 10 -30 q26 10 52 0 q16 8 10 30 z', { fill: '#a87a4a', stroke: INK, sw: 1.5 }) + line(122, 62, 198, 62, { stroke: '#7a2f2a', sw: 5 });
    var c = ['#3f9a4f', '#2f6fc4', '#8a5a3a', '#1f2a2e', '#c8432f', '#9a9a9a', '#e2ae00'], pos = [[60, 52], [82, 92], [48, 118], [246, 44], [270, 84], [240, 116], [284, 124]];
    pos.forEach(function (q, i) { out += circ(q[0], q[1], 13, { fill: c[i], stroke: CARD, sw: 2 }); });
    return svg(320, 150, 'Мішечок і сім круглих жетонів послідовників', out);
  }
  function orlCycle() {
    return {
      svg: flow('Мішечок, ринок, зони дій', [
        { t: 'Мішечок', s: 'тягни навмання' }, { t: 'Ринок', s: 'до 8 жетонів' }, { t: 'Зони дій', s: 'заповни місце' }
      ], 'використані послідовники повертаються в мішечок'),
      caption: 'Скільки жетонів тягнути, показує твій маркер на треку лицарів: спершу 4. Невикористані лишаються на ринку й займають місце.'
    };
  }
  function orlPlaces() {
    var out = '', rows = [['Ферма', 'човняр, ремісник', 'фермер'], ['Село', 'фермер, човняр, ремісник', 'один із трьох'], ['Університет', 'фермер, ремісник, торговець', 'учений'], ['Замок', 'фермер, човняр, торговець', 'лицар'], ['Монастир', 'учений, торговець', 'чернець'],
      ['Корабель', 'фермер, човняр, лицар', 'рух водою'], ['Бричка', 'фермер, торговець, лицар', 'рух суходолом'], ['Дім гільдії', 'фермер, ремісник, лицар', 'торговий пост'], ['Скрипторій', 'лицар, учений', '1 очко розвитку']];
    rows.forEach(function (r, i) {
      var y = 4 + i * 20;
      out += rect(4, y, 332, 17, { rx: 4, fill: '#fff', stroke: INK, sw: 1 });
      out += txt(10, y + 12.5, r[0], { anchor: 'start', size: 10, bold: true }) + txt(166, y + 12.5, r[1], { size: 9.2, opacity: 0.85 }) + arrow(240, y + 8.5, 253, y + 8.5, { head: 4, sw: 1.3 }) + txt(331, y + 12.5, r[2], { anchor: 'end', size: 9.6, bold: true });
    });
    return {
      svg: svg(340, 186, 'Дев’ять місць планшета: кого треба покласти й що це дає', out),
      caption: 'Місце спрацьовує, коли заповнено всі його комірки. Чернець заміняє будь-кого з цих персонажів.'
    };
  }

  /* ---------- Острів Залізниць ---------- */

  function wheel(x, y) { return circ(x, y, 8, { fill: '#1f2a2e', stroke: CARD, sw: 1.5 }) + circ(x, y, 2.5, { fill: CARD }); }
  function iotCover() {
    var out = line(16, 122, 304, 122, { sw: 3 });
    out += rect(34, 72, 74, 38, { rx: 5, fill: '#c8432f', stroke: INK, sw: 1.5 }) + rect(80, 50, 28, 26, { rx: 3, fill: '#c8432f', stroke: INK, sw: 1.5 }) + rect(86, 56, 16, 12, { rx: 2, fill: '#fff' }) + rect(46, 54, 12, 18, { fill: '#1f2a2e' });
    out += circ(52, 40, 7, { fill: '#9a9a9a', opacity: 0.7 }) + circ(64, 28, 9, { fill: '#9a9a9a', opacity: 0.5 }) + circ(80, 18, 6, { fill: '#9a9a9a', opacity: 0.35 });
    out += rect(122, 78, 64, 32, { rx: 4, fill: '#2f6fc4', stroke: INK, sw: 1.5 }) + rect(200, 78, 64, 32, { rx: 4, fill: '#e2ae00', stroke: INK, sw: 1.5 }) + line(108, 100, 122, 100, { sw: 3 }) + line(186, 100, 200, 100, { sw: 3 });
    out += rect(132, 86, 12, 10, { fill: '#fff' }) + rect(148, 86, 12, 10, { fill: '#fff' }) + rect(164, 86, 12, 10, { fill: '#fff' }) + rect(212, 66, 18, 12, { fill: '#8a5a3a', stroke: INK, sw: 1 }) + rect(234, 66, 18, 12, { fill: '#8a5a3a', stroke: INK, sw: 1 });
    [48, 72, 96, 138, 170, 216, 248].forEach(function (x) { out += wheel(x, 114); });
    return svg(320, 150, 'Локомотив із пасажирським і вантажним вагонами на колії', out);
  }
  function iotTurn() {
    return {
      svg: ladder('Хід в «Острові Залізниць»', [
        { t: 'Дві дії', s: 'Набір, Будівництво, Завантаження, Перевезення' },
        { t: 'Рука до п’яти', s: 'маєш шість і більше карт: скинь зайві' },
        { t: 'Ряд до трьох', s: 'доповни відкритий ряд із колоди' },
        { t: 'Перевір кінець гри', s: 'локомотив прогресу або порожня колода' }
      ]),
      caption: 'Дії можна повторювати: наприклад, двічі добрати карту. Бонусні дії з вигоди вагонів додаються понад ці дві.'
    };
  }
  function iotLoad() {
    return {
      svg: options('Куди вантажити', [
        { t: 'Свій вагон', s: 'вантаж для твоїх', s2: 'контрактів, без вигоди' }, { t: 'Чужий вагон', s: 'одразу отримай вигоду,', s2: 'надруковану на вагоні' }
      ]),
      caption: 'Вантажити сусідів вигідно: ти береш карти чи бонусні дії вже зараз, а він лише колись довезе цей вантаж.'
    };
  }

  /* ---------- Йокогама ---------- */

  function ykCover() {
    var out = rect(16, 104, 288, 34, { rx: 6, fill: '#6fa8cf' });
    [[24, 62, 44], [74, 50, 52], [132, 66, 40]].forEach(function (b) { out += rect(b[0], b[1], b[2], 104 - b[1], { fill: '#b5523b', stroke: INK, sw: 1.2 }) + poly([[b[0] - 4, b[1]], [b[0] + b[2] / 2, b[1] - 16], [b[0] + b[2] + 4, b[1]]], { fill: '#3d4a52' }) + rect(b[0] + b[2] / 2 - 6, 86, 12, 18, { fill: '#1f2a2e' }); });
    out += poly([[190, 100], [296, 100], [280, 122], [204, 122]], { fill: '#1f2a2e' }) + rect(232, 78, 30, 22, { fill: '#fff', stroke: INK, sw: 1.2 }) + rect(240, 58, 10, 20, { fill: '#c8432f' }) + line(214, 100, 214, 56, { sw: 2 }) + poly([[214, 58], [196, 92], [214, 92]], { fill: '#fff', stroke: INK, sw: 1.2 });
    out += circ(250, 46, 6, { fill: '#9a9a9a', opacity: 0.6 }) + circ(262, 34, 8, { fill: '#9a9a9a', opacity: 0.4 });
    return svg(320, 150, 'Портові склади та пароплав біля причалу', out);
  }
  function ykTurn() {
    return {
      svg: ladder('Основна дія в «Йокогамі»', [
        { t: 'Розташування', s: 'до 3 помічників у різні локації або 2 в одну' },
        { t: 'Переміщення', s: 'президент іде локаціями зі своїми помічниками' },
        { t: 'Дія локації', s: 'сила за очками дії, щонайбільше 5' },
        { t: 'Жетон «5»', s: 'лише з 5 очками дії' },
        { t: 'Будівля', s: 'з 4 очками дії: крамниця або торговий дім' },
        { t: 'Повернення', s: 'помічники з цієї локації назад у руку' }
      ]),
      caption: 'До й після основної дії можна зробити по одній додатковій: виконати замовлення, закрити досягнення чи послати торгового представника.'
    };
  }
  function ykPower() {
    var out = '', it = ['помічник', 'президент', 'крамниця', 'торговий дім'];
    it.forEach(function (t, i) {
      var x = 6 + i * 84;
      out += rect(x, 8, 76, 40, { rx: 8, fill: '#fff', stroke: INK, sw: 1.5 }) + txt(x + 38, 24, t, { size: 9.6, bold: true }) + txt(x + 38, 40, '+1 ОД', { size: 10.5, opacity: 0.8 });
      if (i < 3) out += txt(x + 80, 32, '+', { size: 13, bold: true });
    });
    out += txt(170, 70, '4 ОД і більше: можна збудувати крамницю чи торговий дім', { size: 10.2 }) + txt(170, 87, '5 ОД: забери жетон дії «5» цієї локації', { size: 10.2 });
    return {
      svg: svg(340, 96, 'Очки дії: по одному за помічника, президента, крамницю й торговий дім', out),
      caption: 'Рахують лише фігури в локації, де зупинився президент. Понад 5 очок дії не буває.'
    };
  }

  /* ---------- Marvel Zombies ---------- */

  function mzCover() {
    var out = '';
    [[20, 70, 34], [58, 48, 30], [92, 82, 26], [206, 60, 30], [240, 86, 28], [272, 52, 30]].forEach(function (b) { out += rect(b[0], b[1], b[2], 134 - b[1], { fill: '#8d8f98' }); });
    out += circ(160, 78, 44, { fill: '#c8432f', stroke: INK, sw: 1.5 }) + circ(160, 78, 33, { fill: '#fff' }) + circ(160, 78, 22, { fill: '#c8432f' }) + circ(160, 78, 12, { fill: '#2463c9' }) + star(160, 78, 10, { fill: '#fff' });
    out += zed(48, 122, 11) + zed(76, 126, 9, '#9ac46a') + zed(250, 124, 13, '#4f7a3a') + zed(282, 126, 9);
    return svg(320, 150, 'Круглий щит на тлі міста, внизу зомбі', out);
  }
  function mzRound() {
    return {
      svg: flow('Раунд: фаза гравців, фаза ворогів, кінець раунду', [
        { t: 'Фаза гравців', s: 'сила +1, по 3 дії' }, { t: 'Фаза ворогів', s: 'атака, рух, поява' }, { t: 'Кінець раунду', s: 'усі герої живі?' }
      ], 'новий раунд'),
      caption: 'Герої діють у будь-якому порядку, який ви оберете. Нові вороги з’являються в кожній точці розміщення.'
    };
  }
  function mzKill() {
    var out = zed(42, 38, 18, '#4f7a3a') + txt(42, 74, 'бугай', { size: 11, bold: true }) + txt(42, 88, 'витривалість 2', { size: 9.5, opacity: 0.8 });
    out += txt(150, 30, '1 поранення', { size: 10.5 }) + arrow(204, 26, 232, 26, { head: 6 }) + mark(false, 248, 26) + txt(262, 30, 'вижив', { anchor: 'start', size: 11, bold: true });
    out += txt(150, 66, '2 поранення разом', { size: 10.5 }) + arrow(204, 62, 232, 62, { head: 6 }) + mark(true, 248, 62) + txt(262, 66, 'знищено', { anchor: 'start', size: 11, bold: true });
    return {
      svg: svg(340, 98, 'Бугай із витривалістю 2: одне поранення нічого не дає, два в одній атаці знищують', out),
      caption: 'Усе або нічого: поранення з різних атак не складаються. Копіть силу, щоб кинути більше кубиків одразу.'
    };
  }

  /* ---------- Кемет ---------- */

  function kemCover() {
    var out = circ(250, 36, 18, { fill: '#e2ae00' }) + poly([[30, 130], [104, 40], [178, 130]], { fill: '#d9c79a', stroke: INK, sw: 1.2 }) + poly([[104, 40], [124, 130], [178, 130]], { fill: '#c9b382' }) + poly([[150, 130], [206, 66], [262, 130]], { fill: '#e0d3a8', stroke: INK, sw: 1.2 });
    out += line(16, 131, 304, 131, { sw: 2 });
    out += pawn(48, 130, '#d8412f', 0.75) + pawn(64, 130, '#d8412f', 0.75) + pawn(80, 130, '#d8412f', 0.75) + pawn(258, 130, '#2463c9', 0.75) + pawn(274, 130, '#2463c9', 0.75) + pawn(290, 130, '#2463c9', 0.75);
    return svg(320, 150, 'Дві піраміди під сонцем і два війська навпроти одне одного', out);
  }
  function kemBoard() {
    var out = '', rows = [[['Воля богів']], [['Переміщення'], ['Наймання']], [['Будівництво'], ['Переміщення'], ['Молитва']], [['Купівля'], ['Купівля'], ['Купівля'], ['Молитва']]];
    rows.forEach(function (r, ri) {
      var y = 6 + ri * 27, x0 = 170 - (r.length * 82 - 4) / 2;
      r.forEach(function (c, ci) {
        var x = x0 + ci * 82, gold = ri === 0;
        out += rect(x, y, 78, 22, { rx: 6, fill: gold ? '#e2ae00' : '#fff', fo: gold ? 0.35 : 1, stroke: INK, sw: 1.3 }) + txt(x + 39, y + 15, c[0], { size: 9.4, bold: true });
      });
    });
    out += txt(170, 126, 'до кінця дня: хоч один жетон на кожному з трьох рівнів', { size: 10.2, opacity: 0.85 });
    return {
      svg: svg(340, 134, 'Особистий планшет: піраміда з комірок дій на трьох рівнях і золота комірка вгорі', out),
      caption: 'П’ять жетонів дій на дев’ять комірок. Золота комірка лише для золотого жетона, який дає плитка могутності.'
    };
  }
  function kemBattle() {
    return {
      svg: ladder('Битва в «Кеметі»', [
        { t: 'Бойові карти', s: 'обери дві потай: одну скинь, одну зіграй' },
        { t: 'Сила', s: 'воїни + карта + плитки + істота; у своєму місті +1' },
        { t: 'Втрати', s: 'втрати з карти суперника мінус твоя оборона' },
        { t: 'Нагороди', s: 'нападник переміг: бойове ОС; оборонець: ветеран' },
        { t: 'Переможений', s: 'відкликання за ОМ або відступ у сусідню зону' }
      ]),
      caption: 'Кубиків немає: усе вирішують воїни й карти. Нічия на користь оборонця.'
    };
  }

  /* ---------- Анкх ---------- */

  function ankhCover() {
    var g = '#e2ae00', out = poly([[20, 134], [72, 68], [124, 134]], { fill: '#d9c79a', stroke: INK, sw: 1.2 }) + poly([[212, 134], [258, 78], [304, 134]], { fill: '#e0d3a8', stroke: INK, sw: 1.2 });
    out += ell(160, 46, 20, 28, { stroke: g, sw: 11 }) + line(160, 74, 160, 136, { stroke: g, sw: 11 }) + line(124, 86, 196, 86, { stroke: g, sw: 11 });
    out += ell(160, 46, 20, 28, { stroke: INK, sw: 1 }) ;
    return svg(320, 150, 'Золотий анкх між двома пірамідами', out);
  }
  function ankhTurn() {
    return {
      svg: ladder('Хід в «Анкху»', [
        { t: 'Перша дія', s: 'посунь її жетон праворуч і виконай' },
        { t: 'Подія?', s: 'жетон на останній клітинці: подія, і хід закінчено' },
        { t: 'Друга дія', s: 'обов’язкова, лише з нижчого треку' },
        { t: 'Подія?', s: 'перевір так само' }
      ]),
      caption: 'Треки дій згори донизу: переміщення, розміщення, послідовники, властивість анкха. Після найнижчої дії другої вже немає.'
    };
  }
  function ankhBattle() {
    return {
      svg: ladder('П’ять кроків бою', [
        { t: 'Карти бою', s: 'оберіть потай і розкрийте одночасно' },
        { t: 'Побудова монументів', s: 'хто зіграв цю карту й платить 3 послідовників' },
        { t: 'Навала сарани', s: 'розіграйте, якщо її зіграно' },
        { t: 'Контроль монументів', s: '1 поклоніння за кожен тип, де в тебе більшість' },
        { t: 'Завершення бою', s: 'найбільша сила: 1 поклоніння, чужі воїни гинуть' }
      ]),
      caption: 'Якщо в території фігурки лише одного гравця, бою немає: це домінування, і він просто забирає поклоніння.'
    };
  }

  /* ---------- Камера! Мотор! ---------- */

  function camCover() {
    var d = '#1f2a2e', out = rect(70, 62, 150, 72, { rx: 5, fill: d });
    out += poly([[66, 58], [216, 28], [220, 46], [70, 76]], { fill: d });
    for (var i = 0; i < 4; i++) out += poly([[82 + i * 36, 55], [100 + i * 36, 51.4], [108 + i * 36, 68], [90 + i * 36, 71.6]], { fill: '#fff' });
    out += line(84, 90, 206, 90, { stroke: '#fff', sw: 1.5 }) + line(84, 108, 206, 108, { stroke: '#fff', sw: 1.5 }) + line(140, 90, 140, 126, { stroke: '#fff', sw: 1.5 });
    out += pips(238, 74, 30, 5) + pips(262, 104, 30, 2);
    return svg(320, 150, 'Кінохлопавка та два кубики', out);
  }
  function camTurn() {
    return {
      svg: ladder('Хід у «Камера! Мотор!»', [
        { t: 'Карта проблеми', s: 'у ліву комірку ряду; старі зсуваються праворуч' },
        { t: 'Кинь кубики персоналу', s: 'усі, яких не залишив попередній гравець' },
        { t: 'Розмісти кубики', s: 'дії на полі, свій планшет, павільйон' },
        { t: 'Забери кубики', s: 'або залиш частину наступному гравцеві' },
        { t: 'Час −1', s: 'передай кубики й лічильник ліворуч' }
      ]),
      caption: 'Гра спільна: радьтеся, на що витратити кубики. Мовчати треба лише про зміст карт ідей у руці.'
    };
  }
  function camShoot() {
    return {
      svg: options('Ціна знімання за коміркою розкадрування', [
        { t: 'Верхня', s: '4 $', s2: 'час +1' }, { t: 'Середня', s: '3 $' }, { t: 'Нижня', s: '2 $', s2: 'якість −1' }
      ]),
      caption: 'Що довше сцена лежить у розкадруванні, то нижче вона сповзає й то дешевшою стає. Знята сцена йде в монтажну.'
    };
  }

  /* ---------- Маленький світ ---------- */

  function swCover() {
    var out = poly([[20, 30], [110, 16], [134, 70], [70, 96], [18, 80]], { fill: '#8fbf4d', stroke: CARD, sw: 2.5 }) + poly([[110, 16], [214, 22], [200, 78], [134, 70]], { fill: '#e0a82e', stroke: CARD, sw: 2.5 }) + poly([[214, 22], [300, 34], [298, 96], [200, 78]], { fill: '#2f7d4a', stroke: CARD, sw: 2.5 });
    out += poly([[18, 80], [70, 96], [96, 138], [20, 136]], { fill: '#6fa8cf', stroke: CARD, sw: 2.5 }) + poly([[70, 96], [134, 70], [200, 78], [186, 136], [96, 138]], { fill: '#b98a5a', stroke: CARD, sw: 2.5 }) + poly([[200, 78], [298, 96], [300, 136], [186, 136]], { fill: '#9a948a', stroke: CARD, sw: 2.5 });
    out += poly([[226, 124], [244, 92], [262, 124]], { fill: '#6d7a86', stroke: INK, sw: 1 }) + poly([[238, 104], [244, 92], [250, 104]], { fill: '#fff' });
    [[58, 50, '#d8412f'], [70, 56, '#d8412f'], [156, 42, '#2463c9'], [168, 48, '#2463c9'], [180, 42, '#2463c9'], [130, 106, '#7a5bb5'], [252, 54, '#e9a400']].forEach(function (q) { out += rect(q[0], q[1], 16, 16, { rx: 3, fill: q[2], stroke: CARD, sw: 1.5 }); });
    return svg(320, 150, 'Мапа з шести різнокольорових регіонів і жетони рас на них', out);
  }
  function swCost() {
    var out = '', b = [['регіон', '2'], ['гора чи табір', '+1'], ['чужий жетон', '+1']];
    b.forEach(function (it, i) {
      var x = 6 + i * 90;
      out += rect(x, 8, 74, 46, { rx: 8, fill: '#fff', stroke: INK, sw: 1.5 }) + txt(x + 37, 24, it[0], { size: 8.8, opacity: 0.8 }) + txt(x + 37, 45, it[1], { size: 17, bold: true });
      if (i === 2) out += txt(x + 82, 37, '=', { size: 15, bold: true });
    });
    out += rect(276, 8, 58, 46, { rx: 8, fill: GREEN, fo: 0.12, stroke: GREEN, sw: 1.5 }) + txt(305, 24, 'разом', { size: 8.8 }) + txt(305, 45, '4', { size: 17, bold: true, fill: GREEN });
    out += txt(170, 76, 'гірський регіон з одним ворожим жетоном коштує 4 жетони раси', { size: 10.2, opacity: 0.85 });
    return {
      svg: svg(340, 86, 'Ціна завоювання: 2 жетони, плюс 1 за гору, плюс 1 за чужий жетон', out),
      caption: 'Жетони лишаються в регіоні до перерозподілу. Тому чим більше захопив, тим тонше розмазане військо.'
    };
  }
  function swTurn() {
    return {
      svg: options('Два види ходу', [
        { t: 'Завоювання', s: 'підніми загони,', s2: 'захоплюй регіони' }, { t: 'Занепад', s: 'переверни расу,', s2: 'завоювань немає' }
      ]),
      caption: 'В обох випадках наприкінці ходу отримуєш монети. Після занепаду наступного ходу береш нову расу.'
    };
  }

  /* ---------- Острів Духів ---------- */

  function siCover() {
    var out = rect(16, 14, 288, 124, { rx: 10, fill: '#6fa8cf' });
    out += path('M70 110 q-30 -40 10 -66 q50 -30 110 -10 q60 14 62 52 q-6 36 -70 40 q-70 8 -112 -16 z', { fill: '#3f9a4f', stroke: CARD, sw: 2 });
    out += poly([[112, 96], [136, 54], [160, 96]], { fill: '#6d7a86' }) + poly([[146, 96], [166, 66], [186, 96]], { fill: '#8d98a3' }) + path('M90 70 q14 -10 30 0', { stroke: '#2f7d4a', sw: 5 }) + path('M196 96 q16 -8 30 4', { stroke: '#2f7d4a', sw: 5 });
    out += poly([[214, 30], [200, 58], [212, 58], [202, 84], [228, 50], [216, 50], [226, 30]], { fill: '#e2ae00', stroke: INK, sw: 1 });
    out += rect(84, 92, 8, 8, { fill: '#fff', stroke: INK, sw: 1 }) + rect(96, 96, 8, 8, { fill: '#fff', stroke: INK, sw: 1 }) + circ(222, 104, 5, { fill: '#8a5a3a', stroke: CARD, sw: 1 });
    return svg(320, 150, 'Зелений острів із горами посеред моря, над ним блискавка', out);
  }
  function siRound() {
    return {
      svg: ladder('П’ять фаз раунду', [
        { t: 'Фаза духів', s: 'зростання, енергія, вибір і оплата карток сил' },
        { t: 'Швидкі сили', s: 'картки та вроджені сили зі швидкою позначкою' },
        { t: 'Загарбники', s: 'страх, плюндрування, будування, розвідка' },
        { t: 'Повільні сили', s: 'усе, що лишилося' },
        { t: 'Фаза змін', s: 'картки у скид, ушкодження й стихії зникають' }
      ]),
      caption: 'Швидка сила встигає до загарбників і може зірвати плюндрування. Повільна б’є сильніше, але вже після нього.'
    };
  }
  function siInvaders() {
    return {
      svg: flow('Шлях картки загарбників: розвідка, будування, плюндрування', [
        { t: 'Розвідка', s: 'нові розвідники' }, { t: 'Будування', s: 'селище чи місто' }, { t: 'Плюндрування', s: 'шкода і скверна' }
      ]),
      caption: 'Одна й та сама картка ландшафту три раунди поспіль: спершу розвідка, потім будування, потім плюндрування. Ви завжди знаєте, де вдарять далі.'
    };
  }

  /* ---------- Стамбул ---------- */

  function ruby(x, y, s) { return poly([[x, y - s], [x + s * 0.8, y - s * 0.3], [x + s * 0.5, y + s * 0.8], [x - s * 0.5, y + s * 0.8], [x - s * 0.8, y - s * 0.3]], { fill: '#c8432f', stroke: INK, sw: 1 }); }
  function istCover() {
    var w = '#f4ead2', out = rect(90, 80, 140, 54, { fill: w, stroke: INK, sw: 1.5 }) + path('M108 80 a52 44 0 0 1 104 0 z', { fill: '#6fa8cf', stroke: INK, sw: 1.5 }) + line(160, 36, 160, 22, { sw: 2 }) + circ(160, 20, 3, { fill: '#e2ae00' });
    [56, 250].forEach(function (x) { out += rect(x, 44, 14, 90, { fill: w, stroke: INK, sw: 1.5 }) + poly([[x - 2, 44], [x + 7, 18], [x + 16, 44]], { fill: '#6fa8cf', stroke: INK, sw: 1.2 }); });
    out += path('M148 134 v-22 a12 12 0 0 1 24 0 v22 z', { fill: '#1f2a2e' }) + rect(104, 96, 14, 20, { rx: 7, fill: '#1f2a2e' }) + rect(202, 96, 14, 20, { rx: 7, fill: '#1f2a2e' });
    out += ruby(26, 116, 12) + ruby(292, 118, 10);
    return svg(320, 150, 'Мечеть із банею та двома мінаретами, обабіч рубіни', out);
  }
  function istTurn() {
    return {
      svg: ladder('Хід у «Стамбулі»', [
        { t: 'Переміщення', s: 'стос на 1–2 місця; залиш або забери помічника' },
        { t: 'Інші купці', s: 'по 2 ліри кожному, хто вже стоїть тут' },
        { t: 'Дія', s: 'дія місця, на якому зупинився' },
        { t: 'Зустрічі', s: 'чужі родичі, Губернатор, Контрабандист' }
      ]),
      caption: 'Не можеш лишити чи забрати помічника або заплатити купцям: хід закінчується без дії. Біля Фонтана це не діє.'
    };
  }
  function istGrid() {
    var out = '', g = [[15, 'Велика Мечеть'], [5, 'Поштамт'], [2, 'Склад Тканин'], [14, 'Мала Мечеть'], [4, 'Склад Фруктів'], [12, 'Поліція'], [7, 'Фонтан'], [3, 'Склад Спецій'], [8, 'Чорний ринок'], [6, 'Караван-сарай'], [11, 'Малий Базар'], [9, 'Чайхана'], [13, 'Палац Султана'], [10, 'Великий Базар'], [1, 'Стельмах'], [16, 'Ювелір']];
    var rub = { 1: 1, 13: 1, 14: 1, 15: 1, 16: 1 };
    g.forEach(function (c, i) {
      var x = 4 + (i % 4) * 83.5, y = 4 + Math.floor(i / 4) * 34, r = rub[c[0]], f = c[0] === 7;
      out += rect(x, y, 80, 30, { rx: 6, fill: r ? RED : (f ? '#2f6fc4' : '#fff'), fo: r || f ? 0.14 : 1, stroke: r ? RED : INK, sw: 1.3 });
      out += txt(x + 40, y + 13, c[0], { size: 11, bold: true }) + txt(x + 40, y + 25, c[1], { size: 8.6, opacity: 0.85 });
    });
    return {
      svg: svg(340, 142, 'Розкладка «Короткі шляхи»: шістнадцять місць квадратом чотири на чотири', out),
      caption: 'Червоним позначено місця, де дають рубіни. Синій Фонтан повертає помічників, і стос купця починає гру саме з нього.'
    };
  }

  /* ---------- Адріанів Вал ---------- */

  function hwCover() {
    var st = '#9a948a', out = path('M16 136 q70 -40 144 -22 q80 18 144 -14 v36 z', { fill: '#8fbf4d' });
    out += rect(30, 78, 260, 34, { fill: st, stroke: INK, sw: 1.2 });
    for (var i = 0; i < 9; i++) out += rect(34 + i * 29, 68, 16, 10, { fill: st, stroke: INK, sw: 1 });
    [60, 232].forEach(function (x) { out += rect(x, 48, 34, 64, { fill: '#aaa49a', stroke: INK, sw: 1.2 }) + rect(x - 2, 40, 10, 10, { fill: '#aaa49a', stroke: INK, sw: 1 }) + rect(x + 12, 40, 10, 10, { fill: '#aaa49a', stroke: INK, sw: 1 }) + rect(x + 26, 40, 10, 10, { fill: '#aaa49a', stroke: INK, sw: 1 }) + rect(x + 12, 66, 10, 16, { rx: 5, fill: '#1f2a2e' }); });
    for (var j = 0; j < 6; j++) out += line(104 + j * 22, 90, 118 + j * 22, 90, { sw: 1, opacity: 0.4 }) + line(96 + j * 22, 100, 110 + j * 22, 100, { sw: 1, opacity: 0.4 });
    out += line(160, 78, 160, 34, { sw: 2 }) + poly([[160, 34], [186, 42], [160, 50]], { fill: '#c8432f', stroke: INK, sw: 1 });
    return svg(320, 150, 'Кам’яний вал із двома вежами та червоним прапором', out);
  }
  function hwYear() {
    return {
      svg: flow('Рік: приготування, дії, атака піктів', [
        { t: 'Приготування', s: 'карти й дохід' }, { t: 'Дії', s: 'усі одночасно' }, { t: 'Атака піктів', s: 'оборона когорт' }
      ], 'шість років поспіль'),
      caption: 'Робітників і ресурси не зберегти: наприкінці року все невитрачене повертається в запас.'
    };
  }
  function hwAttack() {
    var out = '', c = [['ліва когорта', 2, 3], ['центральна', 1, 1], ['права когорта', 2, 1]];
    c.forEach(function (it, i) {
      var x = 6 + i * 112, ok = it[2] >= it[1];
      out += rect(x, 8, 104, 70, { rx: 9, fill: '#fff', stroke: INK, sw: 1.5 }) + txt(x + 52, 25, it[0], { size: 10.5, bold: true }) + txt(x + 52, 43, 'атак: ' + it[1], { size: 10.5 }) + txt(x + 52, 58, 'комірок: ' + it[2], { size: 10.5 }) + mark(ok, x + 92, 66);
    });
    out += txt(170, 96, 'права когорта пропустила одну атаку: 1 ганьба', { size: 10.5, opacity: 0.85 });
    return {
      svg: svg(340, 106, 'Три когорти: ліва й центральна відбили атаки, права пропустила одну', out),
      caption: 'У кожній когорті замальованих комірок має бути не менше, ніж карт атаки проти неї. Зайві комірки в сусідній когорті не допоможуть.'
    };
  }

  /* ---------- Під Полум'ям Небес ---------- */

  function ufo(x, y, c) { return ell(x, y, 8, 3.4, { fill: c, stroke: CARD, sw: 1 }) + circ(x, y - 3, 3.4, { fill: c, stroke: CARD, sw: 1 }); }
  function ufsCover() {
    var out = rect(20, 12, 280, 126, { rx: 8, fill: '#2a2f5a' });
    out += ell(160, 34, 86, 16, { fill: '#7a5bb5', stroke: CARD, sw: 1.5 }) + ell(160, 28, 34, 11, { fill: '#9a8ad0' });
    [[70, 66], [126, 84], [176, 62], [232, 92]].forEach(function (q) { out += ufo(q[0], q[1], '#b79aee') + line(q[0], q[1] - 20, q[0], q[1] - 9, { stroke: '#fff', sw: 1, opacity: 0.4, dash: '2 3' }); });
    [[36, 112, 22], [62, 100, 18], [84, 116, 26], [116, 104, 20], [140, 118, 24], [170, 98, 18], [192, 112, 28], [226, 106, 20], [250, 118, 30]].forEach(function (b) { out += rect(b[0], b[1], b[2], 138 - b[1], { fill: '#1f2a2e' }); });
    out += pips(266, 60, 24, 5);
    return svg(320, 150, 'Корабель прибульців над нічним містом, космольоти спускаються', out);
  }
  function ufsRound() {
    return {
      svg: flow('Раунд: кубики, кімнати, корабель', [
        { t: 'Фаза кубиків', s: 'кинь і розстав' }, { t: 'Фаза кімнат', s: 'активуй кубики' }, { t: 'Фаза корабля', s: 'корабель нижче' }
      ], 'новий раунд'),
      caption: 'Корабель опускається щораунду, тож часу обмаль. Кожен ряд наближає його до ряду з черепом.'
    };
  }
  function ufsColumn() {
    var out = rect(20, 6, 86, 22, { rx: 5, fill: '#7a5bb5' }) + txt(63, 21, 'корабель', { size: 10, bold: true, fill: '#fff' });
    out += rect(20, 30, 86, 64, { fill: '#cfd6f2' }) + ufo(63, 46, '#7a5bb5') + arrow(63, 54, 63, 84, { stroke: '#7a5bb5', sw: 2, head: 7 }) + txt(82, 72, '−4', { size: 11, bold: true });
    out += rect(20, 96, 86, 16, { fill: '#1f2a2e' }) + txt(63, 108, 'місто', { size: 9.5, bold: true, fill: '#fff' });
    out += rect(20, 114, 86, 32, { rx: 4, fill: '#d9c79a', stroke: INK, sw: 1.2 }) + pips(51, 118, 24, 4);
    out += txt(120, 21, 'щораунду спускається на ряд', { anchor: 'start', size: 10 }) + txt(120, 60, 'космольоти цієї вертикалі', { anchor: 'start', size: 10 }) + txt(120, 73, 'падають на число кубика', { anchor: 'start', size: 10 });
    out += txt(120, 108, 'пролетів небо: пошкодження', { anchor: 'start', size: 10 }) + txt(120, 134, 'кімната бази отримує силу 4', { anchor: 'start', size: 10 });
    return {
      svg: svg(340, 152, 'Одна вертикаль: корабель, небо, місто й база; кубик 4 опускає космоліт на 4 і живить кімнату', out),
      caption: 'Один кубик, дві дії: що сильніша кімната, то ближче прибульці до міста. У кожній вертикалі лише один кубик за раунд.'
    };
  }

  /* ---------- Цольк'ін ---------- */

  function gear(cx, cy, r, teeth, fill) {
    var out = '';
    for (var k = 0; k < teeth; k++) { var a = Math.PI * 2 / teeth * k; out += circ(cx + r * Math.cos(a), cy + r * Math.sin(a), r * 0.13, { fill: fill, stroke: INK, sw: 1 }); }
    return out + circ(cx, cy, r, { fill: fill, stroke: INK, sw: 1.5 }) + circ(cx, cy, r * 0.28, { fill: CARD, stroke: INK, sw: 1.2 });
  }
  function tzCover() {
    var out = gear(150, 78, 48, 26, '#d9c79a') + gear(66, 50, 22, 10, '#8fbf4d') + gear(238, 48, 22, 10, '#e0a82e') + gear(72, 116, 18, 10, '#b5523b') + gear(244, 112, 20, 10, '#6fa8cf');
    out += pawn(150, 46, '#d8412f', 0.7) + pawn(186, 100, '#2463c9', 0.7) + pawn(112, 100, '#e9a400', 0.7);
    return svg(320, 150, 'Велика шестірня календаря, чотири менші шестірні й робітники на них', out);
  }
  function tzTurn() {
    return {
      svg: options('Хід у «Цольк’іні»', [
        { t: 'Розмістити', s: 'одного чи кількох,', s2: 'плати кукурудзою' }, { t: 'Повернути', s: 'одного чи кількох,', s2: 'виконай їхні дії' }
      ]),
      caption: 'За хід лише одне з двох, і пропустити хід не можна. Наприкінці раунду календар повертається й везе всіх робітників далі.'
    };
  }
  function tzCost() {
    var out = '', it = [['1-й', '+0'], ['2-й', '+1'], ['3-й', '+2'], ['4-й', '+3'], ['5-й', '+4'], ['6-й', '+5']];
    it.forEach(function (c, i) {
      var x = 6 + i * 55.6;
      out += rect(x, 8, 50, 42, { rx: 7, fill: '#fff', stroke: INK, sw: 1.4 }) + txt(x + 25, 24, c[0], { size: 10, opacity: 0.8 }) + txt(x + 25, 42, c[1], { size: 14, bold: true });
    });
    out += txt(170, 70, 'кожен робітник: номер комірки плюс доплата за порядком цього ходу', { size: 9.8, opacity: 0.85 });
    return {
      svg: svg(340, 80, 'Доплата кукурудзою за кожного наступного робітника, поставленого за один хід', out),
      caption: 'Поставити трьох за хід коштує на 3 кукурудзи більше, ніж самі комірки. Шістьох уже на 15.'
    };
  }

  /* ---------- Пиво та Хліб ---------- */

  function bbCover() {
    var out = rect(60, 54, 56, 76, { rx: 6, fill: '#e2ae00', stroke: INK, sw: 1.5 }) + path('M116 72 q26 4 0 38', { stroke: INK, sw: 5 }) + path('M56 56 q8 -18 30 -12 q14 -10 34 12 z', { fill: '#fff', stroke: INK, sw: 1.5 }) + line(78, 70, 78, 118, { stroke: '#fff', sw: 3, opacity: 0.6 }) + line(96, 70, 96, 118, { stroke: '#fff', sw: 3, opacity: 0.6 });
    out += path('M178 130 q-18 -52 44 -58 q62 6 44 58 z', { fill: '#b98a5a', stroke: INK, sw: 1.5 }) + path('M202 86 q8 10 4 22', { stroke: '#8a5a3a', sw: 3 }) + path('M224 80 q8 12 4 26', { stroke: '#8a5a3a', sw: 3 }) + path('M246 86 q6 10 2 22', { stroke: '#8a5a3a', sw: 3 });
    out += line(150, 30, 150, 60, { sw: 2 }) + path('M150 30 q-10 -10 -4 -20', { stroke: '#8a7a2a', sw: 3 }) + path('M150 38 q10 -8 8 -20', { stroke: '#8a7a2a', sw: 3 }) + path('M150 46 q-12 -6 -12 -18', { stroke: '#8a7a2a', sw: 3 });
    return svg(320, 150, 'Кухоль пива, буханець хліба й колосок', out);
  }
  function bbCard() {
    return {
      svg: ladder('Одна картка, три способи її зіграти', [
        { t: 'Збирання врожаю', s: 'верхня секція: візьми ресурси з полів і річки' },
        { t: 'Виробництво і продаж', s: 'рецепт: сплати ресурси, переверни картку' },
        { t: 'Удосконалення', s: 'нижня секція: постійна властивість і прибирання' }
      ]),
      caption: 'Щоходу обираєш лише один спосіб. Картка, зіграна на врожай, уже не стане пивом чи хлібом.'
    };
  }
  function bbYears() {
    return {
      svg: options('Два види років', [
        { t: 'Урожайний рік', s: 'поля 7, 8, 6, 6;', s2: 'обмін руками' }, { t: 'Посушливий рік', s: 'поля 5, 4, 4, 4;', s2: 'три обмінні картки' }
      ]),
      caption: 'Роки чергуються: 1, 3, 5 урожайні, 2, 4, 6 посушливі. Числа: пшениця, ячмінь, жито, хміль.'
    };
  }

  /* ---------- Космобійники ---------- */

  function gtCover() {
    var t = '#c9ced6', out = '';
    [[130, 40], [160, 40], [100, 70], [130, 70], [160, 70], [190, 70], [130, 100], [160, 100]].forEach(function (q) { out += rect(q[0], q[1], 30, 30, { fill: t, stroke: INK, sw: 1.3 }); });
    out += rect(138, 76, 14, 18, { rx: 4, fill: '#2463c9' }) + rect(166, 76, 18, 18, { rx: 3, fill: '#e2ae00' }) + poly([[136, 40], [145, 22], [154, 40]], { fill: '#c8432f', stroke: INK, sw: 1 }) + poly([[166, 40], [175, 22], [184, 40]], { fill: '#c8432f', stroke: INK, sw: 1 });
    out += poly([[134, 130], [145, 144], [156, 130]], { fill: '#e2702a' }) + poly([[164, 130], [175, 144], [186, 130]], { fill: '#e2702a' });
    out += circ(52, 44, 12, { fill: '#8a6a5a', stroke: INK, sw: 1.2 }) + circ(266, 106, 16, { fill: '#8a6a5a', stroke: INK, sw: 1.2 }) + circ(260, 34, 7, { fill: '#8a6a5a', stroke: INK, sw: 1 }) + circ(48, 116, 6, { fill: '#8a6a5a', stroke: INK, sw: 1 });
    return svg(320, 150, 'Корабель, складений із квадратних плиток, серед метеоритів', out);
  }
  function tableRows(rows, w1, label, h) {
    var out = '';
    rows.forEach(function (r, i) {
      var y = 4 + i * 24;
      out += rect(4, y, 332, 20, { rx: 5, fill: '#fff', stroke: INK, sw: 1.1 }) + txt(12, y + 14, r[0], { anchor: 'start', size: 10.5, bold: true });
      if (typeof r[1] === 'boolean') out += mark(r[1], 322, y + 10);
      else out += txt(330, y + 14, r[1], { anchor: 'end', size: 10 });
    });
    return svg(340, 8 + rows.length * 24, label, out);
  }
  function gtConnect() {
    return {
      svg: tableRows([['одна труба до однієї труби', true], ['дві труби до двох труб', true], ['універсальний до будь-якого з’єднувача', true], ['одна труба до двох труб', false], ['з’єднувач до пустої сторони', false]], 0, 'Які з’єднувачі стикуються'),
      caption: 'Дві пусті сторони можуть торкатися. Непідключені з’єднувачі назовні дозволені, але метеорит і зоряний пил за них покарають.'
    };
  }
  function gtThreat() {
    return {
      svg: tableRows([['Малий метеорит', 'рівна сторона або щит'], ['Великий метеорит', 'лише гармата в цій колонці'], ['Легкий постріл', 'лише щит'], ['Важкий постріл', 'нічим не зупинити']], 0, 'Чим зупинити кожну загрозу'),
      caption: 'Щит щоразу коштує батарейку. Знищена деталь зникає разом з усім, що трималося лише на ній.'
    };
  }

  /* ---------- Плюшеві історії ---------- */

  function sfCover() {
    var b = '#b98a5a', out = circ(132, 46, 14, { fill: b, stroke: INK, sw: 1.2 }) + circ(188, 46, 14, { fill: b, stroke: INK, sw: 1.2 }) + circ(160, 72, 36, { fill: b, stroke: INK, sw: 1.5 }) + ell(160, 122, 34, 22, { fill: b, stroke: INK, sw: 1.5 });
    out += ell(160, 84, 15, 11, { fill: '#e0c98a' }) + circ(147, 66, 4, { fill: '#1f2a2e' }) + circ(173, 66, 4, { fill: '#1f2a2e' }) + ell(160, 80, 5, 3.5, { fill: '#1f2a2e' }) + path('M152 90 q8 6 16 0', { stroke: '#1f2a2e', sw: 1.5 });
    out += circ(160, 122, 7, { fill: '#c8432f', stroke: INK, sw: 1 }) + circ(157.5, 120, 1.2, { fill: '#fff' }) + circ(162.5, 120, 1.2, { fill: '#fff' }) + circ(157.5, 124.5, 1.2, { fill: '#fff' }) + circ(162.5, 124.5, 1.2, { fill: '#fff' });
    out += die(58, 92, 26, '#c8432f') + die(82, 60, 22, '#3f9a4f') + die(236, 94, 26, '#e2ae00') + die(248, 58, 22, '#7a5bb5');
    return svg(320, 150, 'Плюшевий ведмедик із ґудзиком і кольорові кубики', out);
  }
  function sfTurn() {
    return {
      svg: ladder('Хід у «Плюшевих історіях»', [
        { t: 'Витягни 5 кубиків', s: 'з мішечка, навмання' },
        { t: 'Набивка', s: 'кинь білі: не менше за твою набивку дає +1' },
        { t: 'Загроза', s: 'чорні кубики на трек загрози' },
        { t: 'Дії', s: 'кольоровими кубиками, скільки завгодно' },
        { t: 'Скинь кубики', s: 'усі, що лишилися' },
        { t: 'Перевір загрозу', s: 'хід страховиськ або сплеск загрози' }
      ]),
      caption: 'Останній крок легко забути. Порівнюйте чорні кубики з кількістю страховиськ, а якщо їх немає, з кількістю персонажів.'
    };
  }
  function sfDice() {
    var out = '', rows = [['#c8432f', 'Червоний', 'рукопашна атака'], ['#3f9a4f', 'Зелений', 'далекобійна атака'], ['#e2ae00', 'Жовтий', 'пошук предметів'], ['#2f6fc4', 'Синій', 'лише сині перевірки'], ['#7a5bb5', 'Фіолетовий', 'заміняє будь-який колір'], ['#fff', 'Білий', 'набивка'], ['#1f2a2e', 'Чорний', 'загроза']];
    rows.forEach(function (r, i) {
      var y = 4 + i * 21;
      out += rect(4, y, 332, 18, { rx: 5, fill: '#fff', stroke: INK, sw: 1 }) + rect(10, y + 3, 12, 12, { rx: 2.5, fill: r[0], stroke: INK, sw: 1 }) + txt(30, y + 13, r[1], { anchor: 'start', size: 10.5, bold: true }) + txt(330, y + 13, r[2], { anchor: 'end', size: 10 });
    });
    return {
      svg: svg(340, 155, 'Сім кольорів кубиків і що вміє кожен', out),
      caption: 'Будь-яким кольоровим кубиком можна ходити, зберегти його на захист або підбадьорити друга.'
    };
  }

  /* ---------- Зграя ---------- */

  function wvCover() {
    var out = circ(236, 44, 26, { fill: '#f4ead2', stroke: INK, sw: 1.2 }) + circ(226, 38, 4, { fill: '#d9c79a' }) + circ(244, 52, 5, { fill: '#d9c79a' });
    out += hex(60, 110, 26, { fill: '#8fbf4d', stroke: CARD, sw: 2 }) + hex(105, 110, 26, { fill: '#2f7d4a', stroke: CARD, sw: 2 }) + hex(82.5, 71, 26, { fill: '#e0c98a', stroke: CARD, sw: 2 }) + hex(127.5, 71, 26, { fill: '#9a948a', stroke: CARD, sw: 2 });
    out += path('M168 134 l6 -40 l-10 -18 l18 6 l10 -30 l10 26 l22 16 l-18 6 l-6 34 z', { fill: '#5c6470', stroke: INK, sw: 1.5 }) + circ(196, 76, 2, { fill: '#fff' });
    out += pawn(82, 76, '#d8412f', 0.7) + pawn(106, 116, '#2463c9', 0.7);
    return svg(320, 150, 'Вовк виє на місяць над гексами різних місцевостей', out);
  }
  function wvActions() {
    return {
      svg: tableRows([['Переміщення', '1 тайл'], ['Створення сховища', '2 тайли'], ['Покращення до лігва', '2 тайли'], ['Виття', '2 тайли'], ['Домінування', '3 тайли'], ['Полювання', 'безплатно, саме']], 0, 'Дії та скільки тайлів місцевості вони коштують'),
      caption: 'Тайли мають збігатися з місцевістю гекса-цілі. Заплатив: переверни, на звороті інша місцевість.'
    };
  }
  function wvMoon() {
    return {
      svg: flow('Три фази місяця: три підрахунки регіонів', [
        { t: 'Молодик', s: 'підрахунок 1' }, { t: 'Чверть місяця', s: 'підрахунок 2' }, { t: 'Повний місяць', s: 'третій і кінець' }
      ]),
      caption: 'Планшет місяця заповнюють вовки-одинаки, підкорені фігури та сховища, що стали лігвами. Що активніша гра, то швидше вона закінчиться.'
    };
  }

  /* ---------- У пошуках планети Х ---------- */

  function pxCover() {
    var out = circ(160, 76, 62, { fill: '#2a2f5a' }), cols = { 1: '#fff', 4: '#9a9a9a', 5: '#9a9a9a', 8: '#6fa8cf', 10: '#b98a5a' };
    for (var k = 0; k < 12; k++) {
      var a = Math.PI / 6 * k - Math.PI / 2, a2 = a + Math.PI / 12;
      out += line(160 + 22 * Math.cos(a), 76 + 22 * Math.sin(a), 160 + 62 * Math.cos(a), 76 + 62 * Math.sin(a), { stroke: '#fff', sw: 1, opacity: 0.35 });
      out += txt(160 + 52 * Math.cos(a2), 76 + 52 * Math.sin(a2) + 3, k + 1, { size: 8, fill: '#fff', opacity: 0.8 });
      if (cols[k]) out += circ(160 + 36 * Math.cos(a2), 76 + 36 * Math.sin(a2), 4, { fill: cols[k] });
    }
    var ax = Math.PI / 6 * 6 - Math.PI / 2 + Math.PI / 12;
    out += txt(160 + 36 * Math.cos(ax), 76 + 36 * Math.sin(ax) + 5, 'X', { size: 14, bold: true, fill: '#e2ae00' });
    out += circ(160, 76, 14, { fill: '#e2ae00', stroke: CARD, sw: 2 });
    out += pawn(60, 92, '#d8412f', 0.8) + pawn(262, 92, '#2463c9', 0.8);
    return svg(320, 150, 'Коло з дванадцяти секторів навколо Сонця, в одному з них літера Х', out);
  }
  function pxActions() {
    return {
      svg: tableRows([['Оглянути небо', '3 або 4 часу'], ['Обстежити сектор', '4 часу і жетон'], ['Дослідити тему', '1 час'], ['Знайти планету Х', '5 часу']], 0, 'Чотири дії та їхня вартість у часі'),
      caption: 'Дешеві дії дають ходити частіше: наступним завжди ходить той, чий телескоп останній на треку часу.'
    };
  }
  function pxTheory() {
    return {
      svg: flow('Шлях жетона теорії треком експертизи', [
        { t: 'Клітинка «+»', s: 'долілиць' }, { t: 'Зсув', s: 'ближче' }, { t: 'Зсув', s: 'до центру' }, { t: 'Експертиза', s: 'відкрий' }
      ]),
      caption: 'Щофази теорій усі закриті жетони зсуваються на клітинку. Тож теорію перевірять лише за кілька фаз: клади те, в чому певен.'
    };
  }

  /* ---------- Лють Крові ---------- */

  function brCover() {
    var w = '#8a5a3a', out = rect(16, 110, 288, 28, { rx: 6, fill: '#6fa8cf' });
    out += path('M60 104 q100 34 200 0 l-14 22 h-172 z', { fill: w, stroke: INK, sw: 1.5 }) + path('M60 104 q-14 -8 -10 -26', { stroke: w, sw: 6 }) + path('M260 104 q14 -8 10 -26', { stroke: w, sw: 6 });
    out += line(160, 112, 160, 26, { sw: 3 }) + poly([[110, 34], [210, 34], [204, 88], [116, 88]], { fill: '#f4ead2', stroke: INK, sw: 1.5 });
    for (var i = 0; i < 4; i++) out += rect(124 + i * 22, 34, 11, 54, { fill: '#c8432f' });
    [92, 118, 144, 176, 202, 228].forEach(function (x, i) { out += circ(x, 112, 8, { fill: i % 2 ? '#e2ae00' : '#c8432f', stroke: INK, sw: 1.2 }); });
    return svg(320, 150, 'Дракар вікінгів зі смугастим вітрилом і щитами вздовж борту', out);
  }
  function brEpoch() {
    return {
      svg: ladder('Шість фаз епохи', [
        { t: 'Дари богів', s: 'відбір карт: залиш одну, решту передай' },
        { t: 'Дії', s: 'по одній за хід, платиш люттю' },
        { t: 'Скидання', s: 'у руці лишається одна карта' },
        { t: 'Накази богів', s: 'виконані дають славу й +1 до характеристики' },
        { t: 'Раґнарок', s: 'провінція гине; загиблі приносять славу' },
        { t: 'Вальгалла', s: 'усі загиблі повертаються в резерв' }
      ]),
      caption: 'Загибель у Раґнароку дає 2 слави в першій епосі, 3 у другій і 4 у третій.'
    };
  }
  function brPillage() {
    return {
      svg: ladder('Грабіж провінції', [
        { t: 'Заклик до битви', s: 'кожен може привести фігурку із сусідньої провінції' },
        { t: 'Карти', s: 'по одній долілиць, відкриваєте разом' },
        { t: 'Сила', s: 'фігурки плюс карта; нічия: програють усі' },
        { t: 'Вальгалла', s: 'переможені гинуть і забирають свої карти' },
        { t: 'Нагорода', s: 'слава за сокирами; грабіжник бере жетон' }
      ]),
      caption: 'Якщо на заклик ніхто не прийшов, битви немає: грабіжник просто забирає нагороду, але слави за битву не отримує.'
    };
  }

  /* ---------- Іштар ---------- */

  function gem(x, y, c) { return poly([[x, y - 7], [x + 6, y], [x, y + 7], [x - 6, y]], { fill: c, stroke: INK, sw: 1 }); }
  function ishCover() {
    var out = rect(20, 16, 280, 120, { rx: 8, fill: '#e0c98a' });
    out += path('M60 120 q-20 -50 40 -60 q30 -40 80 -10 q60 -6 70 40 q-10 40 -90 40 q-70 6 -100 -10 z', { fill: '#3f9a4f' });
    out += circ(150, 78, 15, { fill: '#6fa8cf', stroke: '#fff', sw: 3 }) + circ(150, 78, 5, { fill: '#fff' });
    [[96, 92], [116, 70], [190, 62], [214, 92], [176, 108], [120, 112]].forEach(function (q, i) { out += circ(q[0], q[1], 6, { fill: ['#c8432f', '#fff', '#e2ae00'][i % 3], stroke: INK, sw: 1 }) + circ(q[0], q[1], 2, { fill: '#e2ae00' }); });
    out += rect(236, 82, 6, 22, { fill: '#8a5a3a' }) + circ(239, 72, 15, { fill: '#2f7d4a', stroke: INK, sw: 1.2 });
    out += gem(44, 40, '#7a5bb5') + gem(60, 52, '#c8432f') + gem(276, 40, '#fff') + pawn(196, 96, '#2463c9', 0.7);
    return svg(320, 150, 'Зелений сад із фонтаном, квітами й деревом серед піску, поруч самоцвіти', out);
  }
  function ishTurn() {
    return {
      svg: ladder('Хід в «Іштар»', [
        { t: 'Обери плитку', s: 'пересунь лійку й візьми верхню плитку купки' },
        { t: 'Поклади плитку', s: 'на пісок і скелі, поруч із фонтаном чи садом' },
        { t: 'Збери самоцвіти', s: 'з усіх накритих скель' },
        { t: 'Особлива дія', s: 'якщо є значок: помічник або вміння' },
        { t: 'Посади дерево', s: 'за бажанням: заплати самоцвіти з карти' }
      ]),
      caption: 'Перші три кроки обов’язкові, останні два за бажанням. Особливу дію не можна відкласти на наступний хід.'
    };
  }
  function ishCan() {
    return {
      svg: flow('Скільки коштує рух лійки', [
        { t: 'Наступна купка', s: 'безплатно' }, { t: 'Через одну', s: '1 самоцвіт' }, { t: 'Ще далі', s: 'по 1 за крок' }
      ]),
      caption: 'Лійка ходить килимом за годинниковою стрілкою. Порожні купки пропускаються безплатно.'
    };
  }

  /* ---------- Гребля ---------- */

  function barCover() {
    var out = poly([[16, 134], [16, 60], [90, 26], [150, 70], [150, 134]], { fill: '#8d98a3' }) + poly([[170, 134], [170, 74], [226, 34], [304, 70], [304, 134]], { fill: '#9aa5ae' });
    out += rect(110, 44, 100, 46, { fill: '#6fa8cf' }) + poly([[110, 60], [210, 60], [196, 134], [124, 134]], { fill: '#d9d4c8', stroke: INK, sw: 1.5 });
    for (var i = 0; i < 4; i++) out += line(128 + i * 22, 66, 132 + i * 20, 130, { sw: 1, opacity: 0.35 });
    out += path('M150 96 q60 30 108 22', { stroke: '#3d4a52', sw: 7 }) + rect(252, 104, 40, 30, { fill: '#c8432f', stroke: INK, sw: 1.5 }) + poly([[270, 110], [262, 122], [270, 122], [266, 132], [280, 118], [272, 118], [276, 110]], { fill: '#e2ae00' });
    return svg(320, 150, 'Гребля між горами, водовід і електростанція', out);
  }
  function barRound() {
    return {
      svg: ladder('П’ять фаз раунду', [
        { t: 'Дохід і витоки річок', s: 'дохід компаній; вода на плитки витоків' },
        { t: 'Дії', s: 'інженери на одну комірку за хід' },
        { t: 'Рух води', s: 'вода тече вниз, греблі її затримують' },
        { t: 'Підрахунок очок', s: 'трек енергії, кредити, бонусний жетон' },
        { t: 'Кінець раунду', s: 'новий порядок ходу, інженери назад' }
      ]),
      caption: 'Раундів п’ять. Хто виробив найменше енергії, наступного раунду ходить першим.'
    };
  }
  function barChain() {
    return {
      svg: flow('Гребля, водовід, електростанція', [
        { t: 'Гребля', s: 'з водою' }, { t: 'Водовід', s: 'множить воду' }, { t: 'Станція', s: 'лише твоя' }
      ]),
      caption: 'Енергія дорівнює кількості маркерів води, помноженій на потужність водоводу. Гребля може бути нейтральною, водовід чужим (за плату), але електростанція лише твоя.'
    };
  }

  /* ---------- Немезида. Відплата ---------- */

  function nemCover() {
    var out = rect(20, 14, 280, 122, { rx: 8, fill: '#1f2a2e' });
    out += poly([[20, 14], [120, 50], [120, 100], [20, 136]], { fill: '#2c3a40' }) + poly([[300, 14], [200, 50], [200, 100], [300, 136]], { fill: '#2c3a40' }) + rect(120, 50, 80, 50, { fill: '#11181b' });
    out += ell(160, 74, 22, 10, { fill: '#7a2f5a' }) + ell(160, 74, 6, 9, { fill: '#e2ae00' }) + circ(160, 74, 2.5, { fill: '#1f2a2e' });
    out += circ(62, 104, 16, { fill: '#c9ced6', stroke: CARD, sw: 2 }) + rect(52, 98, 20, 9, { rx: 4, fill: '#6fa8cf' }) + circ(256, 110, 6, { fill: '#c8432f' }) + line(256, 110, 256, 96, { stroke: '#c8432f', sw: 2 });
    return svg(320, 150, 'Темний коридор станції: у глибині око прибульця, попереду шолом десантника', out);
  }
  function nemRound() {
    return {
      svg: ladder('Чотири фази раунду', [
        { t: 'Фаза гравців', s: 'по дві дії за хід, доки всі не спасують' },
        { t: 'Фаза прибульців', s: 'горять у вогні й атакують персонажів' },
        { t: 'Фаза подій', s: 'карта події й жетон із мішечка прибульців' },
        { t: 'Фаза очищення', s: 'перший гравець, 5 карт дій, наступний раунд' }
      ]),
      caption: 'Раундів чотирнадцять. Хто не встиг покинути станцію чи залягти в гібернацію, гине.'
    };
  }
  function nemNoise() {
    return {
      svg: tableRows([['Число, коридор порожній', 'фішка шуму'], ['Число, там фішка шуму', 'прибульці з мішечка'], ['Число, там прибульці', 'найбільший іде до тебе'], ['Символ небезпеки', 'прибулець у твоєму відсіку']], 0, 'Що означає кидок на шум'),
      caption: 'Шум кидають після кожного переміщення. Число на кубику вказує, які сусідні коридори зашуміли.'
    };
  }

  /* ---------- Край Андромеди ---------- */

  function andCover() {
    var out = rect(20, 14, 280, 122, { rx: 8, fill: '#231f45' });
    out += ell(226, 54, 50, 24, { fill: '#7a5bb5', opacity: 0.55 }) + ell(236, 50, 28, 12, { fill: '#b79aee', opacity: 0.6 });
    out += circ(86, 96, 24, { fill: '#b98a5a', stroke: CARD, sw: 1.5 }) + ell(86, 96, 36, 7, { stroke: '#e0c98a', sw: 2 });
    out += rect(150, 86, 44, 22, { rx: 4, fill: '#c9ced6', stroke: INK, sw: 1.2 }) + rect(132, 92, 18, 10, { fill: '#6fa8cf' }) + rect(194, 92, 18, 10, { fill: '#6fa8cf' }) + circ(172, 97, 5, { fill: '#e2ae00' });
    [[240, 104, '#d8412f'], [262, 92, '#2463c9'], [118, 46, '#3f9a4f']].forEach(function (q) { out += poly([[q[0] - 8, q[1] + 5], [q[0] + 8, q[1]], [q[0] - 8, q[1] - 5], [q[0] - 4, q[1]]], { fill: q[2], stroke: CARD, sw: 1 }); });
    [[40, 30], [70, 44], [290, 120], [200, 28], [140, 124]].forEach(function (q) { out += circ(q[0], q[1], 1.3, { fill: '#fff' }); });
    return svg(320, 150, 'Космічна станція між планетою з кільцем і туманністю, навколо кораблі', out);
  }
  function andTurn() {
    return {
      svg: options('Два види ходу', [
        { t: 'Запуск', s: 'один корабель у регіон:', s2: 'ресурси, рейдери, битва' }, { t: 'Повернення', s: 'усі кораблі додому,', s2: 'кожен активує модуль' }
      ]),
      caption: 'Вільні дії доступні за будь-якого ходу. Якщо пусковий відсік порожній, вибору немає: лише повернення.'
    };
  }
  function andBattle() {
    return {
      svg: tableRows([['Кубики', 'зброя + аванпости поруч + енергія, до 6'], ['Прицілювання', 'перекинь кубики, менші за число кораблів'], ['Результат', 'порівняйте найбільші кубики'], ['Переможець', '+1 панування й нагорода рейдера']], 0, 'Битва в «Краю Андромеди»'),
      caption: 'Кораблі переможених вирушають на звалище, якщо їх не прикрив щит. Повернути їх допоможе ремонтування.'
    };
  }

  /* ---------- Keyflower ---------- */

  function kfCover() {
    var out = rect(16, 110, 288, 28, { rx: 6, fill: '#6fa8cf' });
    out += path('M176 108 q50 22 100 0 l-10 18 h-80 z', { fill: '#8a5a3a', stroke: INK, sw: 1.5 }) + line(226, 112, 226, 40, { sw: 3 }) + poly([[226, 44], [268, 92], [226, 98]], { fill: '#f4ead2', stroke: INK, sw: 1.5 }) + poly([[226, 50], [196, 92], [226, 96]], { fill: '#fff', stroke: INK, sw: 1.5 });
    out += hex(64, 70, 30, { fill: '#8fbf4d', stroke: CARD, sw: 2 }) + hex(116, 70, 30, { fill: '#e0c98a', stroke: CARD, sw: 2 }) + hex(90, 115, 30, { fill: '#9a948a', stroke: CARD, sw: 2 });
    out += house(64, 68, '#b5523b') + house(116, 68, '#7a5a3a') + pawn(52, 104, '#2463c9', 0.7) + pawn(70, 108, '#d8412f', 0.7) + pawn(98, 124, '#e9a400', 0.7) + pawn(140, 100, '#3f9a4f', 0.7);
    return svg(320, 150, 'Шестикутні плитки селища з будиночками й робітниками, поруч човен під вітрилом', out);
  }
  function kfSeason() {
    return {
      svg: ladder('Кінець сезону', [
        { t: 'Перебиті ставки', s: 'повертаються за ширми' },
        { t: 'Плитки без ставок', s: 'вибувають із гри' },
        { t: 'Виграні плитки', s: 'забери їх і робітників, що стоять на них' },
        { t: 'Робітники у твоєму селищі', s: 'усі з твоїх плиток ідуть до тебе за ширму' },
        { t: 'Порядок ходу й човни', s: 'переможці по черзі обирають човни' },
        { t: 'Розбудова селищ', s: 'прикладіть нові плитки, дорога до дороги' }
      ]),
      caption: 'Робітники виграшної ставки йдуть у мішечок. Робітники, що працювали на плитці, дістаються її власникові.'
    };
  }
  function kfUse() {
    return {
      svg: flow('Скільки робітників коштує використання плитки', [
        { t: 'Перший раз', s: '1 робітник' }, { t: 'Другий раз', s: '2 робітники' }, { t: 'Третій раз', s: '3 робітники' }
      ]),
      caption: 'Разом на плитці вміщається шестеро за сезон, тож використати її можна щонайбільше тричі. Колір задає перший робітник.'
    };
  }

  /* ---------- Експедиції ---------- */

  function expCover() {
    var out = rect(20, 96, 280, 40, { rx: 6, fill: '#e8eef2' });
    [40, 78, 250, 284].forEach(function (x, i) { out += poly([[x - 12, 104], [x, 60 - (i % 2) * 14], [x + 12, 104]], { fill: '#2f7d4a' }) + rect(x - 2, 104, 4, 8, { fill: '#8a5a3a' }); });
    out += rect(136, 54, 48, 34, { rx: 6, fill: '#b98a5a', stroke: INK, sw: 1.5 }) + rect(146, 62, 28, 10, { rx: 3, fill: '#6fa8cf' }) + line(144, 88, 134, 118, { sw: 5 }) + line(176, 88, 186, 118, { sw: 5 }) + line(128, 118, 142, 118, { sw: 4 }) + line(180, 118, 194, 118, { sw: 4 }) + rect(154, 40, 12, 14, { fill: '#8a5a3a', stroke: INK, sw: 1 });
    out += circ(232, 34, 10, { fill: '#e2702a', stroke: INK, sw: 1 }) + line(240, 26, 262, 8, { stroke: '#e2ae00', sw: 3 }) + line(244, 34, 268, 20, { stroke: '#e2ae00', sw: 2 });
    return svg(320, 150, 'Мех серед засніженої тайги, над лісом падає метеорит', out);
  }
  function expStrip() {
    return {
      svg: flow('Комірки фішки дій на планшеті меха', [
        { t: 'Рух', s: 'мех на 1–3' }, { t: 'Карта', s: 'зіграй одну' }, { t: 'Збір', s: 'з локації' }, { t: 'Оновлення', s: 'усе назад' }
      ]),
      caption: 'Фішка закриває одну з трьох дій, дві інші виконуєш. Хід на «Оновленні» дій не дає, зате наступного ходу всі три відкриті.'
    };
  }
  function expArea() {
    return {
      svg: tableRows([['Ліворуч від планшета', 'рука'], ['Праворуч', 'ряд активації'], ['Під верхнім краєм', 'розв’язані завдання'], ['Під правим краєм', 'поліпшені предмети'], ['Під нижнім краєм', 'сплавлені метеорити']], 0, 'Де лежать карти навколо планшета меха'),
      caption: 'Зіграні карти чекають у ряду активації до оновлення. Підкладені під планшет лишаються там до кінця гри.'
    };
  }

  /* ---------- Лісовий Затишок ---------- */

  function ccCover() {
    var out = path('M16 134 q140 -30 288 0 z', { fill: '#8fbf4d' });
    out += rect(150, 66, 20, 60, { fill: '#8a5a3a' }) + circ(160, 50, 40, { fill: '#2f7d4a', stroke: INK, sw: 1.2 }) + circ(128, 66, 22, { fill: '#3f9a4f' }) + circ(192, 66, 22, { fill: '#3f9a4f' });
    out += path('M148 126 v-22 a12 12 0 0 1 24 0 v22 z', { fill: '#e2ae00', stroke: INK, sw: 1.5 }) + circ(166, 112, 2, { fill: INK }) + circ(160, 62, 8, { fill: '#f4ead2', stroke: INK, sw: 1.2 });
    out += pips(60, 92, 26, 4) + pips(232, 96, 26, 2) + circ(102, 116, 8, { fill: '#c8432f', stroke: INK, sw: 1 }) + rect(98, 124, 8, 5, { fill: '#f4ead2', stroke: INK, sw: 0.8 }) + circ(214, 124, 5, { fill: '#b98a5a', stroke: INK, sw: 1 });
    return svg(320, 150, 'Дерево з круглими дверцятами, поруч кубики, гриб і горіх', out);
  }
  function ccMonth() {
    return {
      svg: ladder('Шість кроків місяця', [
        { t: 'Новий мандрівник', s: 'відкрийте карту в готелі' },
        { t: 'Кубики родини', s: 'кожен кидає свої два' },
        { t: 'Розміщення', s: 'усі одночасно ставлять робітників' },
        { t: 'Кубики села', s: 'рання пташка кидає чотири спільні' },
        { t: 'Ходи гравців', s: 'кубики на локації, товари, зручності' },
        { t: 'Кінець місяця', s: 'нові карти долини, хробачок далі' }
      ]),
      caption: 'Робітників ставлять до кидка кубиків села. У цьому весь азарт гри.'
    };
  }
  function ccDice() {
    var out = pips(22, 14, 30, 3) + pips(58, 14, 30, 5) + txt(55, 62, 'кубики родини', { size: 10.5, bold: true }) + txt(55, 75, 'твої, видно заздалегідь', { size: 9, opacity: 0.8 });
    out += txt(112, 36, '+', { size: 18, bold: true });
    [0, 1, 2, 3].forEach(function (i) { out += pips(132 + i * 34, 14, 30, [6, 1, 4, 2][i], '#8a5a3a'); });
    out += txt(198, 62, 'кубики села', { size: 10.5, bold: true }) + txt(198, 75, 'спільні, кидають після розміщення', { size: 9, opacity: 0.8 });
    out += txt(170, 98, 'у твій хід усі шість твої; потім чотири спільні переходять далі', { size: 9.8, opacity: 0.85 });
    return {
      svg: svg(340, 108, 'Два кубики родини плюс чотири кубики села: шість кубиків на хід', out),
      caption: 'Робітник без відповідного кубика нічого не робить, але приносить жетон досвіду на наступний місяць.'
    };
  }

  /* ---------- Гікорі Дікорі ---------- */

  function mouse(x, y, c) { return ell(x, y, 9, 6, { fill: c, stroke: INK, sw: 1 }) + circ(x + 6, y - 6, 3.4, { fill: c, stroke: INK, sw: 1 }) + circ(x + 10, y - 1, 1, { fill: INK }) + path('M' + f(x - 9) + ' ' + f(y) + ' q-8 2 -10 -6', { stroke: INK, sw: 1 }); }
  function hdCover() {
    var out = circ(160, 76, 60, { fill: '#f4ead2', stroke: '#8a5a3a', sw: 6 });
    for (var k = 0; k < 12; k++) { var a = Math.PI / 6 * k - Math.PI / 2; out += txt(160 + 48 * Math.cos(a), 76 + 48 * Math.sin(a) + 4, k === 0 ? 12 : k, { size: 9, bold: true }); }
    out += line(160, 76, 198, 44, { sw: 6, stroke: '#3d4a52' }) + line(160, 76, 136, 96, { sw: 5, stroke: '#3d4a52' }) + circ(160, 76, 5, { fill: '#e2ae00', stroke: INK, sw: 1 });
    out += mouse(182, 52, '#d8412f') + mouse(126, 40, '#2463c9') + mouse(204, 110, '#e9a400') + mouse(66, 118, '#9a948a');
    return svg(320, 150, 'Циферблат годинника з мишенятами: одне їде на хвилинній стрілці', out);
  }
  function hdMove() {
    return {
      svg: ladder('Один рух хвилинної стрілки', [
        { t: 'Посунь стрілку', s: 'на наступне число' },
        { t: 'Миші на стрілці', s: 'від кінця до початку: лишитися або зістрибнути' },
        { t: 'Миші всередині комірки', s: 'за треком пріоритету: назовні або на стрілку' }
      ]),
      caption: 'Миша, що вийшла в зовнішню частину комірки, бере жетон і застосовує ефект. Потім вона відпочиває до кінця раунду.'
    };
  }
  function hdDeliver() {
    var out = '', b = [['предметів', '4'], ['один символ', '+3'], ['один колір', '+2']];
    b.forEach(function (it, i) {
      var x = 6 + i * 90;
      out += rect(x, 8, 74, 46, { rx: 8, fill: '#fff', stroke: INK, sw: 1.5 }) + txt(x + 37, 24, it[0], { size: 8.8, opacity: 0.8 }) + txt(x + 37, 45, it[1], { size: 17, bold: true });
      if (i === 2) out += txt(x + 82, 37, '=', { size: 15, bold: true });
    });
    out += rect(276, 8, 58, 46, { rx: 8, fill: GREEN, fo: 0.12, stroke: GREEN, sw: 1.5 }) + txt(305, 24, 'очок', { size: 8.8 }) + txt(305, 45, '9', { size: 17, bold: true, fill: GREEN });
    out += txt(170, 76, 'троє з однаковим символом, двоє одного кольору', { size: 9.8, opacity: 0.85 });
    return {
      svg: svg(340, 86, 'Доставлення: 4 предмети, плюс 3 за групу символу, плюс 2 за групу кольору, разом 9 очок', out),
      caption: 'Рахують лише найбільшу групу символу й найбільшу групу кольору. До цього можна додати одну карту завдання.'
    };
  }

  /* ---------- Гра престолів ---------- */

  function gotCover() {
    var d = '#3d4a52', out = '';
    [[-34, 0], [-17, -8], [0, -14], [17, -8], [34, 0]].forEach(function (q) { out += line(160 + q[0], 112, 160 + q[0] * 1.5, 24 + q[1] + 20, { stroke: d, sw: 5 }) + line(160 + q[0] * 1.5 - 7, 60 + q[1], 160 + q[0] * 1.5 + 7, 60 + q[1], { stroke: d, sw: 3 }); });
    out += rect(120, 84, 80, 50, { rx: 4, fill: '#5c6470', stroke: INK, sw: 1.5 }) + rect(132, 104, 56, 30, { fill: '#3d4a52' });
    out += poly([[136, 30], [146, 14], [156, 26], [160, 10], [164, 26], [174, 14], [184, 30]], { fill: '#e2ae00', stroke: INK, sw: 1.5 }) + rect(136, 30, 48, 8, { fill: '#e2ae00', stroke: INK, sw: 1.5 });
    out += rect(40, 96, 34, 38, { fill: '#9a948a', stroke: INK, sw: 1.2 }) + rect(36, 88, 10, 10, { fill: '#9a948a', stroke: INK, sw: 1 }) + rect(52, 88, 10, 10, { fill: '#9a948a', stroke: INK, sw: 1 }) + rect(68, 88, 10, 10, { fill: '#9a948a', stroke: INK, sw: 1 });
    out += rect(246, 96, 34, 38, { fill: '#9a948a', stroke: INK, sw: 1.2 }) + rect(242, 88, 10, 10, { fill: '#9a948a', stroke: INK, sw: 1 }) + rect(258, 88, 10, 10, { fill: '#9a948a', stroke: INK, sw: 1 }) + rect(274, 88, 10, 10, { fill: '#9a948a', stroke: INK, sw: 1 });
    return svg(320, 150, 'Трон із мечів під короною, обабіч замкові вежі', out);
  }
  function gotRound() {
    return {
      svg: ladder('Три фази раунду', [
        { t: 'Фаза Вестеросу', s: 'карти подій; не в першому раунді' },
        { t: 'Фаза планування', s: 'наказ долілиць на кожну землю із загонами' },
        { t: 'Фаза дій', s: 'набіги, походи, посилення влади' }
      ], 'десять раундів'),
      caption: 'У фазі дій гравці за порядком треку Залізного трону розігрують по одному наказу, доки накази не скінчаться.'
    };
  }
  function gotOrders() {
    return {
      svg: tableRows([['Набіг', 'зніми сусідній чужий наказ'], ['Похід', 'рух і не більше однієї битви'], ['Оборона', '+1 оборонцеві тут'], ['Підтримка', 'сила загонів у сусідню битву'], ['Посилення влади', 'жетони влади']], 0, 'П’ять видів наказів'),
      caption: 'Кожного виду по два звичайні жетони й один особливий із зірочкою. Скільки особливих можна покласти, каже трек королівського двору.'
    };
  }

  /* ---------- Володар Перснів: Карткова Гра ---------- */

  function lcgCover() {
    var out = poly([[20, 134], [80, 50], [128, 110], [168, 62], [230, 134]], { fill: '#5c6470' }) + poly([[210, 134], [258, 76], [300, 134]], { fill: '#4a525c' }) + poly([[72, 62], [80, 50], [88, 62], [82, 58], [78, 62]], { fill: '#fff' });
    out += circ(160, 66, 30, { stroke: '#e2ae00', sw: 9 }) + circ(160, 66, 34.5, { stroke: INK, sw: 1 }) + circ(160, 66, 25.5, { stroke: INK, sw: 1 });
    out += rect(248, 40, 10, 50, { fill: '#1f2a2e' }) + poly([[244, 40], [253, 24], [262, 40]], { fill: '#1f2a2e' }) + ell(253, 34, 5, 2.4, { fill: '#e2702a' });
    return svg(320, 150, 'Золотий перстень над горами, віддалік темна вежа', out);
  }
  function lcgRound() {
    return {
      svg: ladder('Сім фаз раунду', [
        { t: 'Ресурси', s: 'ресурс кожному героєві, карта кожному гравцеві' },
        { t: 'Планування', s: 'грайте союзників і спорядження' },
        { t: 'Пригоди', s: 'сила волі проти сили загрози' },
        { t: 'Подорож', s: 'одна локація стає активною' },
        { t: 'Зустрічі', s: 'вороги вступають у бій' },
        { t: 'Бій', s: 'атаки ворогів, потім ваші' },
        { t: 'Відпочинок', s: 'карти готові, загроза +1' }
      ]),
      caption: 'Персонаж, якого виснажили для пригоди, вже не зможе ні оборонятися, ні атакувати цього раунду.'
    };
  }
  function lcgQuest() {
    var out = rect(6, 8, 100, 46, { rx: 8, fill: GREEN, fo: 0.12, stroke: GREEN, sw: 1.5 }) + txt(56, 24, 'сила волі', { size: 9.5 }) + txt(56, 45, '7', { size: 17, bold: true });
    out += txt(120, 37, '−', { size: 16, bold: true });
    out += rect(134, 8, 100, 46, { rx: 8, fill: RED, fo: 0.12, stroke: RED, sw: 1.5 }) + txt(184, 24, 'сила загрози', { size: 9.5 }) + txt(184, 45, '5', { size: 17, bold: true });
    out += txt(248, 37, '=', { size: 16, bold: true });
    out += rect(262, 8, 72, 46, { rx: 8, fill: '#fff', stroke: INK, sw: 1.5 }) + txt(298, 24, 'прогрес', { size: 9.5 }) + txt(298, 45, '2', { size: 17, bold: true });
    out += txt(170, 76, 'загроза більша: різницю додає собі кожен гравець', { size: 9.6, opacity: 0.85 });
    return {
      svg: svg(340, 86, 'Розв’язка пригоди: сила волі 7 мінус сила загрози 5 дає 2 жетони прогресу', out),
      caption: 'Загрозу рахують лише в зоні випробувань. Вороги, що вже б’ються з кимось, і активна локація в неї не входять.'
    };
  }

  /* ---------- Безодня ---------- */

  function abyCover() {
    var out = rect(20, 12, 280, 126, { rx: 8, fill: '#1f3a66' });
    [[60, 40, 3], [84, 70, 2], [250, 36, 2.5], [270, 78, 2], [50, 104, 2]].forEach(function (q) { out += circ(q[0], q[1], q[2], { stroke: '#9cc3e6', sw: 1 }); });
    out += line(160, 28, 160, 122, { stroke: '#e2ae00', sw: 4 }) + path('M136 60 v-24 M184 60 v-24 M136 60 q24 22 48 0', { stroke: '#e2ae00', sw: 4 }) + poly([[160, 18], [154, 32], [166, 32]], { fill: '#e2ae00' }) + poly([[136, 26], [130, 40], [142, 40]], { fill: '#e2ae00' }) + poly([[184, 26], [178, 40], [190, 40]], { fill: '#e2ae00' });
    out += circ(100, 110, 11, { fill: '#f4f0e6', stroke: INK, sw: 1 }) + circ(96, 106, 3, { fill: '#fff' }) + circ(224, 106, 9, { fill: '#f4f0e6', stroke: INK, sw: 1 }) + circ(221, 103, 2.4, { fill: '#fff' });
    out += path('M40 134 q10 -26 4 -44', { stroke: '#3f9a4f', sw: 4 }) + path('M282 134 q-12 -22 -2 -40', { stroke: '#3f9a4f', sw: 4 });
    return svg(320, 150, 'Золотий тризуб у морській глибині, поруч перлини й водорості', out);
  }
  function abyTurn() {
    return {
      svg: ladder('Хід у «Безодні»', [
        { t: 'Двірські інтриги', s: 'за бажанням: перлина за нового лорда у Дворі' },
        { t: 'Одна дія', s: 'Глибини, Рада або найняти лорда' },
        { t: 'Контроль місцин', s: 'маєш три ключі: бери місцину' }
      ]),
      caption: 'Союзники з Глибин і Ради йдуть у руку. Ними платять за лордів, а лорди дають очки впливу й ключі.'
    };
  }
  function abyExplore() {
    return {
      svg: tableRows([['Союзника хтось купив', 'перлини тобі, тягни далі'], ['Союзника ніхто не взяв', 'візьми або тягни далі'], ['Чудовисько', 'бийся або тягни далі'], ['Остання комірка', 'бери чи бийся, +1 перлина']], 0, 'Що робити з кожною картою з Глибин'),
      caption: 'Взяв союзника собі чи переміг чудовисько: хід закінчено. Усе, що лишилося в Глибинах, іде в Раду.'
    };
  }

  /* ---------- Кінець віків ---------- */

  function aeCover() {
    var out = rect(20, 12, 280, 126, { rx: 8, fill: '#241a3a' });
    out += ell(160, 72, 44, 54, { fill: '#7a5bb5', opacity: 0.5 }) + ell(160, 72, 30, 40, { fill: '#b79aee', opacity: 0.7 }) + ell(160, 72, 14, 22, { fill: '#fff' });
    out += path('M116 72 q-30 -8 -50 10 M204 72 q30 -8 50 10 M150 22 q-6 -8 -18 -6 M170 122 q8 8 20 6', { stroke: '#b79aee', sw: 2 });
    out += gem(64, 108, '#e2ae00') + gem(86, 116, '#c8432f') + gem(236, 112, '#3f9a4f') + gem(258, 104, '#6fa8cf');
    out += poly([[30, 138], [30, 118], [40, 118], [40, 108], [52, 108], [52, 124], [62, 124], [62, 138]], { fill: '#5c6470' });
    return svg(320, 150, 'Сяйливий портал у темряві, поруч самоцвіти й вежа міста', out);
  }
  function aeTurn() {
    return {
      svg: ladder('Хід мага', [
        { t: 'Фаза активації', s: 'розрядж заклинання, підготовлені раніше' },
        { t: 'Основна фаза', s: 'грай карти, купуй, зміцнюй портали' },
        { t: 'Фаза добору', s: 'карти на скид у своєму порядку; добери до п’яти' }
      ]),
      caption: 'Скид не тасують: порядок, у якому ти кладеш карти, і є порядок, у якому вони повернуться.'
    };
  }
  function aePortal() {
    return {
      svg: flow('Стани порталу', [
        { t: 'Закритий', s: 'зміцнюй за етер' }, { t: 'Зміцнений', s: 'одне заклинання' }, { t: 'Відкритий', s: 'до кінця гри' }
      ]),
      caption: 'Кожне зміцнення повертає жетон на чверть оберту й здешевлює відкриття. Заклинання діє щонайраніше наступного ходу.'
    };
  }

  /* ---------- MIND MGMT ---------- */

  function mmCover() {
    var out = '', c = ['#e0c98a', '#d9c79a', '#c9b382'];
    for (var i = 0; i < 20; i++) out += rect(60 + (i % 5) * 40, 14 + Math.floor(i / 5) * 31, 38, 29, { rx: 3, fill: c[(i * 7) % 3] });
    out += path('M82 60 h40 v31 h40 v-31 h40', { stroke: '#c8432f', sw: 3, opacity: 0.7 }) + txt(202, 66, '?', { size: 22, bold: true, fill: '#c8432f' });
    out += pawn(80, 132, '#2463c9', 0.75) + pawn(240, 44, '#3f9a4f', 0.75) + pawn(120, 132, '#e9a400', 0.75) + pawn(240, 132, '#7a5bb5', 0.75);
    return svg(320, 150, 'Мапа міста з клітинок, червоний слід вербувальника зі знаком питання і чотири агенти', out);
  }
  function mmRound() {
    return {
      svg: ladder('Раунд у MIND MGMT', [
        { t: 'Вербувальник', s: 'одна дія; час на білу клітинку' },
        { t: 'Двоє агентів', s: 'рух до двох клітинок і одна дія кожному' },
        { t: 'Вербувальник', s: 'одна дія; червона клітинка: оголоси новобранців' },
        { t: 'Двоє інших агентів', s: 'рух і дія' }
      ]),
      caption: 'У навчальній місії гра триває до 14:00: це п’ять раундів, і в останньому вербувальникові досить одного ходу.'
    };
  }
  function mmClue() {
    return {
      svg: flow('Від запитання до точної години', [
        { t: 'Розпитування', s: 'про особливість' }, { t: 'Жетон сліду', s: 'він тут був' }, { t: 'Розкриття', s: 'і о котрій' }
      ]),
      caption: 'Слід каже лише «був». Агент, що прийшов до сліду й розкрив його, дізнається годину. Далі лишається порахувати кроки.'
    };
  }

  /* ---------- Зоряні війни: Повстання ---------- */

  function rebCover() {
    var out = rect(20, 12, 280, 126, { rx: 8, fill: '#14141f' });
    [[44, 30], [90, 120], [150, 24], [284, 40], [270, 124], [200, 110], [60, 86]].forEach(function (q) { out += circ(q[0], q[1], 1.2, { fill: '#fff' }); });
    out += circ(214, 66, 40, { fill: '#8d98a3', stroke: '#c9ced6', sw: 1.5 }) + circ(200, 50, 10, { fill: '#6d7a86', stroke: '#4a525c', sw: 1.5 }) + line(174, 68, 254, 68, { stroke: '#4a525c', sw: 2 });
    [[70, 60], [96, 84], [58, 104]].forEach(function (q) { out += line(q[0] - 12, q[1], q[0] + 12, q[1], { stroke: '#c8432f', sw: 2.5 }) + line(q[0] - 9, q[1] - 7, q[0] + 5, q[1] + 7, { stroke: '#f4ead2', sw: 2 }) + line(q[0] - 9, q[1] + 7, q[0] + 5, q[1] - 7, { stroke: '#f4ead2', sw: 2 }); });
    return svg(320, 150, 'Бойова станція серед зірок і три маленькі винищувачі, що летять до неї', out);
  }
  function rebRound() {
    return {
      svg: ladder('Раунд у «Повстанні»', [
        { t: 'Фаза призначень', s: 'лідери на місії, долілиць' },
        { t: 'Фаза наказів', s: 'по черзі: активувати систему або відкрити місію' },
        { t: 'Фаза відновлення', s: 'лідери назад, нові карти, час +1, будівництво' }
      ]),
      caption: 'Лідер, зайнятий місією, не може ні рухати війська, ні заважати суперникові. Тож кожного доводиться обирати, на що витратити.'
    };
  }
  function rebTrack() {
    var out = line(20, 40, 320, 40, { sw: 2 });
    for (var i = 1; i <= 16; i++) { var x = 20 + (i - 1) * 20; out += line(x, 34, x, 46, { sw: 1.2 }); if (i === 1 || i === 14 || i === 16 || i === 7) out += txt(x, 62, i, { size: 10 }); }
    out += circ(20, 40, 8, { fill: '#1f2a2e', stroke: CARD, sw: 1.5 }) + arrow(32, 22, 72, 22, { head: 7 }) + txt(52, 14, 'час', { size: 10.5, bold: true });
    out += circ(280, 40, 8, { fill: '#c8432f', stroke: CARD, sw: 1.5 }) + arrow(268, 22, 228, 22, { stroke: '#c8432f', head: 7 }) + txt(248, 14, 'репутація', { size: 10.5, bold: true, fill: '#c8432f' });
    out += txt(170, 84, 'зустрілись на одній клітинці: повстанці перемогли', { size: 10.5, opacity: 0.85 });
    return {
      svg: svg(340, 94, 'Трек часу: жетон часу йде від 1 праворуч, жетон репутації від 14 ліворуч', out),
      caption: 'Час іде сам, на клітинку за раунд. Репутацію рухають виконані цілі повстанців. Імперії треба встигнути раніше.'
    };
  }

  /* ---------- Мишачі оповідки ---------- */

  function miceCover() {
    var out = poly([[200, 124], [262, 124], [262, 92], [224, 78]], { fill: '#e2ae00', stroke: INK, sw: 1.5 }) + circ(236, 104, 5, { fill: '#c99700' }) + circ(252, 114, 3.5, { fill: '#c99700' }) + circ(228, 116, 3, { fill: '#c99700' });
    out += ell(130, 104, 30, 22, { fill: '#9a8a7a', stroke: INK, sw: 1.5 }) + circ(162, 82, 16, { fill: '#9a8a7a', stroke: INK, sw: 1.5 }) + circ(152, 68, 8, { fill: '#c9b0a0', stroke: INK, sw: 1.2 }) + circ(172, 68, 8, { fill: '#c9b0a0', stroke: INK, sw: 1.2 }) + circ(168, 80, 2, { fill: INK }) + circ(178, 86, 2, { fill: '#c8432f' });
    out += path('M100 108 q-30 6 -40 -18', { stroke: '#9a8a7a', sw: 3 }) + line(150, 104, 190, 60, { sw: 3, stroke: '#c9ced6' }) + line(176, 68, 186, 78, { sw: 3, stroke: '#8a5a3a' }) + poly([[112, 86], [148, 86], [140, 110], [120, 110]], { fill: '#2463c9', stroke: INK, sw: 1.2 });
    out += line(40, 126, 280, 126, { sw: 2 });
    return svg(320, 150, 'Мишеня в синьому плащі з маленьким мечем біля шматка сиру', out);
  }
  function miceTurn() {
    return {
      svg: flow('Хід мишки', [
        { t: 'Кубик дій', s: 'число на рух' }, { t: 'Рух', s: 'на суму кроків' }, { t: 'Дія', s: 'одна за хід' }
      ]),
      caption: 'Рух і дію можна поміняти місцями. Допоміжні дії (обмін, зміна спорядження, новий рівень) роблять будь-коли, по разу за хід.'
    };
  }
  function miceCheese() {
    return {
      svg: flow('Сирне колесо посіпак', [
        { t: 'Сир посіпак', s: 'на колесо' }, { t: 'Шість шматків', s: 'випробування' }, { t: 'Годинник', s: '+1 сторінка' }
      ]),
      caption: 'Що довше ви тупцюєте, то швидше спливає час розділу. Колесо росте навіть тоді, коли на полі немає жодного посіпаки.'
    };
  }

  /* ---------- Ера інновацій ---------- */

  function aoiCover() {
    var out = '', cols = ['#b5523b', '#e0a82e', '#8a6a4a', '#2f6fc4', '#2f7d4a', '#9a948a', '#d9c79a'];
    var pos = [[100, 44], [140, 44], [180, 44], [220, 44], [80, 78], [120, 78], [160, 78], [200, 78], [240, 78], [100, 112], [140, 112], [180, 112], [220, 112]];
    pos.forEach(function (q, i) { out += hex(q[0], q[1], 22, { fill: cols[i % 7], stroke: CARD, sw: 2 }); });
    out += house(120, 78, '#fff', INK) + house(160, 78, '#fff', INK) + rect(192, 68, 16, 18, { fill: '#fff', stroke: INK, sw: 1.5 }) + poly([[190, 68], [200, 56], [210, 68]], { fill: '#fff', stroke: INK, sw: 1.5 }) + house(140, 112, '#1f2a2e') + house(220, 44, '#1f2a2e');
    return svg(320, 150, 'Гекси семи видів місцевості з білими й чорними будівлями', out);
  }
  function aoiPower() {
    return {
      svg: flow('Три чаші сили', [
        { t: 'Чаша I', s: 'порожні фішки' }, { t: 'Чаша II', s: 'на півдорозі' }, { t: 'Чаша III', s: 'звідси платиш' }
      ], 'витрачена сила повертається в чашу I'),
      caption: 'Отримуючи силу, пересувай фішки з I у II, а коли чаша I порожня, з II у III. Платити можна лише з чаші III.'
    };
  }
  function aoiBuild() {
    return {
      svg: tableRows([['Майстерня → гільдія', '2 знаряддя, 6 монет'], ['Гільдія → палац', '4 знаряддя, 6 монет'], ['Гільдія → школа', '3 знаряддя, 5 монет'], ['Школа → університет', '5 знарядь, 8 монет']], 0, 'Ціна модернізації будівель'),
      caption: 'Гільдія коштує лише 3 монети, якщо поруч стоїть чужа будівля. Школа й університет дають жетон компетентності.'
    };
  }

  /* ---------- Planet B ---------- */

  function pbCover() {
    var out = circ(120, 76, 50, { fill: '#7a5bb5', stroke: INK, sw: 1.5 }) + ell(120, 76, 70, 14, { stroke: '#e2ae00', sw: 4 }) + path('M82 50 q20 -14 44 -6 q-10 18 -30 16 z', { fill: '#3f9a4f' }) + path('M118 96 q24 -10 40 4 q-18 18 -36 8 z', { fill: '#3f9a4f' });
    out += rect(214, 70, 64, 44, { rx: 5, fill: '#8a5a3a', stroke: INK, sw: 1.5 }) + path('M234 70 v-10 h24 v10', { stroke: INK, sw: 3 }) + rect(240, 86, 12, 10, { rx: 2, fill: '#e2ae00', stroke: INK, sw: 1 });
    out += rect(222, 22, 46, 30, { rx: 3, fill: '#fff', stroke: INK, sw: 1.5 }) + path('M232 36 l7 8 l16 -16', { stroke: '#3f9a4f', sw: 4 });
    return svg(320, 150, 'Планета з кільцем, валіза й виборчий бюлетень із галочкою', out);
  }
  function pbTurn() {
    return {
      svg: ladder('Хід у Planet B', [
        { t: 'Угода', s: 'валіза біля жетона конгломерату' },
        { t: 'Дії комірки', s: 'усі, в будь-якому порядку; і дія посади' },
        { t: 'Кінець ходу', s: 'добери споруди до трьох, відкрий новину' },
        { t: 'Обмін', s: 'якщо валіза лягла на найнижче місце' },
        { t: 'Вибори', s: 'якщо маркер виборів дійшов до кінця' }
      ]),
      caption: 'Продавати ресурси й купувати жетони виробництва можна будь-коли у свій хід.'
    };
  }
  function pbVote() {
    return {
      svg: ladder('Вибори', [
        { t: 'Повернення трудяг', s: 'із повністю заповнених робочих зон' },
        { t: 'Настрої', s: 'добрі дають баблоси й голоси, погані забирають' },
        { t: 'Торбинка', s: 'тягніть голоси по черзі, доки не спорожніє' },
        { t: 'Посади', s: 'Президент 25, Прем’єр 10, Л.А.М.А. 3, Д.Р.О.Н.Т. 1' },
        { t: 'Після виборів', s: 'голоси Президента в його запас, решта в торбинку' }
      ]),
      caption: 'Посада дає не лише очки одразу, а й обов’язкову дію щоходу, аж до наступних виборів.'
    };
  }

  /* ---------- Форпост ---------- */

  function setCover() {
    var w = '#8a5a3a', out = path('M16 134 q140 -26 288 0 z', { fill: '#8fbf4d' });
    [38, 62, 262, 286].forEach(function (x, i) { out += poly([[x - 12, 116], [x, 70 - (i % 2) * 12], [x + 12, 116]], { fill: '#2f7d4a' }); });
    for (var i = 0; i < 9; i++) out += rect(98 + i * 14, 72, 12, 52, { rx: 2, fill: w, stroke: INK, sw: 1 }) + poly([[98 + i * 14, 72], [104 + i * 14, 62], [110 + i * 14, 72]], { fill: w, stroke: INK, sw: 1 });
    out += rect(146, 94, 28, 30, { fill: '#5a3a22', stroke: INK, sw: 1.2 }) + rect(152, 34, 16, 30, { fill: w, stroke: INK, sw: 1.2 }) + poly([[148, 34], [160, 20], [172, 34]], { fill: '#c8432f', stroke: INK, sw: 1.2 });
    out += pawn(124, 134, '#2463c9', 0.7) + pawn(196, 134, '#e9a400', 0.7);
    return svg(320, 150, 'Дерев’яний частокіл із воротами й вежею серед лісу, перед ним поселенці', out);
  }
  function setTurn() {
    return {
      svg: ladder('Раунд у «Форпості»', [
        { t: 'Хід', s: 'одна дія поселенцями та/або один герой' },
        { t: 'Пас', s: 'ресурси геть, поселенці назад, артефакт' },
        { t: 'Кінець раунду', s: 'новий герой, свіжий ринок будівель' }
      ], 'шість раундів'),
      caption: 'Ходите по колу, доки всі не спасують. Хто спасував першим, наступного раунду починає.'
    };
  }
  function setActions() {
    return {
      svg: tableRows([['Звести будівлю', '1 поселенець + ресурс'], ['Дослідити територію', '1, 2 або 3 за регіоном'], ['Вполювати монстра', 'від 1 до 4 за кольором'], ['Фортифікація', '1 поселенець'], ['Активувати регіон', '1, раз за раунд'], ['Активувати вулицю', '1, раз за раунд']], 0, 'Дії та скільки поселенців вони коштують'),
      caption: 'Базових поселенців шість на раунд. Додаткові, яких дають герої, одноразові.'
    };
  }

  /* ---------- Петля ---------- */
  function loopCover() {
    var out = '', cols = ['#8fbf4d', '#e0a82e', '#c8432f', '#2463c9', '#7a4aa0', '#2f9d8a', '#e2702a'];
    for (var i = 0; i < 7; i++) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / 7, x = 160 + 100 * Math.cos(a), y = 76 + 52 * Math.sin(a);
      out += rect(x - 22, y - 15, 44, 30, { rx: 7, fill: cols[i], stroke: INK, sw: 1.3 });
      if (i === 2 || i === 5) out += cube(x - 12, y - 6, '#fff', 9) + cube(x + 2, y - 6, '#fff', 9);
    }
    out += ell(160, 76, 62, 26, { stroke: INK, sw: 1.4, dash: '5 4', opacity: 0.6 }) + arrow(214, 90, 204, 95, { head: 7 });
    out += circ(160, 76, 20, { fill: '#3a3a4a', stroke: INK, sw: 1.5 }) + circ(160, 76, 11, { fill: '#7fd0e8' }) + circ(160, 76, 4, { fill: '#fff' });
    out += pawn(64, 142, '#2463c9', 0.7) + pawn(256, 142, '#e9a400', 0.7);
    return svg(320, 150, 'Сім епох колом, у центрі машина часу, навколо агенти', out);
  }
  function loopTurn() {
    return {
      svg: ladder('Хід агента в «Петлі»', [
        { t: 'Доктор Хиба', s: 'клон, новий артефакт, розриви в одній епосі' },
        { t: 'Дії', s: 'рух, карти, ПЕТЛІ, місії: скільки завгодно' },
        { t: 'Нова карта', s: 'за бажанням: одна з твоєї епохи' },
        { t: 'Архівація', s: 'диверсія твоєї епохи, якщо досить кубиків' },
        { t: 'Кінець ходу', s: 'скинь руку, усі добирають до 3 карт' }
      ], 'наступний агент'),
      caption: 'Щоб перемогти, заархівуйте разом чотири плитки диверсій. Четвертий розрив в епосі це вихор.'
    };
  }
  function loopCost() {
    return {
      svg: flow('Скільки енергії коштує ПЕТЛЯ', [{ t: 'Перша ПЕТЛЯ', s: '1 енергія' }, { t: 'Друга', s: '2 енергії' }, { t: 'Третя', s: '3 енергії' }]),
      caption: 'ПЕТЛЯ знову готує всі зіграні карти одного виміру. Енергію беруть лише з епохи, де стоїш.'
    };
  }

  /* ---------- Цивілізація. Новий світанок ---------- */
  function civCover() {
    var out = '', L = ['#8fbf4d', '#c9a15a', '#2f7d4a', '#e3cf8f', '#8a8f98', '#5fa8d8'];
    var cells = [[70, 40, 0], [112, 40, 2], [154, 40, 1], [196, 40, 4], [238, 40, 3], [91, 76, 1], [133, 76, 0], [175, 76, 0], [217, 76, 2], [259, 76, 5], [70, 112, 5], [112, 112, 3], [154, 112, 2], [196, 112, 1], [238, 112, 0]];
    cells.forEach(function (c) { out += hex(c[0], c[1], 24, { fill: L[c[2]], stroke: INK, sw: 1.2 }); });
    out += rect(124, 64, 18, 16, { fill: '#2463c9', stroke: CARD, sw: 1.2 }) + poly([[122, 64], [133, 53], [144, 64]], { fill: '#2463c9', stroke: CARD, sw: 1.2 });
    out += poly([[160, 88], [175, 58], [190, 88]], { fill: '#e2ae00', stroke: INK, sw: 1.2 });
    out += rect(206, 72, 22, 10, { rx: 3, fill: '#c8432f', stroke: CARD, sw: 1.2 }) + circ(211, 84, 3, { fill: INK }) + circ(223, 84, 3, { fill: INK });
    out += circ(112, 40, 6, { fill: '#2463c9', stroke: CARD, sw: 1.2 }) + circ(91, 76, 6, { fill: '#2463c9', stroke: CARD, sw: 1.2 }) + circ(238, 112, 6, { fill: '#c8432f', stroke: CARD, sw: 1.2 });
    return svg(320, 150, 'Мапа з шестикутників: місто, чудо світу, караван і жетони контролю', out);
  }
  function civRow() {
    var out = '', T = ['луки', 'пагорби', 'ліси', 'пустелі', 'гори'], C = ['#8fbf4d', '#c9a15a', '#2f7d4a', '#e3cf8f', '#8a8f98'];
    for (var i = 0; i < 5; i++) {
      var x = 8 + i * 66;
      out += rect(x, 30, 60, 62, { rx: 8, fill: '#fff', stroke: INK, sw: 1.5 }) + rect(x, 30, 60, 12, { rx: 6, fill: C[i] });
      out += txt(x + 30, 68, i + 1, { size: 22, bold: true }) + txt(x + 30, 85, T[i], { size: 10, opacity: 0.75 });
      if (i < 4) out += arrow(x + 61, 61, x + 66, 61, { head: 4, sw: 1.4 });
    }
    out += path('M236 30 V14 H38 V22', { stroke: RED, sw: 1.6 }) + arrow(38, 20, 38, 29, { head: 6, stroke: RED, sw: 1.6 });
    out += txt(137, 10, 'зіграна карта повертається в комірку 1', { size: 10, fill: RED, bold: true });
    out += txt(170, 108, 'решта зсувається праворуч і сильнішає', { size: 10, opacity: 0.7 });
    return { svg: svg(340, 116, 'Ряд дій: п’ять комірок від 1 до 5 з типами місцевості', out), caption: 'Номер комірки це сила карти й найважча місцевість, на якій вона діє.' };
  }
  function civFight() {
    return {
      svg: tableRows([['Нападник', 'кубик + N + бонуси'], ['Поліс', 'кубик + 8'], ['Варвари', 'кубик + місцевість'], ['Жетон контролю', 'кубик + місцевість + сусіди'], ['Місто', 'кубик + місцевість ×2 + сусіди']], 0, 'Що додають до кубика в бою'),
      caption: 'Сусіди це +1 за кожен посилений свій жетон поруч. Нічия на користь оборонця.'
    };
  }

  /* ---------- Ґолем ---------- */
  function golCover() {
    var clay = '#b5643c', out = rect(0, 126, 320, 24, { fill: '#6d6a72' });
    out += rect(196, 56, 96, 70, { fill: '#e8dcc0', stroke: INK, sw: 1.4 }) + poly([[188, 56], [244, 22], [300, 56]], { fill: '#8a5a3a', stroke: INK, sw: 1.4 }) + path('M232 126 V98 a12 12 0 0 1 24 0 V126 z', { fill: '#5a3a22', stroke: INK, sw: 1.2 });
    out += circ(244, 44, 6, { fill: '#e2ae00', stroke: INK, sw: 1 }) + rect(208, 72, 12, 18, { rx: 6, fill: '#7fb8d8', stroke: INK, sw: 1 }) + rect(268, 72, 12, 18, { rx: 6, fill: '#7fb8d8', stroke: INK, sw: 1 });
    out += rect(78, 52, 56, 52, { rx: 12, fill: clay, stroke: INK, sw: 1.5 }) + rect(88, 24, 36, 30, { rx: 9, fill: clay, stroke: INK, sw: 1.5 });
    out += rect(58, 56, 18, 44, { rx: 8, fill: clay, stroke: INK, sw: 1.5 }) + rect(136, 56, 18, 44, { rx: 8, fill: clay, stroke: INK, sw: 1.5 }) + rect(84, 102, 20, 26, { rx: 6, fill: clay, stroke: INK, sw: 1.5 }) + rect(108, 102, 20, 26, { rx: 6, fill: clay, stroke: INK, sw: 1.5 });
    out += circ(99, 38, 3, { fill: '#ffe07a' }) + circ(113, 38, 3, { fill: '#ffe07a' }) + line(98, 47, 114, 47, { stroke: INK, sw: 1.5 });
    ['#e2ae00', '#c8432f', '#2463c9', '#fff', '#2b2b33'].forEach(function (c, i) { out += circ(22 + i * 15, 138, 6, { fill: c, stroke: INK, sw: 1 }); });
    return svg(320, 150, 'Глиняний ґолем біля синагоги, внизу п’ять кольорових кульок', out);
  }
  function golRound() {
    return {
      svg: ladder('Сім фаз раунду в «Ґолемі»', [
        { t: 'Приготування', s: 'кульки в синагогу, нові плитки й книжка' },
        { t: 'Ґолеми крокують', s: 'обов’язково, на всі кроки' },
        { t: 'Дії', s: 'у кожного три: 2 кульки й 1 рабин' },
        { t: 'Порядок ходів', s: 'за рабинами згори донизу' },
        { t: 'Персонажі', s: 'пара кульок збіглася: бонус' },
        { t: 'Дохід', s: 'і одне поліпшення за бажанням' },
        { t: 'Контроль', s: 'плати знаннями за ґолемів' }
      ], 'чотири раунди'),
      caption: 'Ґолем, що втік уперед від учня свого району, наприкінці раунду коштує знань або 5 ПО.'
    };
  }
  function golRows() {
    return {
      svg: tableRows([['Робота', 'ґолеми виконують плитки околиць'], ['Ґолем', 'глина, створити ґолема за 3'], ['Артефакти', 'монети, злиток золота за 3'], ['Дослідження', 'знання, можна купити книжку'], ['Дзеркало', 'за 1 монету: інша дія']], 0, 'П’ять рядів синагоги'),
      caption: 'Сила дії дорівнює кількості кульок, що скотилися в цей ряд. Кожен бере дві кульки за раунд.'
    };
  }

  /* ---------- Паладини Західного Королівства ---------- */
  function pldCover() {
    var st = '#b9b4a6', out = path('M0 132 q160 -22 320 0 V150 H0 z', { fill: '#8fbf4d' });
    out += rect(180, 70, 124, 60, { fill: st, stroke: INK, sw: 1.4 });
    for (var i = 0; i < 6; i++) out += rect(180 + i * 22, 58, 14, 12, { fill: st, stroke: INK, sw: 1.4 });
    out += rect(226, 36, 32, 94, { fill: '#cfcabc', stroke: INK, sw: 1.4 }) + poly([[220, 36], [242, 12], [264, 36]], { fill: '#5a5a7a', stroke: INK, sw: 1.4 }) + path('M234 130 V108 a8 8 0 0 1 16 0 V130 z', { fill: '#5a3a22', stroke: INK, sw: 1.2 });
    out += path('M70 40 h44 v36 q0 30 -22 42 q-22 -12 -22 -42 z', { fill: '#5a5a7a', stroke: INK, sw: 1.6 }) + rect(88, 50, 8, 52, { fill: '#e2ae00' }) + rect(76, 64, 32, 8, { fill: '#e2ae00' });
    out += line(134, 124, 134, 44, { stroke: '#8a8f98', sw: 5 }) + line(122, 106, 146, 106, { stroke: '#8a5a3a', sw: 5 }) + poly([[130, 44], [134, 32], [138, 44]], { fill: '#8a8f98' });
    ['#fff', '#2f7d4a', '#2463c9', '#c8432f', '#2b2b33', '#7a4aa0'].forEach(function (c, i) { out += pawn(22 + i * 14, 146, c, 0.5); });
    return svg(320, 150, 'Щит із хрестом і меч на тлі фортечної стіни, внизу шість різнокольорових робітників', out);
  }
  function pldRound() {
    return {
      svg: ladder('Раунд у «Паладинах»', [
        { t: 'Король і таверни', s: 'наказ або милість; таверн: гравці + 1' },
        { t: 'Паладин', s: 'один із трьох; другий нагору, третій під низ' },
        { t: 'Робітники', s: '2 від паладина й 4 з обраної таверни' },
        { t: 'Дії', s: 'по одній за хід, доки всі не спасують' },
        { t: 'Оновлення', s: 'ряди городян і чужинців, нові таверни' }
      ], 'сім раундів'),
      caption: 'Паладин додає до показників лише на цей раунд, тож підказує, які дії зараз вигідні.'
    };
  }
  function pldCycle() {
    return {
      svg: tableRows([['Доручення', 'потребує віри → дає вплив'], ['Фортифікація', 'потребує впливу → дає силу'], ['Мобілізація', 'потребує сили → дає віру'], ['Розгрішення', 'потребує впливу → дає віру'], ['Атака', 'потребує сили → дає вплив'], ['Навернення', 'потребує віри → дає силу']], 0, 'Шість великих дій: що потрібно і що зростає'),
      caption: 'Що частіше виконуєш дію, то вищий показник вона вимагає. Три верхні тягнуть одна одну по колу.'
    };
  }

  /* ---------- Сутінки імперії ---------- */
  function tiCover() {
    var out = rect(0, 0, 320, 150, { fill: '#14142e' }), sp = '#23234d';
    [[30, 20], [290, 16], [300, 120], [18, 126], [150, 8], [84, 140], [236, 142]].forEach(function (s) { out += circ(s[0], s[1], 1.4, { fill: '#fff' }); });
    [[160, 75], [160, 29], [160, 121], [120, 52], [200, 52], [120, 98], [200, 98], [80, 75], [240, 75]].forEach(function (c, i) { out += hex(c[0], c[1], 26, { fill: i ? sp : '#3a2f5e', stroke: '#8a8fc8', sw: 1.2 }); });
    out += circ(160, 75, 12, { fill: '#d9a441', stroke: '#fff', sw: 1.2 }) + ell(160, 75, 19, 5, { stroke: '#fff', sw: 1.1 });
    out += circ(118, 50, 7, { fill: '#4fa3c8' }) + circ(204, 100, 6, { fill: '#b5523b' }) + circ(84, 78, 5, { fill: '#8fbf4d' }) + circ(160, 122, 6, { fill: '#c9a15a' });
    function ship(x, y, c, d) { return poly([[x + 12 * d, y], [x - 8 * d, y - 6], [x - 4 * d, y], [x - 8 * d, y + 6]], { fill: c, stroke: '#fff', sw: 1 }); }
    out += ship(196, 48, '#c8432f', -1) + ship(214, 58, '#c8432f', -1) + ship(124, 100, '#2463c9', 1) + ship(240, 72, '#e2ae00', -1) + ship(160, 30, '#2f9d8a', 1);
    return svg(320, 150, 'Галактика з шестикутних систем, у центрі планета Мекатол-Рекс, навколо флоти', out);
  }
  function tiTactic() {
    return {
      svg: ladder('П’ять кроків тактичної дії', [
        { t: 'Активація', s: 'жетон наказу з тактичного резерву в систему' },
        { t: 'Переміщення', s: 'кораблі прилітають і везуть війська' },
        { t: 'Космічний бій', s: 'якщо там є чужі кораблі' },
        { t: 'Завоювання', s: 'бомбардування, висадка, наземний бій' },
        { t: 'Виробництво', s: 'база в цій системі будує загони' }
      ]),
      caption: 'Кожен крок необов’язковий. Із системи, де вже лежить твій жетон наказу, кораблі не вилітають.'
    };
  }
  function tiStrategy() {
    return {
      svg: tableRows([['1 Лідерство', '3 жетони наказів і ще за вплив'], ['2 Дипломатія', 'захисти систему, віднови 2 планети'], ['3 Політика', 'жетон речника, 2 карти дій'], ['4 Будівництво', 'база або ПСО, потім ще ПСО'], ['5 Торгівля', '3 товари, поновлення продукції'], ['6 Війна', 'зніми свій жетон наказу з поля'], ['7 Дослідження', 'нова технологія'], ['8 Експансія', 'загальна ціль посеред раунду']], 0, 'Вісім карт стратегії та їхні основні властивості'),
      caption: 'Число на карті це ініціатива: менше ходить раніше. Другорядну властивість чужої карти беруть за жетон зі стратегічного резерву.'
    };
  }

  /* ---------- Оборонці Нетрів ---------- */
  function dwCover() {
    var out = '', L = ['#2f7d4a', '#b7c98a', '#5f8f7a', '#8a8f98'];
    [[70, 40, 0], [112, 40, 1], [154, 40, 0], [196, 40, 3], [238, 40, 2], [91, 76, 2], [133, 76, 0], [217, 76, 1], [259, 76, 0], [70, 112, 3], [112, 112, 1], [154, 112, 2], [196, 112, 0], [238, 112, 1]].forEach(function (c) { out += hex(c[0], c[1], 24, { fill: L[c[2]], stroke: INK, sw: 1.2 }); });
    out += hex(175, 76, 24, { fill: '#4a4a55', stroke: INK, sw: 1.2 }) + rect(163, 66, 24, 20, { fill: '#8d8f98', stroke: INK, sw: 1.2 }) + rect(178, 52, 7, 14, { fill: '#8d8f98', stroke: INK, sw: 1.2 });
    out += circ(184, 44, 5, { fill: '#cfcfd6' }) + circ(192, 36, 7, { fill: '#cfcfd6' }) + circ(203, 27, 9, { fill: '#cfcfd6' });
    out += line(151, 62, 151, 90, { stroke: '#c8432f', sw: 4 }) + line(199, 62, 199, 90, { stroke: '#c8432f', sw: 4 });
    out += circ(154, 112, 5, { fill: '#7a4aa0', stroke: CARD, sw: 1 }) + circ(217, 76, 5, { fill: '#7a4aa0', stroke: CARD, sw: 1 });
    out += pawn(91, 86, '#e9a400', 0.75) + pawn(238, 122, '#2463c9', 0.75) + pawn(112, 50, '#d8412f', 0.75);
    return svg(320, 150, 'Ліс із шестикутників, у центрі завод машин зі стінами й димом, навколо оборонці', out);
  }
  function dwRound() {
    return {
      svg: ladder('Раунд в «Оборонцях Нетрів»', [
        { t: 'Планування', s: 'мовчки: оборонець із руки долілиць' },
        { t: 'Розкриття', s: 'відкрийте карти, далі радьтеся' },
        { t: 'Дії гравця', s: 'очки дій активного оборонця' },
        { t: 'Карта машин', s: 'одразу після ходу кожного гравця' }
      ], 'новий раунд'),
      caption: 'Кроки 3 і 4 повторює по черзі кожен гравець. Машини ходять стільки разів за раунд, скільки вас за столом.'
    };
  }
  function dwHurt() {
    return {
      svg: options('Коли кидати кістку пошкоджень', [{ t: 'Ближній бій', s: 'мех на твоїй клітинці', s2: 'обидві грані поранень' }, { t: 'Снайпер', s: 'снайпер по сусідству', s2: 'лише грань «1»' }]),
      caption: 'Один кидок за кожну дію, почату під загрозою. Четверте пошкодження вбиває оборонця з твоєї руки.'
    };
  }

  /* ---------- Заповідник ---------- */
  function sanCover() {
    var out = rect(40, 10, 240, 130, { rx: 10, fill: '#e8dcc0', stroke: INK, sw: 1.3 });
    var C = { r: '#b9a38a', f: '#3f9a4f', w: '#5fa8d8', b: '#2463c9', p: '#7a4aa0', o: '#8a8f98' };
    var cells = ['f', 'f', 'w', null, 'r', 'f', 'b', 'w', 'w', 'r', null, 'f', 'p', 'r', 'r', 'o', null, 'f', 'w', null];
    cells.forEach(function (c, i) {
      var x = 52 + (i % 5) * 44, y = 20 + Math.floor(i / 5) * 29;
      if (c) out += rect(x, y, 40, 25, { rx: 4, fill: C[c], stroke: INK, sw: 1 }); else out += rect(x, y, 40, 25, { rx: 4, stroke: INK, sw: 1, dash: '3 3', so: 0.5 });
      if (c === 'f' || c === 'r' || c === 'w') out += ell(x + 20, y + 14, 9, 6, { fill: '#fff', fo: 0.85 }) + circ(x + 28, y + 9, 4, { fill: '#fff', fo: 0.85 });
    });
    out += rect(140, 134, 40, 10, { rx: 3, fill: '#8a5a3a', stroke: INK, sw: 1 });
    return svg(320, 150, 'Мапа зоопарку з плитками тварин трьох ареалів, будівлею, проєктом і входом унизу', out);
  }
  function sanTurn() {
    return {
      svg: ladder('Шість кроків ходу в «Заповіднику»', [
        { t: 'Плитка з ринку', s: 'завжди: у межах діапазону' },
        { t: 'Дія картою', s: 'завжди: отримати або зіграти плитки' },
        { t: 'Будівля', s: 'можливо: одна за хід, без карти' },
        { t: 'Ціль збереження', s: 'можливо: одна за хід' },
        { t: 'Вдосконалення', s: 'можливо: карти дій на бік II' },
        { t: 'Упорядкування', s: 'ліміт 6 плиток, поповни ринок' }
      ]),
      caption: 'Перші два кроки обов’язкові, наступні три за бажанням. Ходите по колу, доки не спрацює умова кінця гри.'
    };
  }
  function sanRow() {
    var out = '';
    for (var i = 0; i < 4; i++) {
      var x = 22 + i * 78;
      out += rect(x, 30, 64, 62, { rx: 8, fill: '#fff', stroke: INK, sw: 1.5 });
      out += txt(x + 32, 66, i + 1, { size: 22, bold: true }) + txt(x + 32, 84, 'сила', { size: 10, opacity: 0.75 });
      if (i < 3) out += arrow(x + 66, 61, x + 76, 61, { head: 5, sw: 1.4 });
    }
    out += path('M210 30 V14 H54 V22', { stroke: RED, sw: 1.6 }) + arrow(54, 20, 54, 29, { head: 6, stroke: RED, sw: 1.6 });
    out += txt(132, 10, 'зіграна карта йде в ліву комірку', { size: 10, fill: RED, bold: true });
    out += txt(170, 108, 'решта зсувається праворуч; бік II дає +1 до сили', { size: 10, opacity: 0.7 });
    return { svg: svg(340, 116, 'Чотири комірки карт дій із силою від 1 до 4', out), caption: 'Сила карти це найвищий рівень плитки, яку нею можна зіграти.' };
  }

  /* ---------- Підводні міста ---------- */
  function ucCover() {
    var out = rect(0, 0, 320, 150, { fill: '#1f5f8a' }) + path('M0 124 q80 -14 160 0 t160 0 V150 H0 z', { fill: '#c9b88a' });
    [[20, 30], [34, 18], [290, 40], [302, 26], [150, 20]].forEach(function (b) { out += circ(b[0], b[1], 3, { stroke: '#bfe3f2', sw: 1.2 }); });
    out += line(82, 112, 150, 92, { stroke: '#8d8f98', sw: 7 }) + line(170, 92, 238, 112, { stroke: '#8d8f98', sw: 7 });
    function dome(x, y, r, c) { return path('M' + (x - r) + ' ' + y + ' a' + r + ' ' + r + ' 0 0 1 ' + (2 * r) + ' 0 z', { fill: c, fo: 0.85, stroke: '#fff', sw: 1.6 }) + rect(x - r - 3, y, 2 * r + 6, 6, { rx: 2, fill: '#5c6470' }); }
    out += dome(60, 114, 26, '#e8f3f8') + dome(160, 92, 32, '#b79adf') + dome(260, 114, 26, '#e8f3f8');
    out += rect(50, 100, 10, 14, { fill: '#3f9a4f' }) + rect(64, 96, 10, 18, { fill: '#e2ae00' }) + rect(146, 72, 12, 20, { fill: '#3f9a4f' }) + rect(162, 76, 12, 16, { fill: '#c8432f' }) + rect(254, 98, 12, 16, { fill: '#e2ae00' });
    out += fish(110, 48, 10, '#e9a400') + fish(226, 58, 8, '#ff9d7a');
    return svg(320, 150, 'Три куполи на дні океану, з’єднані тунелями, з будівлями всередині', out);
  }
  function ucTurn() {
    return {
      svg: ladder('Хід у «Підводних містах»', [
        { t: 'Три карти в руці', s: 'зайві скинь перед ходом' },
        { t: 'Плитка дії на слот і карта з руки', s: 'слот має бути вільний' },
        { t: 'Колір збігся?', s: 'так: слот і карта; ні: лише слот' },
        { t: 'Добери карту', s: 'з колоди поточної епохи' }
      ]),
      caption: 'Зелені карти найсильніші, але зелені слоти найслабші. Із жовтими навпаки.'
    };
  }
  function ucProd() {
    return {
      svg: tableRows([['Ферма', '1 ламінарія; покращена +1 очко'], ['Опріснювач', '1 кредит; покращений +1 біоматерія'], ['Лабораторія', '1 наука; покращена +1 сталепласт'], ['Тунель біля міста', '1 кредит; покращений +1 очко'], ['Симбіомісто', '2 очки'], ['Кожне місто їсть', '1 ламінарію або 1 біоматерію']], 0, 'Що виробляє з’єднана мережа'),
      caption: 'Виробнича фаза настає після раундів 4, 7 і 10. Місто без їжі коштує 3 очки.'
    };
  }

  /* ---------- Зомбіцид. Біла смерть ---------- */
  function wdCover() {
    var st = '#9aa3ad', out = rect(0, 0, 320, 150, { fill: '#cfe0ea' }) + path('M0 118 q160 -16 320 0 V150 H0 z', { fill: '#fff' });
    out += rect(150, 52, 170, 70, { fill: st, stroke: INK, sw: 1.4 });
    for (var i = 0; i < 8; i++) out += rect(150 + i * 22, 40, 14, 12, { fill: st, stroke: INK, sw: 1.4 }) + rect(150 + i * 22, 37, 14, 4, { fill: '#fff' });
    out += path('M222 122 V96 a12 12 0 0 1 24 0 V122 z', { fill: '#5a3a22', stroke: INK, sw: 1.2 });
    out += pawn(178, 52, '#d8412f', 0.7) + pawn(266, 52, '#2463c9', 0.7) + line(190, 30, 190, 52, { stroke: '#5a3a22', sw: 2 }) + poly([[187, 30], [190, 22], [193, 30]], { fill: '#8a8f98' });
    out += zed(40, 112, 11, '#7f9a8a') + zed(68, 104, 10, '#7f9a8a') + zed(96, 116, 12, '#5f7a6a') + zed(122, 106, 9, '#7f9a8a');
    [[20, 20], [60, 40], [110, 16], [130, 60], [30, 70], [90, 70], [300, 16], [240, 22]].forEach(function (s) { out += circ(s[0], s[1], 2, { fill: '#fff' }); });
    return svg(320, 150, 'Засніжений мур із героями нагорі, до якого наближаються зомбі', out);
  }
  function wdRound() {
    return {
      svg: ladder('Раунд у «Білій смерті»', [
        { t: 'Фаза гравців', s: 'кожен герой: 3 дії' },
        { t: 'Фаза зомбі', s: 'атака, рух, бігуни ще раз, поява' },
        { t: 'Заключна фаза', s: 'шум геть, перший гравець ліворуч' }
      ], 'новий раунд'),
      caption: 'Зомбі спершу всі атакують, потім усі рухаються. Нові з’являються в зонах появи за порядком номерів.'
    };
  }
  function wdDanger() {
    return {
      svg: flow('Рівні небезпеки за очками адреналіну', [{ t: 'Синій', s: '0–6 ОА' }, { t: 'Жовтий', s: '7: +1 дія' }, { t: 'Оранжевий', s: '19 ОА' }, { t: 'Червоний', s: '43 ОА' }]),
      caption: 'Карти зомбі читають за найвищим рівнем серед усіх героїв, тож один надто вправний боєць ускладнює гру всім.'
    };
  }

  /* ---------- Пуерто-Ріко 1897 ---------- */
  function prCover() {
    var out = rect(0, 0, 320, 150, { fill: '#bfe3f2' }) + rect(0, 96, 320, 54, { fill: '#3f86b8' });
    out += path('M0 110 q50 -50 120 -30 q40 10 60 34 V150 H0 z', { fill: '#8fbf4d' }) + path('M0 126 q60 -20 170 -6 V150 H0 z', { fill: '#e3cf8f' });
    out += rect(46, 74, 30, 22, { fill: '#e8dcc0', stroke: INK, sw: 1.2 }) + poly([[42, 74], [61, 58], [80, 74]], { fill: '#c8432f', stroke: INK, sw: 1.2 });
    out += line(110, 96, 114, 62, { stroke: '#8a5a3a', sw: 3 }) + path('M114 62 q-18 -6 -24 8 M114 62 q16 -10 26 2 M114 62 q-4 -16 -18 -14 M114 62 q8 -14 20 -10', { stroke: '#2f7d4a', sw: 3 });
    out += path('M206 104 h92 l-12 22 h-68 z', { fill: '#8a5a3a', stroke: INK, sw: 1.4 }) + line(252, 104, 252, 40, { stroke: INK, sw: 2 }) + poly([[254, 44], [292, 92], [254, 92]], { fill: '#fff', stroke: INK, sw: 1.2 }) + poly([[250, 52], [222, 92], [250, 92]], { fill: '#fff', stroke: INK, sw: 1.2 });
    ['#e2ae00', '#e2702a', '#fff', '#8a5a3a', '#3a2a22'].forEach(function (c, i) { out += rect(24 + i * 22, 128, 16, 16, { rx: 5, fill: c, stroke: INK, sw: 1.2 }) + line(24 + i * 22, 136, 40 + i * 22, 136, { stroke: INK, sw: 1, opacity: 0.5 }); });
    return svg(320, 150, 'Острів із будинком і пальмою, вітрильник біля берега, п’ять бочок із товарами', out);
  }
  function prRound() {
    return {
      svg: ladder('Раунд у «Пуерто-Ріко»', [
        { t: 'Губернатор обирає роль', s: 'бере монети з неї, діє з перевагою' },
        { t: 'Усі по колу', s: 'та сама дія, але без переваги' },
        { t: 'Наступний обирає роль', s: 'з тих, що лишилися' },
        { t: 'Кінець раунду', s: 'по монеті на три необрані ролі' }
      ], 'Губернатор ліворуч'),
      caption: 'Кроки 2 і 3 повторюються, доки кожен не обере по ролі. Перевагу має лише той, хто роль обрав.'
    };
  }
  function prChain() {
    return {
      svg: ladder('Від ділянки до переможних очок', [
        { t: 'Ділянка з робітником', s: 'кукурудзі більше нічого не треба' },
        { t: 'Виробнича будівля з робітником', s: 'для фруктів, цукру, тютюну й кави' },
        { t: 'Бочка', s: 'з’являється у фазі Ремісника' },
        { t: 'Торговий дім або корабель', s: 'монети або переможні очки' }
      ]),
      caption: 'Без робітника не працює ні ділянка, ні будівля. Переставляти робітників можна лише у фазі Рекрутера.'
    };
  }

  /* ---------- Unita ---------- */
  function unCover() {
    var out = rect(20, 14, 280, 122, { rx: 10, fill: '#d9c79a' }) + path('M40 118 H280 V34 H70 V92 H250 V58 H100', { stroke: '#fff', sw: 14, opacity: 0.6 });
    function comp(x, y, v, c) { var o = ''; v.forEach(function (n, i) { o += pips(x + (i % 2) * 20, y + Math.floor(i / 2) * 20, 18, n, c); }); return o; }
    out += comp(64, 46, [5, 4, 3, 2], '#2f7d4a') + comp(112, 46, [4, 3, 2, 1], '#c8432f');
    out += comp(214, 74, [3, 3, 2, 1], '#2463c9');
    out += arrow(104, 96, 104, 126, { stroke: RED, sw: 2 }) + circ(160, 58, 12, { fill: '#5a3a22', stroke: INK, sw: 1.4 }) + path('M154 64 V56 a6 6 0 0 1 12 0 V64 z', { fill: '#e8dcc0' });
    return svg(320, 150, 'Спіральний шлях до Воріт і роти з чотирьох кубиків, дві з яких зійшлися в бою', out);
  }
  function unFight() {
    return {
      svg: ladder('Бій в Unita', [
        { t: 'Порівняйте передні кубики', s: 'пара навпроти пари' },
        { t: 'Менший втрачає 1 життя', s: 'нічия: додайте кубики резерву позаду' },
        { t: 'Зміна лінії фронту', s: 'в обох ротах: передні в резерв, резерв наперед' }
      ]),
      caption: 'Кубики резерву життя не втрачають. Активний гравець завжди нападник.'
    };
  }
  function unCost() {
    return {
      svg: tableRows([['Крок на 1 клітинку вперед', '1 очко'], ['Клітинка з місцевістю', '2 очки, навіть закрита'], ['Увійти у Ворота', '1 очко, рота знімається'], ['Реорганізація', '1 очко, якщо поруч немає ворогів']], 0, 'На що йдуть три очки руху'),
      caption: 'Щоходу треба витратити рівно три очки. Назад роти не ходять.'
    };
  }

  /* ---------- Хрещений батько ---------- */
  function gfCover() {
    var out = rect(0, 0, 320, 150, { fill: '#2a2230' });
    [[10, 60, 28], [42, 40, 34], [80, 70, 26], [220, 50, 30], [254, 30, 34], [292, 64, 28]].forEach(function (b) { out += rect(b[0], b[1], b[2], 150 - b[1], { fill: '#3d3346' }); for (var y = b[1] + 8; y < 120; y += 14) out += rect(b[0] + 6, y, 5, 6, { fill: '#e2ae00', fo: 0.7 }) + rect(b[0] + b[2] - 11, y, 5, 6, { fill: '#e2ae00', fo: 0.4 }); });
    out += rect(110, 78, 100, 56, { rx: 6, fill: '#6b4a2f', stroke: '#e8dcc0', sw: 1.5 }) + path('M146 78 v-10 h28 v10', { stroke: '#e8dcc0', sw: 3 }) + rect(110, 100, 100, 5, { fill: '#4a3220' }) + rect(154, 96, 12, 12, { rx: 2, fill: '#e2ae00' });
    out += rect(120, 60, 34, 18, { fill: '#7fb07a', stroke: '#e8dcc0', sw: 1 }) + rect(160, 56, 34, 18, { fill: '#7fb07a', stroke: '#e8dcc0', sw: 1 }) + txt(137, 73, '5 $', { size: 10, bold: true, fill: '#1f2a2e' }) + txt(177, 69, '3 $', { size: 10, bold: true, fill: '#1f2a2e' });
    out += ell(160, 36, 34, 6, { fill: '#15121a', stroke: '#e8dcc0', sw: 1 }) + path('M138 36 q2 -22 22 -22 q20 0 22 22 z', { fill: '#15121a', stroke: '#e8dcc0', sw: 1 }) + rect(139, 29, 42, 5, { fill: '#c8432f' });
    return svg(320, 150, 'Нічне місто, валіза з банкнотами й капелюх із червоною стрічкою', out);
  }
  function gfRound() {
    return {
      svg: ladder('П’ять фаз раунду', [
        { t: 'Нова локація', s: 'сині в раундах I–II, червоні далі' },
        { t: 'Сімейна справа', s: 'по одній дії, доки є фігурки' },
        { t: 'Війна за райони', s: 'більше впливу: маркер контролю' },
        { t: 'Підкуп', s: 'ставки з валізи; у раунді IV немає' },
        { t: 'Данина Донові', s: 'скинь карти до ліміту руки' }
      ], 'чотири раунди'),
      caption: 'Між раундами фігурки повертаються до гравців, а сім’я росте: консильєрі з раунду II, спадкоємець із раунду IV.'
    };
  }
  function gfTile() {
    return {
      svg: options('Що дає кожна фігурка', [{ t: 'Громило', s: 'низ однієї локації,', s2: 'на якій він стоїть' }, { t: 'Член сім’ї', s: 'верх усіх локацій', s2: 'у сусідніх районах' }]),
      caption: 'З дії громила власник району теж отримує свою частку. З дії члена сім’ї не отримує нічого.'
    };
  }

  /* ---------- Robo Rally ---------- */
  function rrCover() {
    var out = rect(20, 12, 280, 126, { rx: 6, fill: '#8d8f98' });
    for (var i = 1; i < 7; i++) out += line(20 + i * 40, 12, 20 + i * 40, 138, { stroke: '#fff', sw: 1, opacity: 0.35 });
    for (var j = 1; j < 3; j++) out += line(20, 12 + j * 42, 300, 12 + j * 42, { stroke: '#fff', sw: 1, opacity: 0.35 });
    out += rect(60, 54, 160, 42, { fill: '#3f86b8' }) + arrow(70, 75, 100, 75, { stroke: '#fff', sw: 3 }) + arrow(110, 75, 140, 75, { stroke: '#fff', sw: 3 }) + arrow(150, 75, 180, 75, { stroke: '#fff', sw: 3 });
    out += circ(240, 33, 15, { fill: '#3f9a4f', stroke: INK, sw: 1.4 }) + circ(240, 33, 5, { fill: '#8d8f98', stroke: INK, sw: 1.2 });
    out += rect(22, 98, 36, 38, { fill: '#2b2b33' });
    out += line(260, 96, 260, 138, { stroke: '#d8412f', sw: 2 }) + line(254, 110, 266, 110, { stroke: '#d8412f', sw: 2 });
    function bot(x, y, c) { return rect(x - 13, y - 12, 26, 22, { rx: 5, fill: c, stroke: INK, sw: 1.4 }) + circ(x - 5, y - 3, 3, { fill: '#fff' }) + circ(x + 5, y - 3, 3, { fill: '#fff' }) + rect(x - 9, y + 10, 6, 5, { fill: INK }) + rect(x + 3, y + 10, 6, 5, { fill: INK }) + line(x, y - 12, x, y - 19, { stroke: INK, sw: 1.5 }) + circ(x, y - 20, 2, { fill: '#d8412f' }); }
    out += bot(120, 74, '#e9a400') + bot(200, 118, '#2463c9');
    out += line(280, 54, 280, 22, { stroke: INK, sw: 2 }) + poly([[280, 22], [298, 29], [280, 36]], { fill: '#d8412f', stroke: INK, sw: 1 }) + txt(286, 33, '1', { size: 9, bold: true, fill: '#fff' });
    return svg(320, 150, 'Фабрика з конвеєром, шестернею, ямою й лазером; два роботи їдуть до прапорця контрольної точки', out);
  }
  function rrRegister() {
    return {
      svg: ladder('Один регістр у Robo Rally', [
        { t: 'Карти програмування', s: 'за пріоритетом, за годинниковою' },
        { t: 'Конвеєри', s: 'сині на 2 клітинки, потім зелені на 1' },
        { t: 'Пружини й шестерні', s: 'шестерня крутить на 90°' },
        { t: 'Лазери', s: 'пристінні, потім лазери роботів' },
        { t: 'Акумулятори й точки', s: '+1 заряд; контрольна точка' }
      ], 'п’ять регістрів'),
      caption: 'Елемент поля діє лише на робота, який завершив регістр саме на ньому.'
    };
  }
  function rrCards() {
    return {
      svg: tableRows([['Рух 1 / Рух 2 / Рух 3', '4, 3 і 1 карта'], ['Поворот праворуч', '4 карти'], ['Поворот ліворуч', '4 карти'], ['Розворот', '1 карта'], ['Рух назад', '1 карта'], ['Заряд', '1 карта: +1 заряд'], ['Повтор', '1 карта: ще раз попередня']], 0, 'Двадцять карт програмування кожного гравця'),
      caption: 'Щораунду береш дев’ять карт і п’ять із них кладеш у регістри. Спам і збої займають місце справжніх команд.'
    };
  }

  /* ---------- Королівство кроликів ---------- */
  function bkCover() {
    var out = rect(30, 12, 260, 126, { rx: 8, fill: '#e8dcc0', stroke: INK, sw: 1.3 });
    var T = { p: '#b7d98a', f: '#2f7d4a', s: '#5fa8d8', m: '#8a8f98', l: '#e0c060' };
    var g = ['p', 'f', 'f', 's', 's', 'm', 'l', 'p', 'f', 's', 'm', 'm', 'l', 'l', 'p', 'f', 'p', 'm', 's', 'p', 'p', 'l', 'f', 'f'];
    g.forEach(function (c, i) { out += rect(40 + (i % 6) * 40, 20 + Math.floor(i / 6) * 28, 38, 26, { rx: 3, fill: T[c] }); });
    function bun(x, y, c) { return ell(x, y, 6, 5, { fill: c, stroke: CARD, sw: 1 }) + ell(x - 3, y - 8, 2, 5, { fill: c, stroke: CARD, sw: 1 }) + ell(x + 3, y - 8, 2, 5, { fill: c, stroke: CARD, sw: 1 }); }
    function city(x, y) { return rect(x - 5, y - 10, 10, 16, { fill: '#fff', stroke: INK, sw: 1 }) + poly([[x - 7, y - 10], [x, y - 18], [x + 7, y - 10]], { fill: '#c8432f', stroke: INK, sw: 1 }); }
    out += bun(100, 40, '#d8412f') + bun(140, 40, '#d8412f') + bun(140, 66, '#d8412f') + bun(220, 94, '#2463c9') + bun(260, 94, '#2463c9') + bun(60, 122, '#e9a400');
    out += city(104, 66) + city(246, 66) + city(180, 122);
    return svg(320, 150, 'Мапа з клітинок різної місцевості, на ній кролики трьох кольорів і міста', out);
  }
  function bkRound() {
    return {
      svg: ladder('Раунд у «Королівстві кроликів»', [
        { t: 'Відбір карт', s: '2 карти собі, решту сусідові' },
        { t: 'Розіграш карт', s: 'і знову відбір, доки є карти' },
        { t: 'Будівництво', s: 'споруди зі своїх карт, за бажанням' },
        { t: 'Збирання врожаю', s: 'кожен феод: сила × багатство' }
      ], 'чотири раунди'),
      caption: 'У раундах 1 і 3 карти передають ліворуч, у раундах 2 і 4 праворуч.'
    };
  }
  function bkFief() {
    return {
      svg: flow('Скільки дає феод', [{ t: 'Сила', s: 'вежі міст' }, { t: 'Багатство', s: 'різні ресурси' }, { t: 'Морквини', s: 'сила × багатство' }]),
      caption: 'Феод із двома вежами й трьома різними ресурсами дає шість золотих морквин щораунду. Без міста чи без ресурсу дає нуль.'
    };
  }

  /* ---------- Домініон ---------- */
  function domCover() {
    function card(x, y, c, t, rot) { return el('g', { transform: 'rotate(' + rot + ' ' + (x + 26) + ' ' + (y + 38) + ')' }, rect(x, y, 52, 76, { rx: 5, fill: '#fbf8f0', stroke: INK, sw: 1.4 }) + rect(x + 4, y + 4, 44, 12, { rx: 2, fill: c }) + rect(x + 4, y + 20, 44, 28, { rx: 2, fill: c, fo: 0.35 }) + txt(x + 26, y + 66, t, { size: 13, bold: true })); }
    var out = rect(0, 0, 320, 150, { fill: '#3a5a8a' });
    out += card(52, 40, '#e2ae00', '1', -14) + card(104, 30, '#e2ae00', '2', -5) + card(158, 30, '#cfcfd6', '+2', 5) + card(212, 40, '#3f9a4f', '6', 14);
    out += circ(40, 122, 10, { fill: '#e2ae00', stroke: '#fff', sw: 1.5 }) + circ(60, 128, 10, { fill: '#e2ae00', stroke: '#fff', sw: 1.5 }) + circ(280, 124, 10, { fill: '#e2ae00', stroke: '#fff', sw: 1.5 });
    return svg(320, 150, 'Віяло з чотирьох карт: скарби, дія й карта перемоги, поруч монети', out);
  }
  function domTurn() {
    return {
      svg: flow('Три фази ходу в «Домініоні»', [{ t: 'Дія', s: '1 карта дії' }, { t: 'Купівля', s: 'скарби, 1 карта' }, { t: 'Очищення', s: 'скид, 5 нових' }], 'наступний гравець'),
      caption: 'Карти з написами «+1 дія» й «+1 купівля» розширюють ці ліміти, але тільки на поточний хід.'
    };
  }
  function domCycle() {
    return {
      svg: flow('Коло карт', [{ t: 'Колода', s: 'візьми 5' }, { t: 'Рука', s: 'зіграй' }, { t: 'Ігрова зона', s: 'до очищення' }, { t: 'Скид', s: 'і покупки' }], 'колода скінчилася: перетасуй скид'),
      caption: 'Куплена карта спершу лягає у скид і прийде в руку лише після наступного тасування.'
    };
  }

  /* ---------- Проєкт Гая ---------- */
  function gaiaCover() {
    var out = rect(0, 0, 320, 150, { fill: '#14142e' });
    [[20, 24], [300, 30], [296, 126], [26, 120], [160, 10], [100, 140], [226, 140]].forEach(function (s) { out += circ(s[0], s[1], 1.4, { fill: '#fff' }); });
    var cs = [[112, 40], [160, 40], [208, 40], [88, 76], [136, 76], [184, 76], [232, 76], [112, 112], [160, 112], [208, 112]];
    cs.forEach(function (c) { out += hex(c[0], c[1], 27, { fill: '#23234d', stroke: '#6a6fb0', sw: 1.2 }); });
    [['#3f86b8', 0], ['#c8432f', 2], ['#e2ae00', 3], ['#3f9a4f', 5], ['#8a5a3a', 6], ['#cfcfd6', 8], ['#7a4aa0', 9]].forEach(function (p) { var c = cs[p[1]]; out += circ(c[0], c[1], 12, { fill: p[0], stroke: '#fff', sw: 1 }); });
    out += rect(107, 34, 10, 10, { fill: '#fff', stroke: INK, sw: 1 }) + rect(179, 70, 10, 10, { fill: '#e9a400', stroke: INK, sw: 1 }) + rect(155, 106, 10, 10, { fill: '#e9a400', stroke: INK, sw: 1 });
    out += line(184, 76, 160, 112, { stroke: '#e9a400', sw: 1.5, dash: '3 3' });
    return svg(320, 150, 'Космос із шестикутників, різнокольорові планети, на кількох стоять споруди', out);
  }
  function gaiaPower() {
    return {
      svg: flow('Цикл енергії', [{ t: 'Зона I', s: 'незаряджені' }, { t: 'Зона II', s: 'наполовину' }, { t: 'Зона III', s: 'можна платити' }], 'витрачені жетони повертаються в зону I'),
      caption: '«Зарядити 1» це пересунути один жетон на зону далі. Із зони II у III жетони йдуть, лише коли зона I порожня.'
    };
  }
  function gaiaUp() {
    return {
      svg: tableRows([['Шахта', '2 кредити + 1 руда'], ['→ Торгова станція', '6 кредитів + 2 руди (або 3 + 2)'], ['→ Планетарний інститут', '6 кредитів + 4 руди'], ['→ Дослідницька лабораторія', '5 кредитів + 3 руди'], ['→ Академія (з лабораторії)', '6 кредитів + 6 руди']], 0, 'Споруди та ціна поліпшень'),
      caption: 'Торгова станція коштує 3 кредити замість 6, якщо в межах 2 є споруда суперника. Лабораторія й академія дають плитку технології.'
    };
  }

  /* ---------- Орос ---------- */
  function orosCover() {
    var out = rect(0, 0, 320, 150, { fill: '#2f8fb8' }), g = ['#b7d98a', '#8fbf4d', '#5f9a3a', '#3f7a2f'];
    function tile(cx, cy, n) { return rect(cx - 19, cy - 19, 38, 38, { rx: 9, fill: g[n - 1], stroke: '#fff', sw: 1.5 }) + txt(cx, cy + 5, n, { size: 14, bold: true, fill: '#fff' }); }
    out += tile(80, 40, 1) + tile(120, 40, 3) + tile(120, 80, 4) + tile(160, 80, 2) + tile(200, 80, 3) + tile(80, 120, 2) + tile(240, 120, 1);
    out += rect(141, 21, 38, 38, { rx: 9, fill: '#8a8f98', stroke: '#fff', sw: 1.5 }) + poly([[146, 54], [160, 26], [174, 54]], { fill: '#cfcfd6', stroke: INK, sw: 1.2 }) + poly([[155, 36], [160, 26], [165, 36]], { fill: '#fff' });
    out += rect(221, 21, 38, 38, { rx: 9, fill: g[1], stroke: '#fff', sw: 1.5 }) + poly([[228, 54], [236, 34], [244, 34], [252, 54]], { fill: '#6b4a2f', stroke: INK, sw: 1.2 }) + path('M236 34 q4 -12 8 0', { fill: '#e2702a', stroke: '#c8432f', sw: 1.5 });
    out += pawn(120, 92, '#e9a400', 0.7) + pawn(160, 46, '#d8412f', 0.7);
    out += arrow(34, 80, 62, 80, { stroke: '#fff', sw: 2.5 }) + arrow(286, 80, 258, 80, { stroke: '#fff', sw: 2.5 });
    return svg(320, 150, 'Океан із плитками суходолу з числами, горою, вулканом і двома послідовниками', out);
  }
  function orosCollide() {
    return {
      svg: tableRows([['«1» + «2»', 'одна плитка «3»'], ['«2» + «3»', '«4» і вулкан 1-го рівня'], ['«4» + «4»', 'гора'], ['Плитка врізалась у гору', 'вулкан її рівня'], ['Виверження', 'лава піднімає клітинки до «4»']], 0, 'Що буває, коли плитки зіштовхуються'),
      caption: 'Гори з’являються тільки із зіткнення двох «4». Гори не рухаються, і лише на них будують священні місця.'
    };
  }
  function orosActions() {
    return {
      svg: tableRows([['Зміщення', 'увесь ряд на 1 клітинку'], ['Переміщення', 'набір із 3 плиток на 1 клітинку'], ['Вулкан', 'виверження або новий вулкан'], ['Вивчення', 'послідовник вивчає; назад: мудрість'], ['Подорожі', 'послідовник іде суходолом'], ['Побудови', 'священне місце на горі']], 0, 'Шість комірок дій на планшеті'),
      caption: 'За хід до трьох дій. Щоб виконати дію, послідовник мусить перейти на її комірку з іншої.'
    };
  }

  /* ---------- Мандалорець. Пригоди ---------- */
  function mndCover() {
    var out = rect(20, 12, 280, 126, { rx: 8, fill: '#d9c79a' });
    for (var i = 0; i < 6; i++) for (var j = 0; j < 3; j++) out += rect(32 + i * 44, 22 + j * 38, 40, 34, { rx: 4, fill: (i + j) % 2 ? '#c9b47f' : '#e3d3a6' });
    out += rect(118, 20, 6, 76, { fill: '#6b4a2f' }) + rect(206, 58, 6, 78, { fill: '#6b4a2f' });
    out += poly([[250, 30], [262, 52], [238, 52]], { fill: '#c8432f', stroke: INK, sw: 1.3 }) + txt(250, 49, '?', { size: 11, bold: true, fill: '#fff' });
    out += circ(184, 40, 11, { fill: '#5c6470', stroke: INK, sw: 1.3 }) + txt(184, 44, '?', { size: 11, bold: true, fill: '#fff' }) + circ(160, 116, 11, { fill: '#5c6470', stroke: INK, sw: 1.3 }) + txt(160, 120, '2', { size: 11, bold: true, fill: '#fff' });
    out += poly([[274, 108], [285, 116], [281, 129], [267, 129], [263, 116]], { fill: '#e2702a', stroke: INK, sw: 1.3 });
    out += pawn(54, 124, '#8a8f98', 0.85) + pawn(78, 124, '#b5523b', 0.85);
    return svg(320, 150, 'Поле місії з клітинок і стін, два персонажі та жетони загроз різної форми', out);
  }
  function mndTurn() {
    return {
      svg: ladder('Хід у «Мандалорці»', [
        { t: 'Крок дій', s: '2 карти вмінь у дві різні комірки' },
        { t: 'Крок подій', s: 'перевір комірки зліва направо' },
        { t: 'Крок узяття карт', s: 'добери до 4 в руці' }
      ], 'наступний гравець'),
      caption: 'Завдання місії зазвичай перевіряють наприкінці ходу, тобто після ворожих подій.'
    };
  }
  function mndSlot() {
    return {
      svg: flow('Сила в комірці дії після твого ходу', [{ t: '4 і менше', s: 'нічого' }, { t: 'Рівно 5', s: 'подія' }, { t: '6 і більше', s: 'криза й подія' }]),
      caption: 'Після події чи кризи комірку очищають. Рахуються лише числа в кутах карт і жетон саботажу.'
    };
  }

  /* ---------- Невідома планета ---------- */
  function puCover() {
    var out = rect(0, 0, 320, 150, { fill: '#1f1f3a' }) + circ(96, 76, 62, { fill: '#b5523b', stroke: '#fff', sw: 1.5 });
    var C = ['#3f86b8', '#3f9a4f', '#e2ae00', '#8a8f98', '#fff'];
    [[60, 46, 0], [76, 46, 0], [76, 62, 1], [92, 62, 1], [108, 62, 2], [108, 78, 2], [60, 78, 3], [60, 94, 3], [76, 94, 4], [92, 94, 4], [124, 78, 0], [124, 94, 1]].forEach(function (c) { out += rect(c[0], c[1], 15, 15, { rx: 2, fill: C[c[2]], stroke: INK, sw: 0.8 }); });
    out += circ(100, 102, 4, { fill: '#2b2b33', stroke: '#fff', sw: 1 }) + rect(86, 44, 10, 7, { rx: 2, fill: '#d8412f', stroke: '#fff', sw: 1 });
    out += circ(244, 76, 40, { fill: '#5c6470', stroke: '#fff', sw: 1.5 }) + circ(244, 76, 22, { fill: '#8d8f98', stroke: '#fff', sw: 1.2 }) + circ(244, 76, 6, { fill: '#1f1f3a' });
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; out += line(244 + 22 * Math.cos(a), 76 + 22 * Math.sin(a), 244 + 40 * Math.cos(a), 76 + 40 * Math.sin(a), { stroke: '#fff', sw: 1.2 }); }
    out += arrow(292, 50, 296, 66, { stroke: '#e2ae00', sw: 2.2 });
    return svg(320, 150, 'Планета, частково накрита різнокольоровими плитками, і кругла космічна станція із шістьма сховищами', out);
  }
  function puRound() {
    return {
      svg: ladder('Раунд у «Невідомій планеті»', [
        { t: 'Командир обертає станцію', s: 'або лишає як є' },
        { t: 'Усі беруть плитку', s: 'одну з двох у своєму сховищі' },
        { t: 'Плитка на планету', s: 'перша на край, далі сторона до сторони' },
        { t: 'Два маркери ресурсів', s: 'по кроку за кожен ресурс плитки' }
      ], 'жетон командира далі'),
      caption: 'Кроки 2–4 усі роблять одночасно. Метеорит із плитки лягає на неї відразу.'
    };
  }
  function puTracks() {
    return {
      svg: tableRows([['Цивілізація', 'віха: карта цивілізації'], ['Вода', 'лише якщо накрито кригу'], ['Озеленення', 'віха: жетон озеленення'], ['Всюдиходи', 'нові всюдиходи й очки переміщення'], ['Технології', 'віха: технологія корпорації'], ['Енергія', 'без треку: рухай інший ресурс']], 0, 'Шість ресурсів і що вони дають'),
      caption: 'Наприкінці гри на кожному треку рахується лише найвища медаль, до якої дійшов маркер.'
    };
  }

  /* ---------- Долина Вічності ---------- */
  function valeCover() {
    var out = rect(0, 0, 320, 150, { fill: '#2a2140' }) + path('M0 150 L60 70 L110 120 L170 50 L230 118 L280 80 L320 130 V150 z', { fill: '#3d3160' });
    out += path('M170 50 q-30 -34 -60 -6 q24 -6 34 12 q-26 0 -30 22 q20 -14 40 -4 z', { fill: '#7a4aa0', stroke: '#e8dcc0', sw: 1.2 }) + circ(150, 44, 2.5, { fill: '#ffe07a' });
    [['#c8432f', 60, 122], ['#c8432f', 82, 128], ['#3f86b8', 240, 124], ['#7a4aa0', 268, 128]].forEach(function (s) { out += poly([[s[1], s[2] - 11], [s[1] + 9, s[2]], [s[1], s[2] + 11], [s[1] - 9, s[2]]], { fill: s[0], stroke: '#fff', sw: 1.2 }); });
    ['#c8432f', '#3f86b8', '#8a5a3a', '#cfcfd6', '#7a4aa0'].forEach(function (c, i) { out += rect(96 + i * 27, 100, 22, 32, { rx: 3, fill: '#fbf8f0', stroke: INK, sw: 1 }) + rect(99 + i * 27, 103, 16, 8, { rx: 1, fill: c }); });
    [[30, 24], [290, 20], [250, 44], [60, 40]].forEach(function (s) { out += circ(s[0], s[1], 1.5, { fill: '#fff' }); });
    return svg(320, 150, 'Нічна долина з драконом над горами, п’ять карток стихій і чарівні камінці трьох кольорів', out);
  }
  function valeRound() {
    return {
      svg: ladder('Раунд у «Долині Вічності»', [
        { t: 'Полювання', s: 'по два маркери на відкриті картки' },
        { t: 'Дії', s: 'продати, приручити, викликати' },
        { t: 'Застосування', s: 'активні ефекти, раз кожен' },
        { t: 'Кінець раунду', s: '60 очок? інакше перший гравець ліворуч' }
      ], 'до 10 раундів'),
      caption: 'Маркери кладуть «змійкою»: від першого гравця по колу, а потім у зворотному порядку.'
    };
  }
  function valeSell() {
    return {
      svg: tableRows([['Вогонь', '3 червоні камінці (1 + 1 + 1)'], ['Земля', '4 червоні камінці'], ['Вода', '1 блакитний (3)'], ['Вітер', '1 червоний і 1 блакитний (1 + 3)'], ['Дракон', '1 пурпуровий (6)']], 0, 'Що дає продаж картки за її стихією'),
      caption: 'У тебе не більше чотирьох камінців, тож чотири червоні від Землі заб’ють увесь запас. Решти не дають.'
    };
  }

  /* ---------- Лузітанія XXI ---------- */
  function lusCover() {
    var out = rect(0, 0, 320, 150, { fill: '#e8dcc0' });
    for (var i = 0; i < 9; i++) { var x = 14 + i * 33, g = i === 0 || i === 8; out += rect(x, 46, 28, 44, { rx: 4, fill: g ? '#cfcabc' : '#9a3a2f', stroke: INK, sw: 1.2 }) + txt(x + 14, 73, ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', '8'][i], { size: 11, bold: true, fill: g ? '#1f2a2e' : '#fff' }); }
    out += path('M140 16 h40 v10 q0 12 -20 16 q-20 -4 -20 -16 z', { fill: '#e2ae00', stroke: INK, sw: 1.3 }) + line(160, 16, 160, 40, { stroke: INK, sw: 1 });
    out += rect(50, 98, 26, 14, { rx: 3, fill: '#8a8f98', stroke: INK, sw: 1 }) + rect(116, 98, 26, 14, { rx: 3, fill: '#8a8f98', stroke: INK, sw: 1 }) + rect(182, 98, 26, 14, { rx: 3, fill: '#8a8f98', stroke: INK, sw: 1 });
    out += txt(160, 136, '21', { size: 18, bold: true, fill: '#9a3a2f' });
    return svg(320, 150, 'Ряд із дев’яти комірок легіону від 0 до 8, під воїнами лежить спорядження', out);
  }
  function lusLegion() {
    return {
      svg: tableRows([['Комірки 0 і 8', 'гості й карти Марса, разом до двох'], ['Комірки I–V', 'легіонери одного кольору'], ['Комірки I–VI', 'найманці-варвари, до двох'], ['Комірка VI', 'кухарка'], ['Комірка VII', 'балістарій'], ['Під воїном', 'спорядження з його символом']], 0, 'Хто стає в які комірки легіону'),
      caption: 'Двох карт з однаковим числом у легіоні не буває, а найнятий воїн лишається до кінця гри.'
    };
  }
  function lusTurn() {
    return {
      svg: options('Одна обов’язкова дія на хід', [{ t: 'Обмін', s: 'карта з табору', s2: 'за карту з руки' }, { t: 'Наймання', s: 'воїн, річ чи гість', s2: 'і карта з колоди' }, { t: 'Звільнення', s: 'карта долілиць', s2: '−½ ПО, +1 карта' }]),
      caption: 'До чи після неї можна раз зіграти гостя або карту бога Марса. Хід завжди закінчуєш із трьома картами.'
    };
  }

  /* ---------- Поганин: Доля Роаноку ---------- */
  function pagCover() {
    var out = rect(0, 0, 320, 150, { fill: '#2f3a2f' }) + circ(256, 34, 20, { fill: '#e8dcc0' }) + circ(264, 30, 18, { fill: '#2f3a2f' });
    for (var i = 0; i < 9; i++) { var x = 46 + (i % 3) * 80 + (Math.floor(i / 3) % 2) * 6, y = 44 + Math.floor(i / 3) * 34, c = ['#3f86b8', '#c8432f', '#3f9a4f'][i % 3]; out += rect(x, y, 56, 26, { rx: 4, fill: '#e8dcc0', stroke: INK, sw: 1.2 }) + rect(x, y, 8, 26, { rx: 3, fill: c }) + circ(x + 24, y + 10, 5, { fill: '#5a4a3a' }) + path('M' + (x + 15) + ' ' + (y + 24) + ' q9 -12 18 0 z', { fill: '#5a4a3a' }); }
    out += circ(140, 80, 5, { fill: '#7a4aa0', stroke: '#fff', sw: 1 }) + circ(152, 84, 5, { fill: '#7a4aa0', stroke: '#fff', sw: 1 }) + rect(210, 44, 9, 9, { fill: '#e2ae00', stroke: '#fff', sw: 1 }) + rect(222, 44, 9, 9, { fill: '#e2ae00', stroke: '#fff', sw: 1 });
    out += path('M18 136 l10 -40 l10 40 z', { fill: '#15121a' }) + ell(28, 98, 16, 4, { fill: '#15121a' });
    return svg(320, 150, 'Дев’ять карток поселян трьох кольорів під нічним небом, на деяких лежать фішки таємниць і зачіпок', out);
  }
  function pagLadders() {
    return {
      svg: tableRows([['Відьма: таємниці', 'кладе на поселян через зв’язки'], ['3 таємниці', '1 послуга на цьому поселянині'], ['Послуги на справдешній відьмі', 'обряд і перемога'], ['Відьмолов: зачіпки', 'кладе на поселян через зв’язки'], ['3 зачіпки на поселянині', '1 доказ; зачіпки лишаються'], ['Докази', 'зняти підозри з невинного'], ['3 зачіпки', 'можна вбити поселянина']], 0, 'Дві драбини: Відьми й Відьмолова'),
      caption: 'Обидва ходять одними й тими самими поселянами, тож кожен візит ще й блокує суперника.'
    };
  }
  function pagTurn() {
    return {
      svg: ladder('Хід у «Поганині»', [
        { t: 'Підготовка', s: 'жетони дій назад, ефекти, рука до 7' },
        { t: 'Перша дія', s: 'жетон на поселянина чи поле планшета' },
        { t: 'Друга дія', s: 'поселянин із жетоном зайнятий' },
        { t: 'Третя дія', s: 'у Відьми це може бути прислужник' }
      ], 'хід суперника'),
      caption: 'Відьмолов у фазі підготовки ще й платить утримання своїх союзників.'
    };
  }

  /* ---------- Амигдала ---------- */
  function amyCover() {
    var out = rect(0, 0, 320, 150, { fill: '#241a3a' }), cols = ['#3f86b8', '#3f9a8a', '#e2702a', '#e2ae00', '#3f9a4f', '#c8432f', '#7a4aa0'];
    for (var i = 0; i < 6; i++) { var a = -Math.PI / 2 + i * Math.PI / 3, x = 160 + 74 * Math.cos(a), y = 75 + 46 * Math.sin(a); out += ell(x, y, 34, 22, { fill: cols[i < 3 ? i : i + 1], fo: 0.85, stroke: '#fff', sw: 1 }); }
    out += ell(160, 75, 30, 20, { fill: cols[3], stroke: '#fff', sw: 1.2 });
    for (var j = 0; j < 6; j++) { var b = -Math.PI / 3 + j * Math.PI / 3, lx = 160 + 44 * Math.cos(b), ly = 75 + 27 * Math.sin(b); out += circ(lx, ly, 6, { fill: '#f4c4d8', stroke: '#fff', sw: 1 }); }
    out += hex(160, 30, 8, { fill: '#fff', stroke: INK, sw: 1 }) + hex(174, 38, 8, { fill: '#fff', stroke: INK, sw: 1 }) + hex(232, 84, 8, { fill: '#fff', stroke: INK, sw: 1 }) + hex(92, 96, 8, { fill: '#fff', stroke: INK, sw: 1 });
    out += pawn(182, 62, '#fff', 0.55);
    return svg(320, 150, 'Поле із семи кольорових зон емоцій, між ними квітки лотоса, на зонах лежать шестикутні жетони', out);
  }
  function amyTurn() {
    return {
      svg: options('Одна дія на хід', [{ t: 'Ресурси', s: '1–2 жетони', s2: 'з лотоса' }, { t: 'Жетон емоції', s: 'з планшета', s2: 'на поле: ПБ' }, { t: 'Претендент', s: 'жетон у зону', s2: 'для очок зони' }]),
      caption: 'Безкоштовний обмін можна робити будь-коли у свій хід. Наприкінці ходу в банку пам’яті не більше 10 предметів.'
    };
  }
  function amyPlace() {
    return {
      svg: ladder('Розмістити жетон емоції', [
        { t: 'Розблокувати', s: 'хмара думок на жетон; сплати ресурси' },
        { t: 'Розмістити', s: 'біля джерела або свого такого символу' },
        { t: 'Отримати ПБ', s: 'по 1 за кожен такий символ у мережі' },
        { t: 'Перевірити бонуси', s: 'навколо бонусної локації порожньо' }
      ]),
      caption: 'Хмара думок безплатно ходить на сусідній жетон планшета, а стрибок будь-куди коштує 2 монети.'
    };
  }

  /* ---------- Війна Персня: Карткова гра ---------- */
  function wrcCover() {
    var out = rect(0, 0, 160, 150, { fill: '#3a5a3a' }) + rect(160, 0, 160, 150, { fill: '#3a2222' });
    out += circ(160, 70, 26, { stroke: '#e2ae00', sw: 6 }) + circ(160, 70, 26, { stroke: '#fff', sw: 1, so: 0.5 });
    function card(x, y, c) { return rect(x, y, 40, 56, { rx: 4, fill: '#fbf8f0', stroke: INK, sw: 1.2 }) + rect(x + 4, y + 4, 32, 22, { rx: 2, fill: c }); }
    out += card(26, 26, '#8fbf4d') + card(74, 60, '#cfcfd6') + card(206, 60, '#5c6470') + card(254, 26, '#c8432f');
    out += path('M40 72 l6 -8 l6 8 v4 h-12 z', { fill: INK }) + circ(94, 104, 5, { stroke: INK, sw: 2 }) + circ(226, 104, 5, { fill: INK }) + path('M268 68 l12 12 m0 -12 l-12 12', { stroke: INK, sw: 2 });
    return svg(320, 150, 'Золотий перстень між двома таборами карт: Вільні Народи ліворуч, Тінь праворуч', out);
  }
  function wrcRound() {
    return {
      svg: ladder('Раунд у «Війні Персня»', [
        { t: 'Локації', s: 'нове поле битви й наступний шлях' },
        { t: 'Дії', s: 'по одній, доки всі не спасують' },
        { t: 'Бої', s: 'на кожному полі битви й на шляху' },
        { t: 'Переможець', s: 'перевага в 10 очок: кінець' },
        { t: 'Узяття карт', s: 'Вільні Народи 3, Тінь 4' }
      ], 'наступний шлях'),
      caption: 'Щоб зіграти карту, треба скинути іншу з руки, тож п’ять карт у руці це два-три ходи.'
    };
  }
  function wrcBattle() {
    return {
      svg: ladder('Як минає бій', [
        { t: 'Символи нападу', s: 'порахуйте в усіх нападників' },
        { t: 'Оборона локації', s: 'гасить стільки символів, скільки має' },
        { t: 'Оборонці', s: 'знищують карти, щоб погасити решту' },
        { t: 'Прибирання', s: 'нападників знищити, уцілілих скинути' },
        { t: 'Переможець', s: 'оборона, лише якщо погашено все' }
      ]),
      caption: 'На шляху Тінь завжди нападає. Не погашені там символи стають жетонами споганення, по очку кожен.'
    };
  }

  /* ---------- Племена вітру ---------- */
  function twCover() {
    var out = rect(0, 0, 320, 150, { fill: '#cfe8e0' }) + rect(60, 18, 200, 116, { rx: 8, fill: '#b9a38a', stroke: INK, sw: 1.3 });
    var g = [1, 1, 0, 2, 1, 3, 1, 0, 0, 1, 1, 2];
    g.forEach(function (c, i) {
      var x = 70 + (i % 4) * 46, y = 26 + Math.floor(i / 4) * 34;
      out += rect(x, y, 42, 30, { rx: 4, fill: ['#9a8a72', '#2f7d4a', '#3f9d8a', '#e8dcc0'][c], stroke: INK, sw: 1 });
      if (c === 0) out += circ(x + 14, y + 15, 5, { fill: '#5a3a5a' }) + circ(x + 28, y + 15, 5, { fill: '#5a3a5a' });
      if (c === 1) out += poly([[x + 12, y + 24], [x + 21, y + 6], [x + 30, y + 24]], { fill: '#1f5a34' });
      if (c === 2) out += house(x + 13, y + 6, '#e9a400', INK);
      if (c === 3) out += rect(x + 17, y + 6, 8, 18, { fill: '#fff', stroke: INK, sw: 1 }) + poly([[x + 14, y + 6], [x + 21, y - 1], [x + 28, y + 6]], { fill: '#2463c9', stroke: INK, sw: 1 });
    });
    out += pawn(118, 52, '#fff', 0.55) + pawn(256, 84, '#fff', 0.55);
    out += path('M10 40 q18 -10 34 0 M14 62 q14 -8 28 0 M276 108 q16 -9 32 0', { stroke: '#2f9d8a', sw: 2.5 });
    return svg(320, 150, 'Планшет із дванадцяти комірок: ліси, забруднення, селища, храм і вершники вітру', out);
  }
  function twTurn() {
    return {
      svg: options('Одна дія, потім добери до 5 карт', [{ t: 'Карта стихії', s: 'вимога,', s2: 'потім ефект' }, { t: 'Храм', s: 'скинь 3 карти,', s2: 'постав маркер' }, { t: 'Селище', s: 'переверни ліс', s2: 'з вершниками' }]),
      caption: 'Вимога карти рахує карти в твоїй руці та в руках сусідів ліворуч і праворуч.'
    };
  }
  function twVillage() {
    return {
      svg: flow('Від бруду до селища', [{ t: 'Очисти', s: 'комірку' }, { t: 'Ліс', s: 'за воду' }, { t: 'Вершники', s: 'на плитку' }, { t: 'Селище', s: 'окрема дія' }]),
      caption: 'Нове селище забруднює вільні сусідні комірки, якщо на плитці немає вітряної турбіни.'
    };
  }

  /* ---------- Дюна: Гра про Війну та Дипломатію ---------- */
  function dcdCover() {
    var out = rect(0, 0, 320, 150, { fill: '#e3b96a' }) + circ(160, 75, 62, { fill: '#d99a3f', stroke: INK, sw: 1.4 });
    for (var i = 0; i < 9; i++) { var a = i * Math.PI / 9 * 2; out += line(160, 75, 160 + 62 * Math.cos(a), 75 + 62 * Math.sin(a), { stroke: INK, sw: 1, opacity: 0.35 }); }
    out += circ(160, 75, 16, { fill: '#fff', stroke: INK, sw: 1.2 });
    out += path('M160 75 L' + (160 + 62 * Math.cos(-0.35)) + ' ' + (75 + 62 * Math.sin(-0.35)) + ' A62 62 0 0 1 ' + (160 + 62 * Math.cos(0.35)) + ' ' + (75 + 62 * Math.sin(0.35)) + ' z', { fill: '#8a8f98', fo: 0.7 });
    [[124, 48], [196, 112], [130, 110], [182, 40]].forEach(function (s) { out += rect(s[0] - 7, s[1] - 7, 14, 14, { rx: 2, fill: '#6b4a2f', stroke: '#fff', sw: 1.2 }); });
    [[104, 80], [150, 116], [176, 58]].forEach(function (s) { out += circ(s[0], s[1], 4, { fill: '#e2702a', stroke: '#fff', sw: 1 }) + circ(s[0] + 7, s[1] + 3, 4, { fill: '#e2702a', stroke: '#fff', sw: 1 }); });
    out += pawn(126, 62, '#2f7d4a', 0.6) + pawn(200, 126, '#1f2a2e', 0.6) + pawn(134, 124, '#e2ae00', 0.6);
    out += path('M30 118 q10 -34 28 -10 q8 12 20 2', { stroke: '#8a5a3a', sw: 8 }) + circ(30, 118, 6, { fill: '#5a3a22' });
    return svg(320, 150, 'Кругла мапа Арракіса із секторами, бурею, твердинями, прянощами й піщаним хробаком', out);
  }
  function dcdRound() {
    return {
      svg: ladder('Сім фаз ходу на Арракісі', [
        { t: 'Буря', s: 'проти годинникової; нищить піски' },
        { t: 'Вибух прянощів', s: 'два регіони; хробак із 2-го ходу' },
        { t: 'Отримання карток', s: 'битви до 4; ринку по 2 прянощі' },
        { t: 'Відродження', s: '2 війська безплатно' },
        { t: 'Доставка й переміщення', s: 'один регіон; одна група до 3' },
        { t: 'Битва', s: 'де зійшлися дві сторони' },
        { t: 'Збір прянощів', s: 'до 2 на військо у своєму секторі' }
      ], 'п’ять ходів'),
      caption: 'Окремих ходів гравців немає: кожну фазу всі проходять від першого гравця проти годинникової стрілки.'
    };
  }
  function dcdBattle() {
    return {
      svg: flow('План на битву', [{ t: 'Коліщатко', s: '0…твої війська' }, { t: 'Командир', s: '+ його сила' }, { t: 'Картки', s: 'зброя, захист' }], 'більша сила перемагає; нічия за ініціативою'),
      caption: 'Виставлені на коліщатку війська гинуть і в переможця. Зброя без потрібного захисту вбиває командира, і його сила не рахується.'
    };
  }

  /* ---------- Ґудзики та комахи ---------- */
  function gbbCover() {
    var out = rect(0, 0, 320, 150, { fill: '#6a5a3a' });
    [[60, 40], [104, 40], [148, 40], [82, 78], [126, 78], [170, 78], [60, 116], [104, 116], [148, 116]].forEach(function (c, i) { out += hex(c[0], c[1], 24, { fill: i % 3 ? '#b9a38a' : '#cdbb9a', stroke: INK, sw: 1.2 }); });
    out += circ(104, 40, 12, { fill: '#2463c9', stroke: '#fff', sw: 1.5 }) + circ(100, 37, 2, { fill: '#fff' }) + circ(108, 37, 2, { fill: '#fff' }) + circ(100, 44, 2, { fill: '#fff' }) + circ(108, 44, 2, { fill: '#fff' });
    function bug(x, y) { return ell(x, y, 10, 7, { fill: '#3a2a22', stroke: '#fff', sw: 1 }) + line(x - 8, y - 5, x - 13, y - 11, { stroke: '#3a2a22', sw: 1.5 }) + line(x + 8, y - 5, x + 13, y - 11, { stroke: '#3a2a22', sw: 1.5 }) + line(x - 9, y + 4, x - 14, y + 9, { stroke: '#3a2a22', sw: 1.5 }) + line(x + 9, y + 4, x + 14, y + 9, { stroke: '#3a2a22', sw: 1.5 }); }
    out += bug(126, 80) + bug(148, 118);
    out += rect(214, 24, 40, 56, { rx: 4, fill: '#fbf8f0', stroke: INK, sw: 1.2 }) + txt(234, 44, 'А', { size: 14, bold: true }) + line(218, 52, 250, 52, { stroke: INK, sw: 1 }) + rect(262, 40, 40, 56, { rx: 4, fill: '#e8dcc0', stroke: INK, sw: 1.2 }) + txt(282, 60, 'В', { size: 14, bold: true }) + line(266, 68, 298, 68, { stroke: INK, sw: 1 });
    out += rect(226, 104, 26, 26, { rx: 5, fill: '#fff', stroke: INK, sw: 1.4 }) + txt(239, 122, '+', { size: 16, bold: true });
    return svg(320, 150, 'Крихітна мапа із шестикутників, герой-ґудзик проти двох комах, поруч двосторонні карти й кістка', out);
  }
  function gbbRound() {
    return {
      svg: ladder('Раунд у «Ґудзиках та комахах»', [
        { t: 'Вибір карт', s: '2 карти; одна з них дає ініціативу' },
        { t: 'Кістка монстрів', s: 'стовпець із їхньою ініціативою й діями' },
        { t: 'Ходи', s: 'від найменшої ініціативи' },
        { t: 'Кінець раунду', s: 'за бажанням перепочинок' }
      ], 'новий раунд'),
      caption: 'У свій хід граєш верхню здібність однієї карти й нижню другої, у будь-якому порядку.'
    };
  }
  function gbbCards() {
    return {
      svg: flow('Життя карти здібностей', [{ t: 'Рука: «А»', s: 'зіграй' }, { t: 'Рука: «В»', s: 'ще раз' }, { t: 'Скид', s: 'чекає' }, { t: 'Стос утрат', s: 'назавжди' }], 'відпочинок: скид у руку, одна карта у стос утрат'),
      caption: 'Чотири карти це вісім розіграшів до першого відпочинку. Кожен відпочинок робить руку на одну карту меншою.'
    };
  }

  /* ---------- Острів Динозаврів ---------- */
  function diCover() {
    var out = rect(0, 0, 320, 150, { fill: '#2a1f4a' }) + path('M0 150 V96 q60 -40 130 -10 q70 -34 190 6 V150 z', { fill: '#3f9a8a' });
    out += path('M96 112 q-4 -34 22 -40 q4 -22 26 -22 q22 0 24 16 q10 2 8 12 l-24 2 q-6 14 -2 32 h-12 l-2 -18 q-10 8 -12 18 h-12 q0 -14 6 -26 q-14 6 -14 26 z', { fill: '#ff5fa2', stroke: '#fff', sw: 1.4 }) + circ(152, 62, 3, { fill: '#fff' });
    out += rect(204, 70, 86, 56, { rx: 4, stroke: '#ffe07a', sw: 2, dash: '6 4' }) + ell(232, 104, 16, 9, { fill: '#7fd0e8' }) + circ(250, 96, 6, { fill: '#7fd0e8' }) + line(224, 110, 224, 120, { stroke: '#7fd0e8', sw: 3 }) + line(240, 110, 240, 120, { stroke: '#7fd0e8', sw: 3 });
    out += pawn(30, 140, '#fff', 0.6) + pawn(48, 140, '#fff', 0.6) + pawn(66, 140, '#ffe07a', 0.6);
    out += rect(22, 18, 16, 16, { rx: 3, fill: '#7fd0e8', stroke: '#fff', sw: 1 }) + rect(42, 18, 16, 16, { rx: 3, fill: '#b79adf', stroke: '#fff', sw: 1 }) + rect(62, 18, 16, 16, { rx: 3, fill: '#8fbf4d', stroke: '#fff', sw: 1 });
    return svg(320, 150, 'Яскравий динозавр на острові, загін із травоїдним, відвідувачі біля входу й кубики ДНК', out);
  }
  function diRound() {
    return {
      svg: ladder('П’ять фаз раунду', [
        { t: 'Дослідження', s: 'науковці: ДНК, морозилка, геноми' },
        { t: 'Ринок', s: 'по дві дії: фахівці, споруди, ДНК' },
        { t: 'Працівники', s: 'одночасно: вирощуємо динозаврів' },
        { t: 'Парк', s: 'відвідувачі, загроза проти безпеки' },
        { t: 'Прибирання', s: 'порядок ходів, свіжий ринок' }
      ], 'новий раунд'),
      caption: 'Гра триває, доки невиконаною не лишиться одна карта цілі; той раунд дограють до кінця.'
    };
  }
  function diPark() {
    return {
      svg: ladder('Фаза парку', [
        { t: 'Наплив відвідувачів', s: 'з мішечка: стільки, яка популярність' },
        { t: 'Гроші', s: '1 $ за гостя, за розбишаку нічого' },
        { t: 'Черги', s: 'розбишаки перші; 1 місце на динозавра' },
        { t: 'Динозаври на волі', s: 'загроза + кубик проти безпеки' },
        { t: 'Переможні очки', s: '+1 за вцілілого гостя, −1 за з’їденого' }
      ]),
      caption: 'Травоїдний додає 1 до загрози, хижак 2. Підвищуйте безпеку раніше, ніж вирощуєте.'
    };
  }

  /* ---------- Нейрошима Гекс ---------- */
  function nhCover() {
    var out = rect(0, 0, 320, 150, { fill: '#3a3f47' }), cs = [];
    [[160, 75]].concat([0, 1, 2, 3, 4, 5].map(function (i) { var a = Math.PI / 6 + i * Math.PI / 3; return [160 + 46 * Math.cos(a), 75 + 46 * Math.sin(a)]; })).forEach(function (c, i) { out += hex(c[0], c[1], 26, { fill: i === 0 ? '#5c6470' : '#4a505a', stroke: '#cfcfd6', sw: 1.2 }); cs.push(c); });
    function unit(c, col, n) { return hex(c[0], c[1], 20, { fill: col, stroke: '#fff', sw: 1.4 }) + txt(c[0], c[1] + 5, n, { size: 13, bold: true, fill: '#fff' }) + poly([[c[0] - 5, c[1] - 20], [c[0], c[1] - 27], [c[0] + 5, c[1] - 20]], { fill: '#fff' }); }
    out += unit(cs[1], '#2463c9', '3') + unit(cs[4], '#3f9a4f', '2') + unit(cs[0], '#2463c9', '1') + unit(cs[6], '#3f9a4f', '3');
    out += txt(40, 44, '20', { size: 20, bold: true, fill: '#7fb0ff' }) + txt(282, 118, '20', { size: 20, bold: true, fill: '#8fd98f' });
    return svg(320, 150, 'Гексагональне поле, на якому стоять жетони двох армій із числами ініціативи; у кутах здоров’я штабів', out);
  }
  function nhTurn() {
    return { svg: flow('Хід у «Нейрошимі Гекс»', [{ t: 'Добери', s: 'до 3 жетонів' }, { t: 'Скинь', s: 'один із трьох' }, { t: 'Розіграй', s: 'решту два' }], 'хід суперника'), caption: 'Кожен із двох жетонів можна поставити, зіграти як миттєву дію, зберегти або скинути.' };
  }
  function nhBattle() {
    return {
      svg: ladder('Битва', [
        { t: 'Початок', s: 'жетон «Битва» або повний килимок' },
        { t: 'Найвища ініціатива', s: 'усі такі загони б’ють одночасно' },
        { t: 'Кінець фази', s: 'знищених зняти, штабам зменшити здоров’я' },
        { t: 'Наступна ініціатива', s: 'і так до нуля' }
      ]),
      caption: 'Ближня атака б’є сусіда, дальня першого ворога на лінії. Штаб ніколи не ранить штаб.'
    };
  }

  /* ---------- Заруба ---------- */
  function suCover() {
    var out = rect(0, 0, 320, 150, { fill: '#2f2a3a' });
    out += rect(90, 50, 140, 50, { rx: 6, fill: '#e8dcc0', stroke: INK, sw: 1.5 }) + circ(110, 68, 11, { fill: '#c8432f', stroke: INK, sw: 1.2 }) + txt(110, 73, '20', { size: 11, bold: true, fill: '#fff' }) + txt(176, 73, '4   2   1', { size: 14, bold: true });
    function mini(x, y, c, n, rot) { return el('g', { transform: 'rotate(' + rot + ' ' + (x + 17) + ' ' + (y + 24) + ')' }, rect(x, y, 34, 48, { rx: 4, fill: '#fbf8f0', stroke: INK, sw: 1.2 }) + rect(x + 3, y + 14, 28, 20, { rx: 2, fill: c }) + circ(x + 9, y + 8, 6, { fill: INK }) + txt(x + 9, y + 12, n, { size: 9, bold: true, fill: '#fff' })); }
    out += mini(30, 20, '#3f9a4f', '3', -12) + mini(40, 84, '#3f9a4f', '2', 8) + mini(256, 18, '#e2702a', '5', 12) + mini(246, 86, '#e2702a', '2', -8) + mini(138, 4, '#2463c9', '4', 4);
    return svg(320, 150, 'Карта бази із захистом 20 і трьома числами очок, навколо неї посіпаки трьох гравців', out);
  }
  function suTurn() {
    return {
      svg: ladder('Хід у «Зарубі»', [
        { t: 'До бою!', s: 'ефекти початку ходу' },
        { t: 'Грайте карти', s: '1 посіпака і 1 дія' },
        { t: 'Перевірте бази', s: 'сила всіх посіпак ≥ захист' },
        { t: 'Візьміть 2 карти', s: 'ліміт руки 10' },
        { t: 'Згортайтеся', s: 'ефекти кінця ходу' }
      ], 'наступний гравець'),
      caption: 'Грати карти не обов’язково, а от другу й третю карту дають лише ефекти зі словом «додатково».'
    };
  }
  function suBase() {
    return {
      svg: tableRows([['Число в кутку бази', 'її захист'], ['Три числа поруч', 'ПО за 1-ше, 2-ге, 3-тє місце'], ['Сила всіх посіпак ≥ захист', 'базу захоплено'], ['Сили 10, 10 і 5', 'перше, перше, третє місце'], ['Після захоплення', 'карти у скиди, нова база']], 0, 'Як читати й захоплювати базу'),
      caption: 'Щоб отримати очки, на базі треба мати хоч одного посіпаку. Текст бази діє, поки вона лежить на столі.'
    };
  }

  /* ---------- Інновація ---------- */
  function innCover() {
    var out = rect(0, 0, 320, 150, { fill: '#3a2f22' }), cols = ['#c8432f', '#e2ae00', '#3f9a4f', '#2463c9', '#7a4aa0'];
    cols.forEach(function (c, i) {
      var x = 22 + i * 58;
      for (var k = 2; k >= 0; k--) out += rect(x + (i === 1 ? k * 9 : 0), 36 + (i === 3 ? -k * 8 : 0), 46, 64, { rx: 5, fill: k ? '#e8dcc0' : '#fbf8f0', stroke: INK, sw: 1.2 });
      out += rect(x + 4, 40, 38, 10, { rx: 2, fill: c }) + hex(x + 12, 88, 7, { fill: c }) + circ(x + 28, 88, 5, { fill: INK, opacity: 0.5 }) + circ(x + 12, 68, 5, { fill: INK, opacity: 0.5 });
    });
    out += txt(160, 132, '1 → 11', { size: 13, bold: true, fill: '#e8dcc0' });
    return svg(320, 150, 'П’ять кольорових стосів карток у ігровій зоні, два з них розгорнуті', out);
  }
  function innDogma() {
    return {
      svg: ladder('Дія догми', [
        { t: 'Головний символ', s: 'кожен рахує такі символи в себе' },
        { t: 'Менше, ніж у тебе', s: 'вразливі: виконують «Я ВИМАГАЮ»' },
        { t: 'Стільки ж або більше', s: 'долучаються до звичайного ефекту' },
        { t: 'Ти останній', s: 'виконуєш ефект після долучених' },
        { t: 'Бонусний добір', s: 'якщо долучений щось зробив' }
      ]),
      caption: 'Рахують лише видимі символи: на верхніх картках і на краях розгорнутих стосів.'
    };
  }
  function innSplay() {
    return { svg: flow('Розгортання кольору', [{ t: 'Ліворуч', s: '1 символ' }, { t: 'Праворуч', s: '2 символи' }, { t: 'Догори', s: '3 символи' }, { t: 'Навскіс', s: '4 символи' }]), caption: 'Стільки символів відкривається на кожній нижній картці стосу. Потрібно хоча б дві картки.' };
  }

  /* ---------- Пори року ---------- */
  function seaCover() {
    var out = '', q = ['#7fb8d8', '#8fbf4d', '#e2ae00', '#c8432f'];
    out += rect(0, 0, 320, 150, { fill: '#2a2140' });
    for (var i = 0; i < 4; i++) { var a0 = -Math.PI / 2 + i * Math.PI / 2, a1 = a0 + Math.PI / 2; out += path('M160 75 L' + f(160 + 60 * Math.cos(a0)) + ' ' + f(75 + 60 * Math.sin(a0)) + ' A60 60 0 0 1 ' + f(160 + 60 * Math.cos(a1)) + ' ' + f(75 + 60 * Math.sin(a1)) + ' z', { fill: q[i], stroke: '#fff', sw: 1.2 }); }
    for (var k = 0; k < 12; k++) { var a = -Math.PI / 2 + (k + 0.5) * Math.PI / 6; out += circ(160 + 46 * Math.cos(a), 75 + 46 * Math.sin(a), 5, { fill: '#fff', fo: k === 0 ? 1 : 0.45 }); }
    out += circ(160, 75, 18, { fill: '#2a2140', stroke: '#fff', sw: 1.2 }) + txt(160, 80, 'I', { size: 14, bold: true, fill: '#fff' });
    [[40, 40, 0], [52, 96, 1], [268, 44, 2], [280, 100, 3]].forEach(function (d) { out += rect(d[0] - 13, d[1] - 13, 26, 26, { rx: 5, fill: q[d[2]], stroke: '#fff', sw: 1.4 }) + circ(d[0], d[1], 4, { fill: '#fff' }); });
    return svg(320, 150, 'Колесо пір року з дванадцятьма поділками, навколо кубики чотирьох кольорів', out);
  }
  function seaRound() {
    return {
      svg: ladder('Раунд у «Порах року»', [
        { t: 'Кидок', s: 'кубики поточної пори: гравці + 1' },
        { t: 'Вибір', s: 'по одному кубику за годинниковою' },
        { t: 'Ходи', s: 'дії кубика, виклик, активація, бонуси' },
        { t: 'Час', s: 'кубик, що лишився: 1–3 поділки' }
      ], 'новий перший гравець'),
      caption: 'Три роки по дванадцять поділок. На початку другого й третього року в руку приходять карти з-під жетонів бібліотеки.'
    };
  }
  function seaScore() {
    return {
      svg: tableRows([['Кристали', '+1 за кожен'], ['Карти в зоні виклику', '+ очки на них'], ['Карти, що лишились у руці', '−5 за кожну'], ['Один бонус за гру', '−5'], ['Два бонуси', '−12'], ['Три бонуси', '−20']], 0, 'Підрахунок очок престижу'),
      caption: 'Невитрачена енергія нічого не варта, тож в останніх раундах перетворюйте її на кристали.'
    };
  }

  /* ---------- Ганзейський союз ---------- */
  function hnsCover() {
    var out = rect(0, 0, 320, 150, { fill: '#e8dcc0' });
    var C = [[50, 40], [160, 30], [270, 44], [70, 112], [190, 106], [282, 118]];
    [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [4, 5], [2, 5]].forEach(function (e) { var a = C[e[0]], b = C[e[1]]; out += line(a[0], a[1], b[0], b[1], { stroke: '#8a5a3a', sw: 2, dash: '2 5' }); for (var k = 1; k <= 3; k++) out += rect(a[0] + (b[0] - a[0]) * k / 4 - 5, a[1] + (b[1] - a[1]) * k / 4 - 5, 10, 10, { rx: 2, fill: '#fff', stroke: INK, sw: 1 }); });
    C.forEach(function (c) { out += rect(c[0] - 20, c[1] - 10, 40, 20, { rx: 4, fill: '#8a5a3a', stroke: INK, sw: 1.3 }) + rect(c[0] - 15, c[1] - 5, 9, 10, { fill: '#fff' }) + rect(c[0] - 3, c[1] - 5, 9, 10, { fill: '#e2702a' }) + circ(c[0] + 13, c[1], 5, { fill: '#f4c4d8' }); });
    [[0, 1, 1, '#2463c9'], [0, 1, 2, '#2463c9'], [0, 1, 3, '#2463c9'], [3, 4, 2, '#d8412f'], [1, 4, 1, '#3f9a4f']].forEach(function (w) { var a = C[w[0]], b = C[w[1]]; out += rect(a[0] + (b[0] - a[0]) * w[2] / 4 - 5, a[1] + (b[1] - a[1]) * w[2] / 4 - 5, 10, 10, { rx: 2, fill: w[3], stroke: INK, sw: 1 }); });
    return svg(320, 150, 'Мапа з шести міст, з’єднаних шляхами із зупинок; сині купці зайняли весь шлях між двома містами', out);
  }
  function hnsFlow() {
    return { svg: flow('Коло працівників', [{ t: 'Загальний', s: 'запас' }, { t: 'Особистий', s: 'після «Прибутку»' }, { t: 'Зупинки', s: 'розмістити' }], 'проклав шлях: працівники назад у загальний запас'), caption: 'Працівники ходять по колу: загальний запас, особистий запас, поле. Виставляти можна лише з особистого.' };
  }
  function hnsRoute() {
    return {
      svg: ladder('Прокласти шлях', [
        { t: 'Усі зупинки твої', s: 'і ти витрачаєш на це дію' },
        { t: 'Очки власникам міст', s: 'по 1 тому, хто контролює кожен кінець' },
        { t: 'Жетон винагороди', s: 'якщо лежить біля шляху' },
        { t: 'Факторія або здібність', s: 'одне на вибір, або нічого' }
      ]),
      caption: 'Факторія займає крайню ліву вільну ділянку міста, якщо її колір відкрито у твоїх «Привілеях».'
    };
  }

  /* ---------- Битва за Гот ---------- */
  function hothCover() {
    var out = rect(0, 0, 320, 150, { fill: '#dbe8f0' });
    for (var r = 0; r < 3; r++) for (var c = 0; c < 7; c++) out += hex(42 + c * 40 + (r % 2) * 20, 38 + r * 36, 22, { fill: '#f4f8fb', stroke: '#9fb4c4', sw: 1 });
    out += line(120, 10, 120, 140, { stroke: '#c8432f', sw: 1.6, dash: '6 5' }) + line(220, 10, 220, 140, { stroke: '#c8432f', sw: 1.6, dash: '6 5' });
    out += rect(250, 22, 30, 16, { rx: 3, fill: '#8a8f98', stroke: INK, sw: 1.2 }) + rect(276, 26, 12, 8, { fill: '#8a8f98', stroke: INK, sw: 1 }) + line(254, 38, 252, 56, { stroke: INK, sw: 2 }) + line(262, 38, 262, 56, { stroke: INK, sw: 2 }) + line(270, 38, 270, 56, { stroke: INK, sw: 2 }) + line(278, 38, 280, 56, { stroke: INK, sw: 2 });
    out += pawn(70, 86, '#fff', 0.6) + pawn(84, 86, '#fff', 0.6) + pawn(77, 96, '#fff', 0.6) + pawn(170, 122, '#e2702a', 0.6) + pawn(184, 122, '#e2702a', 0.6) + pawn(198, 122, '#e2702a', 0.6);
    out += poly([[150, 50], [176, 44], [170, 56]], { fill: '#e2702a', stroke: INK, sw: 1 });
    return svg(320, 150, 'Засніжене поле з гексів, поділене двома пунктирними лініями на три секції; крокохід, штурмовики та повстанці', out);
  }
  function hothTurn() {
    return { svg: ladder('Хід у «Битві за Гот»', [{ t: 'Карта командування', s: 'зіграй і прочитай уголос' }, { t: 'Накази', s: 'назви загони у вказаній секції' }, { t: 'Переміщення', s: 'усі накази по одному' }, { t: 'Атака', s: 'кубики за відстанню до цілі' }, { t: 'Нова карта', s: 'візьми з колоди' }], 'хід суперника'), caption: 'Поле поділене на лівий фланг, центр і правий фланг. Загін на пунктирній лінії належить обом секціям.' };
  }
  function hothUnits() {
    return {
      svg: tableRows([['Піхота', 'рух 1 і атака або 2; кубики 3 / 2 / 1'], ['Снігові спідери', 'рух до 3; кубики 4 / 2'], ['AT-AT', 'рух до 1; кубики 3 / 3 / 3'], ['Артилерія повстанців', 'не рухається; 4 / 3 / 2 / 1'], ['Дроїди-розвідники', 'рух до 2; кубики 2 / 1']], 0, 'Загони: рух і кубики атаки за відстанню'),
      caption: 'Перше число це кубики по сусідній клітинці, далі на кожну клітинку відстані. Втрати сили атаки не зменшують.'
    };
  }

  /* ---------- Черв’ячки ---------- */
  function wrmCover() {
    var out = rect(0, 0, 320, 150, { fill: '#5fa8d8' });
    [[100, 50], [140, 50], [180, 50], [220, 50], [120, 85], [160, 85], [200, 85], [140, 120], [180, 120]].forEach(function (c, i) { out += hex(c[0], c[1], 23, { fill: i === 5 ? '#b9a38a' : '#8fbf4d', stroke: '#fff', sw: 1.2 }); });
    function worm(x, y, c) { return path('M' + x + ' ' + (y + 10) + ' q-2 -22 8 -22 q10 0 8 22 z', { fill: '#f4b4c4', stroke: INK, sw: 1.2 }) + circ(x + 5, y - 4, 1.6, { fill: INK }) + circ(x + 11, y - 4, 1.6, { fill: INK }) + rect(x + 1, y - 12, 14, 4, { fill: c }); }
    out += worm(92, 46, '#2463c9') + worm(212, 46, '#d8412f') + worm(132, 116, '#2463c9') + worm(172, 116, '#d8412f');
    out += circ(160, 85, 9, { fill: '#3a2a22' }) + rect(192, 78, 14, 14, { rx: 2, fill: '#c9a15a', stroke: INK, sw: 1 }) + circ(126, 82, 6, { fill: '#2b2b33', stroke: '#c8432f', sw: 2 });
    out += arrow(40, 30, 70, 44, { stroke: '#fff', sw: 3 });
    return svg(320, 150, 'Острів із гексів серед води: черв’яки двох команд, кратер, міна, ящик і стрілка вітру', out);
  }
  function wrmTurn() {
    return {
      svg: ladder('Хід у «Черв’ячках»', [
        { t: 'Активуй і вилікуй', s: 'одного свого черв’яка' },
        { t: 'Рух', s: 'проповзи або стрибни' },
        { t: 'Ще рух', s: 'проповзи або стрибни вдруге' },
        { t: 'Карта зброї', s: 'рядок дій зліва направо' },
        { t: 'Карта пакунка', s: 'обов’язково, наприкінці ходу' }
      ], 'жетон цілі ліворуч'),
      caption: 'Рух і зброя за бажанням. Якщо твій черв’як постраждав у власний хід, хід одразу закінчується.'
    };
  }
  function wrmDice() {
    return { svg: flow('Що показує кістка', [{ t: 'Число 1–6', s: 'за флюгером' }, { t: 'Стрілка', s: 'за вітром' }, { t: 'Приціл', s: 'на місці' }]), caption: 'Так читають і зміщення після стрибка, і точність пострілу, і те, куди відкидає вибух.' };
  }

  /* ---------- Кленова долина ---------- */
  function mvCover() {
    var out = rect(0, 0, 320, 150, { fill: '#f0d9a8' }) + path('M0 150 V110 q80 -30 160 0 t160 0 V150 z', { fill: '#8fbf4d' });
    [[40, 86, '#c8432f'], [76, 70, '#e2702a'], [250, 72, '#e2ae00'], [286, 90, '#c8432f']].forEach(function (t) { out += rect(t[0] - 3, t[1], 6, 26, { fill: '#6b4a2f' }) + circ(t[0], t[1] - 4, 16, { fill: t[2], stroke: INK, sw: 1 }); });
    out += path('M110 124 q30 -40 50 -10 q20 -34 54 6', { stroke: '#3f86b8', sw: 4, dash: '8 5' });
    out += house(160, 84, '#fbf8f0', INK) + house(184, 92, '#fbf8f0', INK);
    function crit(x, y, c) { return ell(x, y, 8, 6, { fill: c, stroke: INK, sw: 1 }) + circ(x + 7, y - 6, 5, { fill: c, stroke: INK, sw: 1 }) + poly([[x + 4, y - 10], [x + 6, y - 15], [x + 8, y - 10]], { fill: c, stroke: INK, sw: 1 }); }
    out += crit(128, 128, '#8a5a3a') + crit(214, 128, '#cfcfd6');
    out += circ(280, 28, 14, { fill: '#e2ae00' });
    return svg(320, 150, 'Осіння долина з кольоровими деревами, селом, стежкою та двома звірятками', out);
  }
  function mvTurn() {
    return { svg: ladder('Хід у «Кленовій долині»', [{ t: 'Карта друга', s: 'або карта байдиків' }, { t: 'Мандрівка', s: 'шляхами типу цього друга' }, { t: 'Локація', s: 'активуй, де зупинився' }, { t: 'Гостинці', s: 'заплати й заверши скільки хочеш' }], 'доки є карти в руці'), caption: 'Мапа додає один відрізок будь-якого шляху, але лише до або після ходу друга.' };
  }
  function mvPlaces() {
    return {
      svg: tableRows([['Гаї', 'товари; сонячний дає +1'], ['Село', 'новий друг за цікавинки'], ['Вартова вежа', '2 мапи й гостинець із ряду'], ['Клуб', 'гостинець, кубик на забаву, нашивка'], ['Притулок', 'гостинець із ряду й із колоди'], ['Околиці', 'ринок обмінів і ефект карти'], ['Кручі', '3 сонячні товари й переліт у село']], 0, 'Сім локацій долини'),
      caption: 'Товари потрібні для гостинців, цікавинки для нових друзів. Це різні речі.'
    };
  }

  /* ---------- Distilled ---------- */
  function dstCover() {
    var out = rect(0, 0, 320, 150, { fill: '#3a2a22' });
    out += path('M70 120 V70 q0 -26 30 -26 q30 0 30 26 V120 z', { fill: '#c9772f', stroke: '#e8dcc0', sw: 1.5 }) + path('M100 44 q0 -20 40 -20 h30', { stroke: '#c9772f', sw: 6 }) + path('M170 24 q14 0 14 14 v20', { stroke: '#c9772f', sw: 6 });
    out += ell(214, 100, 30, 22, { fill: '#8a5a3a', stroke: '#e8dcc0', sw: 1.5 }) + line(190, 90, 238, 90, { stroke: '#3a2a22', sw: 2 }) + line(190, 110, 238, 110, { stroke: '#3a2a22', sw: 2 });
    out += path('M270 122 V84 q0 -8 6 -12 V56 h8 v16 q6 4 6 12 v38 z', { fill: '#7fb07a', stroke: '#e8dcc0', sw: 1.5 }) + rect(272, 92, 16, 14, { fill: '#fbf8f0' });
    [[30, 40, '#e2ae00'], [30, 76, '#3f9a4f'], [30, 112, '#5fa8d8']].forEach(function (c) { out += rect(c[0] - 14, c[1] - 14, 28, 28, { rx: 3, fill: '#fbf8f0', stroke: INK, sw: 1 }) + circ(c[0], c[1], 7, { fill: c[2] }); });
    return svg(320, 150, 'Мідний перегінний куб, бочка, пляшка з етикеткою і три карти інгредієнтів', out);
  }
  function dstRound() {
    return { svg: ladder('Раунд у Distilled', [{ t: 'Ринок', s: 'по одній покупці, доки всі не спасують' }, { t: 'Дистиляція', s: 'усі одночасно: чан і перегонка' }, { t: 'Продаж', s: 'один напій за хід' }, { t: 'Витримування', s: 'напої на склад, карта аромату' }], 'сім раундів'), caption: 'Після третього раунду кожен скидає одну з трьох цілей дистиляції.' };
  }
  function dstStill() {
    return {
      svg: ladder('Як переганяють напій', [
        { t: 'Чан', s: 'хоч по карті: дріжджі, цукор, вода' },
        { t: 'Алкоголь', s: 'по карті за кожну карту цукру' },
        { t: 'Перетасуй і зніми', s: 'верхню та нижню карти в комору' },
        { t: 'Стос напою', s: 'порівняй із рецептом, додай бочку' }
      ]),
      caption: 'Що більше карт у чані, то менше шансів, що зникне потрібний цукор. Без цукру вийде лише самогон.'
    };
  }

  /* ---------- Відьмак. Ронін ---------- */
  function ronCover() {
    var out = rect(0, 0, 320, 150, { fill: '#efe4cf' }) + circ(250, 46, 28, { fill: '#c8432f' });
    out += path('M0 150 V118 q60 -30 110 -6 q50 -30 100 0 q60 -24 110 6 V150 z', { fill: '#3a3a4a' });
    out += path('M40 104 h60 M46 104 v-34 M94 104 v-34 M36 70 h68 M40 62 h60', { stroke: '#9a3a3a', sw: 5 });
    out += line(150, 118, 196, 40, { stroke: '#5c6470', sw: 4 }) + line(160, 104, 172, 112, { stroke: '#3a2a22', sw: 6 });
    for (var i = 0; i < 4; i++) out += rect(132 + i * 30, 122, 24, 22, { rx: 3, fill: '#fbf8f0', stroke: INK, sw: 1 }) + circ(144 + i * 30, 133, 5, { fill: ['#c8432f', '#7a4aa0', '#3f9a4f', '#2463c9'][i] });
    return svg(320, 150, 'Червоне сонце, брама торії, меч і ряд із чотирьох карт із різними символами', out);
  }
  function ronTurn() {
    return { svg: flow('Хід у «Роніні»', [{ t: 'Узяття карт', s: 'пара з поля' }, { t: 'Розігрування', s: '2 карти в ряд' }, { t: 'Церемонія', s: 'чай і чашки' }], 'три ходи це розділ'), caption: 'Усе відбувається за треком ініціативи, і його порядок міняється залежно від того, яку пару ти взяв.' };
  }
  function ronChapter() {
    return {
      svg: tableRows([['Активний символ, якого більше', '1 очко досвіду за кожен'], ['Активний символ, якого менше', '1 ПО за кожен'], ['Після розділу I', 'залиш 1 карту ряду'], ['Після розділу II', 'залиш 2 карти ряду'], ['Жетони символів', 'скинь усі']], 0, 'Кінець розділу'),
      caption: 'Вигідно тримати два активні символи майже порівну: тоді і досвід росте, і переможні очки.'
    };
  }

  /* ---------- Сплячі Боги: Далекі Небеса ---------- */
  function sgdCover() {
    var out = rect(0, 0, 320, 150, { fill: '#9fd0e0' }) + path('M0 150 V112 q70 -34 150 -6 q80 -30 170 4 V150 z', { fill: '#c9b88a' }) + path('M20 150 q40 -60 90 -30 q30 -40 80 -4 q40 -24 100 34 z', { fill: '#6f9a5a' });
    out += ell(170, 46, 44, 10, { fill: '#e8dcc0', stroke: INK, sw: 1.4 }) + rect(150, 30, 40, 8, { rx: 4, fill: '#c8432f', stroke: INK, sw: 1.2 }) + line(170, 38, 170, 46, { stroke: INK, sw: 2 }) + poly([[210, 40], [228, 30], [228, 52]], { fill: '#e8dcc0', stroke: INK, sw: 1.2 }) + circ(124, 46, 9, { stroke: INK, sw: 2 });
    out += rect(60, 96, 14, 34, { fill: '#8a8f98', stroke: INK, sw: 1.2 }) + circ(67, 104, 4, { fill: '#7fd0e8' }) + rect(54, 92, 26, 6, { fill: '#8a8f98', stroke: INK, sw: 1 });
    [[40, 26], [280, 30], [296, 60]].forEach(function (c) { out += ell(c[0], c[1], 20, 7, { fill: '#fff', fo: 0.8 }); });
    return svg(320, 150, 'Літак над пагорбами невідомого світу, внизу кам’яний тотем', out);
  }
  function sgdTurn() {
    return {
      svg: tableRows([['Отаборитися', '0 поділок, але багаття'], ['Переміститися', '1 поділка за клітинку'], ['Дослідити', '2 поділки'], ['Летіти', '2 поділки й 1 пальне'], ['Ремонтувати', '1 поділка']], 0, 'П’ять поділок часу на хід: скільки коштують дії'),
      caption: 'Перед діями активний гравець бере дві картки вмінь і розігрує картку події.'
    };
  }
  function sgdTest() {
    return { svg: flow('Випробування', [{ t: 'Навички', s: 'учасників' }, { t: 'Число долі', s: 'верхня картка' }, { t: 'З руки', s: '+1 за вміння' }], 'сума не менша за складність: успіх'), caption: 'Кожен учасник платить 1 витривалість. Якщо персонажів шкода, можна покластися на саме число долі.' };
  }

  /* ---------- реєстр ---------- */

  var COVERS = {
    'catan-cover': catanCover, 'wing-cover': wingCover, 'mars-cover': marsCover,
    'gh-cover': ghCover, 'rl-cover': rlCover, 'st-cover': stCover,
    'dune-cover': duneCover, 'ah-cover': ahCover, 'pan-cover': panCover, 'lotr-cover': lotrCover, 'kin-cover': kinCover, 'mk-cover': mkCover, 'ek-cover': ekCover, 'arch-cover': archCover,
    'uno-cover': unoCover, 'duel-cover': duelCover, 'dob-cover': dobCover, 'carc-cover': carcCover, 'love-cover': loveCover, 'nt-cover': ntCover, 'kot-cover': kotCover,
    'cats-cover': catsCover, 'ev-cover': evCover, 'dr-cover': drCover, 'kh-cover': khCover, 'an-cover': anCover, 'ar-cover': arCover,
    'ft-cover': ftCover, 'earth-cover': earthCover, 'tav-cover': tavCover, 'eh-cover': ehCover, 'sc-cover': scCover, 'beast-cover': beastCover,
    'sa-cover': saCover, 'ard-cover': ardCover, 'heat-cover': heatCover, 'khora-cover': khoraCover, 'seti-cover': setiCover, 'zc-cover': zcCover,
    'und-cover': undCover, 'es-cover': esCover, 'wc-cover': wcCover, 'or-cover': orCover, 'fin-cover': finCover, 'gah-cover': gahCover,
    'ra-cover': raCover, 'eg-cover': egCover, 'rs-cover': rsCover, 'pal-cover': palCover, 'rc-cover': rcCover, 'orl-cover': orlCover,
    'iot-cover': iotCover, 'yk-cover': ykCover, 'mz-cover': mzCover, 'kem-cover': kemCover, 'ankh-cover': ankhCover, 'cam-cover': camCover,
    'sw-cover': swCover, 'si-cover': siCover, 'ist-cover': istCover, 'hw-cover': hwCover,
    'ufs-cover': ufsCover, 'tz-cover': tzCover, 'bb-cover': bbCover, 'gt-cover': gtCover, 'sf-cover': sfCover, 'wv-cover': wvCover,
    'px-cover': pxCover, 'br-cover': brCover, 'ish-cover': ishCover, 'bar-cover': barCover, 'nem-cover': nemCover, 'and-cover': andCover,
    'kf-cover': kfCover, 'exp-cover': expCover, 'cc-cover': ccCover, 'hd-cover': hdCover, 'got-cover': gotCover, 'lcg-cover': lcgCover,
    'aby-cover': abyCover, 'ae-cover': aeCover, 'mm-cover': mmCover, 'reb-cover': rebCover, 'mice-cover': miceCover, 'aoi-cover': aoiCover, 'pb-cover': pbCover,
    'set-cover': setCover,
    'loop-cover': loopCover, 'civ-cover': civCover, 'gol-cover': golCover, 'pld-cover': pldCover, 'ti-cover': tiCover,
    'dw-cover': dwCover, 'san-cover': sanCover, 'uc-cover': ucCover, 'wd-cover': wdCover, 'pr-cover': prCover, 'un-cover': unCover, 'gf-cover': gfCover,
    'rr-cover': rrCover, 'bk-cover': bkCover, 'dom-cover': domCover, 'gaia-cover': gaiaCover, 'oros-cover': orosCover, 'mnd-cover': mndCover, 'pu-cover': puCover,
    'vale-cover': valeCover, 'lus-cover': lusCover, 'pag-cover': pagCover, 'amy-cover': amyCover, 'wrc-cover': wrcCover, 'tw-cover': twCover,
    'dcd-cover': dcdCover, 'gbb-cover': gbbCover, 'di-cover': diCover,
    'nh-cover': nhCover, 'su-cover': suCover, 'inn-cover': innCover, 'sea-cover': seaCover, 'hns-cover': hnsCover, 'hoth-cover': hothCover,
    'wrm-cover': wrmCover, 'mv-cover': mvCover, 'dst-cover': dstCover, 'ron-cover': ronCover, 'sgd-cover': sgdCover
  };
  var VISUALS = {
    'catan-spot': catanSpot, 'catan-distance': catanDistance, 'catan-dots': catanDots,
    'wing-mat': wingMat, 'wing-card': wingCard, 'wing-rounds': wingRounds,
    'mars-params': marsParams, 'mars-card': marsCard, 'mars-gen': marsGen,
    'gh-card': ghCard, 'gh-two': ghTwo, 'gh-spawn': ghSpawn,
    'rl-turn': rlTurn, 'rl-tile': rlTile, 'rl-range': rlRange,
    'st-los': stLos, 'st-attention': stAttention, 'st-round': stRound, 'st-rad': stRad,
    'dune-combat': duneCombat, 'dune-round': duneRound, 'dune-turn': duneTurn, 'dune-card': duneCard,
    'ah-test': ahTest, 'ah-round': ahRound, 'ah-decks': ahDecks,
    'pan-turn': panTurn, 'pan-setup': panSetup, 'pan-outbreak': panOutbreak, 'pan-epidemic': panEpidemic,
    'lotr-turn': lotrTurn, 'lotr-hope': lotrHope, 'lotr-search': lotrSearch, 'lotr-skies': lotrSkies, 'lotr-shadow': lotrShadow,
    'kin-field': kinField, 'kin-card': kinCard, 'kin-attempt': kinAttempt, 'kin-steps': kinSteps,
    'mk-turn': mkTurn, 'mk-fight': mkFight, 'mk-gear': mkGear,
    'ek-turn': ekTurn, 'ek-setup': ekSetup, 'ek-defuse': ekDefuse,
    'arch-test': archTest, 'arch-flip': archFlip, 'arch-chart': archChart, 'arch-stress': archStress,
    'uno-match': unoMatch, 'duel-access': duelAccess, 'duel-wins': duelWins, 'dob-pair': dobPair, 'carc-score': carcScore,
    'love-turn': loveTurn, 'nt-runs': ntRuns, 'kot-dice': kotDice,
    'cats-day': catsDay, 'cats-family': catsFamily, 'cats-zones': catsZones,
    'ev-turn': evTurn, 'ev-seasons': evSeasons, 'dr-day': drDay, 'dr-sea': drSea,
    'kh-turn': khTurn, 'kh-chain': khChain, 'an-row': anRow, 'an-tracks': anTracks, 'ar-main': arMain, 'ar-travel': arTravel,
    'ft-move': ftMove, 'ft-bid': ftBid,
    'earth-order': earthOrder, 'earth-actions': earthActions, 'tav-round': tavRound, 'tav-loop': tavLoop,
    'eh-round': ehRound, 'eh-combat': ehCombat, 'sc-turn': scTurn, 'sc-score': scScore, 'beast-round': beastRound, 'beast-hidden': beastHidden,
    'sa-round': saRound, 'sa-div': saDiv,
    'ard-turn': ardTurn, 'ard-spirits': ardSpirits, 'heat-round': heatRound, 'heat-cycle': heatCycle, 'khora-round': khoraRound, 'khora-dice': khoraDice,
    'seti-main': setiMain, 'seti-pass': setiPass, 'zc-round': zcRound, 'zc-targets': zcTargets,
    'und-cycle': undCycle, 'und-attack': undAttack, 'es-turn': esTurn, 'es-roll': esRoll, 'wc-bridge': wcBridge, 'wc-turn': wcTurn,
    'or-turn': orTurn, 'or-skill': orSkill, 'fin-dive': finDive, 'fin-grow': finGrow, 'gah-dice': gahDice, 'gah-guest': gahGuest,
    'ra-turn': raTurn, 'ra-board': raBoard, 'eg-round': egRound, 'eg-flow': egFlow, 'rs-season': rsSeason, 'rs-war': rsWar,
    'pal-day': palDay, 'pal-card': palCard, 'rc-round': rcRound, 'rc-pawns': rcPawns, 'orl-cycle': orlCycle, 'orl-places': orlPlaces,
    'iot-turn': iotTurn, 'iot-load': iotLoad, 'yk-turn': ykTurn, 'yk-power': ykPower, 'mz-round': mzRound, 'mz-kill': mzKill,
    'kem-board': kemBoard, 'kem-battle': kemBattle, 'ankh-turn': ankhTurn, 'ankh-battle': ankhBattle, 'cam-turn': camTurn, 'cam-shoot': camShoot,
    'sw-cost': swCost, 'sw-turn': swTurn, 'si-round': siRound, 'si-invaders': siInvaders, 'ist-turn': istTurn, 'ist-grid': istGrid,
    'hw-year': hwYear, 'hw-attack': hwAttack, 'ufs-round': ufsRound, 'ufs-column': ufsColumn,
    'tz-turn': tzTurn, 'tz-cost': tzCost, 'bb-card': bbCard, 'bb-years': bbYears, 'gt-connect': gtConnect, 'gt-threat': gtThreat,
    'sf-turn': sfTurn, 'sf-dice': sfDice, 'wv-actions': wvActions, 'wv-moon': wvMoon,
    'px-actions': pxActions, 'px-theory': pxTheory, 'br-epoch': brEpoch, 'br-pillage': brPillage, 'ish-turn': ishTurn, 'ish-can': ishCan,
    'bar-round': barRound, 'bar-chain': barChain, 'nem-round': nemRound, 'nem-noise': nemNoise, 'and-turn': andTurn, 'and-battle': andBattle,
    'kf-season': kfSeason, 'kf-use': kfUse, 'exp-strip': expStrip, 'exp-area': expArea, 'cc-month': ccMonth, 'cc-dice': ccDice,
    'hd-move': hdMove, 'hd-deliver': hdDeliver, 'got-round': gotRound, 'got-orders': gotOrders, 'lcg-round': lcgRound, 'lcg-quest': lcgQuest,
    'aby-turn': abyTurn, 'aby-explore': abyExplore, 'ae-turn': aeTurn, 'ae-portal': aePortal, 'mm-round': mmRound, 'mm-clue': mmClue,
    'reb-round': rebRound, 'reb-track': rebTrack, 'mice-turn': miceTurn, 'mice-cheese': miceCheese, 'aoi-power': aoiPower, 'aoi-build': aoiBuild,
    'pb-turn': pbTurn, 'pb-vote': pbVote, 'set-turn': setTurn, 'set-actions': setActions,
    'loop-turn': loopTurn, 'loop-cost': loopCost, 'civ-row': civRow, 'civ-fight': civFight, 'gol-round': golRound, 'gol-rows': golRows,
    'pld-round': pldRound, 'pld-cycle': pldCycle, 'ti-tactic': tiTactic, 'ti-strategy': tiStrategy,
    'dw-round': dwRound, 'dw-hurt': dwHurt, 'san-turn': sanTurn, 'san-row': sanRow, 'uc-turn': ucTurn, 'uc-prod': ucProd, 'wd-round': wdRound, 'wd-danger': wdDanger,
    'pr-round': prRound, 'pr-chain': prChain, 'un-fight': unFight, 'un-cost': unCost, 'gf-round': gfRound, 'gf-tile': gfTile,
    'rr-register': rrRegister, 'rr-cards': rrCards, 'bk-round': bkRound, 'bk-fief': bkFief, 'dom-turn': domTurn, 'dom-cycle': domCycle, 'gaia-power': gaiaPower, 'gaia-up': gaiaUp,
    'oros-collide': orosCollide, 'oros-actions': orosActions, 'mnd-turn': mndTurn, 'mnd-slot': mndSlot, 'pu-round': puRound, 'pu-tracks': puTracks,
    'vale-round': valeRound, 'vale-sell': valeSell, 'lus-legion': lusLegion, 'lus-turn': lusTurn, 'pag-ladders': pagLadders, 'pag-turn': pagTurn,
    'amy-turn': amyTurn, 'amy-place': amyPlace, 'wrc-round': wrcRound, 'wrc-battle': wrcBattle, 'tw-turn': twTurn, 'tw-village': twVillage,
    'dcd-round': dcdRound, 'dcd-battle': dcdBattle, 'gbb-round': gbbRound, 'gbb-cards': gbbCards, 'di-round': diRound, 'di-park': diPark,
    'nh-turn': nhTurn, 'nh-battle': nhBattle, 'su-turn': suTurn, 'su-base': suBase, 'inn-dogma': innDogma, 'inn-splay': innSplay, 'sea-round': seaRound, 'sea-score': seaScore,
    'hns-flow': hnsFlow, 'hns-route': hnsRoute, 'hoth-turn': hothTurn, 'hoth-units': hothUnits, 'wrm-turn': wrmTurn, 'wrm-dice': wrmDice, 'mv-turn': mvTurn, 'mv-places': mvPlaces,
    'dst-round': dstRound, 'dst-still': dstStill, 'ron-turn': ronTurn, 'ron-chapter': ronChapter, 'sgd-turn': sgdTurn, 'sgd-test': sgdTest
  };

  SG.hasVisual = function (spec) {
    return !!VISUALS[typeof spec === 'string' ? spec : spec && spec.id];
  };
  SG.visual = function (spec) {
    var fn = VISUALS[typeof spec === 'string' ? spec : spec && spec.id];
    if (!fn) return '';
    var v = fn(typeof spec === 'string' ? {} : spec);
    return '<figure class="viz">' + v.svg + '<figcaption>' + esc(v.caption) + '</figcaption></figure>';
  };
  SG.cover = function (id) {
    return COVERS[id] ? COVERS[id]() : '';
  };
})();
