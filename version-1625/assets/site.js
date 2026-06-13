(function () {
  function qs(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function qsa(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function normalize(value) {
    return (value || '').toString().toLowerCase().trim();
  }

  function initMenu() {
    var button = qs('.menu-button');
    var menu = qs('.mobile-nav');
    if (!button || !menu) {
      return;
    }
    button.addEventListener('click', function () {
      menu.classList.toggle('open');
    });
  }

  function initHero() {
    var slides = qsa('.hero-slide');
    var dots = qsa('.hero-dot');
    if (!slides.length) {
      return;
    }
    var index = 0;
    var timer = null;

    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle('active', i === index);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === index);
      });
    }

    function play() {
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5200);
    }

    function restart() {
      if (timer) {
        window.clearInterval(timer);
      }
      play();
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(Number(dot.getAttribute('data-slide')) || 0);
        restart();
      });
    });

    var prev = qs('[data-hero-prev]');
    var next = qs('[data-hero-next]');
    if (prev) {
      prev.addEventListener('click', function () {
        show(index - 1);
        restart();
      });
    }
    if (next) {
      next.addEventListener('click', function () {
        show(index + 1);
        restart();
      });
    }
    play();
  }

  function initFilters() {
    var searchInputs = qsa('.movie-search');
    var selects = qsa('.movie-select');
    var cards = qsa('.searchable-grid .movie-card, .searchable-grid .rank-card');
    if (!cards.length) {
      return;
    }

    function apply() {
      var query = normalize(searchInputs.map(function (input) {
        return input.value;
      }).join(' '));
      var selectValues = {};
      selects.forEach(function (select) {
        var key = select.getAttribute('data-filter');
        if (key) {
          selectValues[key] = normalize(select.value);
        }
      });
      cards.forEach(function (card) {
        var text = normalize([
          card.getAttribute('data-title'),
          card.getAttribute('data-year'),
          card.getAttribute('data-region'),
          card.getAttribute('data-type'),
          card.getAttribute('data-genre'),
          card.getAttribute('data-keywords')
        ].join(' '));
        var matched = !query || text.indexOf(query) !== -1;
        Object.keys(selectValues).forEach(function (key) {
          var value = selectValues[key];
          if (value && normalize(card.getAttribute('data-' + key)) !== value) {
            matched = false;
          }
        });
        card.classList.toggle('is-hidden-by-filter', !matched);
      });
    }

    var params = new URLSearchParams(window.location.search);
    var q = params.get('q');
    if (q) {
      searchInputs.forEach(function (input) {
        input.value = q;
      });
    }
    searchInputs.forEach(function (input) {
      input.addEventListener('input', apply);
    });
    selects.forEach(function (select) {
      select.addEventListener('change', apply);
    });
    apply();
  }

  function setupMoviePlayer(source) {
    var video = document.getElementById('moviePlayer');
    var overlay = document.getElementById('playerOverlay');
    if (!video || !source) {
      return;
    }
    var attached = false;
    var hls = null;

    function attach() {
      if (attached) {
        return;
      }
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = source;
      } else if (window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls();
        hls.loadSource(source);
        hls.attachMedia(video);
      } else {
        video.src = source;
      }
      attached = true;
    }

    function start() {
      attach();
      if (overlay) {
        overlay.classList.add('is-hidden');
      }
      var attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(function () {
          if (overlay) {
            overlay.classList.remove('is-hidden');
          }
        });
      }
    }

    if (overlay) {
      overlay.addEventListener('click', start);
    }
    video.addEventListener('click', function () {
      if (video.paused) {
        start();
      }
    });
    video.addEventListener('play', function () {
      if (overlay) {
        overlay.classList.add('is-hidden');
      }
    });
    video.addEventListener('ended', function () {
      if (hls && typeof hls.stopLoad === 'function') {
        hls.stopLoad();
      }
    });
  }

  window.setupMoviePlayer = setupMoviePlayer;

  document.addEventListener('DOMContentLoaded', function () {
    initMenu();
    initHero();
    initFilters();
  });
})();
