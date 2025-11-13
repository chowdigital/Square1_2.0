// GSAP Flip filter for blog posts (ES module, uses CDN ESM builds)
// Imports from skypack CDN so no bundler changes are required.
import gsap from "https://cdn.skypack.dev/gsap";
import { Flip } from "https://cdn.skypack.dev/gsap/Flip";

gsap.registerPlugin(Flip);

function init(
  containerSelector = "#filterable-blog-posts",
  controlSelector = ".filter-btn"
) {
  // container is the wrapper around the filter controls + list
  const container = document.querySelector(containerSelector);
  if (!container) return;
  const controls = Array.from(document.querySelectorAll(controlSelector));
  const cards = () =>
    Array.from(
      container.querySelectorAll("#blog-post-list li[data-categories]")
    );

  function setActive(btn) {
    controls.forEach((b) => {
      b.setAttribute("aria-pressed", "false");
      b.classList.remove("bg-gray-200");
      b.classList.add("bg-white");
      b.classList.remove("active");
    });
    btn.setAttribute("aria-pressed", "true");
    btn.classList.remove("bg-white");
    btn.classList.add("bg-gray-200");
    btn.classList.add("active");
  }

  controls.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const filter = btn.getAttribute("data-filter");

      const items = cards();

      // partition items into willHide, willRemain, willAppear
      const willHide = [];
      const willRemain = [];
      const willAppear = [];

      items.forEach((item) => {
        const cats = (item.dataset.categories || "")
          .split(/\s+/)
          .filter(Boolean);
        const matches = !filter || filter === "all" || cats.includes(filter);
        const visible = getComputedStyle(item).display !== "none";
        if (visible && !matches) willHide.push(item);
        else if (visible && matches) willRemain.push(item);
        else if (!visible && matches) willAppear.push(item);
      });

      const startHeight = container.offsetHeight;

      // compute final target height (when willHide removed and willAppear visible)
      let endHeight = startHeight;
      try {
        const prev = new Map();
        willHide.forEach((n) => prev.set(n, n.style.display));
        willAppear.forEach((n) => prev.set(n, n.style.display));
        willHide.forEach((n) => (n.style.display = "none"));
        willAppear.forEach((n) => (n.style.display = ""));
        endHeight = container.offsetHeight;
        // revert
        prev.forEach((v, n) => {
          n.style.display = v;
        });
      } catch (err) {
        // fallback: keep endHeight as startHeight
        endHeight = startHeight;
      }

      // ensure overflow is hidden while we control height
      container.style.overflow = "hidden";

      const hideDur = 0.18;
      const growDur = 0.18;
      const flipDur = 0.6;
      const shrinkDur = 0.36;
      const appearDur = 0.28;
      const afterHide = () => {
        const isGrowing = endHeight > startHeight;

        const runFlip = () => {
          // capture state for all items BEFORE removing willHide so moving items animate from their original positions
          const state = Flip.getState(items);

          // temporarily raise moving items so their transforms paint above others
          try {
            gsap.set(willRemain, { zIndex: 2, position: "relative" });
          } catch (e) {}

          // now remove willHide from flow to create the new layout
          willHide.forEach((n) => {
            n.style.display = "none";
            n.style.opacity = "";
            n.style.transform = "";
          });

          // then animate moving items from previous state to new positions
          Flip.from(state, {
            duration: flipDur,
            stagger: 0.03,
            absolute: true,
            ease: "power2.out",
            onComplete() {
              // clear temporary zIndex/position after flip
              try {
                gsap.set(willRemain, { clearProps: "zIndex,position" });
              } catch (e) {}
              // Step 3: reveal willAppear explicitly using fromTo
              if (willAppear.length) {
                willAppear.forEach((n) => {
                  n.style.display = "";
                });
                gsap.fromTo(
                  willAppear,
                  { opacity: 0, y: 6 },
                  {
                    opacity: 1,
                    y: 0,
                    duration: appearDur,
                    stagger: 0.02,
                    ease: "power1.out",
                    onComplete: () => {
                      container.style.height = "";
                      container.style.overflow = "";
                    },
                  }
                );
              } else {
                container.style.height = "";
                container.style.overflow = "";
              }
            },
          });
        };

        if (isGrowing) {
          // grow first so there's space for appearing items; capture state before removing willHide will already be done inside runFlip
          gsap.to(container, {
            height: endHeight,
            duration: growDur,
            ease: "power1.out",
            onComplete() {
              runFlip();
            },
          });
        } else {
          // lock start height and run flip (willHide removal happens inside runFlip)
          container.style.height = startHeight + "px";
          runFlip();
        }
      };

      if (willHide.length) {
        gsap.delayedCall(hideDur + 0.02, afterHide);
      } else {
        afterHide();
      }

      // If shrinking (no appearing items) we need to animate container down after flip completes.
      // To keep code simple, if not growing and no willAppear, we'll schedule a shrink after flip duration.
      if (endHeight <= startHeight && willAppear.length === 0) {
        gsap.delayedCall(hideDur + flipDur + 0.02, () => {
          gsap.to(container, {
            height: endHeight,
            duration: shrinkDur,
            ease: "power2.out",
            onComplete() {
              container.style.height = "";
              container.style.overflow = "";
            },
          });
        });
      }

      setActive(btn);
    });

    btn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        btn.click();
      }
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => init());
} else {
  init();
}
