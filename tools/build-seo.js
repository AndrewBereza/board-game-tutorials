/* Генерує сторінки для пошуковиків: по одній статичній сторінці на гру (igry/<назва>/),
   список усіх ігор (igry/), sitemap.xml, robots.txt, 404.html і статичний вміст головної.
   Запуск із кореня репозиторію: node tools/build-seo.js */
var fs = require('fs'), path = require('path');
var ROOT = path.join(__dirname, '..');
var BASE = 'https://' + fs.readFileSync(path.join(ROOT, 'CNAME'), 'utf8').trim();
var TODAY = new Date().toISOString().slice(0, 10);
var SITE = 'Сідай і грай';

global.window = global;
require(path.join(ROOT, 'js/core.js'));
require(path.join(ROOT, 'js/visuals.js'));
require(path.join(ROOT, 'js/parts.js'));
var index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
var games = (index.match(/js\/games\/[^"]+\.js/g) || []).map(function (f) {
  var n = SG.games.length; require(path.join(ROOT, f));
  var g = SG.games[n]; g.slug = path.basename(f, '.js'); return g;
});
games.sort(function (a, b) { return a.title.localeCompare(b.title, 'uk'); });

function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
function plain(s) { return String(s).replace(/\*\*/g, ''); }
function plural(n, one, few, many) { var d = n % 10, h = n % 100; if (d === 1 && h !== 11) return one; if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return few; return many; }
function players(g) { var a = g.players[0], b = g.players[1]; return a === b ? (a === 1 ? 'для одного гравця' : 'для ' + a + ' гравців') : a + '–' + b + ' ' + plural(b, 'гравець', 'гравці', 'гравців'); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
var PAWN = '<svg class="pawn" viewBox="0 0 24 28" aria-hidden="true" style="color:#ffc93c"><circle cx="12" cy="7.5" r="5.5" fill="currentColor"/><path d="M3.5 26.5c0-8 3.2-12.5 8.5-12.5s8.5 4.5 8.5 12.5z" fill="currentColor"/></svg>';

function head(o) {
  return '<!DOCTYPE html>\n<html lang="uk">\n<head>\n<meta charset="utf-8">\n<title>' + esc(o.title) + '</title>\n' +
    '<meta name="description" content="' + esc(o.desc) + '">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="theme-color" content="#17523f">\n' +
    '<link rel="canonical" href="' + o.url + '">\n' +
    '<meta property="og:type" content="' + (o.type || 'website') + '">\n<meta property="og:site_name" content="' + SITE + '">\n<meta property="og:locale" content="uk_UA">\n' +
    '<meta property="og:title" content="' + esc(o.ogTitle || o.title) + '">\n<meta property="og:description" content="' + esc(o.desc) + '">\n<meta property="og:url" content="' + o.url + '">\n' +
    '<meta property="og:image" content="' + BASE + '/og.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n' +
    '<link rel="icon" href="' + o.up + 'favicon.ico" sizes="48x48">\n<link rel="icon" href="' + o.up + 'favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="' + o.up + 'apple-touch-icon.png">\n' +
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
    '<link href="https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600;700&amp;family=Unbounded:wght@500;700;900&amp;display=swap" rel="stylesheet">\n' +
    '<link rel="stylesheet" href="' + o.up + 'css/style.css">\n' +
    (o.ld || []).map(function (x) { return '<script type="application/ld+json">' + JSON.stringify(x).replace(/</g, '\\u003c') + '</script>\n'; }).join('') +
    '</head>\n<body>\n';
}
function foot(up) {
  return '<footer class="foot"><p class="foot-ask"><a href="' + up + '">На головну</a> · <a href="' + up + 'igry/">Усі ігри списком</a></p>' +
    '<p>Неофіційний посібник від гравців для гравців. Назви ігор належать їхнім видавцям, правила переказано своїми словами.</p></footer>';
}
function write(rel, html) { var f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); }

function sheetHtml(g) {
  return g.sheet.map(function (sec) {
    var body = '';
    if (sec.rows) body += '<dl class="rows">' + sec.rows.map(function (r) { return '<div><dt>' + rich(r[0]) + '</dt><dd>' + rich(r[1]) + '</dd></div>'; }).join('') + '</dl>';
    if (sec.recipes) body += '<dl class="rows">' + sec.recipes.map(function (r) {
      var cost = (r.cost || []).map(function (c) { var t = (g.tokens || {})[c[0]] || { label: c[0] }; return (c[1] > 1 ? c[1] + '× ' : '') + t.label; }).join(', ') + (r.costText ? ' ' + plain(r.costText) : '');
      return '<div><dt>' + rich(r.name) + '</dt><dd>' + esc(cost) + (r.note ? '. ' + rich(r.note) : '') + '</dd></div>';
    }).join('') + '</dl>';
    if (sec.list) body += '<ul class="plain">' + sec.list.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul>';
    return '<section class="sheet-sec"><h3>' + esc(sec.title) + '</h3>' + body + '</section>';
  }).join('');
}

/* ---------- сторінка гри ---------- */
games.forEach(function (g) {
  var url = BASE + '/igry/' + g.slug + '/', up = '../../';
  var title = g.title + ': як грати, правила покроково | ' + SITE;
  var desc = g.title + (g.original && g.original !== g.title ? ' (' + g.original + ')' : '') + ': правила покроково українською. ' + plain(g.blurb) + ' ' + cap(players(g)) + ', ' + g.time + '.';
  if (desc.length > 300) desc = desc.slice(0, 297).replace(/\s+\S*$/, '') + '…';
  var parts = SG.parts[g.id] || [];
  var ld = [{
    '@context': 'https://schema.org', '@type': 'Article', headline: g.title + ': як грати, правила покроково', description: desc, inLanguage: 'uk',
    dateModified: TODAY, mainEntityOfPage: url, image: BASE + '/og.png', author: { '@type': 'Organization', name: SITE, url: BASE + '/' }, publisher: { '@type': 'Organization', name: SITE, url: BASE + '/' },
    about: { '@type': 'Game', name: g.title, alternateName: g.original, numberOfPlayers: { '@type': 'QuantitativeValue', minValue: g.players[0], maxValue: g.players[1] } }
  }, {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE, item: BASE + '/' }, { '@type': 'ListItem', position: 2, name: 'Усі ігри', item: BASE + '/igry/' }, { '@type': 'ListItem', position: 3, name: g.title, item: url }]
  }];
  var html = head({ title: title, ogTitle: g.title + ': як грати', desc: desc, url: url, up: up, type: 'article', ld: ld }) +
    '<div class="page" style="--tint:' + esc(g.tint) + '">' +
    '<header class="top"><a class="brand" href="' + up + '">' + PAWN + SITE + '</a></header>' +
    '<section class="ghead"><div class="ghead-text">' +
      '<a class="crumb" href="../">← Усі ігри</a>' +
      '<p class="ghead-original">' + esc(g.original) + '</p>' +
      '<h1>' + esc(g.title) + ': як грати</h1>' +
      '<p class="lead">' + esc(g.blurb) + '</p>' +
      '<p class="chips"><span>' + players(g) + '</span><span>' + esc(g.time) + '</span><span>' + esc(g.age) + '</span><span>складність: ' + esc(g.weightLabel) + '</span></p>' +
      '<div class="cta"><a class="btn btn-main" href="' + up + '#' + g.id + '-guide">Веди мене за руку</a></div>' +
      '<p class="cta-note">Дістаньте коробку. Ведучий проведе вашу компанію від розкладання компонентів до першого раунду і далі, по одній дії на екран. Нижче коротка версія правил.</p>' +
    '</div>' + (g.cover ? '<div class="ghead-cover">' + SG.cover(g.cover) + '</div>' : '') + '</section>' +
    '<section class="panel"><h2>«' + esc(g.title) + '»: суть за хвилину</h2><div class="gist">' + g.gist.map(function (x) { return '<div><h3>' + esc(x.h) + '</h3><p>' + rich(x.t) + '</p></div>'; }).join('') + '</div></section>' +
    (parts.length ? '<section class="panel"><h2>Що є що в коробці</h2><p class="parts-note">Як упізнати компоненти гри.</p><dl class="rows parts">' + parts.map(function (r) { return '<div><dt>' + rich(cap(r[0])) + '</dt><dd>' + rich(r[1]) + '</dd></div>'; }).join('') + '</dl></section>' : '') +
    (g.gallery && g.gallery.length ? '<section class="panel"><h2>Наочно</h2><div class="gallery">' + g.gallery.map(SG.visual).join('') + '</div></section>' : '') +
    '<section class="panel"><h2>Правила «' + esc(g.title) + '»: шпаргалка</h2><div class="sheet">' + sheetHtml(g) + '</div></section>' +
    '<section class="panel"><h2>Де новачки помиляються</h2><ul class="pitfalls">' + g.pitfalls.map(function (p) { return '<li>' + rich(p) + '</li>'; }).join('') + '</ul></section>' +
    '<section class="panel"><h2>Зіграти з ведучим</h2><p>Ведучий задає питання, пам’ятає, чий хід, і показує одну дію за раз: від підготовки до підрахунку очок. Читати книгу правил не потрібно.</p>' +
      '<div class="cta"><a class="btn btn-main" href="' + up + '#' + g.id + '-guide">Почати партію в «' + esc(g.title) + '»</a></div></section>' +
    foot(up) + '</div>\n</body>\n</html>\n';
  write('igry/' + g.slug + '/index.html', html);
});

