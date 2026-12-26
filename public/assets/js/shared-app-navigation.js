/* Shared Android/WebView navigation; bundled into core JavaScript. */
(function () {
    function syncSystemBars() {
      if (window.Android && Android.setSystemBars) {
        Android.setSystemBars(document.documentElement.getAttribute('data-theme') === 'dark');
      }
    }
    syncSystemBars();
    new MutationObserver(syncSystemBars).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    if (!navigator.share && window.Android && Android.shareApp) {
      navigator.share = function (data) {
        var msg = (data && data.title ? data.title + ' ' : '') + (data && (data.url || data.text) ? (data.url || data.text) : location.href);
        Android.shareApp(msg);
        return Promise.resolve();
      };
    }
    var fl = document.getElementById('app-floating-lang');
    if (fl && !document.getElementById('langToggleBtn')) {
      fl.style.setProperty('display', 'none', 'important');
    } else if (fl) {
      var fixLangPos = function () {
        var t = document.querySelector('.mobile-menu-toggle');
        if (t) {
          var rect = t.getBoundingClientRect();
          if (rect.height > 0) {
            fl.style.setProperty('bottom', Math.round(window.innerHeight - rect.top + 10) + 'px', 'important');
          } else {
            fl.style.setProperty('bottom', document.documentElement.classList.contains('is-app') ? '134px' : '78px', 'important');
          }
        }
      };
      fixLangPos();
      setTimeout(fixLangPos, 150);
    }
    if (!document.documentElement.classList.contains('is-app')) return;
    var p = location.pathname;
    // Match complete route segments; an unrelated route has no active tab.
    var route = p.toLowerCase().replace(/^\/hi(?=\/|$)/, '').replace(/\/index\.html$/, '/').replace(/\/+$/, '') || '/';
    var isGuidePost = !!document.querySelector('.post-hero') && !!document.querySelector('.post-wrap');
    var active = null;
    if (route === '/') active = 'home';
    else if (/^\/tools(?:\/|$)/.test(route)) active = 'tools';
    else if (/^\/shield(?:\/|$)/.test(route)) active = 'safety';
    else if (/^\/(?:guides|articles)(?:\/|$)/.test(route)) active = 'articles';
    else if (isGuidePost && /^\/cyber-security(?:\/|$)/.test(route)) active = 'safety';
    else if (isGuidePost && /^\/(?:learn|ai-future|technology|apps-and-internet)(?:\/|$)/.test(route)) active = 'articles';
    else if (/^\/(?:learn|formulas|chemistry|physics|all-physics-formulas|class-(?:9|10|11|12)|competitive)(?:\/|$)/.test(route)) active = 'formulas';
    var navItems = document.querySelectorAll('#app-bottom-nav [data-nav]');
    navItems.forEach(function (item) {
      var selected = active !== null && item.getAttribute('data-nav') === active;
      item.classList.toggle('active', selected);
      if (selected) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });

    // Legal and support pages use the standard app header, not the post reader.
    if (/^\/(?:hi\/)?(?:about|contact|privacy-policy|terms|disclaimer|dmca|delete-account)(?:\/|$)/i.test(p) || document.querySelector('.legal-shell')) return;

    // DailyHunt-style Post Reader in App Mode
    var isPostPage = document.querySelector('.post-nav-container, .share-wrapper, .post-content, .article-content, .entry-content, article, .post-header, .article-header') && !document.querySelector('.tools-page, .discover-feed-section, .shield-feed-section, .homepage-wrapper');
    if (isPostPage) {
      document.documentElement.classList.add('is-app-post');
      var backBtn = document.createElement('button');
      backBtn.className = 'app-post-float-btn app-post-back';
      backBtn.setAttribute('aria-label', 'Back');
      backBtn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
      backBtn.onclick = function () { if (history.length > 1) history.back(); else location.href = '/'; };

      var shareBtn = document.createElement('button');
      shareBtn.className = 'app-post-float-btn app-post-share';
      shareBtn.setAttribute('aria-label', 'Share');
      shareBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>';
      shareBtn.onclick = function () {
        var url = location.href.split('?')[0];
        if (window.Android && Android.shareApp) Android.shareApp(document.title + ' ' + url);
        else if (navigator.share) navigator.share({ title: document.title, url: url });
        else { navigator.clipboard.writeText(url); alert('Link copied!'); }
      };

      document.body.appendChild(backBtn);
      document.body.appendChild(shareBtn);

      var heroWrap = document.getElementById('post-hero-wrap') || document.querySelector('.post-hero-img');
      if (heroWrap) {
        document.body.style.setProperty('padding-top', '0px', 'important');
        document.documentElement.style.setProperty('padding-top', '0px', 'important');
        heroWrap.style.cssText = 'width:100%;max-width:100%;margin:0 0 18px 0;padding:0;border-radius:0;display:block;';
        var heroImg = heroWrap.querySelector('img');
        if (heroImg) heroImg.style.cssText = 'width:100%;max-width:100%;height:auto;display:block;border-radius:0;margin:0;';
        document.body.insertBefore(heroWrap, document.body.firstChild);
      }
    }
  })();
