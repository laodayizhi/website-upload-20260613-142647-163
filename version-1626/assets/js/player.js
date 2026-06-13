(function () {
  function setStatus(node, message) {
    if (node) {
      node.textContent = message;
    }
  }

  function initializeMoviePlayer() {
    var video = document.querySelector('[data-movie-player]');
    var button = document.querySelector('[data-play-button]');
    var status = document.querySelector('[data-player-status]');

    if (!video || !button) {
      return;
    }

    var source = video.getAttribute('data-hls-src');
    var hasAttachedSource = false;
    var hlsInstance = null;

    function attachSource() {
      if (hasAttachedSource || !source) {
        return;
      }

      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = source;
        hasAttachedSource = true;
        setStatus(status, '已使用浏览器原生 HLS 能力加载播放源。');
        return;
      }

      if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 90
        });
        hlsInstance.loadSource(source);
        hlsInstance.attachMedia(video);
        hasAttachedSource = true;
        setStatus(status, '已初始化 HLS 播放器并加载 m3u8 播放源。');
        return;
      }

      video.src = source;
      hasAttachedSource = true;
      setStatus(status, '当前浏览器未检测到 HLS 扩展能力，已尝试直接加载播放源。');
    }

    button.addEventListener('click', function () {
      attachSource();
      button.classList.add('is-hidden');
      var playPromise = video.play();

      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(function () {
          button.classList.remove('is-hidden');
          setStatus(status, '浏览器阻止了自动播放，请再次点击视频控件播放。');
        });
      }
    });

    video.addEventListener('play', function () {
      button.classList.add('is-hidden');
    });

    video.addEventListener('error', function () {
      button.classList.remove('is-hidden');
      setStatus(status, '播放源加载失败，请刷新页面或切换浏览器后重试。');
    });

    window.addEventListener('beforeunload', function () {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initializeMoviePlayer);
})();