/* ---------- список усіх ігор ---------- */
var listLd = [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Правила настільних ігор покроково', numberOfItems: games.length,
  itemListElement: games.map(function (g, i) { return { '@type': 'ListItem', position: i + 1, name: g.title, url: BASE + '/igry/' + g.slug + '/' }; }) }];
function gameLinks(prefix) {
  return '<ul class="plain seo-list">' + games.map(function (g) {
    return '<li><a href="' + prefix + g.slug + '/"><strong>' + esc(g.title) + '</strong></a>' + (g.original && g.original !== g.title ? ' (' + esc(g.original) + ')' : '') + ': ' + esc(g.blurb) + '</li>';
  }).join('') + '</ul>';
}
write('igry/index.html', head({ title: 'Правила настільних ігор українською: ' + games.length + ' ' + plural(games.length, 'гра', 'гри', 'ігор') + ' покроково | ' + SITE,
  desc: 'Список усіх ігор на сайті «' + SITE + '»: правила покроково, шпаргалки, опис компонентів і типові помилки новачків. Від «Колонізаторів» до «Сутінків імперії».',
  url: BASE + '/igry/', up: '../', ld: listLd }) +
  '<div class="page"><header class="top"><a class="brand" href="../">' + PAWN + SITE + '</a></header>' +
  '<section class="ghead" style="grid-template-columns:1fr"><div class="ghead-text"><a class="crumb" href="../">← На головну</a><h1>Правила настільних ігор покроково</h1>' +
  '<p class="lead">' + games.length + ' ' + plural(games.length, 'гра', 'гри', 'ігор') + ' українською. Для кожної є ведучий, що проведе партію за руку, шпаргалка з правил і опис компонентів.</p></div></section>' +
  '<section class="panel"><h2>Усі ігри за абеткою</h2>' + gameLinks('') + '</section>' + foot('../') + '</div>\n</body>\n</html>\n');

