/**
 * main.js – Riddhi Siddhi Packers & Movers
 * ES2018, deferred. Target: < 15 KB minified.
 */
(function () {
  'use strict';

  // ── Year placeholder ──────────────────────────────────────────────────────────
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // ── Mobile navigation toggle ──────────────────────────────────────────────────
  var toggle = document.getElementById('nav-toggle');
  var nav    = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
        document.body.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // ── Dropdown menus ────────────────────────────────────────────────────────────
  document.querySelectorAll('.nav-btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var expanded = btn.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.nav-btn').forEach(function (b) {
        if (b !== btn) b.setAttribute('aria-expanded', 'false');
      });
      btn.setAttribute('aria-expanded', String(!expanded));
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-dropdown')) {
      document.querySelectorAll('.nav-btn').forEach(function (b) {
        b.setAttribute('aria-expanded', 'false');
      });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.nav-btn').forEach(function (b) {
        b.setAttribute('aria-expanded', 'false');
      });
    }
  });

  // ── Scroll reveal ─────────────────────────────────────────────────────────────
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // ── Quote form – client-side validation ───────────────────────────────────────
  var qform = document.getElementById('quote');
  if (qform) {
    qform.addEventListener('submit', function (e) {
      var valid = true;

      // Name
      var nameInput = qform.querySelector('[name="name"]');
      if (nameInput) {
        var nameErr = nameInput.nextElementSibling;
        if (!nameInput.value.trim()) {
          showError(nameInput, nameErr, 'Please enter your name.');
          valid = false;
        } else {
          clearError(nameInput, nameErr);
        }
      }

      // Mobile – Indian 10-digit starting 6-9
      var mobileInput = qform.querySelector('[name="mobile"]');
      if (mobileInput) {
        var mobileErr = mobileInput.nextElementSibling;
        var mobileVal = mobileInput.value.trim();
        if (!mobileVal || !/^[6-9][0-9]{9}$/.test(mobileVal)) {
          showError(mobileInput, mobileErr, 'Enter a valid 10-digit Indian mobile number.');
          valid = false;
        } else {
          clearError(mobileInput, mobileErr);
        }
      }

      // From location
      var fromInput = qform.querySelector('[name="from_location"]');
      if (fromInput) {
        var fromErr = fromInput.nextElementSibling;
        if (!fromInput.value.trim()) {
          showError(fromInput, fromErr, 'Please enter your current location.');
          valid = false;
        } else {
          clearError(fromInput, fromErr);
        }
      }

      // To location
      var toInput = qform.querySelector('[name="to_location"]');
      if (toInput) {
        var toErr = toInput.nextElementSibling;
        if (!toInput.value.trim()) {
          showError(toInput, toErr, 'Please enter your destination.');
          valid = false;
        } else {
          clearError(toInput, toErr);
        }
      }

      if (!valid) { e.preventDefault(); return; }

      // Items to move: send the ticked chips as one readable list
      var itemsField = qform.querySelector('[name="items_to_move"]');
      if (itemsField) {
        itemsField.value = Array.prototype.map.call(
          qform.querySelectorAll('[data-item]:checked'), function (c) { return c.value; }
        ).join(', ');
      }
    });

    // Live count of ticked items next to "Items to move"
    var itemsCount = qform.querySelector('.qf-items-count');
    if (itemsCount) {
      qform.querySelectorAll('[data-item]').forEach(function (box) {
        box.addEventListener('change', function () {
          var n = qform.querySelectorAll('[data-item]:checked').length;
          itemsCount.textContent = n ? n + ' selected' : '';
        });
      });
    }

    // Real-time clear on input
    qform.querySelectorAll('.input').forEach(function (input) {
      input.addEventListener('input', function () {
        var errEl = input.nextElementSibling;
        if (errEl && errEl.classList.contains('field-error')) {
          clearError(input, errEl);
        }
      });
    });
  }

  function showError(input, errEl, msg) {
    input.setAttribute('aria-invalid', 'true');
    if (errEl) errEl.textContent = msg;
  }
  function clearError(input, errEl) {
    input.removeAttribute('aria-invalid');
    if (errEl) errEl.textContent = '';
  }

  // ── Map facade (lazy Google Maps embed) ───────────────────────────────────────
  var mapEl = document.querySelector('.contact-map');
  if (mapEl) {
    var embedSrc = mapEl.dataset.src; // Phase G: set data-src to the Google Maps embed URL
    if (embedSrc) {
      // Show static placeholder until user clicks
      var mapBtn = document.createElement('button');
      mapBtn.className = 'btn btn-line btn-full';
      mapBtn.style.cssText = 'height:100%;border-radius:0;position:absolute;inset:0;width:100%';
      mapBtn.textContent = 'Show Map';
      mapEl.style.position = 'relative';
      mapEl.appendChild(mapBtn);
      mapBtn.addEventListener('click', function () {
        var iframe = document.createElement('iframe');
        iframe.src = embedSrc;
        iframe.setAttribute('allowfullscreen', '');
        iframe.setAttribute('loading', 'lazy');
        iframe.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
        iframe.title = 'Riddhi Siddhi Packers & Movers on Google Maps';
        mapEl.innerHTML = '';
        mapEl.appendChild(iframe);
      }, { once: true });
    }
  }

  // ── Gallery filter ───────────────────────────────────────────────────────────
  var gfBtns = document.querySelectorAll('.gf-btn');
  if (gfBtns.length) {
    var galItems = document.querySelectorAll('.gal-item');
    var galEmpty = document.getElementById('gallery-empty');
    gfBtns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false');
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        gfBtns.forEach(function (b) {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        var shown = 0;
        galItems.forEach(function (item) {
          var match = filter === 'all' || item.getAttribute('data-cat') === filter;
          item.hidden = !match;
          if (match) shown++;
        });
        if (galEmpty) galEmpty.hidden = shown > 0;
      });
    });
  }

  // ── Review cards: "Read more" for long reviews ─────────────────────────────────
  // Full text stays in the HTML (indexable); only the visible height is capped.
  document.querySelectorAll('.review-text').forEach(function (box, i) {
    box.classList.add('is-clamped');
    if (box.scrollHeight <= box.clientHeight + 4) { box.classList.remove('is-clamped'); return; }
    box.id = box.id || 'review-text-' + i;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'review-more';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', box.id);
    btn.textContent = 'Read more';
    btn.addEventListener('click', function () {
      var open = box.classList.toggle('is-clamped') === false;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Read less' : 'Read more';
    });
    box.insertAdjacentElement('afterend', btn);
  });

  // ── Review form (/reviews/) → POST /api/reviews ───────────────────────────────
  var reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    var reviewMsg = document.getElementById('review-msg');
    var caption = document.getElementById('rv-caption');
    var restart = function (el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
    var showMsg = function (text, kind) {
      reviewMsg.textContent = text;
      reviewMsg.className = 'review-msg is-' + kind;
    };
    var fail = function (text, focusEl) {
      showMsg(text, 'error');
      restart(reviewForm, 'is-shake');
      if (focusEl) focusEl.focus();
    };

    reviewForm.querySelectorAll('input[name="rating"]').forEach(function (radio) {
      radio.addEventListener('change', function () {
        var label = reviewForm.querySelector('label[for="' + radio.id + '"]');
        if (label) restart(label, 'pop');
        caption.textContent = radio.getAttribute('data-word') + (radio.value === '5' ? '!' : '');
        caption.setAttribute('data-r', radio.value);
        restart(caption, 'is-set');
        if (reviewMsg.classList.contains('is-error')) showMsg('', 'ok');
      });
    });

    reviewForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {};
      new FormData(reviewForm).forEach(function (v, k) { data[k] = v; });
      if (!data.rating) return fail('Please choose a star rating.', reviewForm.querySelector('input[name="rating"]'));
      if (!data.name || data.name.trim().length < 2) return fail('Please enter your name.', document.getElementById('rv-name'));
      if (!data.text || data.text.trim().length < 15) return fail('Please write at least a few words about your move.', document.getElementById('rv-text'));
      var btn = reviewForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      showMsg('Sending…', 'ok');
      fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (res.ok) {
          reviewForm.reset();
          caption.textContent = 'Tap a star to rate';
          caption.removeAttribute('data-r');
          caption.classList.remove('is-set');
          showMsg('Thank you! Your review has been received and will appear on this page after a quick check.', 'done');
          reviewMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } else {
          fail(res.error || 'Something went wrong. Please try again.');
        }
      }).catch(function () {
        fail('Could not send your review. Please check your connection and try again.');
      }).then(function () { btn.disabled = false; });
    });
  }

  // ── GA4 (Phase H: add measurement ID) ────────────────────────────────────────
  // Replace 'G-XXXXXXXXXX' with the real GA4 measurement ID before go-live.
  // The GA4 script tag is intentionally not added here until the client's
  // privacy policy and cookie consent are confirmed.
  // See TODO.md for the ga4_id setup task.

})();
