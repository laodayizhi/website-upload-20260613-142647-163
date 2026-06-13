(function () {
  function getQuery() {
    var params = new URLSearchParams(window.location.search);
    return (params.get('q') || '').trim();
  }

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function normalize(value) {
    return String(value || '').trim().toLowerCase();
  }

  function cardTemplate(movie) {
    var tags = movie.tags.slice(0, 3).map(function (tag) {
      return '      <span>' + escapeHtml(tag) + '</span>\n';
    }).join('');

    return '<article class="movie-card" data-title="' + escapeHtml(movie.title) + '" data-year="' + movie.year + '" data-region="' + escapeHtml(movie.region) + '" data-type="' + escapeHtml(movie.type) + '" data-category="' + escapeHtml(movie.category) + '" data-tags="' + escapeHtml(movie.tags.join(' ')) + '">\n'
      + '  <a class="poster-frame" href="movie/' + movie.code + '.html" aria-label="' + escapeHtml(movie.title) + '详情页">\n'
      + '    <img src="./' + movie.cover + '.jpg" alt="' + escapeHtml(movie.title) + '" loading="lazy">\n'
      + '    <span class="poster-shade"></span>\n'
      + '    <span class="poster-play">播放</span>\n'
      + '  </a>\n'
      + '  <div class="movie-card-body">\n'
      + '    <div class="movie-meta-line">\n'
      + '      <a href="category/' + movie.categorySlug + '.html">' + escapeHtml(movie.category) + '</a>\n'
      + '      <span>' + movie.year + '</span>\n'
      + '      <span>' + escapeHtml(movie.region) + '</span>\n'
      + '    </div>\n'
      + '    <h3><a href="movie/' + movie.code + '.html">' + escapeHtml(movie.title) + '</a></h3>\n'
      + '    <p>' + escapeHtml(movie.oneLine) + '</p>\n'
      + '    <div class="tag-row">\n' + tags + '    </div>\n'
      + '  </div>\n'
      + '</article>';
  }

  function initializeSearchPage() {
    var form = document.querySelector('[data-search-page-form]');
    var input = form && form.querySelector('input[name="q"]');
    var summary = document.querySelector('[data-search-summary]');
    var results = document.querySelector('[data-search-results]');
    var movies = window.SEARCH_MOVIES || [];
    var query = getQuery();

    if (!results) {
      return;
    }

    if (input) {
      input.value = query;
    }

    var normalizedQuery = normalize(query);
    var matched = movies.filter(function (movie) {
      if (!normalizedQuery) {
        return true;
      }

      var haystack = normalize([
        movie.title,
        movie.region,
        movie.type,
        movie.category,
        movie.year,
        movie.genre,
        movie.tags.join(' '),
        movie.oneLine
      ].join(' '));

      return haystack.indexOf(normalizedQuery) !== -1;
    });

    if (!normalizedQuery) {
      matched = matched.slice(0, 60);
    }

    if (summary) {
      summary.textContent = normalizedQuery
        ? '关键词 “' + query + '” 共找到 ' + matched.length + ' 部影片。'
        : '请输入关键词搜索；下方先展示最新 60 部影片。';
    }

    results.innerHTML = matched.map(cardTemplate).join('\n');
  }

  document.addEventListener('DOMContentLoaded', initializeSearchPage);
})();
