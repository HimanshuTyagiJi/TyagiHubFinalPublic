document.addEventListener("DOMContentLoaded", function () {
  var BREAKPOINT = 1024;
  var hNavEl = document.querySelector(".horizontal-nav-wrapper");
  var mainContentEl = document.querySelector(".main-content");

  // Positions horizontal nav exactly over the main-content area.
  // Handles all 4 layout cases automatically:
  // - layout-full          : full width, starts from left edge
  // - layout-left-sidebar  : starts after left sidebar, goes to right edge
  // - layout-right-sidebar : starts from left edge, stops before right sidebar
  // - layout-both-sidebars : between both sidebars
  function positionHorizontalNav() {
    if (!hNavEl || !mainContentEl) return;

    if (window.innerWidth <= BREAKPOINT) {
      // Mobile: CSS handles positioning, remove JS overrides
      hNavEl.style.removeProperty("left");
      hNavEl.style.removeProperty("width");
      hNavEl.style.removeProperty("max-width");
      return;
    }

    var rect = mainContentEl.getBoundingClientRect();
    hNavEl.style.setProperty("left", rect.left + "px", "important");
    hNavEl.style.setProperty("width", rect.width + "px", "important");
    hNavEl.style.setProperty("max-width", "none", "important");
  }

  window.addEventListener("resize", function () {
    window.requestAnimationFrame(positionHorizontalNav);
  }, { passive: true });

  positionHorizontalNav();
});
