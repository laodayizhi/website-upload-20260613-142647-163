(function () {
  function queryAll(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function initializeMobileNav() {
    var toggle = document.querySelector('[data-mobile-toggle]');
    var nav = document.querySelector('[data-mobile-nav]');

    if (!toggle || !nav) {
      return;
    }

    toggle.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
  }

  function initializeHero() {
    var hero = document.querySelector('[data-hero]');

    if (!hero) {
      return;
    }

    var slides = queryAll('[data-hero-slide]', hero);
    var dots = queryAll('[data-hero-dot]', hero);
    var activeIndex = 0;
    var timer = null;

    function showSlide(index) {
      activeIndex = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('active', slideIndex === activeIndex);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === activeIndex);
      });
    }

    function startTimer() {
      window.clearInterval(timer);
      timer = window.setInterval(function () {
        showSlide(activeIndex + 1);
      }, 5000);
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        showSlide(index);
        startTimer();
      });
    });

    if (slides.length > 0) {
      showSlide(0);
      startTimer();
    }
  }

  function initializeFilters() {
    var scopes = queryAll('[data-filter-scope]');

    scopes.forEach(function (scope) {
      var panel = scope.closest('main') || document;
      var keywordInput = panel.querySelector('[data-filter-keyword]');
      var yearSelect = panel.querySelector('[data-filter-year]');
      var regionSelect = panel.querySelector('[data-filter-region]');
      var typeSelect = panel.querySelector('[data-filter-type]');
      var countNode = panel.querySelector('[data-filter-count]');
      var cards = queryAll('.movie-card', scope);

      function normalize(value) {
        return String(value || '').trim().toLowerCase();
      }

      function applyFilters() {
        var keyword = normalize(keywordInput && keywordInput.value);
        var year = normalize(yearSelect && yearSelect.value);
        var region = normalize(regionSelect && regionSelect.value);
        var type = normalize(typeSelect && typeSelect.value);
        var visibleCount = 0;

        cards.forEach(function (card) {
          var haystack = normalize([
            card.dataset.title,
            card.dataset.year,
            card.dataset.region,
            card.dataset.type,
            card.dataset.category,
            card.dataset.tags,
            card.textContent
          ].join(' '));
          var matchKeyword = !keyword || haystack.indexOf(keyword) !== -1;
          var matchYear = !year || normalize(card.dataset.year) === year;
          var matchRegion = !region || normalize(card.dataset.region) === region;
          var matchType = !type || normalize(card.dataset.type) === type;
          var isVisible = matchKeyword && matchYear && matchRegion && matchType;

          card.classList.toggle('is-hidden', !isVisible);

          if (isVisible) {
            visibleCount += 1;
          }
        });

        if (countNode) {
          countNode.textContent = '当前显示 ' + visibleCount + ' 部影片，共 ' + cards.length + ' 部。';
        }
      }

      [keywordInput, yearSelect, regionSelect, typeSelect].forEach(function (control) {
        if (control) {
          control.addEventListener('input', applyFilters);
          control.addEventListener('change', applyFilters);
        }
      });

      applyFilters();
    });
  }

  function initializeImageFallback() {
    queryAll('img').forEach(function (image) {
      image.addEventListener('error', function () {
        image.classList.add('is-missing');
      }, { once: true });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initializeMobileNav();
    initializeHero();
    initializeFilters();
    initializeImageFallback();
  });
})();
