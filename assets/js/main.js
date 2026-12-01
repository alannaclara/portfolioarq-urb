/* ==========================================================================
   Alanna Clara Machado — Portfólio
   Animações: GSAP + ScrollTrigger + Lenis (scroll suave)
   ========================================================================== */
(function () {
  'use strict';

  var html = document.documentElement;
  var body = document.body;
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* noop */ } },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (e) { /* noop */ } }
  };

  window.__acmReady = true;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  var lenis = null;
  var menuOpen = false;

  /* ------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------ */
  function resolveTarget(target) {
    if (typeof target === 'number') return target;
    if (!target || target === '#' || target === '#topo') return 0;
    try { return document.querySelector(target); } catch (e) { return null; }
  }

  function scrollToTarget(target, immediate, done) {
    var el = resolveTarget(target);
    if (el === null) return;
    if (lenis) {
      lenis.scrollTo(el, { immediate: !!immediate, duration: 1.6, force: true, onComplete: done });
    } else {
      if (el === 0 || typeof el === 'number') window.scrollTo({ top: el, behavior: immediate ? 'auto' : 'smooth' });
      else el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
      if (done) setTimeout(done, immediate ? 0 : 800);
    }
  }

  /* Quebra o texto em palavras com máscara: <span class="w"><span>palavra</span></span> */
  function splitWords(el) {
    if (!el) return [];
    if (!el.dataset.splitDone) {
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (child) {
          if (child.nodeType === 3) {
            var parts = child.textContent.split(/(\s+)/);
            var frag = document.createDocumentFragment();
            parts.forEach(function (p) {
              if (!p) return;
              if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
              var w = document.createElement('span'); w.className = 'w';
              var i = document.createElement('span'); i.textContent = p;
              w.appendChild(i); frag.appendChild(w);
            });
            child.parentNode.replaceChild(frag, child);
          } else if (child.nodeType === 1 && !child.classList.contains('w') && child.tagName !== 'BR') {
            walk(child);
          }
        });
      })(el);
      el.dataset.splitDone = '1';
    }
    return $$('.w > span', el);
  }

  /* ------------------------------------------------------------------
     Módulos que funcionam com ou sem GSAP
     ------------------------------------------------------------------ */
  function initYear() {
    $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
  }

  function initClock() {
    var els = $$('[data-clock]');
    if (!els.length || !window.Intl) return;
    var fmt = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });
    var tick = function () { var t = fmt.format(new Date()); els.forEach(function (e) { e.textContent = t; }); };
    tick(); setInterval(tick, 15000);
  }

  /* E-mail: além de abrir o app de e-mail (mailto), copia o endereço e mostra um aviso.
     Sem app de e-mail configurado, o mailto não faz nada — a cópia garante que funcione. */
  function copyText(text) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; ta.style.top = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }

  /* O estilo do aviso fica aqui no JS para não depender do style.css (que pode estar em cache) */
  var TOAST_CSS =
    '.toast{position:fixed;left:50%;bottom:max(28px,env(safe-area-inset-bottom));z-index:2147483000;' +
    'max-width:calc(100vw - 32px);padding:14px 24px;border-radius:999px;background:#f3f1ec;color:#0c2a2f;' +
    'font:500 13px/1.4 Manrope,system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.03em;' +
    'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:0 24px 48px -20px rgba(0,0,0,.45),0 0 0 1px rgba(12,42,47,.12);' +
    'opacity:0;transform:translate(-50%,16px);pointer-events:none;' +
    'transition:opacity .4s cubic-bezier(.76,0,.24,1),transform .6s cubic-bezier(.16,1,.3,1)}' +
    '.toast.is-visible{opacity:1;transform:translate(-50%,0)}';

  function showToast(msg) {
    if (!document.getElementById('toast-style')) {
      var st = document.createElement('style');
      st.id = 'toast-style';
      st.textContent = TOAST_CSS;
      document.head.appendChild(st);
    }
    var t = $('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.remove('is-visible');
    void t.offsetWidth; // reinicia a transição se clicar de novo
    t.classList.add('is-visible');
    clearTimeout(t._hide);
    t._hide = setTimeout(function () { t.classList.remove('is-visible'); }, 2800);
  }

  function initCopyEmail() {
    $$('a[href^="mailto:"]').forEach(function (a) {
      a.setAttribute('title', 'Clique para copiar o e-mail');
      a.addEventListener('click', function () {
        var email = a.getAttribute('href').replace(/^mailto:/i, '').split('?')[0];
        copyText(email).then(function (ok) {
          showToast(ok ? 'E-mail copiado: ' + email : email);
        });
      });
    });
  }

  function initTopButtons() {
    $$('[data-top]').forEach(function (b) { b.addEventListener('click', function () { scrollToTarget(0); }); });
  }

  function initHeader() {
    var header = $('.header');
    if (!header) return;
    var last = 0;
    var update = function (y) {
      if (menuOpen) return;
      if (y > last + 4 && y > 160) header.classList.add('is-hidden');
      else if (y < last - 4 || y < 160) header.classList.remove('is-hidden');
      last = y;
    };
    if (lenis) lenis.on('scroll', function (l) { update(l.scroll); });
    else window.addEventListener('scroll', function () { update(window.scrollY); }, { passive: true });
  }

  var menuBtn, menuEl;
  function openMenu() {
    menuOpen = true;
    body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.setAttribute('aria-label', 'Fechar menu');
    menuEl.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    if (hasGSAP && !reduceMotion) {
      gsap.fromTo($$('.menu__links a, .menu__foot', menuEl),
        { yPercent: 60, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 1, stagger: 0.07, ease: 'expo.out', delay: 0.3 });
    }
  }
  function closeMenu(keepStopped) {
    if (!menuOpen) return;
    menuOpen = false;
    body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Abrir menu');
    menuEl.setAttribute('aria-hidden', 'true');
    if (lenis && !keepStopped) lenis.start();
  }
  function initMenu() {
    menuBtn = $('.menu-btn');
    menuEl = $('.menu');
    if (!menuBtn || !menuEl) return;
    menuBtn.addEventListener('click', function () { if (menuOpen) closeMenu(); else openMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) closeMenu(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 900 && menuOpen) closeMenu(); });
  }

  /* Visualizador de imagens com zoom (plantas, cortes e renders) */
  function initLightbox() {
    var lb = $('.lightbox');
    var items = $$('[data-lightbox]');
    if (!lb || !items.length) return;
    var img = $('.lightbox__img', lb);
    var stage = $('.lightbox__stage', lb);
    var cap = $('.lightbox__caption', lb);
    var count = $('.lightbox__count', lb);
    var closeBtn = $('.lightbox__close', lb);
    var group = [], idx = 0, lastFocus = null;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };

    function unzoom() { lb.classList.remove('is-zoomed'); img.style.width = ''; img.style.marginTop = ''; }
    function show() {
      var el = group[idx];
      var src = $('img', el);
      unzoom();
      img.src = src.currentSrc || src.src;
      img.alt = src.alt || '';
      cap.textContent = el.dataset.caption || '';
      count.textContent = pad(idx + 1) + ' / ' + pad(group.length);
      lb.classList.toggle('is-single', group.length < 2);
    }
    function open(el) {
      group = items.filter(function (i) { return i.dataset.lightbox === el.dataset.lightbox; });
      idx = group.indexOf(el);
      show();
      lastFocus = document.activeElement;
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      if (lenis) lenis.stop();
      html.style.overflow = 'hidden';
      closeBtn.focus({ preventScroll: true });
    }
    function close() {
      lb.classList.remove('is-open');
      unzoom();
      lb.setAttribute('aria-hidden', 'true');
      if (lenis) lenis.start();
      html.style.overflow = '';
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }
    function go(d) { idx = (idx + d + group.length) % group.length; show(); }

    items.forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); open(el); });
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(el); }
      });
    });
    closeBtn.addEventListener('click', close);
    $('[data-lb-prev]', lb).addEventListener('click', function () { go(-1); });
    $('[data-lb-next]', lb).addEventListener('click', function () { go(1); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
    });

    img.addEventListener('click', function (e) {
      e.stopPropagation();
      if (lb.classList.contains('is-zoomed')) { unzoom(); return; }
      var r = img.getBoundingClientRect();
      var rx = (e.clientX - r.left) / r.width;
      var ry = (e.clientY - r.top) / r.height;
      var target = Math.max(img.naturalWidth || 0, r.width * 2.4);
      lb.classList.add('is-zoomed');
      img.style.width = Math.round(target) + 'px';
      requestAnimationFrame(function () {
        var gap = stage.clientHeight - img.offsetHeight;
        img.style.marginTop = gap > 0 ? (gap / 2) + 'px' : '';
        stage.scrollLeft = rx * img.offsetWidth - stage.clientWidth / 2;
        stage.scrollTop = ry * img.offsetHeight - stage.clientHeight / 2;
      });
    });
    stage.addEventListener('click', function (e) {
      if (e.target === stage && !lb.classList.contains('is-zoomed')) close();
    });
    if (!isTouch) {
      stage.addEventListener('mousemove', function (e) {
        if (!lb.classList.contains('is-zoomed')) return;
        var r = stage.getBoundingClientRect();
        stage.scrollLeft = ((e.clientX - r.left) / r.width) * (stage.scrollWidth - stage.clientWidth);
        stage.scrollTop = ((e.clientY - r.top) / r.height) * (stage.scrollHeight - stage.clientHeight);
      });
    }
  }

  /* ------------------------------------------------------------------
     Sem GSAP (CDN indisponível): site funciona sem animações
     ------------------------------------------------------------------ */
  if (!hasGSAP) {
    html.classList.remove('show-loader', 'is-entering');
    store.set('acm-visited', '1'); store.del('acm-nav'); store.del('acm-label');
    initYear(); initClock(); initMenu(); initLightbox(); initHeader(); initTopButtons(); initCopyEmail();
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (a && a.getAttribute('href').length > 1) closeMenu();
    });
    return;
  }

  /* ------------------------------------------------------------------
     GSAP + Lenis
     ------------------------------------------------------------------ */
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });

  if (!reduceMotion && window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.2,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  window.scrollTo(0, 0);

  /* ---------- Transições entre páginas ---------- */
  var transition = $('.transition');
  var panel = $('.transition__panel');
  var tLabel = $('.transition__label');

  function leaveTo(href, label) {
    store.set('acm-nav', '1');
    if (label) store.set('acm-label', label); else store.del('acm-label');
    if (reduceMotion || !panel) { window.location.href = href; return; }
    transition.classList.add('is-active');
    tLabel.textContent = label || '';
    if (lenis) lenis.stop();
    var tl = gsap.timeline({ onComplete: function () { window.location.href = href; } });
    tl.fromTo(panel, { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, duration: 0.9, ease: 'expo.inOut' });
    if (label) tl.fromTo(tLabel, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.45, ease: 'power2.out' }, '-=0.3');
  }

  function runEnter() {
    return new Promise(function (resolve) {
      var lbl = store.get('acm-label') || '';
      store.del('acm-nav'); store.del('acm-label');
      if (!html.classList.contains('is-entering') || !panel || reduceMotion) {
        html.classList.remove('is-entering');
        resolve(); return;
      }
      tLabel.textContent = lbl;
      gsap.set(panel, { y: 0, yPercent: 0 });
      gsap.set(tLabel, { autoAlpha: lbl ? 1 : 0 });
      html.classList.remove('is-entering');
      var tl = gsap.timeline({ onComplete: function () { gsap.set(panel, { clearProps: 'transform' }); } });
      if (lbl) tl.to(tLabel, { autoAlpha: 0, duration: 0.5, ease: 'power2.out' }, 0.2);
      tl.to(panel, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, lbl ? 0.4 : 0.05);
      tl.add(resolve, lbl ? 0.85 : 0.5);
    });
  }

  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    transition.classList.remove('is-active');
    gsap.set(panel, { y: 0, yPercent: 101 });
    gsap.set(tLabel, { autoAlpha: 0 });
    store.del('acm-nav'); store.del('acm-label');
    if (lenis) lenis.start();
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download')) return;
    var raw = a.getAttribute('href');
    if (/^(mailto:|tel:|javascript:)/i.test(raw)) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.protocol !== location.protocol || url.host !== location.host) return;

    var samePage = url.pathname === location.pathname && url.search === location.search;
    if (samePage) {
      e.preventDefault();
      closeMenu();
      scrollToTarget(url.hash || 0);
      return;
    }
    e.preventDefault();
    closeMenu(true);
    leaveTo(url.href, a.dataset.label || '');
  });

  /* ---------- Loader (primeira visita na página inicial) ---------- */
  function runLoader() {
    return new Promise(function (resolve) {
      var loader = $('.loader');
      if (!loader || !html.classList.contains('show-loader')) { resolve(); return; }
      if (reduceMotion) { html.classList.remove('show-loader'); store.set('acm-visited', '1'); resolve(); return; }

      var countEl = $('[data-loader-count]', loader);
      var bar = $('.loader__bar', loader);
      var words = splitWords($('[data-loader-name]', loader));
      var state = { v: 0 };
      var render = function () {
        countEl.textContent = Math.round(state.v);
        bar.style.transform = 'scaleX(' + (state.v / 100) + ')';
      };
      gsap.set(words, { yPercent: 115 });
      gsap.set($$('.loader__top, .loader__bottom .eyebrow', loader), { autoAlpha: 0 });

      var intro = gsap.timeline();
      intro.to(words, { yPercent: 0, duration: 1.3, stagger: 0.09, ease: 'expo.out' }, 0.15)
        .to($$('.loader__top, .loader__bottom .eyebrow', loader), { autoAlpha: 1, duration: 0.8 }, 0.2)
        .to(state, { v: 82, duration: 1.8, ease: 'power2.inOut', onUpdate: render }, 0);

      var loaded = new Promise(function (r) {
        if (document.readyState === 'complete') r();
        else window.addEventListener('load', r, { once: true });
        setTimeout(r, 3500);
      });
      var introDone = new Promise(function (r) { intro.eventCallback('onComplete', r); });

      Promise.all([loaded, introDone]).then(function () {
        var out = gsap.timeline({
          onComplete: function () {
            html.classList.remove('show-loader');
            gsap.set(loader, { clearProps: 'all' });
            store.set('acm-visited', '1');
          }
        });
        out.to(state, { v: 100, duration: 0.6, ease: 'power2.out', onUpdate: render })
          .to(words, { yPercent: -115, duration: 0.8, stagger: 0.05, ease: 'expo.in' }, '+=0.1')
          .to($$('.loader__top, .loader__bottom', loader), { autoAlpha: 0, duration: 0.4 }, '<')
          .to(loader, { yPercent: -100, duration: 1.15, ease: 'expo.inOut' }, '-=0.25')
          .add(resolve, '-=0.65');
      });
    });
  }

  /* ---------- Estados iniciais da abertura ---------- */
  var header = $('.header');
  var introLines = $$('.hero__title .line > span:not([data-hero-fade]), .p-hero__title .line > span');
  var introFades = $$('[data-hero-fade]');
  var pHeroImg = $('.p-hero__media img');

  if (!reduceMotion) {
    gsap.set(introLines, { yPercent: 115 });
    gsap.set(introFades, { autoAlpha: 0, y: 24 });
    if (pHeroImg) gsap.set(pHeroImg, { scale: 1.22 });
    if (header) gsap.set(header, { autoAlpha: 0 });
  }

  function playIntro() {
    if (reduceMotion) return;
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    if (pHeroImg) tl.to(pHeroImg, { scale: 1, duration: 2.6 }, 0);
    tl.to(introLines, { yPercent: 0, duration: 1.5, stagger: 0.12 }, 0.05)
      .to(introFades, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.07 }, 0.35);
    if (header) tl.to(header, { autoAlpha: 1, duration: 1 }, 0.3);
  }

  /* ---------- Cursor personalizado ---------- */
  function initCursor() {
    if (isTouch) return;
    var cursor = $('.cursor');
    if (!cursor) return;
    var text = $('.cursor__text', cursor);
    var xTo = gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'power3' });
    var yTo = gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'power3' });
    var first = true;
    window.addEventListener('mousemove', function (e) {
      if (first) { gsap.set(cursor, { x: e.clientX, y: e.clientY }); first = false; }
      xTo(e.clientX); yTo(e.clientY);
      cursor.classList.add('is-visible');
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { cursor.classList.remove('is-visible'); });
    document.addEventListener('mouseover', function (e) {
      var lab = e.target.closest('[data-cursor]');
      if (lab) {
        text.textContent = lab.dataset.cursor;
        cursor.classList.add('is-label');
        cursor.classList.remove('is-link');
        return;
      }
      cursor.classList.remove('is-label');
      cursor.classList.toggle('is-link', !!e.target.closest('a, button, [role="button"]'));
    });
  }

  /* ---------- Botões magnéticos ---------- */
  function initMagnetic() {
    if (isTouch || reduceMotion) return;
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.6, ease: 'power3.out' });
      });
      el.addEventListener('mouseleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)' });
      });
    });
  }

  /* ---------- Hero: parallax no scroll ---------- */
  function initHeroScroll() {
    var title = $('.hero__title');
    if (title) {
      gsap.to(title, { yPercent: -16, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }
    var ph = $('.p-hero');
    if (ph) {
      gsap.to($('.p-hero__media', ph), { yPercent: 18, ease: 'none', scrollTrigger: { trigger: ph, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to($$('.p-hero__content, .p-hero__top', ph), { autoAlpha: 0, y: -50, ease: 'none', scrollTrigger: { trigger: ph, start: 'top top', end: '75% top', scrub: true } });
    }
  }

  /* ---------- Showcase: imagem expande até tela cheia ---------- */
  function initShowcase() {
    var sc = $('.showcase');
    if (!sc) return;
    var frame = $('.showcase__frame', sc);
    var img = $('img', frame);
    var cap = $('.showcase__caption', sc);
    var mm = gsap.matchMedia();
    mm.add({ mobile: '(max-width: 900px)', desktop: '(min-width: 901px)' }, function (ctx) {
      var start = ctx.conditions.mobile ? 'inset(20% 8% 20% 8%)' : 'inset(14% 30% 14% 30%)';
      var tl = gsap.timeline({
        scrollTrigger: { trigger: sc, start: 'top top', end: '+=130%', pin: true, scrub: 1, anticipatePin: 1 }
      });
      tl.fromTo(frame, { clipPath: start }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', duration: 1 }, 0)
        .fromTo(img, { scale: 1.3 }, { scale: 1, ease: 'power2.inOut', duration: 1 }, 0)
        .fromTo(cap, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 0.75);
    });
  }

  /* ---------- Galeria horizontal (desktop) ---------- */
  function initHScroll() {
    var secs = $$('.hscroll');
    if (!secs.length) return;
    var mm = gsap.matchMedia();
    mm.add('(min-width: 901px)', function () {
      secs.forEach(function (sec) {
        var track = $('.hscroll__track', sec);
        var bar = $('.hscroll__progress span', sec);
        sec.classList.add('is-pinned');
        var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
        var tween = gsap.to(track, {
          x: function () { return -dist(); },
          ease: 'none',
          scrollTrigger: {
            trigger: sec, start: 'top top', end: function () { return '+=' + dist(); },
            pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
            onUpdate: function (s) { if (bar) bar.style.transform = 'scaleX(' + s.progress + ')'; }
          }
        });
        $$('.hscroll__item .media img', sec).forEach(function (im) {
          gsap.fromTo(im, { xPercent: -6 }, {
            xPercent: 6, ease: 'none',
            scrollTrigger: { trigger: im.closest('.hscroll__item'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true }
          });
        });
      });
      return function () { secs.forEach(function (sec) { sec.classList.remove('is-pinned'); }); };
    });
  }

  /* ---------- Revelações no scroll ---------- */
  function initReveals() {
    // Títulos palavra por palavra
    $$('[data-split]').forEach(function (el) {
      var words = splitWords(el);
      gsap.set(words, { yPercent: 115 });
      ScrollTrigger.create({
        trigger: el, start: 'top 88%', once: true,
        onEnter: function () { gsap.to(words, { yPercent: 0, duration: 1.3, stagger: 0.06, ease: 'expo.out' }); }
      });
    });

    // Fade-up em lote
    $$('[data-fade]').forEach(function (el) {
      gsap.set(el, { autoAlpha: 0, y: 40 });
      ScrollTrigger.create({
        trigger: el, start: 'top 92%', once: true,
        onEnter: function () { gsap.to(el, { autoAlpha: 1, y: 0, duration: 1.2, ease: 'expo.out', overwrite: true }); }
      });
    });

    // Grupos com entrada escalonada
    $$('[data-stagger]').forEach(function (group) {
      var kids = Array.prototype.slice.call(group.children);
      gsap.set(kids, { autoAlpha: 0, y: 40 });
      var meters = $$('.skill__meter span.on', group);
      if (meters.length) gsap.set(meters, { '--fill': 0 });
      ScrollTrigger.create({
        trigger: group, start: 'top 85%', once: true,
        onEnter: function () {
          gsap.to(kids, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.07, ease: 'expo.out' });
          if (meters.length) gsap.to(meters, { '--fill': 1, duration: 0.9, stagger: 0.06, ease: 'power3.out', delay: 0.4 });
        }
      });
    });

    // Imagens com cortina (clip-path)
    $$('[data-clip]').forEach(function (el) {
      var inner = $('.media__inner', el) || $('img', el);
      gsap.set(el, { clipPath: 'inset(100% 0% 0% 0%)' });
      ScrollTrigger.create({
        trigger: el, start: 'top 90%', once: true,
        onEnter: function () {
          gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' });
          if (inner) gsap.fromTo(inner, { scale: 1.25 }, { scale: 1, duration: 2.2, ease: 'expo.out' });
        }
      });
    });

    // Parallax
    $$('[data-parallax]').forEach(function (el) {
      var amt = parseFloat(el.dataset.parallax) || 7;
      var trig = el.closest('.media') || el.parentElement;
      gsap.fromTo(el, { yPercent: -amt }, {
        yPercent: amt, ease: 'none',
        scrollTrigger: { trigger: trig, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    // Texto que "acende" palavra por palavra
    $$('[data-scrub]').forEach(function (el) {
      splitWords(el);
      gsap.fromTo($$('.w', el), { opacity: 0.12 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 50%', scrub: true }
      });
    });

    // Contadores
    $$('[data-count]').forEach(function (el) {
      var end = parseInt(el.dataset.count, 10) || 0;
      var o = { v: 0 };
      el.textContent = '00';
      ScrollTrigger.create({
        trigger: el, start: 'top 92%', once: true,
        onEnter: function () {
          gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', onUpdate: function () { el.textContent = (o.v < 9.5 ? '0' : '') + Math.round(o.v); } });
        }
      });
    });

    // Próximo projeto
    $$('.next').forEach(function (n) {
      var m = $('.next__media', n);
      gsap.fromTo(m, { clipPath: 'inset(10% 6% 10% 6%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
        scrollTrigger: { trigger: n, start: 'top bottom', end: 'top 15%', scrub: true }
      });
      var words = splitWords($('.next__title', n));
      gsap.set(words, { yPercent: 115 });
      ScrollTrigger.create({
        trigger: n, start: 'top 60%', once: true,
        onEnter: function () { gsap.to(words, { yPercent: 0, duration: 1.4, stagger: 0.08, ease: 'expo.out' }); }
      });
    });
  }

  /* ---------- Faixa de texto infinita (reage à velocidade do scroll) ---------- */
  function initMarquee() {
    $$('.marquee').forEach(function (m) {
      var track = $('.marquee__track', m);
      track.innerHTML += track.innerHTML;
      var tween = gsap.to(track, { xPercent: -50, ease: 'none', duration: 28, repeat: -1 });
      tween.totalTime(tween.duration() * 500);
      var boost = 0, dir = 1;
      ScrollTrigger.create({
        trigger: m, start: 'top bottom', end: 'bottom top',
        onUpdate: function (self) {
          dir = self.direction;
          boost = Math.min(Math.abs(self.getVelocity()) / 220, 7);
        }
      });
      gsap.ticker.add(function () {
        boost *= 0.92;
        tween.timeScale(dir * (1 + boost));
      });
    });
  }

  /* Revela elementos que ficaram acima da tela (ex.: ao abrir com #âncora) */
  function revealPassed() {
    var vh = window.innerHeight;
    $$('[data-fade], [data-stagger] > *').forEach(function (el) {
      if (el.getBoundingClientRect().top < vh && gsap.getProperty(el, 'opacity') < 1) {
        gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out' });
      }
    });
    $$('[data-split]').forEach(function (el) {
      if (el.getBoundingClientRect().top < vh) gsap.to($$('.w > span', el), { yPercent: 0, duration: 1, ease: 'expo.out' });
    });
    $$('[data-clip]').forEach(function (el) {
      if (el.getBoundingClientRect().top < vh) gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut' });
    });
  }

  /* ------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------ */
  initYear();
  initClock();
  initMenu();
  initLightbox();
  initHeader();
  initTopButtons();
  initCopyEmail();
  initCursor();
  initMagnetic();

  if (!reduceMotion) {
    // seções fixadas primeiro (ordem importa para o cálculo do ScrollTrigger)
    initHeroScroll();
    initShowcase();
    initHScroll();
    initReveals();
    initMarquee();
    ScrollTrigger.sort();
  } else {
    $$('[data-count]').forEach(function (el) { el.textContent = (el.dataset.count < 10 ? '0' : '') + el.dataset.count; });
  }

  var hash = location.hash && location.hash.length > 1 ? location.hash : null;
  var usedLoader = html.classList.contains('show-loader');

  function afterIntro() {
    if (lenis) lenis.start();
    playIntro();
  }

  // Lenis precisa recalcular a altura da página depois que as seções fixadas (pin) foram criadas,
  // senão links com #âncora perto do fim da página param antes do lugar certo.
  function syncScroll() {
    ScrollTrigger.refresh();
    if (lenis && lenis.resize) lenis.resize();
  }

  syncScroll();
  if (hash) {
    scrollToTarget(hash, true);
    setTimeout(revealPassed, 60);
  }

  (usedLoader ? runLoader() : runEnter()).then(afterIntro);

  window.addEventListener('load', function () {
    syncScroll();
    if (hash) { scrollToTarget(hash, true); setTimeout(revealPassed, 60); }
  });
  if (lenis) ScrollTrigger.addEventListener('refresh', function () { lenis.resize(); });
})();