/* ---------- sitemap, robots, 404 ---------- */
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [BASE + '/', BASE + '/igry/'].concat(games.map(function (g) { return BASE + '/igry/' + g.slug + '/'; })).map(function (u, i) {
    return '<url><loc>' + u + '</loc><lastmod>' + TODAY + '</lastmod><priority>' + (i === 0 ? '1.0' : i === 1 ? '0.8' : '0.7') + '</priority></url>';
  }).join('\n') + '\n</urlset>\n');
write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + BASE + '/sitemap.xml\n');
write('404.html', head({ title: 'Сторінку не знайдено | ' + SITE, desc: 'Такої сторінки немає. Перейдіть на головну або до списку всіх ігор.', url: BASE + '/', up: '/' }).replace('<link rel="canonical" href="' + BASE + '/">\n', '<meta name="robots" content="noindex">\n') +
  '<div class="page"><header class="top"><a class="brand" href="/">' + PAWN + SITE + '</a></header><section class="ghead" style="grid-template-columns:1fr"><div class="ghead-text"><h1>Такої сторінки немає</h1>' +
  '<p class="lead">Можливо, адресу набрано з помилкою.</p><div class="cta"><a class="btn btn-main" href="/">На головну</a><a class="btn btn-ghost" href="/igry/">Усі ігри списком</a></div></div></section>' + foot('/') + '</div>\n</body>\n</html>\n');

