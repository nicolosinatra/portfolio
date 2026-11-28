/* Evento caricamento pagina vuoto */
$( document ).ready(function() {
	document.querySelectorAll('.contact-info p').forEach(function(p) {
    p.setAttribute('data-marquee', p.textContent);
  });
});

/* Scrollare la pagina fino all'inizio con click */
$(".backtotop").click(function() {
  $("html").animate({ scrollTop: 0 }, "slow");
});

$(".plus-icon").on("click", function() {
  $(this).toggleClass("active");
});

$(document).ready(function () {
  $("#menuToggle").on("click", function () {
    $("#voci-menu").toggleClass("open");
    if ($("#voci-menu").hasClass("open")) {
      // mostra con cascata: ritardo progressivo per ogni voce
      $("#voci-menu .voce-menu").each(function (i) {
        const delay = i * 0.1; // seconds
        $(this).css({
          "transition-delay": delay + "s"
        });
      });
    } else {
      // reset
      $("#voci-menu .voce-menu").css({
        "transition-delay": "0.15s"
      });
    }
  });
});


$(document).ready(function () {
    $(".slider-container").each(function () {
      const $container = $(this);
      const $slider = $container.find(".slider");
      const $slides = $container.find(".slides");
      const $images = $container.find(".slides img");
      const $prevBtn = $container.find(".prev");
      const $nextBtn = $container.find(".next");

      let index = 0;

      function updateSlider() {
        const slideWidth = $slider.width();
        $slides.css("transform", `translateX(-${index * slideWidth}px)`);
      }

      function nextSlide() {
        index = (index + 1) % $images.length;
        updateSlider();
      }

      function prevSlide() {
        index = (index - 1 + $images.length) % $images.length;
        updateSlider();
      }

      $nextBtn.on("click", nextSlide);
      $prevBtn.on("click", prevSlide);

      // Aggiorna posizione quando si ridimensiona
      $(window).on("resize", updateSlider);
    });
  
  });

// Anni dei progetti (pagina index): position: sticky in CSS.
// Qui calcoliamo solo il "top" di ogni anno per impilarli sotto la navbar,
// segnaliamo quali sono bloccati (per la linea sotto) e gestiamo il click.
$(document).ready(function () {
  const list = document.querySelector('.project-list');
  if (!list) return;

  const header = document.querySelector('.header-fixed');
  const menu = document.getElementById('voci-menu');
  const pageWrap = document.querySelector('.desktop-index');
  const years = Array.from(list.querySelectorAll('.anni-progetti-menu'));
  let stickyTops = [];

  // contenitore di scroll attivo: su iOS mobile è .main-index-progetti, altrimenti la finestra
  function getScroller() {
    return document.body.classList.contains('use-inner-scroll')
      ? document.querySelector('.main-index-progetti')
      : null; // null = window
  }

  function getScrollTop(scroller) {
    return scroller ? scroller.scrollTop : (window.pageYOffset || document.documentElement.scrollTop);
  }

  function layout() {
    // misura la navbar solo a menù chiuso (aperto è più alta)
    if (header && !(menu && menu.classList.contains('open'))) {
      const h = Math.round(header.getBoundingClientRect().height);
      pageWrap.style.setProperty('--index-header-h', h + 'px');
    }
    const base = parseFloat(getComputedStyle(pageWrap).getPropertyValue('--index-header-h')) || 0;

    let top = base;
    stickyTops = years.map(function (el) {
      const t = top;
      el.style.top = t + 'px';
      top += el.offsetHeight;
      return t;
    });
    updateStuck();
  }

  function updateStuck() {
    const scrolled = getScrollTop(getScroller()) > 0;
    years.forEach(function (el, i) {
      const stuck = scrolled && el.getBoundingClientRect().top <= stickyTops[i] + 1;
      el.classList.toggle('is-stuck', stuck);
    });
  }

  // gli eventi di scroll non risalgono il DOM: in fase di capture li prendiamo
  // sia dalla finestra sia da .main-index-progetti
  let ticking = false;
  document.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; updateStuck(); });
  }, { capture: true, passive: true });

  window.addEventListener('resize', layout);
  window.addEventListener('load', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  layout();

  // click su un anno: porta il primo progetto di quell'anno subito sotto l'anno bloccato
  years.forEach(function (el, i) {
    el.addEventListener('click', function () {
      const first = el.nextElementSibling && el.nextElementSibling.classList.contains('project')
        ? el.nextElementSibling
        : el;
      const scroller = getScroller();
      const current = getScrollTop(scroller);
      const viewTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const target = Math.max(0, Math.round(
        first.getBoundingClientRect().top - viewTop + current - (stickyTops[i] + el.offsetHeight)
      ));
      (scroller || window).scrollTo({ top: target, behavior: 'smooth' });
    });
  });
});


