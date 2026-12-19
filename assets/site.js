// Ghost Talk website. No cookies, no storage, no network requests: everything here runs in the browser only.
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- live demo: messages appear, count down and dissolve ----------
  var log = document.querySelector('[data-demo-log]');
  if (log) {
    var script = [
      ['in', 'Is this chat really private?', 9],
      ['out', 'End-to-end encrypted. The server only sees noise.', 10],
      ['in', 'And tomorrow?', 7],
      ['out', 'Tomorrow it’s gone. No backups, no history.', 9],
      ['in', 'Then say it now.', 7]
    ];
    var replies = ['Read it. It’s already fading.', 'Got it. Nobody else will.', 'Seen. Now watch it go.'];
    var next = 0, replyIndex = 0, visible = true, pausedUntil = 0;

    var add = function (kind, text, life) {
      var bubble = document.createElement('div');
      bubble.className = 'bubble enter' + (kind === 'out' ? ' out' : '');
      var body = document.createElement('span');
      body.textContent = text;
      var meta = document.createElement('span');
      meta.className = 'bubble-meta';
      bubble.appendChild(body);
      bubble.appendChild(meta);
      log.appendChild(bubble);
      requestAnimationFrame(function () { requestAnimationFrame(function () { bubble.classList.remove('enter'); }); });
      var left = life;
      var show = function () { meta.textContent = 'gone in ' + left + ' s'; };
      show();
      var countdown = setInterval(function () {
        left -= 1;
        if (left > 0) { show(); return; }
        clearInterval(countdown);
        meta.textContent = 'gone';
        vanish(bubble);
      }, 1000);
      while (log.children.length > 7) log.removeChild(log.firstElementChild);
    };

    var vanish = function (bubble) {
      if (!bubble.parentNode) return;
      if (reduced) {
        bubble.classList.add('gone');
        setTimeout(function () { bubble.remove(); }, 650);
        return;
      }
      bubble.style.height = bubble.offsetHeight + 'px';
      bubble.classList.add('gone', 'collapse');
      setTimeout(function () { bubble.remove(); }, 1500);
    };

    var loop = function () {
      if (visible && !document.hidden && Date.now() > pausedUntil) {
        var item = script[next % script.length];
        add(item[0], item[1], item[2]);
        next += 1;
      }
      setTimeout(loop, 2600);
    };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }).observe(log);
    }
    setTimeout(loop, 700);

    var form = document.querySelector('[data-demo-form]');
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var input = form.querySelector('input');
        var text = input.value.trim().slice(0, 140);
        if (!text) return;
        input.value = '';
        pausedUntil = Date.now() + 7000;
        add('out', text, 8);
        setTimeout(function () {
          add('in', replies[replyIndex % replies.length], 8);
          replyIndex += 1;
        }, 1400);
      });
    }
  }

  // ---------- film: plays muted while on screen ----------
  var film = document.querySelector('[data-film]');
  if (film && !reduced && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { film.play().catch(function () {}); } else { film.pause(); }
    }, { threshold: 0.5 }).observe(film);
  }

  // ---------- language switch on policy and support pages ----------
  var buttons = document.querySelectorAll('[data-set-lang]');
  if (buttons.length) {
    var apply = function (lang) {
      document.documentElement.lang = lang === 'sr' ? 'sr-Latn' : 'en';
      document.querySelectorAll('[data-lang-block]').forEach(function (block) {
        block.hidden = block.getAttribute('data-lang-block') !== lang;
      });
      buttons.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-set-lang') === lang));
      });
    };
    var initial = 'en';
    if (location.hash === '#sr') initial = 'sr';
    else if (location.hash !== '#en') {
      var langs = navigator.languages || [navigator.language || ''];
      if (langs.some(function (l) { return /^(sr|hr|bs|cnr|me)\b/i.test(l); })) initial = 'sr';
    }
    apply(initial);
    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        var lang = button.getAttribute('data-set-lang');
        apply(lang);
        history.replaceState(null, '', '#' + lang);
      });
    });
  }

  document.querySelectorAll('[data-year]').forEach(function (node) { node.textContent = String(new Date().getFullYear()); });
})();
