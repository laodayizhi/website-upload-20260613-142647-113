(function () {
    function selectAll(selector, parent) {
        return Array.prototype.slice.call((parent || document).querySelectorAll(selector));
    }

    function setupMenu() {
        var toggle = document.querySelector("[data-menu-toggle]");
        var menu = document.querySelector("[data-nav-menu]");
        if (!toggle || !menu) {
            return;
        }
        toggle.addEventListener("click", function () {
            menu.classList.toggle("is-open");
        });
    }

    function setupSearchForms() {
        selectAll("[data-search-form]").forEach(function (form) {
            form.addEventListener("submit", function (event) {
                event.preventDefault();
                var input = form.querySelector("input[name='q']");
                var value = input ? input.value.trim() : "";
                if (value) {
                    window.location.href = "./search.html?q=" + encodeURIComponent(value);
                } else {
                    window.location.href = "./search.html";
                }
            });
        });
    }

    function setupHero() {
        var hero = document.querySelector("[data-hero]");
        if (!hero) {
            return;
        }
        var slides = selectAll("[data-hero-slide]", hero);
        var dots = selectAll("[data-hero-dot]", hero);
        var prev = hero.querySelector("[data-hero-prev]");
        var next = hero.querySelector("[data-hero-next]");
        if (!slides.length) {
            return;
        }
        var index = 0;
        var timer = null;

        function show(nextIndex) {
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("is-active", slideIndex === index);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("is-active", dotIndex === index);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(index + 1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        dots.forEach(function (dot, dotIndex) {
            dot.addEventListener("click", function () {
                show(dotIndex);
                start();
            });
        });
        if (prev) {
            prev.addEventListener("click", function () {
                show(index - 1);
                start();
            });
        }
        if (next) {
            next.addEventListener("click", function () {
                show(index + 1);
                start();
            });
        }
        hero.addEventListener("mouseenter", stop);
        hero.addEventListener("mouseleave", start);
        start();
    }

    function setupFilters() {
        var panels = selectAll("[data-filter-form]");
        panels.forEach(function (panel) {
            var list = panel.parentElement ? panel.parentElement.querySelector("[data-filter-list]") : null;
            var cards = list ? selectAll("[data-filter-card]", list) : [];
            var empty = panel.parentElement ? panel.parentElement.querySelector("[data-empty-state]") : null;
            var input = panel.querySelector("[data-filter-input]");
            var selects = selectAll("[data-filter-select]", panel);
            var params = new URLSearchParams(window.location.search);
            var initialQuery = params.get("q");
            if (initialQuery && input && !input.value) {
                input.value = initialQuery;
            }

            function applyFilters() {
                var query = input ? input.value.trim().toLowerCase() : "";
                var selected = {};
                selects.forEach(function (select) {
                    selected[select.getAttribute("data-filter-select")] = select.value;
                });
                var visible = 0;
                cards.forEach(function (card) {
                    var text = (card.getAttribute("data-search") || "").toLowerCase();
                    var ok = true;
                    if (query && text.indexOf(query) === -1) {
                        ok = false;
                    }
                    Object.keys(selected).forEach(function (key) {
                        if (selected[key] && (card.getAttribute("data-" + key) || "") !== selected[key]) {
                            ok = false;
                        }
                    });
                    card.hidden = !ok;
                    if (ok) {
                        visible += 1;
                    }
                });
                if (empty) {
                    empty.hidden = visible !== 0;
                }
            }

            if (input) {
                input.addEventListener("input", applyFilters);
            }
            selects.forEach(function (select) {
                select.addEventListener("change", applyFilters);
            });
            applyFilters();
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        setupMenu();
        setupSearchForms();
        setupHero();
        setupFilters();
    });
})();
