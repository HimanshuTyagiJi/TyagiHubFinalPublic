document.addEventListener("DOMContentLoaded", function () {
  var NAV_H = 65; // Header height
  var GAP = 20;
  var BREAKPOINT = 1024;

  var rightEl = document.querySelector(".layout-sidebar-right .sidebar-sticky-inner");
  var leftEl = document.querySelector(".layout-sidebar-left .sidebar-sticky-inner");
  var footerEl = document.querySelector("footer.premium-footer");

  function adjustSidebarHeight(el, minBreakpoint) {
    if (!el) return;

    if (window.innerWidth <= (minBreakpoint || BREAKPOINT)) {
      el.style.removeProperty("position");
      el.style.removeProperty("top");
      el.style.removeProperty("width");
      el.style.removeProperty("height");
      el.style.removeProperty("overflow-y");
      el.style.removeProperty("scrollbar-width");
      return;
    }

    var isHeaderHidden = document.documentElement.classList.contains("is-app-post");
    var topOffset = isHeaderHidden ? 12 : NAV_H;
    var bottomGap = document.documentElement.classList.contains("is-app") ? 76 : GAP;

    // Apply fixed to the INNER container so the outer wrapper keeps the grid spacing
    el.style.setProperty("position", "fixed", "important");
    el.style.setProperty("top", topOffset + "px", "important");
    el.style.setProperty("width", "280px", "important");
    el.style.setProperty("overflow-y", "auto", "important");
    el.style.setProperty("scrollbar-width", "thin", "important");

    var vh = window.innerHeight;
    var maxSidebarHeight = vh - topOffset - bottomGap;

    if (footerEl && footerEl.offsetParent !== null) {
      var footerRect = footerEl.getBoundingClientRect();
      if (footerRect.top < vh) {
        var availableHeight = footerRect.top - topOffset - bottomGap;
        var finalHeight = Math.max(0, availableHeight);
        el.style.setProperty("height", finalHeight + "px", "important");
        return;
      }
    }
    el.style.setProperty("height", maxSidebarHeight + "px", "important");
  }

  function handleResizeAndScroll() {
    window.requestAnimationFrame(function () {
      adjustSidebarHeight(leftEl, 1024);
      adjustSidebarHeight(rightEl, 1300);
    });
  }

  // Smooth wheel scrolling helper for sidebars when they overflow
  window.addEventListener("wheel", function (e) {
    if (window.innerWidth <= BREAKPOINT) return;

    var isOverLeft = leftEl && leftEl.contains(e.target);
    var isOverRight = rightEl && rightEl.contains(e.target);
    if (!isOverLeft && !isOverRight) return;

    var targetEl = isOverLeft ? leftEl : rightEl;
    if (targetEl.scrollHeight > targetEl.clientHeight) {
      var isAtTop = targetEl.scrollTop === 0;
      var isAtBottom = Math.abs(targetEl.scrollHeight - targetEl.scrollTop - targetEl.clientHeight) < 1;

      if ((e.deltaY < 0 && isAtTop) || (e.deltaY > 0 && isAtBottom)) {
        return;
      }
      e.stopPropagation();
    }
  }, { passive: false });

  window.addEventListener("scroll", handleResizeAndScroll, { passive: true });
  window.addEventListener("resize", handleResizeAndScroll, { passive: true });
  setTimeout(() => requestAnimationFrame(handleResizeAndScroll), 1500);
});
