(function () {
  function initStaticMoviePlayer(sourceUrl) {
    var video = document.getElementById("movie-player");
    var cover = document.getElementById("player-cover");
    var togglePlay = document.getElementById("toggle-play");
    var toggleMute = document.getElementById("toggle-mute");
    var toggleFullscreen = document.getElementById("toggle-fullscreen");
    var hls = null;
    var loaded = false;

    if (!video || !sourceUrl) {
      return;
    }

    function load() {
      if (loaded) {
        return;
      }

      loaded = true;

      if (window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hls.loadSource(sourceUrl);
        hls.attachMedia(video);
        hls.on(window.Hls.Events.ERROR, function (eventName, data) {
          if (!data || !data.fatal || !hls) {
            return;
          }

          if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
            hls.startLoad();
          } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
            hls.recoverMediaError();
          } else {
            hls.destroy();
          }
        });
      } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = sourceUrl;
      }
    }

    function hideCover() {
      if (cover) {
        cover.classList.add("is-hidden");
      }
    }

    function play() {
      load();
      hideCover();
      var request = video.play();

      if (request && typeof request.catch === "function") {
        request.catch(function () {});
      }
    }

    function toggle() {
      if (video.paused) {
        play();
      } else {
        video.pause();
      }
    }

    if (cover) {
      cover.addEventListener("click", play);
    }

    if (togglePlay) {
      togglePlay.addEventListener("click", toggle);
    }

    if (toggleMute) {
      toggleMute.addEventListener("click", function () {
        video.muted = !video.muted;
        toggleMute.textContent = video.muted ? "取消静音" : "静音";
      });
    }

    if (toggleFullscreen) {
      toggleFullscreen.addEventListener("click", function () {
        var target = video.parentElement || video;

        if (document.fullscreenElement) {
          document.exitFullscreen();
        } else if (target.requestFullscreen) {
          target.requestFullscreen();
        }
      });
    }

    video.addEventListener("click", toggle);
    video.addEventListener("play", hideCover);
    window.addEventListener("pagehide", function () {
      if (hls) {
        hls.destroy();
      }
    });
  }

  window.initStaticMoviePlayer = initStaticMoviePlayer;
})();
