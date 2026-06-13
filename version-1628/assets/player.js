function initVideoPlayer(video, cover, button, source) {
    if (!video || !source) {
        return;
    }

    var prepared = false;
    var hls = null;

    function prepare() {
        if (prepared) {
            return;
        }

        prepared = true;

        if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = source;
            return;
        }

        if (window.Hls && window.Hls.isSupported()) {
            hls = new window.Hls({
                enableWorker: true,
                lowLatencyMode: false
            });
            hls.loadSource(source);
            hls.attachMedia(video);
            return;
        }

        video.src = source;
    }

    function start() {
        prepare();

        if (cover) {
            cover.classList.add("is-hidden");
        }

        var playPromise = video.play();

        if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(function() {});
        }
    }

    if (cover) {
        cover.addEventListener("click", start);
    }

    if (button) {
        button.addEventListener("click", function(event) {
            event.stopPropagation();
            start();
        });
    }

    video.addEventListener("click", function() {
        if (video.paused) {
            start();
        }
    });

    window.addEventListener("pagehide", function() {
        if (hls) {
            hls.destroy();
            hls = null;
        }
    });
}
