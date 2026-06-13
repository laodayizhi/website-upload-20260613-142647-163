(function () {
  var menuButton = document.querySelector('[data-menu-toggle]');
  var mobileNav = document.querySelector('[data-mobile-nav]');

  if (menuButton && mobileNav) {
    menuButton.addEventListener('click', function () {
      mobileNav.classList.toggle('open');
      document.body.classList.toggle('menu-open', mobileNav.classList.contains('open'));
    });
  }

  var slides = Array.prototype.slice.call(document.querySelectorAll('.hero-slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));
  var prevButton = document.querySelector('[data-hero-prev]');
  var nextButton = document.querySelector('[data-hero-next]');
  var currentSlide = 0;
  var heroTimer = null;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }

    currentSlide = (index + slides.length) % slides.length;

    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle('is-active', slideIndex === currentSlide);
    });

    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle('is-active', dotIndex === currentSlide);
    });
  }

  function scheduleHero() {
    if (heroTimer) {
      window.clearInterval(heroTimer);
    }

    if (slides.length > 1) {
      heroTimer = window.setInterval(function () {
        showSlide(currentSlide + 1);
      }, 5200);
    }
  }

  if (slides.length) {
    showSlide(0);
    scheduleHero();

    if (prevButton) {
      prevButton.addEventListener('click', function () {
        showSlide(currentSlide - 1);
        scheduleHero();
      });
    }

    if (nextButton) {
      nextButton.addEventListener('click', function () {
        showSlide(currentSlide + 1);
        scheduleHero();
      });
    }

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        showSlide(dotIndex);
        scheduleHero();
      });
    });
  }

  var searchForm = document.querySelector('[data-home-search]');

  if (searchForm) {
    searchForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var input = searchForm.querySelector('input');
      var query = input ? input.value.trim() : '';
      var target = './all-movies.html';

      if (query) {
        target += '?q=' + encodeURIComponent(query);
      }

      window.location.href = target;
    });
  }

  var filterPanel = document.querySelector('[data-filter-panel]');

  if (filterPanel) {
    var filterInput = filterPanel.querySelector('[data-filter-input]');
    var filterType = filterPanel.querySelector('[data-filter-type]');
    var filterRegion = filterPanel.querySelector('[data-filter-region]');
    var filterYear = filterPanel.querySelector('[data-filter-year]');
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-card]'));
    var emptyState = document.querySelector('[data-empty-state]');
    var queryParams = new URLSearchParams(window.location.search);
    var initialQuery = queryParams.get('q') || '';

    if (filterInput && initialQuery) {
      filterInput.value = initialQuery;
    }

    function normalize(value) {
      return String(value || '').toLowerCase();
    }

    function applyFilters() {
      var text = normalize(filterInput ? filterInput.value.trim() : '');
      var type = filterType ? filterType.value : '';
      var region = filterRegion ? filterRegion.value : '';
      var year = filterYear ? filterYear.value : '';
      var visible = 0;

      cards.forEach(function (card) {
        var haystack = normalize([
          card.getAttribute('data-title'),
          card.getAttribute('data-type'),
          card.getAttribute('data-region'),
          card.getAttribute('data-year'),
          card.getAttribute('data-genre')
        ].join(' '));
        var matchText = !text || haystack.indexOf(text) !== -1;
        var matchType = !type || card.getAttribute('data-type') === type;
        var matchRegion = !region || card.getAttribute('data-region') === region;
        var matchYear = !year || card.getAttribute('data-year') === year;
        var show = matchText && matchType && matchRegion && matchYear;

        card.hidden = !show;

        if (show) {
          visible += 1;
        }
      });

      if (emptyState) {
        emptyState.hidden = visible !== 0;
      }
    }

    [filterInput, filterType, filterRegion, filterYear].forEach(function (control) {
      if (control) {
        control.addEventListener('input', applyFilters);
        control.addEventListener('change', applyFilters);
      }
    });

    applyFilters();
  }

  var player = document.getElementById('movie-player');
  var playerJson = document.getElementById('player-json');

  if (player && playerJson) {
    var overlay = document.querySelector('[data-player-overlay]');
    var payload = {};
    var attached = false;

    try {
      payload = JSON.parse(playerJson.textContent || '{}');
    } catch (error) {
      payload = {};
    }

    function attachPlayer() {
      if (attached || !payload.source) {
        return;
      }

      attached = true;

      if (player.canPlayType('application/vnd.apple.mpegurl')) {
        player.src = payload.source;
      } else if (window.Hls && window.Hls.isSupported()) {
        var hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: false
        });
        hls.loadSource(payload.source);
        hls.attachMedia(player);
      } else {
        player.src = payload.source;
      }
    }

    function startPlayer() {
      attachPlayer();

      if (overlay) {
        overlay.classList.add('is-hidden');
      }

      var promise = player.play();

      if (promise && typeof promise.catch === 'function') {
        promise.catch(function () {
          if (overlay) {
            overlay.classList.remove('is-hidden');
          }
        });
      }
    }

    if (overlay) {
      overlay.addEventListener('click', startPlayer);
    }

    player.addEventListener('click', function () {
      if (player.paused) {
        startPlayer();
      }
    });

    player.addEventListener('play', function () {
      if (overlay) {
        overlay.classList.add('is-hidden');
      }
    });
  }
})();
