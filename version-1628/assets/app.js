(function() {
    var menuButton = document.querySelector(".mobile-menu-button");
    var mobilePanel = document.querySelector(".mobile-panel");

    if (menuButton && mobilePanel) {
        menuButton.addEventListener("click", function() {
            var expanded = menuButton.getAttribute("aria-expanded") === "true";
            menuButton.setAttribute("aria-expanded", expanded ? "false" : "true");
            mobilePanel.hidden = expanded;
            menuButton.textContent = expanded ? "☰" : "×";
        });
    }

    var hero = document.querySelector("[data-hero]");

    if (hero) {
        var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
        var dots = Array.prototype.slice.call(hero.querySelectorAll(".hero-dot"));
        var prev = hero.querySelector("[data-hero-prev]");
        var next = hero.querySelector("[data-hero-next]");
        var current = 0;
        var timer = null;

        function show(index) {
            if (!slides.length) {
                return;
            }

            current = (index + slides.length) % slides.length;
            slides.forEach(function(slide, slideIndex) {
                slide.classList.toggle("is-active", slideIndex === current);
            });
            dots.forEach(function(dot, dotIndex) {
                dot.classList.toggle("is-active", dotIndex === current);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function() {
                show(current + 1);
            }, 5000);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        if (prev) {
            prev.addEventListener("click", function() {
                show(current - 1);
                start();
            });
        }

        if (next) {
            next.addEventListener("click", function() {
                show(current + 1);
                start();
            });
        }

        dots.forEach(function(dot, index) {
            dot.addEventListener("click", function() {
                show(index);
                start();
            });
        });

        hero.addEventListener("mouseenter", stop);
        hero.addEventListener("mouseleave", start);
        show(0);
        start();
    }

    function normalize(value) {
        return (value || "").toString().trim().toLowerCase();
    }

    function filterCards(scope, options) {
        var cards = Array.prototype.slice.call(scope.querySelectorAll(".movie-card"));
        var emptyState = document.querySelector(".empty-state");
        var matched = 0;
        var q = normalize(options.q);
        var year = normalize(options.year);
        var type = normalize(options.type);
        var category = normalize(options.category);

        cards.forEach(function(card) {
            var keywords = normalize(card.getAttribute("data-keywords") + " " + card.getAttribute("data-title"));
            var cardYear = normalize(card.getAttribute("data-year"));
            var cardType = normalize(card.getAttribute("data-type"));
            var cardCategory = normalize(card.getAttribute("data-category"));
            var visible = true;

            if (q && keywords.indexOf(q) === -1) {
                visible = false;
            }

            if (year && cardYear !== year) {
                visible = false;
            }

            if (type && cardType !== type) {
                visible = false;
            }

            if (category && cardCategory !== category) {
                visible = false;
            }

            card.hidden = !visible;

            if (visible) {
                matched += 1;
            }
        });

        if (emptyState) {
            emptyState.hidden = matched !== 0;
        }
    }

    var searchPage = document.querySelector("[data-search-page]");

    if (searchPage) {
        var searchInput = searchPage.querySelector(".search-input");
        var searchYear = searchPage.querySelector(".search-year");
        var searchType = searchPage.querySelector(".search-type");
        var searchCategory = searchPage.querySelector(".search-category");
        var results = document.querySelector(".search-results");
        var params = new URLSearchParams(window.location.search);
        var initialQuery = params.get("q") || "";

        if (searchInput) {
            searchInput.value = initialQuery;
        }

        function runSearch() {
            filterCards(results || document, {
                q: searchInput ? searchInput.value : "",
                year: searchYear ? searchYear.value : "",
                type: searchType ? searchType.value : "",
                category: searchCategory ? searchCategory.value : ""
            });
        }

        [searchInput, searchYear, searchType, searchCategory].forEach(function(input) {
            if (input) {
                input.addEventListener("input", runSearch);
                input.addEventListener("change", runSearch);
            }
        });

        runSearch();
    }

    var categoryFilter = document.querySelector("[data-category-filter]");

    if (categoryFilter) {
        var categoryInput = categoryFilter.querySelector(".inline-filter-input");
        var categoryYear = categoryFilter.querySelector(".inline-filter-year");
        var categoryType = categoryFilter.querySelector(".inline-filter-type");
        var categoryGrid = document.querySelector(".archive-grid");

        function runCategoryFilter() {
            filterCards(categoryGrid || document, {
                q: categoryInput ? categoryInput.value : "",
                year: categoryYear ? categoryYear.value : "",
                type: categoryType ? categoryType.value : "",
                category: ""
            });
        }

        [categoryInput, categoryYear, categoryType].forEach(function(input) {
            if (input) {
                input.addEventListener("input", runCategoryFilter);
                input.addEventListener("change", runCategoryFilter);
            }
        });
    }
})();
