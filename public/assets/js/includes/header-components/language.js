// Language Toggle Logic
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.lang-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      if (window.location.pathname.startsWith('/hi/')) {
        window.location.href = window.location.pathname.replace('/hi/', '/');
      } else {
        const path = window.location.pathname === '/' ? '/index.html' : window.location.pathname;
        window.location.href = '/hi' + path;
      }
    });
  });

  // Set Language Toggle Text
  const isHi = window.location.pathname.startsWith('/hi/');
  document.querySelectorAll('.lang-toggle').forEach(btn => {
    if (btn.id === 'lang-toggle-desktop') {
      btn.innerText = isHi ? 'EN' : 'अ';
    } else {
      const div = btn.querySelector('div');
      if (div) div.innerText = isHi ? 'EN' : 'अ';
      const textNode = Array.from(btn.childNodes).find(n => n.nodeType === 3 && n.textContent.trim().length > 0);
      if (textNode) textNode.textContent = isHi ? ' English' : ' Hindi';
    }
  });

  // Fix language-specific routing links
  if (isHi) {
    document.querySelectorAll('.lang-route').forEach(link => {
      const path = link.getAttribute('data-path');
      if (path) {
        link.setAttribute('href', '/hi' + path);
      }
    });
  }
});