const page = document.body.dataset.page || '';

// controlla se un elemento è scrollabile verticalmente
function isElementScrollable(el) {
  if (!el || el === document.documentElement) return false;
  const style = window.getComputedStyle(el);
  const overflowY = style.overflowY;
  const canScroll = el.scrollHeight > el.clientHeight;
  const isOverflowAuto = (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay');
  return canScroll && isOverflowAuto;
}

function isTouchInsideScrollable(e) {
  let node = e.target;
  while (node && node !== document.documentElement) {
    if (node.classList && node.classList.contains('main-index-progetti')) return true;
    if (isElementScrollable(node)) return true;
    node = node.parentNode;
  }
  return false;
}

/* listener che permette scroll dentro elementi scrollabili (.main-index-progetti ecc.)
   e blocca il resto */
function blockAllowInner(e) {
  if (isTouchInsideScrollable(e)) return;
  e.preventDefault();
}

/* listener che blocca TUTTO */
function blockAll(e) {
  e.preventDefault();
}

function isiOS() {
  return /iP(hone|od|ad)/.test(navigator.platform) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

let _touchListenerAttached = false;
let _touchMode = null; // 'inner' | 'block' | null

function enableNoScrollIfMobile() {
  // regole: su iOS mobile attiva comportamento; sulle altre piattaforme non intervenire
  const isMobileIOS = isiOS() && window.innerWidth < 1024; // adatta breakpoint se serve

  // scegli la modalità desiderata per la pagina
  // progetti-index -> modalità "inner" (scroll dentro .main-index-progetti)
  // index, about -> modalità "block" (nessuno scroll)
  let desiredMode = null;
  if (!isMobileIOS) {
    desiredMode = null;
  } else if (page === "progetti-index" || page === "index-progetti") {
    desiredMode = 'inner';
  } else if (page === "home" || page === "about") {
    desiredMode = 'block';
  } else {
    desiredMode = null;
  }

  // niente da fare se già nello stato voluto
  if (desiredMode === _touchMode) return;

  // rimuovi stato precedente
  if (_touchListenerAttached) {
    document.removeEventListener('touchmove', _touchMode === 'block' ? blockAll : blockAllowInner, { passive: false });
    document.body.classList.remove('use-inner-scroll');
    _touchListenerAttached = false;
    _touchMode = null;
  }

  // applica nuovo stato
  if (desiredMode === 'inner') {
    document.body.classList.add('use-inner-scroll'); // CSS rende .main-index-progetti scrollabile
    document.addEventListener('touchmove', blockAllowInner, { passive: false });
    _touchListenerAttached = true;
    _touchMode = 'inner';
  } else if (desiredMode === 'block') {
    // blocca tutto (utile per home/about)
    document.addEventListener('touchmove', blockAll, { passive: false });
    _touchListenerAttached = true;
    _touchMode = 'block';
  } else {
    // nessuna azione su dispositivi non iOS o viewport ampie
    _touchMode = null;
  }
}

enableNoScrollIfMobile();
window.addEventListener("resize", enableNoScrollIfMobile);


function setAppHeight() {
  document.documentElement.style.setProperty('--app-height', `${window.innerHeight}px`);
}
window.addEventListener('resize', setAppHeight);
setAppHeight();

