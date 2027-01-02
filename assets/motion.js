/* Cavlen — motion layer. Transform and opacity only, no layout reads per frame,
   no scroll hijacking, no libraries. Without JS the page is fully visible. */
(function () {
  window.__cavMotion = true;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* stagger children inside grids so cards arrive in sequence */
  var groups = ['.svc-grid', '.work-grid', '.steps', '.inc-grid', '.team', '.stats', '.rules'];
  for (var gi = 0; gi < groups.length; gi++) {
    var nodes = document.querySelectorAll(groups[gi]);
    for (var ni = 0; ni < nodes.length; ni++) {
      var kids = nodes[ni].children;
      for (var ci = 0; ci < kids.length; ci++) {
        if (kids[ci].classList.contains('rv')) {
          kids[ci].style.setProperty('--rv-d', Math.min(ci * 80, 480) + 'ms');
        }
      }
    }
  }

  /* reveal on scroll */
  var items = document.querySelectorAll('.rv');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('in');
          io.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    for (var i = 0; i < items.length; i++) io.observe(items[i]);
    /* anything already in view on load shows immediately */
    requestAnimationFrame(function () {
      for (var j = 0; j < items.length; j++) {
        var r = items[j].getBoundingClientRect();
        if (r.top < window.innerHeight * 0.92) items[j].classList.add('in');
      }
    });
  } else {
    for (var k = 0; k < items.length; k++) items[k].classList.add('in');
  }

  /* header state — passive, rAF-throttled, scrollY only */
  var hd = document.getElementById('hd');
  var ticking = false, state = false;
  function apply() {
    ticking = false;
    var s = (window.scrollY || window.pageYOffset || 0) > 14;
    if (hd && s !== state) { state = s; hd.classList.toggle('scrolled', s); }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(apply); }
  }, { passive: true });
  apply();

  /* mobile menu */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }
})();
