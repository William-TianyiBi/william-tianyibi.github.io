// aHR0cHM6Ly9naXRodWIuY29tL2x1b3N0MjYvYWNhZGVtaWMtaG9tZXBhZ2U=
if (window.jQuery) {
window.jQuery(function ($) {
    lazyLoadOptions = {
        scrollDirection: 'vertical',
        effect: 'fadeIn',
        effectTime: 300,
        placeholder: "",
        onError: function(element) {
            console.log('[lazyload] Error loading ' + element.data('src'));
        },
        afterLoad: function(element) {
            if (element.is('img')) {
                // remove background-image style
                element.css('background-image', 'none');
            } else if (element.is('div')) {
                // set the style to background-size: cover; 
                element.css('background-size', 'cover');
                element.css('background-position', 'center');
            }
        }
    }

    $('img.lazy, div.lazy:not(.always-load)').Lazy({visibleOnly: true, ...lazyLoadOptions});
    $('div.lazy.always-load').Lazy({visibleOnly: false, ...lazyLoadOptions});

    $('[data-toggle="tooltip"]').tooltip()

    var $grid = $('.grid').masonry({
        "percentPosition": true,
        "itemSelector": ".grid-item",
        "columnWidth": ".grid-sizer"
    });
    // layout Masonry after each image loads
    $grid.imagesLoaded().progress(function () {
        $grid.masonry('layout');
    });

    $(".lazy").on("load", function () {
        $grid.masonry('layout');
    });
});
}

// Silent inline previews, independent of the site's jQuery plugins.
(function () {
    function initializePreviews() {
        var videos = Array.from(document.querySelectorAll('.publication-preview'));
        var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        var visible = new WeakMap();

        function update(video) {
            if (document.hidden || !visible.get(video) || video.dataset.userPaused === 'true' ||
                (reduceMotion.matches && video.dataset.userStarted !== 'true')) {
                video.pause();
                return;
            }
            var playing = video.play();
            if (playing && typeof playing.catch === 'function') {
                playing.catch(function () {
                    // Keep the poster visible when autoplay is unavailable.
                });
            }
        }

        videos.forEach(function (video) {
            video.muted = true;
            video.defaultMuted = true;
            visible.set(video, true);
            function togglePreview() {
                if (video.paused) {
                    video.dataset.userPaused = 'false';
                    video.dataset.userStarted = 'true';
                } else {
                    video.dataset.userPaused = 'true';
                }
                update(video);
            }
            video.addEventListener('click', togglePreview);
            video.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    togglePreview();
                }
            });
            update(video);
        });

        if ('IntersectionObserver' in window) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    visible.set(entry.target, entry.isIntersecting);
                    update(entry.target);
                });
            }, { threshold: 0.05 });
            videos.forEach(function (video) { observer.observe(video); });
        }
        document.addEventListener('visibilitychange', function () {
            videos.forEach(update);
        });
        if (reduceMotion.addEventListener) {
            reduceMotion.addEventListener('change', function () { videos.forEach(update); });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializePreviews);
    } else {
        initializePreviews();
    }
})();
