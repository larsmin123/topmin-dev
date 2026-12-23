// TOP/MIN, één case: tekst en beeld uit case-data.js, gekozen met ?c= in het adres.

(function () {
  'use strict';

  var cases = window.TOPMIN_CASES || [];
  var params = new URLSearchParams(window.location.search);
  var lang = params.get('lang') === 'nl' ? 'nl' : 'en';   // Engels is de standaard
  var home = lang === 'nl' ? 'nl.html' : 'index.html';
  var WORDS = {
    nl: { back: 'Alle cases', next: 'Volgende case: ', image: 'beeld', zoom: 'zoom in', missing: 'Deze case bestaat niet.' },
    en: { back: 'All cases', next: 'Next case: ', image: 'image', zoom: 'zoom in', missing: 'This case does not exist.' }
  };
  var words = WORDS[lang];

  var EN = window.TOPMIN_EN || {};
  function tr(text) { return lang === 'en' && EN[text] ? EN[text] : text; }
  // Links naar de platen en prenten nemen de taal mee.
  function withLang(href) {
    if (lang !== 'nl' || !/^(platen|siebold)\.html/.test(href)) return href;
    return href + (href.indexOf('?') === -1 ? '?' : '&') + 'lang=nl';
  }

  function find(selector) { return document.querySelector(selector); }

  function caseUrl(id) {
    return 'case.html?c=' + encodeURIComponent(id) + (lang === 'nl' ? '&lang=nl' : '');
  }

  var index = -1;
  cases.forEach(function (item, i) { if (item.id === params.get('c')) index = i; });

  document.documentElement.lang = lang;
  find('.logo').href = home;
  var back = find('[data-back]');
  back.href = home + '#cases';
  back.textContent = words.back;

  if (index === -1) {
    find('[data-title]').textContent = words.missing;
    find('[data-next]').hidden = true;
    return;
  }

  var item = cases[index];
  var copy = item[lang];
  document.title = 'TOP/MIN, ' + item.title;
  find('[data-meta]').textContent = copy.meta;
  find('[data-title]').textContent = item.title;

  var body = find('[data-text]');
  copy.text.forEach(function (paragraph) {
    var p = document.createElement('p');
    p.className = 'lead';
    p.textContent = paragraph;
    body.appendChild(p);
  });
  if (copy.link) {
    var more = document.createElement('a');
    more.className = 'mail';
    more.href = withLang(copy.link[0]);
    more.textContent = copy.link[1];
    body.appendChild(more);
  }

  var gallery = find('[data-gallery]');
  if (item.layout) gallery.classList.add('case-gallery-' + item.layout);
  // Zonder eigen indeling: rijen van twee, elk beeld zo breed dat de rij overal even hoog is.
  var inRows = !item.layout;
  var row = null;
  if (inRows) gallery.classList.add('case-gallery-rows');

  // Een beeld is [pad, breedte, hoogte] of een object met srcset, bijschrift en doorklik.
  item.images.forEach(function (image, i) {
    var entry = Array.isArray(image) ? { src: image[0], w: image[1], h: image[2] } : image;
    var figure = document.createElement('figure');
    figure.className = 'case-figure';
    var img = document.createElement('img');
    img.src = entry.src;
    img.width = entry.w;
    img.height = entry.h;
    if (entry.srcset) {
      img.srcset = entry.srcset;
      img.sizes = '(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 85vw';
    }
    img.alt = tr(entry.title || '') || item.title + ', ' + words.image + ' ' + (i + 1);
    if (i > 2) img.loading = 'lazy';

    var frame = img;
    if (entry.href) {
      frame = document.createElement('a');
      frame.className = 'case-frame';
      frame.href = withLang(entry.href);
      frame.setAttribute('aria-label', (tr(entry.title || '') || item.title) + ', ' + words.zoom);
      frame.appendChild(img);
    }
    figure.appendChild(frame);

    if (entry.label || entry.title) {
      var caption = document.createElement('figcaption');
      if (entry.label) {
        var label = document.createElement('span');
        label.className = 'micro';
        label.textContent = entry.label;
        caption.appendChild(label);
      }
      if (entry.title) {
        var title = document.createElement('span');
        title.className = 'case-caption-title';
        title.textContent = tr(entry.title);
        caption.appendChild(title);
      }
      figure.appendChild(caption);
    }
    if (!inRows) {
      gallery.appendChild(figure);
      return;
    }
    figure.style.flexGrow = entry.w / entry.h;
    if (!row) {
      row = document.createElement('div');
      row.className = 'case-row';
      gallery.appendChild(row);
      row.appendChild(figure);
      // Het laatste beeld staat alleen: liggend over de hele breedte, staand op halve breedte.
      if (i === item.images.length - 1) {
        row.classList.add(entry.w > entry.h ? 'case-row-wide' : 'case-row-half');
      }
    } else {
      row.appendChild(figure);
      row = null;
    }
  });

  if (copy.credit) {
    var credit = document.createElement('p');
    credit.className = 'plates-caption micro case-credit';
    credit.textContent = copy.credit;
    gallery.parentNode.insertBefore(credit, gallery.nextSibling);
  }

  var next = cases[(index + 1) % cases.length];
  var nextLink = find('[data-next]');
  nextLink.href = caseUrl(next.id);
  nextLink.textContent = words.next + next.title;
})();
