// Mobile Slide-in Sidebar Logic
function openSidebar() {
  const sidebar = document.getElementById('mobile-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (sidebar && backdrop) {
    sidebar.classList.add('active');
    backdrop.classList.add('active');
    document.body.classList.add('no-scroll');
  }
}

function closeSidebar() {
  const sidebar = document.getElementById('mobile-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  if (sidebar && backdrop) {
    sidebar.classList.remove('active');
    backdrop.classList.remove('active');
    document.body.classList.remove('no-scroll');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const closeBtn = document.getElementById('mobile-close-btn');
  const backdrop = document.getElementById('sidebar-backdrop');

  if (menuBtn) menuBtn.addEventListener('click', openSidebar);
  if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
  if (backdrop) backdrop.addEventListener('click', closeSidebar);

  // Set active class on current mobile nav link
  const currentPath = window.location.pathname;
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  mobileLinks.forEach(link => {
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