/* ---------- головна: заголовок, опис, розмітка й статичний вміст до завантаження скриптів ---------- */
var homeTitle = SITE + ': правила настільних ігор покроково, без читання книги правил';
var homeDesc = 'Не читайте правила настільних ігор. Розкладіть коробку, відкрийте сайт, і ведучий проведе вашу компанію крок за кроком від підготовки до першого ходу. ' + games.length + ' ' + plural(games.length, 'гра', 'гри', 'ігор') + ' українською, зі шпаргалками.';
var homeHead = '<!-- seo:head -->\n<link rel="canonical" href="' + BASE + '/">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="' + SITE + '">\n<meta property="og:locale" content="uk_UA">\n' +
  '<meta property="og:title" content="' + esc(homeTitle) + '">\n<meta property="og:description" content="' + esc(homeDesc) + '">\n<meta property="og:url" content="' + BASE + '/">\n' +
  '<meta property="og:image" content="' + BASE + '/og.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n' +
  '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE, alternateName: 'сідай-і-грай.укр', url: BASE + '/', inLanguage: 'uk', description: homeDesc }).replace(/</g, '\\u003c') + '</script>\n<!-- /seo:head -->';
var homeBody = '<!-- seo:body --><div class="page"><header class="top"><span class="brand">' + PAWN + SITE + '</span></header>' +
  '<section class="hero"><div class="hero-text"><h1>Правила читати не треба. <em>Сідайте й грайте.</em></h1><p class="lead">Розкладіть коробку, оберіть гру, і ведучий проведе вашу компанію крок за кроком: від підготовки до підрахунку очок.</p></div></section>' +
  '<section class="panel"><h2>Правила настільних ігор покроково</h2>' + gameLinks('igry/') + '</section></div><!-- /seo:body -->';
index = index.replace(/<title>[^<]*<\/title>/, '<title>' + esc(homeTitle) + '</title>')
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="' + esc(homeDesc) + '">');
index = /<!-- seo:head -->/.test(index) ? index.replace(/<!-- seo:head -->[\s\S]*?<!-- \/seo:head -->/, homeHead) : index.replace('<meta name="viewport"', homeHead + '\n<meta name="viewport"');
index = /<!-- seo:body -->/.test(index) ? index.replace(/<!-- seo:body -->[\s\S]*?<!-- \/seo:body -->/, homeBody) : index.replace('<div id="app"></div>', '<div id="app">' + homeBody + '</div>');
fs.writeFileSync(path.join(ROOT, 'index.html'), index);
console.log('сторінок ігор:', games.length, '| адрес у sitemap:', games.length + 2, '| основа:', BASE);
