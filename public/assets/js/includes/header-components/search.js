'use strict';



const SearchSystem = (() => {
  let allPages = [];
  let activeIndex = -1;
  let isOpen = false;

  const searchBtn = document.getElementById('navbar-search-btn');
  const searchOverlay = document.getElementById('search-overlay');
  const searchBox = document.getElementById('search-box');
  const searchInput = document.getElementById('search-input');
  const searchClose = document.getElementById('search-close');
  const resultsList = document.getElementById('search-results-list');
  const noResults = document.getElementById('search-no-results');
  const resultsHeader = document.getElementById('search-results-header');

  const CAT_MAP = {
    'tool-pdf': { emoji: '📄', color: ' #005B99' },
    'Tools': { emoji: '🔧', color: ' #005B99' },
    'learn': { emoji: '📚', color: '#3ecfcf' },
    'Learn': { emoji: '📚', color: '#3ecfcf' },
    'shield': { emoji: '🛡️', color: '#f87171' },
    'Shield': { emoji: '🛡️', color: '#f87171' },
    'apps': { emoji: '📱', color: '#60a5fa' },
    'Apps': { emoji: '📱', color: '#60a5fa' },
    'stock': { emoji: '🖼️', color: '#34d399' },
    'Stock': { emoji: '🖼️', color: '#34d399' },
    'editor': { emoji: '✏️', color: '#a78bfa' },
    'post': { emoji: '✍️', color: '#fb923c' },
    'default': { emoji: '📄', color: '#606880' },
  };

  function getCat(page) {
    const key = Object.keys(CAT_MAP).find(k =>
      (page.category || '').toLowerCase().includes(k.toLowerCase()) ||
      (page.url || '').toLowerCase().includes(k.toLowerCase())
    );
    return CAT_MAP[key] || CAT_MAP['default'];
  }

  async function loadPages() {
    if (allPages.length) return;
    try {
      const res = await fetch('/search.json');
      const data = await res.json();
      allPages = data.filter(p =>
        p.title &&
        p.title.trim() !== '' &&
        !p.url.includes('404') &&
        !p.url.includes('search.json')
      );
    } catch(e) {
      console.warn('Search: Could not load search.json', e);
      allPages = [];
    }
  }

  function fuzzyMatch(str, query) {
    str = str.toLowerCase();
    query = query.toLowerCase().trim();
    if (!query) return { match: true, score: 0 };
    if (str.includes(query)) return { match: true, score: 100 };
    const words = query.split(' ');
    if (words.every(w => str.includes(w))) return { match: true, score: 80 };
    let qi = 0;
    let score = 0;
    for (let i = 0; i < str.length && qi < query.length; i++) {
      if (str[i] === query[qi]) {
        score += (i === qi) ? 2 : 1;
        qi++;
      }
    }
    if (qi === query.length) return { match: true, score };
    return { match: false, score: 0 };
  }

  function searchPages(query) {
    if (!query.trim()) return [];
    const results = [];
    for (const page of allPages) {
      const searchable = [
        page.title || '',
        page.description || '',
        page.keywords || '',
        page.category || '',
        page.url || '',
      ].join(' ');
      const { match, score } = fuzzyMatch(searchable, query);
      if (match) {
        results.push({ ...page, score });
      }
    }
    results.sort((a, b) => b.score - a.score);
    return results.slice(0, 25);
  }

  function highlight(text, query) {
    if (!query || !text) return text || '';
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  }

  function renderResults(query) {
    const results = searchPages(query);
    activeIndex = -1;
    resultsList.innerHTML = '';
    const container = resultsList.closest('.search-results');
    if (!query.trim()) {
      if (container) container.classList.remove('visible');
      return;
    }
    if (container) container.classList.add('visible');
    if (results.length === 0) {
      noResults.classList.add('visible');
      if (resultsHeader) resultsHeader.textContent = 'No results found';
      return;
    }
    noResults.classList.remove('visible');
    if (resultsHeader) {
      resultsHeader.textContent = `${results.length} result${results.length > 1 ? 's' : ''} for "${query}"`;
    }
    results.forEach((page, i) => {
      const cat = getCat(page);
      const item = document.createElement('a');
      item.href = page.url;
      item.className = 'search-result-item';
      item.dataset.index = i;
      item.setAttribute('role', 'option');
      item.innerHTML = `
        <div class="search-result-item__icon" style="background:${cat.color}18;">
          ${page.emoji || cat.emoji}
        </div>
        <div class="search-result-item__content">
          <div class="search-result-item__title">
            ${highlight(page.title, query)}
          </div>
          ${page.description ? `
          <div class="search-result-item__desc">
            ${page.description.substring(0, 80)}...
          </div>` : ''}
        </div>
        <span class="search-result-item__category">${page.category || 'Page'}</span>
        <span class="search-result-item__arrow">→</span>
      `;
      item.addEventListener('click', () => {
        closeSearch();
      });
      resultsList.appendChild(item);
    });
  }

  function moveActive(dir) {
    const items = resultsList.querySelectorAll('.search-result-item');
    if (!items.length) return;
    items[activeIndex]?.classList.remove('active');
    activeIndex = (activeIndex + dir + items.length) % items.length;
    const active = items[activeIndex];
    active.classList.add('active');
    active.scrollIntoView({ block: 'nearest' });
  }

  function openSearch() {
    isOpen = true;
    searchOverlay?.classList.add('open');
    searchBox?.classList.add('open');
    searchInput?.focus();
    document.body.style.overflow = 'hidden';
    loadPages();
  }

  function closeSearch() {
    isOpen = false;
    searchOverlay?.classList.remove('open');
    searchBox?.classList.remove('open');
    document.body.style.overflow = '';
    if (searchInput) searchInput.value = '';
    resultsList.innerHTML = '';
    resultsList.closest('.search-results')?.classList.remove('visible');
    noResults?.classList.remove('visible');
    activeIndex = -1;
  }

  function init() {
    if (!searchBtn) return;
    searchBtn.addEventListener('click', openSearch);
    searchOverlay?.addEventListener('click', closeSearch);
    searchClose?.addEventListener('click', closeSearch);
    let timer;
    searchInput?.addEventListener('input', e => {
      clearTimeout(timer);
      timer = setTimeout(() => renderResults(e.target.value), 200);
    });
    searchInput?.addEventListener('keydown', e => {
      switch(e.key) {
        case 'Escape':
          closeSearch();
          break;
        case 'ArrowDown':
          e.preventDefault();
          moveActive(1);
          break;
        case 'ArrowUp':
          e.preventDefault();
          moveActive(-1);
          break;
        case 'Enter':
          e.preventDefault();
          const active = resultsList.querySelector('.search-result-item.active');
          if (active) {
            closeSearch();
            window.location.href = active.href;
          } else {
            const first = resultsList.querySelector('.search-result-item');
            if (first) {
              closeSearch();
              window.location.href = first.href;
            }
          }
          break;
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === '/' &&
          document.activeElement !== searchInput &&
          document.activeElement.tagName !== 'INPUT' &&
          document.activeElement.tagName !== 'TEXTAREA') {
        e.preventDefault();
        openSearch();
      }
      if (e.key === 'Escape' && isOpen) {
        closeSearch();
      }
    });
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', () => { SearchSystem.init(); });
