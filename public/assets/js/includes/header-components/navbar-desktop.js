// Desktop Nav Scroll Logic
function initNavScroll() {
  const navContainer = document.getElementById('navbar-nav');
  const btnLeft = document.querySelector('.nav-scroll-btn--left');
  const btnRight = document.querySelector('.nav-scroll-btn--right');

  if (navContainer && btnLeft && btnRight) {
    const updateScrollButtons = () => {
      const scrollLeft = navContainer.scrollLeft;
      const maxScroll = navContainer.scrollWidth - navContainer.clientWidth;

      if (navContainer.scrollWidth <= navContainer.clientWidth) {
        navContainer.classList.add('no-overflow');
        btnLeft.classList.remove('visible');
        btnRight.classList.remove('visible');
      } else {
        navContainer.classList.remove('no-overflow');
        if (scrollLeft > 5) {
          btnLeft.classList.add('visible');
        } else {
          btnLeft.classList.remove('visible');
        }

        if (scrollLeft < maxScroll - 5) {
          btnRight.classList.add('visible');
        } else {
          btnRight.classList.remove('visible');
        }
      }
    };

    // Run on load and add listeners
    setTimeout(() => requestAnimationFrame(updateScrollButtons), 1500);
    navContainer.addEventListener('scroll', updateScrollButtons);
    window.addEventListener('resize', updateScrollButtons);

    const scrollAmount = 200;
    btnLeft.addEventListener('click', () => {
      navContainer.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });
    btnRight.addEventListener('click', () => {
      navContainer.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initNavScroll();
  
  // Set active class on the current navbar link
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('#navbar-nav a');
  
  navLinks.forEach(link => {
    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref === '#' || rawHref.startsWith('#')) {
      link.classList.remove('active');
      return;
    }
    
    const linkPath = new URL(link.href, window.location.origin).pathname;
    
    // Normalize path by stripping /hi for matching purposes
    let checkPath = currentPath;
    if (checkPath.startsWith('/hi/')) {
        checkPath = checkPath.substring(3);
        if (checkPath === '') checkPath = '/';
    }

    // Exact match for root-level, startsWith for subdirectories
    let isActive = false;
    if (linkPath === '/' || linkPath === '/hi/' || linkPath === '/index.html' || linkPath === '/hi/index.html') {
      isActive = (currentPath === linkPath || currentPath === linkPath + 'index.html');
    } else {
      isActive = checkPath.startsWith(linkPath);
    }
    
    if (isActive) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
});
