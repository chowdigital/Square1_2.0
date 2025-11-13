// Isotope + imagesLoaded filter for blog posts (uses CDN UMD builds)
(function () {
  // Load Isotope and imagesLoaded via dynamic script injection (UMD builds from jsdelivr)
  function loadScript(src, onload) {
    var s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = onload;
    document.head.appendChild(s);
  }

  function initIsotope() {
    if (!window.Isotope) {
      console.warn("Isotope not loaded");
      return;
    }
    var elem = document.querySelector("#blog-post-list");
    if (!elem) return;

    // create isotope instance, but only layout after imagesLoaded
    // eslint-disable-next-line no-undef
    var iso = new Isotope(elem, {
      itemSelector: "li[data-categories]",
      layoutMode: "masonry",
      percentPosition: true,
      masonry: { columnWidth: "li[data-categories]" },
      transitionDuration: "0.45s",
    });

    // ensure images are loaded before layout
    if (window.imagesLoaded) {
      imagesLoaded(elem, function () {
        iso.layout();
      });
    }

    var buttons = document.querySelectorAll(".filter-btn");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        var filter = btn.getAttribute("data-filter");
        var selector =
          filter && filter !== "all"
            ? '[data-categories*="' + filter + '"]'
            : "*";
        iso.arrange({ filter: selector });

        // Toggle active class for styling; keep original color classes on buttons
        buttons.forEach(function (b) {
          b.setAttribute("aria-pressed", "false");
          b.classList.remove("is-active");
        });
        btn.setAttribute("aria-pressed", "true");
        btn.classList.add("is-active");
      });
    });
  }

  // load imagesLoaded first, then Isotope
  loadScript(
    "https://cdn.jsdelivr.net/npm/imagesloaded@5/imagesloaded.pkgd.min.js",
    function () {
      loadScript(
        "https://cdn.jsdelivr.net/npm/isotope-layout@3/dist/isotope.pkgd.min.js",
        function () {
          // initialize after both load
          if (document.readyState === "loading")
            document.addEventListener("DOMContentLoaded", initIsotope);
          else initIsotope();
        }
      );
    }
  );
})();
