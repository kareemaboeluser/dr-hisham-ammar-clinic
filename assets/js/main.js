document.documentElement.classList.add('js');
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rv = [].slice.call(document.querySelectorAll('[data-rv]'));

  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var d = +(e.target.dataset.d || 0);
        setTimeout(function () { e.target.classList.add('in'); }, d);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.1 });
    rv.forEach(function (t, i) { t.dataset.d = Math.min(i % 4, 3) * 70; io.observe(t); });
  } else {
    rv.forEach(function (t) { t.classList.add('in'); });
  }

  function countUp(el) {
    var to = parseInt(el.dataset.count, 10) || 0;
    if (reduce || to < 2) { el.textContent = to; return; }
    var start = 0;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / 900, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var nums = [].slice.call(document.querySelectorAll('.num[data-count]'));
  if ('IntersectionObserver' in window && !reduce) {
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        countUp(e.target);
        io2.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (n) { io2.observe(n); });
  } else {
    nums.forEach(countUp);
  }

  var seg = document.querySelector('.seg');
  if (seg) {
    var pill = seg.querySelector('.seg__pill');
    var btns = [].slice.call(seg.querySelectorAll('.seg__b'));
    var faces = [].slice.call(document.querySelectorAll('.bcard__face'));
    function setBranch(i) {
      btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
      if (pill) pill.style.transform = 'translateX(' + (i * -100) + '%)';
      faces.forEach(function (f, k) {
        if (k === i) {
          f.hidden = false;
          f.style.animation = 'none';
          void f.offsetWidth;
          f.style.animation = '';
        } else {
          f.hidden = true;
        }
      });
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () { setBranch(parseInt(b.dataset.branch, 10)); });
    });
    seg.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var cur = btns.findIndex(function (b) { return b.getAttribute('aria-pressed') === 'true'; });
      var next = e.key === 'ArrowLeft' ? Math.min(cur + 1, btns.length - 1) : Math.max(cur - 1, 0);
      btns[next].focus();
      setBranch(next);
    });
    setBranch(0);
  }

  var hd = document.getElementById('hd');
  if (hd) {
    var onScroll = function () { hd.classList.toggle('is-scrolled', window.scrollY > 8); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
})();
