/* ==========================================================================
   PLANTRESTAURANT — Interaction Layer
   Vanilla ES6. No build step. Every control below changes real state.
   ========================================================================== */
(function () {
  'use strict';

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  };
  const on = (node, ev, fn, opts) => node && node.addEventListener(ev, fn, opts);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasST   = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = typeof window.Lenis !== 'undefined';
  const hasSplit = typeof window.SplitType !== 'undefined';

  /* hoisted so nav, modals and curtain wipes can all reach the drawer */
  let closeDrawer = function () {};
  let openDrawer = function () {};

  /* ------------------------------------------------------------ storage */
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem('plt:' + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('plt:' + key, JSON.stringify(value)); } catch (e) { /* private mode */ }
    }
  };

  /* ------------------------------------------------------------ currency */
  const fmt = {
    IDR(amount) {
      const v = Math.round(amount);
      if (v >= 1000) {
        const k = v / 1000;
        return 'IDR ' + (Number.isInteger(k) ? k : k.toFixed(1)) + 'K';
      }
      return 'IDR ' + v.toLocaleString('en-US');
    },
    USD(amount) {
      return 'USD ' + Math.round(amount).toLocaleString('en-US');
    },
    IDRfull(amount) { return 'IDR ' + Math.round(amount).toLocaleString('en-US'); },
    USDfull(amount) { return 'USD ' + Math.round(amount).toLocaleString('en-US'); }
  };

  /* ------------------------------------------------------------- app state */
  const state = {
    currency: store.get('currency', 'IDR'),
    category: 'appetizers',
    filter: 'all',
    dishId: 1,
    qty: 1,
    order: store.get('order', []),           // [{ id, qty }]
    date: null,                              // 'YYYY-MM-DD'
    time: 'dusk',
    guests: 2,
    zone: 'banyan',
    pairing: 'none',
    dietary: [],
    guest: { name: '', email: '', phone: '' },
    step: 1,
    passRef: null
  };

  const INITIAL_ORDER = JSON.stringify(state.order);

  const priceOf = (dish) => (state.currency === 'IDR' ? fmt.IDR(dish.idr) : fmt.USD(dish.usd));
  const priceFull = (dish) => (state.currency === 'IDR' ? fmt.IDRfull(dish.idr) : fmt.USDfull(dish.usd));
  const altPrice = (dish) => (state.currency === 'IDR' ? fmt.USD(dish.usd) : fmt.IDR(dish.idr));
  const money = (idr, usd) => (state.currency === 'IDR' ? fmt.IDRfull(idr) : fmt.USDfull(usd));
  const moneyShort = (idr, usd) => (state.currency === 'IDR' ? fmt.IDR(idr) : fmt.USD(usd));

  const dishById = (id) => MENU.find((d) => d.id === Number(id));
  const categoryById = (id) => CATEGORIES.find((c) => c.id === id);
  const zoneById = (id) => ZONES.find((z) => z.id === id);
  const seatingById = (id) => SEATINGS.find((s) => s.id === id);
  const pairingById = (id) => SITE.pairing.find((p) => p.id === id);

  /* ==================================================================== */
  /*  PRELOADER                                                           */
  /* ==================================================================== */

  function initPreloader(onDone) {
    const pre = $('#preloader');
    const count = $('#preCount');
    const bar = $('#preBar');
    if (!pre) { onDone(); return; }

    document.body.classList.add('is-locked');

    let value = 0;
    let raf = null;
    const started = performance.now();
    const MIN = reduced ? 200 : 1500;

    function settle() {
      if (hasGSAP && !reduced) {
        gsap.to(pre, {
          yPercent: -100,
          duration: 1.05,
          ease: 'expo.inOut',
          onComplete: () => {
            pre.style.display = 'none';
            document.body.classList.remove('is-locked');
            revealHero();
            onDone();
          }
        });
      } else {
        pre.style.display = 'none';
        document.body.classList.remove('is-locked');
        revealHero();
        onDone();
      }
    }

    function tick(now) {
      const t = Math.min(1, (now - started) / MIN);
      const eased = t < 0.85 ? t * 1.06 : 0.9 + (t - 0.85) * 0.66;
      value = Math.min(100, Math.round(Math.min(1, eased) * 100));
      count.textContent = String(value).padStart(2, '0');
      bar.style.width = value + '%';
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        count.textContent = '100';
        bar.style.width = '100%';
        setTimeout(settle, reduced ? 0 : 260);
      }
    }
    requestAnimationFrame(tick);

    // fail-safe: never trap the visitor behind the curtain
    setTimeout(() => {
      if (pre.style.display !== 'none') {
        if (raf) cancelAnimationFrame(raf);
        pre.style.display = 'none';
        document.body.classList.remove('is-locked');
        revealHero();
        onDone();
      }
    }, 6000);
  }

  function revealHero() {
    const head = $('#heroHead');
    const lede = $('.hero__lede');
    const actions = $('.hero__actions');
    const facts = $('.hero__facts');
    const eyebrow = $('.hero__copy .eyebrow');
    const fig = $('.hero__figure');

    if (!hasGSAP || reduced) {
      return;
    }

    if (head && hasSplit) {
      const split = new SplitType(head, { types: 'lines', lineClass: 'split-line' });
      $$('.split-line', head).forEach((line) => {
        const mask = el('span', 'line-mask');
        line.parentNode.insertBefore(mask, line);
        mask.appendChild(line);
      });
      gsap.set('.split-line', { yPercent: 108 });
      gsap.to('.split-line', {
        yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: 0.09, delay: 0.06
      });
    } else if (head) {
      gsap.from(head.children, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09 });
    }

    gsap.from([eyebrow, lede, actions, facts].filter(Boolean), {
      y: 26, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.09, delay: 0.28
    });
    if (fig) gsap.from(fig, { opacity: 0, y: 40, duration: 1.4, ease: 'expo.out', delay: 0.16 });
  }

  /* ==================================================================== */
  /*  SMOOTH SCROLL + CURTAIN WIPE                                        */
  /* ==================================================================== */

  let lenis = null;

  function initScroll() {
    if (hasLenis && !reduced) {
      lenis = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.6
      });

      if (hasGSAP) {
        gsap.ticker.add((time) => lenis.raf(time * 1000));
        gsap.ticker.lagSmoothing(0);
      } else {
        const loop = (time) => { lenis.raf(time); requestAnimationFrame(loop); };
        requestAnimationFrame(loop);
      }

      if (hasST) {
        lenis.on('scroll', ScrollTrigger.update);
        ScrollTrigger.scrollerProxy(document.body, {
          scrollTop(value) {
            return arguments.length ? lenis.scrollTo(value, { immediate: true }) : lenis.scroll;
          }
        });
      }
    }

    if (hasST) {
      gsap.registerPlugin(ScrollTrigger);
    }
  }

  function scrollToTarget(target) {
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 84;
    const node = typeof target === 'string' ? $(target) : target;
    if (!node) return;
    const y = node.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - navH - 8;

    if (lenis) {
      lenis.scrollTo(Math.max(0, y), { duration: 1.3 });
    } else {
      window.scrollTo({ top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth' });
    }
  }

  function curtainWipe(target) {
    const wipe = $('#wipe');
    if (!wipe) return;
    closeDrawer();

    if (!hasGSAP || reduced) {
      scrollToTarget(target);
      return;
    }

    const [a, b] = wipe.children;
    const scrollDelay = 0.25;

    gsap.killTweensOf([a, b]);
    gsap.set(wipe, { visibility: 'visible' });
    gsap.set(a, { scaleY: 0, transformOrigin: 'bottom' });
    gsap.set(b, { scaleY: 0, transformOrigin: 'top' });

    const tl = gsap.timeline({
      onComplete: () => gsap.set(wipe, { visibility: 'hidden' })
    });

    tl.to(a, { scaleY: 1, duration: 0.24, ease: 'power3.inOut' }, 0)
      .to(b, { scaleY: 1, duration: 0.24, ease: 'power3.inOut' }, 0.07)
      .add(() => {
        if (lenis) {
          lenis.scrollTo(target, { immediate: true, offset: -(parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 84) });
        } else {
          const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 84;
          const node = typeof target === 'string' ? $(target) : target;
          if (node) {
            const y = node.getBoundingClientRect().top + window.pageYOffset - navH - 8;
            window.scrollTo(0, Math.max(0, y));
          }
        }
        if (hasST) ScrollTrigger.refresh();
      }, scrollDelay)
      .to(a, { scaleY: 0, transformOrigin: 'top', duration: 0.3, ease: 'power3.inOut' }, scrollDelay + 0.1)
      .to(b, { scaleY: 0, transformOrigin: 'bottom', duration: 0.3, ease: 'power3.inOut' }, scrollDelay + 0.16);
  }

  function initNav() {
    const nav = $('#nav');
    const burger = $('#burger');
    const drawer = $('#drawer');

    function setNavState() {
      const y = window.pageYOffset || document.documentElement.scrollTop;
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 84;
      nav.classList.toggle('is-stuck', y > 40);

      // probe the section sitting just beneath the fixed bar
      const probe = document.elementFromPoint(12, navH + 8);
      let node = probe;
      let light = false;
      while (node && node !== document.body) {
        if (node.classList && node.classList.contains('section--paper')) { light = true; break; }
        if (node.classList && (node.classList.contains('section--obsidian') ||
            node.classList.contains('hero') || node.classList.contains('footer'))) { light = false; break; }
        node = node.parentElement;
      }
      nav.classList.toggle('is-light', light && y > navH);
    }

    window.addEventListener('scroll', setNavState, { passive: true });
    setNavState();

    openDrawer = function () {
      if (!drawer) return;
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      burger.setAttribute('aria-expanded', 'true');
      burger.setAttribute('aria-label', 'Close menu');
      if (lenis) lenis.stop();
    };
    closeDrawer = function () {
      if (!drawer) return;
      if (!drawer.classList.contains('is-open')) return;
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      if (burger) {
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-label', 'Open menu');
      }
      if (lenis) lenis.start();
    };
    on(burger, 'click', () => {
      if (burger.getAttribute('aria-expanded') === 'true') closeDrawer(); else openDrawer();
    });

    // nav link activation
    $$('[data-scroll]').forEach((link) => {
      on(link, 'click', (e) => {
        const href = link.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        e.preventDefault();
        const target = href === '#top' ? '#hero' : href;
        curtainWipe(target);
        history.replaceState(null, '', href);
      });
    });

    // active section highlight
    if ('IntersectionObserver' in window) {
      const sections = ['menu', 'sanctuary', 'philosophy', 'private', 'reserve']
        .map((id) => document.getElementById(id))
        .filter(Boolean);
      const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          $$('.nav__links a').forEach((a) => {
            a.classList.toggle('is-current', a.getAttribute('href') === '#' + entry.target.id);
          });
        });
      }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
      sections.forEach((s) => io.observe(s));
    }
  }

  /* ==================================================================== */
  /*  CURRENCY                                                            */
  /* ==================================================================== */

  function initCurrency() {
    $$('[data-currency]').forEach((btn) => {
      on(btn, 'click', () => {
        const next = btn.getAttribute('data-currency');
        if (next === state.currency) return;
        state.currency = next;
        store.set('currency', next);
        $$('[data-currency]').forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-currency') === next));
        renderMenuList();
        paintShowcase();
        renderLedger();
        renderReview();
        if (state.passRef) paintPass();
        toast('Prices shown in ' + next);
      });
    });
    $$('[data-currency]').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-currency') === state.currency);
    });
  }

  /* ==================================================================== */
  /*  MENU — TABS, FILTERS, LIST, SHOWCASE                                */
  /* ==================================================================== */

  function categoryDishes() {
    return MENU.filter((d) => d.category === state.category);
  }

  function matchesFilter(dish) {
    if (state.filter === 'all') return true;
    if (state.filter === 'light') return dish.kcal < 450;
    return dish.tags.indexOf(state.filter) > -1;
  }

  function renderTabs() {
    const host = $('#tabs');
    host.innerHTML = '';
    CATEGORIES.forEach((cat) => {
      const b = el('button', '');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(cat.id === state.category));
      b.innerHTML = '<b>' + cat.index + '</b><span>' + cat.label + '</span>';
      if (cat.id === state.category) b.classList.add('is-active');
      on(b, 'click', () => {
        if (state.category === cat.id) return;
        state.category = cat.id;
        state.filter = 'all';
        const first = MENU.find((d) => d.category === cat.id);
        state.dishId = first ? first.id : null;
        state.qty = 1;
        renderTabs();
        renderFilters();
        animatePageTurn(() => renderMenuList());
        paintShowcase();
        syncFilterButtons();
      });
      host.appendChild(b);
    });
  }

  function renderFilters() {
    const host = $('#filters');
    host.innerHTML = '';
    FILTERS.forEach((f) => {
      const b = el('button', '');
      b.type = 'button';
      b.textContent = f.label;
      if (f.id === state.filter) b.classList.add('is-active');
      b.setAttribute('data-filter', f.id);
      on(b, 'click', () => {
        state.filter = f.id;
        syncFilterButtons();
        animatePageTurn(() => renderMenuList());
      });
      host.appendChild(b);
    });
  }

  function syncFilterButtons() {
    $$('#filters button').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-filter') === state.filter);
    });
  }

  function animatePageTurn(swap) {
    const list = $('#menuList');
    if (!hasGSAP || reduced) { swap(); return; }
    gsap.killTweensOf(list);
    gsap.to(list, {
      opacity: 0, x: -14, duration: 0.22, ease: 'power2.in',
      onComplete: () => {
        swap();
        gsap.fromTo(list, { opacity: 0, x: 18 }, { opacity: 1, x: 0, duration: 0.42, ease: 'power3.out' });
      }
    });
  }

  function renderMenuList() {
    const host = $('#menuList');
    const empty = $('#menuEmpty');
    const cat = categoryById(state.category);
    const dishes = categoryDishes();
    const visible = dishes.filter(matchesFilter);

    $('#chapterIndex').textContent = cat.index;
    $('#chapterName').textContent = cat.label;
    $('#chapterNote').textContent = cat.note;

    host.innerHTML = '';

    if (!visible.length) {
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    visible.forEach((dish, i) => {
      const row = el('div', 'dish');
      row.setAttribute('data-dish', dish.id);
      if (dish.id === state.dishId) row.classList.add('is-active');

      const tagsHtml = []
        .concat(dish.tags.map((t) => '<span class="' + (t === 'SIGNATURE' ? 'is-sig' : '') + '">' + t + '</span>'))
        .concat(['<span>' + dish.micro + '</span>', '<span>' + dish.kcal + ' kcal</span>'])
        .join('');

      row.innerHTML =
        '<button class="dish__main" type="button" role="tab" aria-selected="' + (dish.id === state.dishId) + '">' +
          '<span class="dish__index">' + String(dish.id).padStart(2, '0') + '</span>' +
          '<span class="dish__body">' +
            '<span class="dish__title">' + dish.title + '</span>' +
            '<span class="dish__desc">' + dish.desc + '</span>' +
          '</span>' +
          '<span class="dish__side">' +
            '<span class="dish__price">' + priceOf(dish) + '</span>' +
            '<span class="dish__tags">' + tagsHtml + '</span>' +
          '</span>' +
        '</button>' +
        '<div class="dish__drawer">' +
          '<div class="dish__drawer-inner">' +
            '<img src="' + dish.img + '" alt="' + dish.title + '" loading="lazy" />' +
            '<dl>' +
              '<div><dt>Calories</dt><dd>' + dish.kcal + ' kcal</dd></div>' +
              '<div><dt>Macros</dt><dd>P ' + dish.macros.protein + ' · C ' + dish.macros.carbs + ' · F ' + dish.macros.fat + '</dd></div>' +
              '<div><dt>Allergens</dt><dd>' + (dish.allergens.length ? dish.allergens.join(', ') : 'None') + '</dd></div>' +
              '<div><dt>Price</dt><dd>' + priceFull(dish) + '</dd></div>' +
            '</dl>' +
            '<button class="btn btn--solid btn--wide" type="button" data-add="' + dish.id + '">Add to Evening Order</button>' +
          '</div>' +
        '</div>';

      const main = $('.dish__main', row);
      on(main, 'click', () => selectDish(dish.id));

      const mobileAdd = $('[data-add]', row);
      on(mobileAdd, 'click', (e) => {
        e.stopPropagation();
        addToOrder(dish.id, 1);
      });

      host.appendChild(row);
    });

    if (hasST) {
      // staggered row reveal, once only so nothing can stay hidden
      ScrollTrigger.batch($$('.dish', host), {
        start: 'top 96%',
        once: true,
        onEnter: (batch) => gsap.from(batch, {
          opacity: 0, y: 22, duration: 0.6, ease: 'power3.out', stagger: 0.05
        })
      });
    }
  }

  function selectDish(id) {
    if (state.dishId === id) {
      // second tap on mobile collapses the inline drawer
      const active = $('.dish.is-active');
      if (active && window.innerWidth <= 640) {
        active.classList.remove('is-active');
        state.dishId = null;
        syncDishActive();
        return;
      }
    }
    state.dishId = id;
    state.qty = 1;
    syncDishActive();
    paintShowcase();
  }

  function syncDishActive() {
    $$('.dish').forEach((row) => {
      const isActive = Number(row.getAttribute('data-dish')) === state.dishId;
      row.classList.toggle('is-active', isActive);
      const main = $('.dish__main', row);
      if (main) main.setAttribute('aria-selected', String(isActive));
    });
  }

  function paintShowcase() {
    const dish = dishById(state.dishId);
    if (!dish) return;
    const cat = categoryById(dish.category);
    const img = $('#showcaseImg');

    $('#showcaseIndex').textContent = String(dish.id).padStart(2, '0');
    $('#showcaseChapter').textContent = cat.label;
    $('#showcaseTitle').textContent = dish.title;
    $('#showcaseDesc').textContent = dish.desc;
    $('#metaKcal').textContent = dish.kcal + ' kcal';
    $('#metaProtein').textContent = dish.macros.protein + ' g';
    $('#metaCarbs').textContent = dish.macros.carbs + ' g';
    $('#metaFat').textContent = dish.macros.fat + ' g';
    $('#metaAllergens').textContent = dish.allergens.length ? dish.allergens.join(' · ') : 'None declared';
    $('#metaPrice').textContent = priceFull(dish);
    $('#qtyValue').textContent = state.qty;

    crossfade(img, dish.img, dish.title);
  }

  function crossfade(img, src, alt) {
    if (!img) return;
    if (img.getAttribute('src') === src) return;

    if (!hasGSAP || reduced) {
      img.src = src;
      img.alt = alt;
      return;
    }
    const incoming = new Image();
    incoming.onload = () => {
      gsap.to(img, {
        opacity: 0, scale: 1.03, duration: 0.22, ease: 'power2.in',
        onComplete: () => {
          img.src = src;
          img.alt = alt;
          gsap.fromTo(img, { opacity: 0, scale: 1.04 }, {
            opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out'
          });
        }
      });
    };
    incoming.onerror = () => {
      img.src = src;
      img.alt = alt;
    };
    incoming.src = src;
  }

  function initMenu() {
    renderTabs();
    renderFilters();
    renderMenuList();
    paintShowcase();

    on($('#clearFilter'), 'click', () => {
      state.filter = 'all';
      syncFilterButtons();
      animatePageTurn(() => renderMenuList());
    });

    // quantity stepper in showcase
    $$('[data-step]').forEach((b) => {
      on(b, 'click', () => {
        const delta = Number(b.getAttribute('data-step'));
        state.qty = Math.max(1, Math.min(12, state.qty + delta));
        $('#qtyValue').textContent = state.qty;
      });
    });

    on($('#addToOrder'), 'click', () => {
      if (state.dishId) addToOrder(state.dishId, state.qty);
    });

    // keyboard navigation across the book list
    on($('#menuList'), 'keydown', (e) => {
      const rows = $$('.dish__main');
      const idx = rows.indexOf(document.activeElement);
      if (idx < 0) return;
      let next = -1;
      if (e.key === 'ArrowDown') next = Math.min(rows.length - 1, idx + 1);
      if (e.key === 'ArrowUp') next = Math.max(0, idx - 1);
      if (next > -1) { e.preventDefault(); rows[next].focus(); }
    });
  }

  /* ==================================================================== */
  /*  EVENING LEDGER                                                      */
  /* ==================================================================== */

  function addToOrder(id, qty) {
    const dish = dishById(id);
    if (!dish) return;
    const existing = state.order.find((o) => o.id === id);
    if (existing) existing.qty = Math.min(24, existing.qty + qty);
    else state.order.push({ id: id, qty: qty });

    persistOrder();
    renderLedger();
    renderReview();
    renderDock(true);
    toast(dish.title + ' added · ' + qty + ' ×');
    if (window.innerWidth <= 640 && hasGSAP && !reduced) {
      const row = $('.dish[data-dish="' + id + '"]');
      if (row) gsap.fromTo(row, { backgroundColor: 'rgba(85,99,65,0.16)' }, { backgroundColor: 'rgba(234,228,215,1)', duration: 0.9, ease: 'power2.out' });
    }
  }

  function setOrderQty(id, qty) {
    const entry = state.order.find((o) => o.id === Number(id));
    if (!entry) return;
    if (qty <= 0) state.order = state.order.filter((o) => o.id !== Number(id));
    else entry.qty = Math.min(24, qty);
    persistOrder();
    renderLedger();
    renderReview();
    renderDock();
  }

  function persistOrder() {
    store.set('order', state.order);
  }

  function initLedger() {
    // migrate any stored ids that no longer exist
    state.order = state.order.filter((o) => dishById(o.id));
    renderLedger();
    renderDock();

    on($('#dock'), 'click', () => {
      curtainWipe('#reserve');
      setTimeout(() => goStep(1), 700);
    });
  }

  function renderLedger() {
    const list = $('#ledgerList');
    if (!list) return;

    if (!state.order.length) {
      list.innerHTML = '<li class="ledger-list__empty">No plates selected yet.</li>';
    } else {
      list.innerHTML = state.order.map((entry) => {
        const dish = dishById(entry.id);
        if (!dish) return '';
        return '<li data-entry="' + dish.id + '">' +
            '<span class="ll__name">' + dish.title + '</span>' +
            '<span class="ll__qty">' +
              '<button type="button" data-less="' + dish.id + '" aria-label="Remove one ' + dish.title + '">−</button>' +
              '<span>' + entry.qty + '</span>' +
              '<button type="button" data-more="' + dish.id + '" aria-label="Add one ' + dish.title + '">+</button>' +
            '</span>' +
            '<span class="ll__price">' + moneyShort(dish.idr * entry.qty, dish.usd * entry.qty) + '</span>' +
          '</li>';
      }).join('');
    }

    $$('[data-less]', list).forEach((b) => on(b, 'click', () => {
      const id = Number(b.getAttribute('data-less'));
      const entry = state.order.find((o) => o.id === id);
      setOrderQty(id, (entry ? entry.qty : 0) - 1);
    }));
    $$('[data-more]', list).forEach((b) => on(b, 'click', () => {
      const id = Number(b.getAttribute('data-more'));
      const entry = state.order.find((o) => o.id === id);
      setOrderQty(id, (entry ? entry.qty : 0) + 1);
    }));

    // summary rows
    const zone = zoneById(state.zone);
    const seating = seatingById(state.time);
    $('#sideDate').textContent = state.date ? prettyDate(state.date) : 'Not selected';
    $('#sideDate').classList.toggle('is-empty', !state.date);
    $('#sideTime').textContent = seating ? seating.time + ' · ' + seating.label : 'Not selected';
    $('#sideTime').classList.toggle('is-empty', !seating);
    $('#sideGuests').textContent = state.guests + (state.guests === 1 ? ' guest' : ' guests');
    $('#sideZone').textContent = zone ? zone.name : 'Not selected';
    $('#sideZoneName').textContent = zone ? zone.name : 'Zone';
    const refOut = $('#sideRef');
    if (refOut) refOut.textContent = state.passRef || 'Draft';
    const zoneImg = $('#sideZoneImg');
    if (zone && zoneImg.getAttribute('src') !== zone.img) zoneImg.src = zone.img;

    const totals = computeTotals();
    $('#sumSubtotal').textContent = moneyShort(totals.subtotalIdr, totals.subtotalUsd);
    $('#sumPairing').textContent = totals.pairingIdr ? moneyShort(totals.pairingIdr, totals.pairingUsd) : '—';
    $('#sumService').textContent = moneyShort(totals.serviceIdr, totals.serviceUsd);
    $('#sumTotal').textContent = moneyShort(totals.totalIdr, totals.totalUsd);
    $('#sumAlt').textContent = state.currency === 'IDR' ? fmt.USDfull(totals.totalUsd) : fmt.IDRfull(totals.totalIdr);
    $('#pairingNote').textContent = (pairingById(state.pairing) || SITE.pairing[0]).note;

    $$('#pairingOpts button').forEach((b) => {
      b.classList.toggle('is-active', b.getAttribute('data-pairing') === state.pairing);
    });
  }

  function computeTotals() {
    let subtotalIdr = 0;
    let subtotalUsd = 0;
    state.order.forEach((entry) => {
      const dish = dishById(entry.id);
      if (!dish) return;
      subtotalIdr += dish.idr * entry.qty;
      subtotalUsd += dish.usd * entry.qty;
    });

    const pairing = pairingById(state.pairing) || SITE.pairing[0];
    const pairingIdr = pairing.idr * state.guests;
    const pairingUsd = pairing.usd * state.guests;

    const baseIdr = subtotalIdr + pairingIdr;
    const baseUsd = subtotalUsd + pairingUsd;
    const serviceIdr = Math.round(baseIdr * SERVICE_RATE);
    const serviceUsd = Math.round(baseUsd * SERVICE_RATE);

    return {
      subtotalIdr: subtotalIdr,
      subtotalUsd: subtotalUsd,
      pairingIdr: pairingIdr,
      pairingUsd: pairingUsd,
      serviceIdr: serviceIdr,
      serviceUsd: serviceUsd,
      totalIdr: baseIdr + serviceIdr,
      totalUsd: baseUsd + serviceUsd
    };
  }

  function renderDock(flash) {
    const dock = $('#dock');
    if (!dock) return;
    const count = state.order.reduce((sum, o) => sum + o.qty, 0);
    const totals = computeTotals();
    $('#dockCount').textContent = count;
    $('#dockTotal').textContent = count ? moneyShort(totals.totalIdr, totals.totalUsd) : '—';
    dock.classList.toggle('is-shown', count > 0);
    if (flash && hasGSAP && !reduced) {
      gsap.fromTo('#dockCount', { scale: 1.5 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
    }
  }

  /* ==================================================================== */
  /*  SANCTUARY                                                           */
  /* ==================================================================== */

  function initSanctuary() {
    // triptych
    const tri = $('#triptych');
    const caps = ['Banyan Roots · Evening', 'The Kitchen · 19:00', 'Lotus Pond · Dusk'];
    tri.innerHTML = ASSETS.triptych.map((src, i) =>
      '<figure><img src="' + src + '" alt="Sanctuary view ' + (i + 1) + '" loading="lazy" data-parallax-img />' +
      '<figcaption>' + caps[i] + '</figcaption></figure>'
    ).join('');

    // zones
    const host = $('#zones');
    host.innerHTML = ZONES.map((zone) => {
      const low = zone.remaining <= 2;
      return '<article class="zone ' + (zone.id === state.zone ? 'is-locked' : '') + '" data-zone="' + zone.id + '">' +
        '<div class="zone__photo">' +
          '<img src="' + zone.img + '" alt="' + zone.name + '" loading="lazy" />' +
          '<span class="zone__badge' + (low ? ' is-low' : '') + '">' +
            (low ? 'Only ' + zone.remaining + ' left tonight' : zone.remaining + ' tables tonight') +
          '</span>' +
        '</div>' +
        '<div class="zone__body">' +
          '<h3 class="zone__name">' + zone.name + '</h3>' +
          '<p class="zone__cap">' + zone.capacity + '</p>' +
          '<p class="zone__text">' + zone.atmosphere + '</p>' +
          '<p class="zone__detail">' + zone.detail + '</p>' +
        '</div>' +
        '<button class="zone__pick" type="button" data-pick="' + zone.id + '">' +
          (zone.id === state.zone ? 'Zone Selected' : 'Select This Zone') +
        '</button>' +
      '</article>';
    }).join('');

    $$('[data-pick]').forEach((btn) => on(btn, 'click', () => {
      const id = btn.getAttribute('data-pick');
      selectZone(id);
      curtainWipe('#reserve');
      setTimeout(() => goStep(1), 620);
      toast(zoneById(id).name + ' locked for your reservation');
    }));

    on($('#privateCta'), 'click', () => {
      setGuests(10);
      selectZone('pavilion');
      curtainWipe('#reserve');
      setTimeout(() => goStep(1), 620);
      toast('Private dining pavilion preselected · 10 guests');
    });

    // provenance ledger
    const prov = $('#provenance');
    prov.innerHTML = PROVENANCE.map((p) =>
      '<div class="ledger__row">' +
        '<span class="ledger__origin">' + p.origin + '</span>' +
        '<span class="ledger__produce">' + p.produce + '</span>' +
        '<span class="ledger__dist">' + p.distance + '</span>' +
      '</div>'
    ).join('');
  }

  function selectZone(id) {
    state.zone = id;
    persistBooking();
    $$('.zone').forEach((card) => {
      const active = card.getAttribute('data-zone') === id;
      card.classList.toggle('is-locked', active);
      const btn = $('.zone__pick', card);
      if (btn) btn.textContent = active ? 'Zone Selected' : 'Select This Zone';
    });
    const select = $('#zoneSelect');
    if (select) select.value = id;
    const hint = $('#zoneHint');
    const zone = zoneById(id);
    if (hint && zone) hint.textContent = zone.name + ' · ' + zone.capacity;
    renderLedger();
    renderReview();
  }

  /* ==================================================================== */
  /*  REVIEWS + POLICIES                                                  */
  /* ==================================================================== */

  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l2.9 6.1 6.7.9-4.9 4.6 1.2 6.6L12 17.2 6.1 20.4l1.2-6.6L2.4 9.2l6.7-.9z"/></svg>';

  function initReviews() {
    const host = $('#reviewGrid');
    host.innerHTML = REVIEWS.map((r) =>
      '<figure class="review-card">' +
        '<div class="stars" aria-label="Rated five out of five">' + STAR.repeat(5) + '</div>' +
        '<blockquote>' + r.text + '</blockquote>' +
        '<figcaption>' +
          '<div><div class="who">' + r.name + '</div><div class="from">' + r.origin + '</div></div>' +
          '<div class="date">' + r.date + '</div>' +
        '</figcaption>' +
      '</figure>'
    ).join('');

    $('#policies').innerHTML = POLICIES.map((p) =>
      '<article class="policy">' +
        '<h4>' + p.title + '</h4>' +
        '<p>' + p.body + '</p>' +
        '<span class="meta">' + p.meta + '</span>' +
      '</article>'
    ).join('');

    if (hasST) {
      ScrollTrigger.batch($$('.review-card'), {
        start: 'top 92%', once: true,
        onEnter: (batch) => gsap.from(batch, { opacity: 0, y: 30, duration: 0.75, ease: 'power3.out', stagger: 0.1 })
      });
    }
  }

  /* ==================================================================== */
  /*  CALENDAR                                                            */
  /* ==================================================================== */

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                  'July', 'August', 'September', 'October', 'November', 'December'];
  const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const today = (() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  })();

  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();

  const isoDate = (d) =>
    d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  function parseDate(str) {
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function prettyDate(str) {
    const d = parseDate(str);
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  function shortDate(str) {
    const d = parseDate(str);
    return DOW[(d.getDay() + 6) % 7] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear();
  }

  function renderCalendar() {
    $('#calMonth').textContent = MONTHS[viewMonth];
    $('#calYear').textContent = viewYear;

    const first = new Date(viewYear, viewMonth, 1);
    const startOffset = (first.getDay() + 6) % 7;       // Monday-first
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const atCurrentMonth = viewYear === today.getFullYear() && viewMonth === today.getMonth();
    $('#calPrev').disabled = atCurrentMonth;

    const host = $('#calDays');
    host.innerHTML = '';

    DOW.forEach((d) => {
      const h = el('div', 'calendar__dow', d);
      host.appendChild(h);
    });

    for (let i = 0; i < startOffset; i++) {
      host.appendChild(el('div', 'cal__cell'));
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(viewYear, viewMonth, day);
      const iso = isoDate(date);
      const cell = el('div', 'cal__cell');
      const btn = el('button', 'cal__btn', String(day));
      btn.type = 'button';
      btn.setAttribute('data-date', iso);
      btn.setAttribute('aria-label', prettyDate(iso));

      const dow = date.getDay();                        // 0 Sun, 5 Fri, 6 Sat
      const isWeekend = dow === 0 || dow === 5 || dow === 6;
      const isPast = date < today;
      if (isWeekend) cell.classList.add('is-weekend');
      if (isPast) {
        cell.classList.add('is-past');
        btn.disabled = true;
      }
      if (isoDate(date) === isoDate(today)) cell.classList.add('is-today');
      if (state.date === iso) {
        cell.classList.add('is-selected');
        btn.setAttribute('aria-pressed', 'true');
      }

      on(btn, 'click', () => pickDate(iso, cell));
      cell.appendChild(btn);
      host.appendChild(cell);
    }
  }

  function pickDate(iso, cell) {
    state.date = iso;
    persistBooking();
    $$('.cal__cell.is-selected').forEach((c) => c.classList.remove('is-selected'));

    const btn = cell.querySelector('[data-date]');
    const marker = btn ? btn.closest('.cal__cell') : cell;
    if (marker) {
      marker.classList.add('is-selected');
      if (hasGSAP && !reduced) {
        const dot = marker.querySelector('.cal__btn');
        gsap.fromTo(dot, { scale: 0.72 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
      }
    }
    renderLedger();
    renderReview();
    $('#step1Error').hidden = true;
  }

  function initCalendar() {
    on($('#calPrev'), 'click', () => {
      viewMonth--;
      if (viewMonth < 0) { viewMonth = 11; viewYear--; }
      renderCalendar();
    });
    on($('#calNext'), 'click', () => {
      viewMonth++;
      if (viewMonth > 11) { viewMonth = 0; viewYear++; }
      renderCalendar();
    });

    // seed: pick the next available evening so the flow is never blocked
    if (!state.date) {
      const cursor = new Date(today.getTime() + 86400000);
      state.date = isoDate(cursor);
      viewYear = cursor.getFullYear();
      viewMonth = cursor.getMonth();
    }
    renderCalendar();
  }

  /* ==================================================================== */
  /*  SEATINGS, GUESTS, ZONE, PAIRING                                     */
  /* ==================================================================== */

  function initSeatings() {
    const host = $('#seatings');
    host.innerHTML = SEATINGS.map((s) =>
      '<button type="button" data-seating="' + s.id + '" class="' + (s.id === state.time ? 'is-active' : '') + '">' +
        '<span class="st-time">' + s.time + '</span>' +
        '<span class="st-label">' + s.label + '</span>' +
        '<span class="st-left">' + s.remaining + ' tables left</span>' +
      '</button>'
    ).join('');

    $$('[data-seating]').forEach((b) => on(b, 'click', () => {
      state.time = b.getAttribute('data-seating');
      $$('[data-seating]').forEach((x) => x.classList.toggle('is-active', x === b));
      persistBooking();
      renderLedger();
      renderReview();
    }));
  }

  function setGuests(n) {
    state.guests = Math.max(1, Math.min(12, n));
    $('#guestValue').textContent = state.guests;
    persistBooking();
    renderLedger();
    renderReview();
  }

  function initGuests() {
    on($('#guestMinus'), 'click', () => setGuests(state.guests - 1));
    on($('#guestPlus'), 'click', () => setGuests(state.guests + 1));
    setGuests(state.guests);

    const select = $('#zoneSelect');
    select.innerHTML = ZONES.map((z) =>
      '<option value="' + z.id + '"' + (z.id === state.zone ? ' selected' : '') + '>' + z.name + '</option>'
    ).join('');
    on(select, 'change', () => selectZone(select.value));

    const hint = $('#zoneHint');
    const zone = zoneById(state.zone);
    if (hint && zone) hint.textContent = zone.name + ' · ' + zone.capacity;
  }

  function initPairing() {
    const host = $('#pairingOpts');
    host.innerHTML = SITE.pairing.map((p) =>
      '<button type="button" data-pairing="' + p.id + '" class="' + (p.id === state.pairing ? 'is-active' : '') + '">' +
        '<span>' + p.label + '</span>' +
        '<em>' + (p.idr ? moneyShort(p.idr, p.usd) + ' / guest' : 'Included') + '</em>' +
      '</button>'
    ).join('');

    $$('[data-pairing]').forEach((b) => on(b, 'click', () => {
      state.pairing = b.getAttribute('data-pairing');
      persistBooking();
      renderLedger();
      renderReview();
    }));
  }

  /* ==================================================================== */
  /*  DIETARY CHIPS                                                       */
  /* ==================================================================== */

  function initChips() {
    const host = $('#dietChips');
    host.innerHTML = DIETARY_TAGS.map((t) =>
      '<button type="button" data-chip="' + t + '">' + t + '</button>'
    ).join('');

    $$('[data-chip]').forEach((b) => {
      const tag = b.getAttribute('data-chip');
      if (state.dietary.indexOf(tag) > -1) b.classList.add('is-on');
      on(b, 'click', () => {
        const i = state.dietary.indexOf(tag);
        if (i > -1) state.dietary.splice(i, 1);
        else {
          if (tag === 'No Allergies') state.dietary = state.dietary.filter((x) => x !== 'Celebration' && x !== 'Anniversary');
          state.dietary.push(tag);
        }
        b.classList.toggle('is-on', state.dietary.indexOf(tag) > -1);
        persistBooking();
        renderReview();
      });
    });
  }

  /* ==================================================================== */
  /*  STEPS + VALIDATION                                                  */
  /* ==================================================================== */

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
  const PHONE_RE = /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9\s.\-()]{6,}$/;

  function goStep(n, skipScroll) {
    state.step = n;
    $$('.panel').forEach((p) => p.classList.toggle('is-open', Number(p.getAttribute('data-panel')) === n));
    $$('#steps li').forEach((li) => {
      const s = Number(li.getAttribute('data-step-link'));
      li.classList.toggle('is-active', s === n);
      li.classList.toggle('is-done', s < n);
    });

    if (n === 3) renderReview();

    if (!skipScroll) {
      const main = $('.reserve__main');
      if (main && window.innerWidth <= 1024) {
        const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 76;
        const y = main.getBoundingClientRect().top + window.pageYOffset - navH - 12;
        if (lenis) lenis.scrollTo(Math.max(0, y), { duration: 0.9 });
        else window.scrollTo({ top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth' });
      }
    }

    if (hasGSAP && !reduced) {
      const panel = $('.panel[data-panel="' + n + '"]');
      if (panel) gsap.fromTo(panel, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    }
  }

  function validateField(name, value) {
    const v = (value || '').trim();
    if (name === 'name') {
      if (!v) return 'Please enter the name for this reservation.';
      if (v.length < 2) return 'That name looks too short. Please enter the full name.';
      return '';
    }
    if (name === 'email') {
      if (!v) return 'Please enter an email address for the confirmation.';
      if (!EMAIL_RE.test(v)) return 'That email address is incomplete. Check for a missing @ or domain.';
      return '';
    }
    if (name === 'phone') {
      if (!v) return 'Please enter a phone or WhatsApp number.';
      if (!PHONE_RE.test(v)) return 'Enter a reachable number, including the country code.';
      return '';
    }
    return '';
  }

  function applyFieldState(fieldName, silent) {
    const wrap = $('[data-field="' + fieldName + '"]');
    if (!wrap) return true;
    const input = $('input', wrap);
    const msg = $('[data-error]', wrap);
    const error = validateField(fieldName, input.value);
    wrap.classList.toggle('is-invalid', !!error && !silent);
    wrap.classList.toggle('is-valid', !error && input.value.trim().length > 0);
    if (msg) msg.textContent = error;
    return !error;
  }

  function initForm() {
    ['name', 'email', 'phone'].forEach((field) => {
      const wrap = $('[data-field="' + field + '"]');
      const input = $('input', wrap);
      if (state.guest[field]) input.value = state.guest[field];

      on(input, 'input', () => {
        state.guest[field] = input.value;
        persistBooking();
        if (wrap.classList.contains('is-invalid')) applyFieldState(field);
      });
      on(input, 'blur', () => {
        if (input.value.trim()) applyFieldState(field);
      });
    });

    on($('#toStep2'), 'click', () => {
      if (!state.date) {
        const err = $('#step1Error');
        err.textContent = 'Choose a date on the calendar before continuing.';
        err.hidden = false;
        return;
      }
      $('#step1Error').hidden = true;
      goStep(2);
    });

    on($('#toStep3'), 'click', () => {
      let ok = true;
      ['name', 'email', 'phone'].forEach((f) => {
        if (!applyFieldState(f)) ok = false;
      });
      if (!ok) {
        const firstBad = $('.field.is-invalid input');
        if (firstBad) firstBad.focus();
        toast('Please correct the highlighted fields');
        return;
      }
      goStep(3);
    });

    on($('#backTo1'), 'click', () => goStep(1));
    on($('#backTo2'), 'click', () => goStep(2));

    $$('#steps li').forEach((li) => on(li, 'click', () => {
      const target = Number(li.getAttribute('data-step-link'));
      if (target < state.step) { goStep(target); return; }
      if (target === state.step) return;
      if (target === 2) {
        if (!state.date) {
          const err = $('#step1Error');
          err.textContent = 'Choose a date on the calendar before continuing.';
          err.hidden = false;
          return;
        }
        goStep(2);
        return;
      }
      if (target === 3) {
        let ok = true;
        ['name', 'email', 'phone'].forEach((f) => { if (!applyFieldState(f)) ok = false; });
        if (!ok) { toast('Complete your details before reviewing'); return; }
        goStep(3);
      }
    }));
  }

  /* ==================================================================== */
  /*  REVIEW + PASS                                                       */
  /* ==================================================================== */

  function renderReview() {
    const host = $('#reviewCard');
    if (!host) return;
    const zone = zoneById(state.zone);
    const seating = seatingById(state.time);
    const totals = computeTotals();
    const pairing = pairingById(state.pairing) || SITE.pairing[0];

    const plates = state.order.length
      ? state.order.map((entry) => {
          const dish = dishById(entry.id);
          if (!dish) return '';
          return '<li><span>' + dish.title + '<em>' + entry.qty + ' ×</em></span>' +
                 '<span>' + moneyShort(dish.idr * entry.qty, dish.usd * entry.qty) + '</span></li>';
        }).join('')
      : '<li><span>No pre-ordered plates. The menu will be offered at the table.</span><span>—</span></li>';

    host.innerHTML =
      '<section class="review__block">' +
        '<h6>Guest Details</h6>' +
        '<dl>' +
          '<div><dt>Name</dt><dd>' + (state.guest.name || '—') + '</dd></div>' +
          '<div><dt>Email</dt><dd>' + (state.guest.email || '—') + '</dd></div>' +
          '<div><dt>Phone</dt><dd>' + (state.guest.phone || '—') + '</dd></div>' +
          '<div><dt>Notes</dt><dd>' + (state.dietary.length ? state.dietary.join(', ') : 'None') + '</dd></div>' +
        '</dl>' +
      '</section>' +
      '<section class="review__block">' +
        '<h6>Reservation Details</h6>' +
        '<dl>' +
          '<div><dt>Date</dt><dd>' + (state.date ? prettyDate(state.date) : '—') + '</dd></div>' +
          '<div><dt>Time</dt><dd>' + (seating ? seating.time + ' · ' + seating.label : '—') + '</dd></div>' +
          '<div><dt>Table Zone</dt><dd>' + (zone ? zone.name : '—') + '</dd></div>' +
          '<div><dt>Party Size</dt><dd>' + state.guests + (state.guests === 1 ? ' guest' : ' guests') + '</dd></div>' +
        '</dl>' +
      '</section>' +
      '<section class="review__plates">' +
        '<h6>Pre-Ordered Plates</h6>' +
        '<ul>' + plates + '</ul>' +
      '</section>' +
      '<div class="review__total">' +
        '<span>Total estimate · pairing ' + pairing.label.toLowerCase() + '</span>' +
        '<strong>' + moneyShort(totals.totalIdr, totals.totalUsd) +
          '<small>' + (state.currency === 'IDR' ? fmt.USDfull(totals.totalUsd) : fmt.IDRfull(totals.totalIdr)) + '</small>' +
        '</strong>' +
      '</div>';
  }

  function makeRef() {
    return '#PLT-' + Math.floor(1000 + Math.random() * 9000);
  }

  function paintPass() {
    const zone = zoneById(state.zone);
    const seating = seatingById(state.time);
    const totals = computeTotals();
    const pairing = pairingById(state.pairing) || SITE.pairing[0];

    $('#passRef').textContent = state.passRef;
    $('#passName').textContent = state.guest.name;
    $('#passEmail').textContent = state.guest.email;
    $('#passPhone').textContent = state.guest.phone;
    $('#passNotes').textContent = state.dietary.length ? state.dietary.join(' · ') : 'None declared';
    $('#passDate').textContent = shortDate(state.date);
    $('#passTime').textContent = seating ? seating.time + ' · ' + seating.label : '—';
    $('#passZone').textContent = zone ? zone.name : '—';
    $('#passParty').textContent = state.guests + (state.guests === 1 ? ' guest' : ' guests');

    const plates = state.order.length
      ? state.order.map((entry, i) => {
          const dish = dishById(entry.id);
          if (!dish) return '';
          return '<li><span class="p-idx">' + String(i + 1).padStart(2, '0') + '</span>' +
                 '<span>' + dish.title + ' <em style="font-style:normal;color:#5A5852">× ' + entry.qty + '</em></span>' +
                 '<span class="p-price">' + moneyShort(dish.idr * entry.qty, dish.usd * entry.qty) + '</span></li>';
        }).join('')
      : '<li class="p-empty">No plates pre-ordered. The à la carte menu will be offered at the table.</li>';

    $('#passPlates').innerHTML = plates;
    $('#passPairing').textContent = pairing.label + (pairing.idr ? ' · ' + moneyShort(totals.pairingIdr, totals.pairingUsd) : '');
    $('#passService').textContent = moneyShort(totals.serviceIdr, totals.serviceUsd);
    $('#passTotal').textContent = moneyShort(totals.totalIdr, totals.totalUsd);
    $('#passAlt').textContent = state.currency === 'IDR' ? fmt.USDfull(totals.totalUsd) : fmt.IDRfull(totals.totalIdr);

    const now = new Date();
    $('#passIssued').textContent = 'Issued ' + now.getDate() + ' ' + MONTHS[now.getMonth()] + ' ' + now.getFullYear() +
      ' · ' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ' WITA';
  }

  function initPass() {
    on($('#generatePass'), 'click', () => {
      let ok = true;
      ['name', 'email', 'phone'].forEach((f) => { if (!applyFieldState(f)) ok = false; });
      if (!ok) { goStep(2); toast('Some details are still missing'); return; }

      state.passRef = state.passRef || makeRef();
      paintPass();
      persistBooking();
      openModal('#passModal');
      toast('Reservation pass ' + state.passRef + ' generated');
    });

    on($('#printPass'), 'click', () => {
      document.body.classList.add('print-pass');
      window.print();
      setTimeout(() => document.body.classList.remove('print-pass'), 500);
    });

    on($('#copyCode'), 'click', () => {
      const code = state.passRef || '';
      const done = () => {
        const btn = $('#copyCode');
        const original = btn.textContent;
        btn.textContent = 'Code Copied';
        setTimeout(() => { btn.textContent = original; }, 2200);
        toast(code + ' copied to clipboard');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done).catch(() => fallbackCopy(code, done));
      } else {
        fallbackCopy(code, done);
      }
    });

    on($('#sendWhatsapp'), 'click', () => {
      window.open(whatsappUrl(), '_blank', 'noopener');
    });
  }

  function fallbackCopy(text, done) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); done(); }
    catch (e) { toast('Copy is blocked in this browser'); }
    document.body.removeChild(ta);
  }

  function whatsappUrl() {
    const zone = zoneById(state.zone);
    const seating = seatingById(state.time);
    const totals = computeTotals();
    const pairing = pairingById(state.pairing) || SITE.pairing[0];
    const plates = state.order.length
      ? state.order.map((e) => {
          const d = dishById(e.id);
          return d ? '• ' + d.title + ' × ' + e.qty : '';
        }).filter(Boolean).join('\n')
      : '• No pre-ordered plates';

    const lines = [
      'Reservation request — PLANTRESTAURANT',
      'Reference: ' + (state.passRef || 'pending'),
      '',
      'Guest: ' + state.guest.name,
      'Email: ' + state.guest.email,
      'Phone: ' + state.guest.phone,
      'Notes: ' + (state.dietary.length ? state.dietary.join(', ') : 'None'),
      '',
      'Date: ' + (state.date ? prettyDate(state.date) : '—'),
      'Time: ' + (seating ? seating.time + ' ' + seating.label : '—'),
      'Table Zone: ' + (zone ? zone.name : '—'),
      'Party Size: ' + state.guests + (state.guests === 1 ? ' guest' : ' guests'),
      '',
      'Pre-ordered plates:',
      plates,
      '',
      'Pairing: ' + pairing.label,
      'Total estimate: ' + moneyShort(totals.totalIdr, totals.totalUsd) +
        ' (' + (state.currency === 'IDR' ? fmt.USDfull(totals.totalUsd) : fmt.IDRfull(totals.totalIdr)) + ')',
      '',
      'Please confirm this evening. Thank you.'
    ];

    return 'https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  /* ==================================================================== */
  /*  BROCHURE MODAL                                                      */
  /* ==================================================================== */

  function initBrochure() {
    const img = $('#brochureImg');
    const fallback = $('#brochureFallback');
    const download = $('#downloadBook');

    function showFallback() {
      img.style.display = 'none';
      fallback.hidden = false;
      download.setAttribute('href', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fallbackSvg()));
    }

    const probe = new Image();
    probe.onload = () => { img.style.display = ''; fallback.hidden = true; };
    probe.onerror = showFallback;
    probe.src = ASSETS.brochure;
    on(img, 'error', showFallback);

    on($('#openBrochure'), 'click', () => openModal('#brochureModal'));

    on($('#printBrochure'), 'click', () => {
      document.body.classList.add('print-brochure');
      window.print();
      setTimeout(() => document.body.classList.remove('print-brochure'), 500);
    });
  }

  function fallbackSvg() {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1600" viewBox="0 0 1200 1600">' +
      '<rect width="1200" height="1600" fill="#111310"/>' +
      '<rect x="70" y="70" width="1060" height="1460" fill="none" stroke="#F4F1EA" stroke-opacity="0.28"/>' +
      '<rect x="86" y="86" width="1028" height="1428" fill="none" stroke="#F4F1EA" stroke-opacity="0.12"/>' +
      '<text x="600" y="720" fill="#F4F1EA" font-family="Georgia,serif" font-size="72" letter-spacing="14" text-anchor="middle">PLANTRESTAURANT</text>' +
      '<text x="600" y="770" fill="#A39E93" font-family="Helvetica,Arial,sans-serif" font-size="17" letter-spacing="10" text-anchor="middle">PROTOTYPE</text>' +
      '<line x1="470" y1="830" x2="730" y2="830" stroke="#C69749" stroke-width="1"/>' +
      '<text x="600" y="900" fill="#F4F1EA" font-family="Georgia,serif" font-style="italic" font-size="46" text-anchor="middle">The Menu Book</text>' +
      '<text x="600" y="960" fill="#A39E93" font-family="Helvetica,Arial,sans-serif" font-size="15" letter-spacing="6" text-anchor="middle">SIX CHAPTERS · TWENTY-ONE PLATES</text>' +
      '<text x="600" y="1430" fill="#A39E93" font-family="Helvetica,Arial,sans-serif" font-size="15" letter-spacing="8" text-anchor="middle">SANUR · BALI</text>' +
      '</svg>';
    return svg;
  }

  /* ==================================================================== */
  /*  MODALS                                                              */
  /* ==================================================================== */

  let lastFocused = null;

  function openModal(selector) {
    const modal = $(selector);
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
    if (lenis) lenis.stop();
    modal.scrollTop = 0;
    const focusable = $('.modal__x', modal);
    if (focusable) focusable.focus();
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (!$('.modal.is-open')) {
      document.body.classList.remove('is-locked');
      if (lenis) lenis.start();
    }
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  function initModals() {
    $$('.modal').forEach((modal) => {
      $$('[data-close]', modal).forEach((n) => on(n, 'click', () => closeModal(modal)));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const open = $('.modal.is-open');
        if (open) closeModal(open);
        else closeDrawer();
      }
    });
    // keep focus inside an open dialog
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const modal = $('.modal.is-open');
      if (!modal) return;
      const items = $$('a[href], button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])', modal)
        .filter((n) => n.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ==================================================================== */
  /*  TOAST + PERSISTENCE                                                 */
  /* ==================================================================== */

  let toastTimer = null;
  function toast(message) {
    const node = $('#toast');
    if (!node) return;
    node.textContent = message;
    node.classList.add('is-shown');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove('is-shown'), 2800);
  }

  function persistBooking() {
    store.set('booking', {
      date: state.date, time: state.time, guests: state.guests, zone: state.zone,
      pairing: state.pairing, dietary: state.dietary, guest: state.guest, passRef: state.passRef
    });
  }

  function restoreBooking() {
    const saved = store.get('booking', null);
    if (!saved) return;
    ['date', 'time', 'guests', 'zone', 'pairing', 'dietary', 'guest', 'passRef'].forEach((k) => {
      if (saved[k] !== undefined && saved[k] !== null) state[k] = saved[k];
    });
    if (!zoneById(state.zone)) state.zone = 'banyan';
    if (!seatingById(state.time)) state.time = 'dusk';
    if (!pairingById(state.pairing)) state.pairing = 'none';
  }

  /* ==================================================================== */
  /*  SCROLL MOTION                                                       */
  /* ==================================================================== */

  function initMotion() {
    if (!hasST || !hasGSAP) {
      $$('[data-reveal]').forEach((n) => { n.style.opacity = 1; n.style.transform = 'none'; });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);

    // generic reveals — set the start state in JS so nothing can stay hidden
    const revealNodes = $$('[data-reveal]');
    gsap.set(revealNodes, { opacity: 0, y: 22 });
    revealNodes.forEach((node) => {
      ScrollTrigger.create({
        trigger: node,
        start: 'top 90%',
        once: true,
        onEnter: () => gsap.to(node, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' })
      });
    });

    // parallax on marked images
    $$('[data-parallax], [data-parallax-img]').forEach((img) => {
      const parent = img.closest('figure') || img.parentElement;
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: parent,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      });
    });

    // hero image drift
    const heroImg = $('#heroImg');
    if (heroImg) {
      gsap.fromTo(heroImg, { yPercent: -5 }, {
        yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    // scrub the philosophy prose opacity
    $$('.split .prose').forEach((p) => {
      gsap.fromTo(p, { opacity: 0.35 }, {
        opacity: 1, ease: 'none',
        scrollTrigger: { trigger: p, start: 'top 92%', end: 'top 64%', scrub: true }
      });
    });

    // reload positions once fonts land
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ==================================================================== */
  /*  BOOT                                                                */
  /* ==================================================================== */

  function boot() {
    restoreBooking();
    $('#year').textContent = new Date().getFullYear();

    initScroll();
    initNav();
    initCurrency();
    initMenu();
    initLedger();
    initSanctuary();
    initReviews();
    initCalendar();
    initSeatings();
    initGuests();
    initPairing();
    initChips();
    initForm();
    initPass();
    initBrochure();
    initModals();
    goStep(1, true);

    // map pin to the coordinate read-out
    const pin = $('#mapPin');
    on(pin, 'click', () => {
      toast(SITE.coordinates + ' · 400 m from the shore');
    });
    on(pin, 'keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toast(SITE.coordinates); }
    });

    document.body.classList.remove('reveal-ready');
    initMotion();

    initPreloader(() => {
      if (hasST) ScrollTrigger.refresh();
      renderDock();
    });

    // keep the dock live when the window changes layout
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { if (hasST) ScrollTrigger.refresh(); }, 220);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
