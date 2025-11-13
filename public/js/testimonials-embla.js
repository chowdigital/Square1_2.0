// Initialize Embla carousel for testimonials
import EmblaCarousel from "embla-carousel";

function initTestimonialsEmbla() {
  const viewport = document.querySelector(".embla__viewport");
  if (!viewport) return;
  const prevBtn = document.querySelector(".embla__prev");
  const nextBtn = document.querySelector(".embla__next");

  const embla = EmblaCarousel(viewport, {
    loop: true,
    align: "start",
    skipSnaps: false,
  });

  prevBtn && prevBtn.addEventListener("click", () => embla.scrollPrev());
  nextBtn && nextBtn.addEventListener("click", () => embla.scrollNext());

  // Optional: keyboard support
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") embla.scrollPrev();
    if (e.key === "ArrowRight") embla.scrollNext();
  });
}

// Run on DOM ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTestimonialsEmbla);
} else {
  initTestimonialsEmbla();
}
