/* Gate.Legal × Право.ru — меню «Содержание» и оглавление статьи */

(function () {
  'use strict';

  var desktop = window.matchMedia('(min-width: 1024px)');

  /* Меню «Содержание» ----------------------------------------------------- */

  var menu = document.querySelector('[data-menu]');

  if (menu) {
    var toggle = menu.querySelector('.menu__toggle');
    var panel = menu.querySelector('.menu__panel');

    var setOpen = function (open) {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      document.body.classList.toggle('is-locked', open && !desktop.matches);
    };

    toggle.addEventListener('click', function () {
      setOpen(!menu.classList.contains('is-open'));
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (!menu.classList.contains('is-open')) return;
      if (!menu.contains(e.target)) setOpen(false);
      /* на мобиле клик по пустому фону слоя тоже закрывает меню */
      if (e.target === menu) setOpen(false);
    });

    desktop.addEventListener('change', function () {
      if (menu.classList.contains('is-open')) setOpen(true);
    });
  }

  /* Оглавление статьи: подсветка текущего раздела ------------------------- */

  var toc = document.querySelector('[data-toc]');

  if (toc) {
    var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    var headings = links.map(function (a) {
      return document.getElementById(a.getAttribute('href').slice(1));
    });
    var current = -1;
    var ticking = false;

    /* текущий раздел — последний заголовок, ушедший выше 30% экрана */
    var update = function () {
      ticking = false;
      var line = window.innerHeight * 0.3;
      var index = 0;
      headings.forEach(function (h, i) {
        if (h && h.getBoundingClientRect().top <= line) index = i;
      });
      if (index === current) return;
      current = index;
      links.forEach(function (a, i) {
        if (i === index) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    };

    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* Появление блоков, прорисовка линий и иллюстраций ---------------------- */

  var revealables = document.querySelectorAll(
    '[data-reveal], [data-draw], .section-head, .entry, .about__links, .footer__inner'
  );

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    Array.prototype.forEach.call(revealables, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(revealables, function (el) { el.classList.add('is-in'); });
  }

  /* Курсор «скоро» над материалами, которых ещё нет ----------------------- */

  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var soonTargets = document.querySelectorAll('[data-soon]');

  if (soonTargets.length && finePointer.matches) {
    var cursor = document.createElement('div');
    cursor.className = 'soon-cursor t-small';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.textContent = 'скоро';
    document.body.appendChild(cursor);

    var place = function (e) {
      cursor.style.setProperty('--x', e.clientX + 'px');
      cursor.style.setProperty('--y', e.clientY + 'px');
    };

    document.addEventListener('pointermove', function (e) {
      place(e);
      var over = e.target.closest && e.target.closest('[data-soon]');
      cursor.classList.toggle('is-on', !!over);
    }, { passive: true });

    document.addEventListener('pointerleave', function () {
      cursor.classList.remove('is-on');
    });

  }

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Телефон: кнопка «Содержание» открывает оглавление статьи -------------- */

  var tocNav = document.querySelector('[data-toc]');
  var tocBtn = null;

  if (tocNav) {
    tocNav.id = tocNav.id || 'article-toc';
    tocBtn = document.createElement('button');
    tocBtn.type = 'button';
    tocBtn.className = 'toc-btn t-text';
    tocBtn.setAttribute('aria-controls', tocNav.id);
    tocBtn.setAttribute('aria-expanded', 'false');
    tocBtn.innerHTML = 'Содержание <svg aria-hidden="true" focusable="false" viewBox="0 0 12 8" fill="none"><path d="M1 6.5L6 1.5L11 6.5" stroke="currentColor" stroke-width="1.6"/></svg>';
    document.body.appendChild(tocBtn);

    var setToc = function (open) {
      tocNav.classList.toggle('is-open', open);
      tocBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    tocBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      setToc(!tocNav.classList.contains('is-open'));
    });
    tocNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setToc(false);
    });
    document.addEventListener('click', function (e) {
      if (!tocNav.contains(e.target)) setToc(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setToc(false);
    });

    var layout = document.querySelector('.a-layout');
    var showTocBtn = function () {
      var r = layout.getBoundingClientRect();
      var on = r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5;
      tocBtn.classList.toggle('is-shown', on);
      if (!on) setToc(false);
    };
    window.addEventListener('scroll', showTocBtn, { passive: true });
    showTocBtn();
  }

  /* Согласие на cookie: показываем, пока посетитель не нажал «Подтвердить» */

  var cookie = document.querySelector('[data-cookie]');

  if (cookie) {
    var KEY = 'cookie-consent';
    var agreed = false;
    try { agreed = localStorage.getItem(KEY) === '1'; } catch (e) {}
    if (!agreed) {
      cookie.hidden = false;
      cookie.querySelector('[data-cookie-ok]').addEventListener('click', function () {
        try { localStorage.setItem(KEY, '1'); } catch (e) {}
        cookie.hidden = true;
      });
    }
  }

  /* Кнопка «наверх» -------------------------------------------------------- */

  var toTop = document.querySelector('[data-to-top]');

  if (toTop) {
    var showTop = function () {
      toTop.classList.toggle('is-shown', window.scrollY > window.innerHeight * 1.5);
    };
    window.addEventListener('scroll', showTop, { passive: true });
    showTop();
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
    });
  }

  /* Завод на первом экране: овощ по клику летит в резервуар, потом ящик наполняется снова */

  var factory = document.querySelector('[data-factory]');

  if (factory && factory.animate) {
    var tank = factory.querySelector('.tank');
    var tx = parseFloat(factory.getAttribute('data-tank-x'));
    var ty = parseFloat(factory.getAttribute('data-tank-y'));

    var boxOf = function (el) {
      var b = el.closest && el.closest('[data-box]');
      return b ? factory.querySelectorAll('[data-box="' + b.getAttribute('data-box') + '"]') : [];
    };

    /* наводим — подсвечивается весь ящик: корпус и все овощи */
    var hot = [];
    factory.addEventListener('pointerover', function (e) {
      var group = boxOf(e.target);
      if (group[0] && group[0] === hot[0]) return;
      Array.prototype.forEach.call(hot, function (el) { el.classList.remove('is-hot'); });
      hot = group;
      Array.prototype.forEach.call(hot, function (el) { el.classList.add('is-hot'); });
    });
    factory.addEventListener('pointerleave', function () {
      Array.prototype.forEach.call(hot, function (el) { el.classList.remove('is-hot'); });
      hot = [];
    });

    /* клик — в резервуар уходит всё содержимое ящика, по очереди */
    factory.addEventListener('click', function (e) {
      var items = Array.prototype.filter.call(boxOf(e.target), function (el) {
        return el.classList.contains('veg') && !el.classList.contains('is-gone');
      });
      var step = items.length > 20 ? 45 : 90;   /* банок много — летят чаще */
      items.forEach(function (veg, i) {
        veg.classList.add('is-gone');
        setTimeout(function () { fly(veg, i); }, i * step);
      });
    });

    var fly = function (veg, order) {
      var x = parseFloat(veg.getAttribute('data-x'));
      var y = parseFloat(veg.getAttribute('data-y'));
      /* куда летит: банки — в коробку, овощи — в люк резервуара */
      var sink = veg.getAttribute('data-sink');
      var gx = veg.hasAttribute('data-tx') ? parseFloat(veg.getAttribute('data-tx')) : tx;
      var gy = veg.hasAttribute('data-ty') ? parseFloat(veg.getAttribute('data-ty')) : ty;
      var target = sink ? factory.querySelector('.' + sink) : tank;
      var dx = gx - x, dy = gy - y;

      /* в ящике овощ гаснет, а летит его копия: она лежит поверх всех предметов
         и без анимации прорисовки (иначе при вставке линии стираются заново) */
      veg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });

      var refill = function () {
        setTimeout(function () {
          veg.getAnimations().forEach(function (a) { a.cancel(); });
          /* новые поднимаются снизу, из глубины ящика */
          var back = calm.matches
            ? veg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 })
            : veg.animate(
                [{ transform: 'translateY(28px)', opacity: 0 },
                 { transform: 'translateY(16px)', opacity: .6, offset: .35 },
                 { transform: 'translateY(-4px)', opacity: 1, offset: .75 },
                 { transform: 'none', opacity: 1 }],
                { duration: 800, easing: 'cubic-bezier(.22,.8,.24,1)' }
              );
          back.onfinish = function () { veg.classList.remove('is-gone'); };
        }, 1600 + (order || 0) * (sink ? 50 : 120));
      };

      if (calm.matches) { refill(); return; }

      var fly = veg.cloneNode(true);
      fly.classList.remove('veg', 'is-gone');
      fly.classList.add('flyer');
      fly.style.transformOrigin = x + 'px ' + y + 'px';
      factory.appendChild(fly);

      /* дуга: вверх над целью, затем вниз в неё; овощи кувыркаются, банки лишь наклоняются */
      var peak = Math.min(dy, 0) - (sink ? 120 : 130);
      var k = sink ? .2 : 1;
      var rot = function (deg) { return ' rotate(' + deg * k + 'deg)'; };
      var flight = fly.animate([
        { transform: 'translate(0,0) rotate(0) scale(1)', easing: 'cubic-bezier(.3,.6,.5,1)' },
        { transform: 'translate(' + dx * .55 + 'px,' + peak * .8 + 'px)' + rot(-90) + ' scale(.95)', offset: .45, easing: 'cubic-bezier(.4,0,.6,1)' },
        { transform: 'translate(' + dx + 'px,' + (dy - 70) + 'px)' + rot(-200) + ' scale(.75)', offset: .78, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: 'translate(' + dx + 'px,' + (dy + 6) + 'px)' + rot(-230) + ' scale(.25)', opacity: 1, offset: .96 },
        { transform: 'translate(' + dx + 'px,' + (dy + 10) + 'px)' + rot(-230) + ' scale(.15)', opacity: 0 }
      ], { duration: sink ? 1200 : 1500, fill: 'forwards' });

      flight.onfinish = function () {
        fly.remove();
        if (target) {
          target.style.transformOrigin = gx + 'px ' + (gy + (sink ? 80 : 300)) + 'px';
          target.animate(
            [{ transform: 'none' }, { transform: 'scale(1.03, .98)' }, { transform: 'none' }],
            { duration: 450, easing: 'cubic-bezier(.22,.8,.24,1)' }
          );
        }
        refill();
      };
    };
  }

  /* Ссылки-заглушки никуда не ведут */
  Array.prototype.forEach.call(soonTargets, function (el) {
    if (el.tagName === 'A') {
      el.addEventListener('click', function (e) { e.preventDefault(); });
    }
  });
})();
