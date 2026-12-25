document.addEventListener('DOMContentLoaded', () => {
    const langBtn = document.getElementById('langToggleBtn');
    const langText = document.getElementById('langBtnText');
    
    if (!langBtn) return;

    const currentPath = window.location.pathname;
    const isHindi = currentPath.startsWith('/hi/') || currentPath === '/hi' || currentPath.includes('/hi/');

    // Set initial text and accessible attributes
    if (isHindi) {
        if (langText) langText.textContent = 'EN';
        langBtn.setAttribute('title', 'Switch to English');
        langBtn.setAttribute('aria-label', 'Switch to English');
    } else {
        if (langText) langText.textContent = 'HI';
        langBtn.setAttribute('title', 'Switch to Hindi');
        langBtn.setAttribute('aria-label', 'Switch to Hindi');
    }

    langBtn.addEventListener('click', (e) => {
        e.preventDefault();

        // 1. If anchor has a clean pre-rendered static href, prefer it
        const staticHref = langBtn.getAttribute('href');
        if (staticHref && staticHref !== '#' && !staticHref.includes('{{') && !staticHref.includes('%7B')) {
            try {
                const targetUrl = new URL(staticHref, window.location.origin);
                if (!targetUrl.search && window.location.search) targetUrl.search = window.location.search;
                if (!targetUrl.hash && window.location.hash) targetUrl.hash = window.location.hash;
                window.location.href = targetUrl.toString();
                return;
            } catch (err) {
                // fallback to path reconstruction
            }
        }

        // 2. Dynamic fallback path reconstruction
        let newPath = '';
        if (isHindi) {
            newPath = currentPath.replace(/^\/hi(\/|$)/, '/');
            if (!newPath.startsWith('/')) newPath = '/' + newPath;
        } else {
            if (currentPath === '/' || currentPath === '' || currentPath === '/index.html') {
                newPath = '/hi/';
            } else {
                newPath = '/hi' + (currentPath.startsWith('/') ? currentPath : '/' + currentPath);
            }
        }
        
        window.location.href = newPath + window.location.search + window.location.hash;
    });
});
