import { renderSidebar, renderProductCard, renderGrid, renderCanvasPreviews } from './js/free/ui.js';

const root = document.getElementById('root');

if (!root) {
  console.error("Store root element not found.");
} else {
  let currentCategory = 'all';
  let currentSearch = '';
  let products = [];
  let currentPage = 1;
  const itemsPerPage = 25;

  function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  }

  // Initialize UI structure
  async function initApp() {
    const layoutHtml = `
      <div class="store-main-layout">
        ${renderSidebar()}
        <div id="store-grid-wrapper" style="flex-grow: 1; min-width: 0;">
          ${renderGrid('<div style="padding:40px;text-align:center;">Loading products...</div>')}
        </div>
      </div>
    `;
    root.innerHTML = layoutHtml;
    
    // Bind global events once
    bindSidebarEvents();
    bindSearchEvents();
    bindMobileEvents();
    
    try {
      const response = await fetch('/store/api/products.json?v=' + new Date().getTime());
      products = await response.json();
      shuffleArray(products);
      updateGrid();
    } catch (e) {
      console.error("Failed to load products", e);
      document.getElementById('store-product-grid').innerHTML = '<div style="padding:40px;color:red;">Error loading products.</div>';
    }
  }

  function updateGrid() {
    // Filter Products
    let filtered = products.filter(p => {
      let matchesCategory = (currentCategory === 'all' || p.category === currentCategory);
      
      if (currentCategory === 'doc' && p.category === 'docs') matchesCategory = true;
      if (currentCategory === 'website' && (p.category === 'web' || p.category === 'html')) matchesCategory = true;
      let matchesSearch = p.title.toLowerCase().includes(currentSearch.toLowerCase());
      
      return matchesCategory && matchesSearch;
    });

    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
    if (currentPage > totalPages) currentPage = 1;
    
    let startIndex = (currentPage - 1) * itemsPerPage;
    let paginated = filtered.slice(startIndex, startIndex + itemsPerPage);

    // Generate HTML for filtered products
    let productsHtml = paginated.map(p => renderProductCard(p)).join('');
    
    if (filtered.length === 0) {
      productsHtml = '<div class="store-empty-state">No products found matching your criteria.</div>';
    }

    const gridEl = document.getElementById('store-product-grid');
    if (gridEl) {
      gridEl.innerHTML = productsHtml;
      renderCanvasPreviews();
      renderAllSecureCanvases();
    }
    
    let paginationHtml = '';
    if (totalPages > 1) {
      paginationHtml += '<div style="display:flex; justify-content:center; gap:8px; margin-top:30px; margin-bottom: 20px;">';
      for (let i = 1; i <= totalPages; i++) {
        paginationHtml += `<button class="store-page-btn" data-page="${i}" style="padding:8px 14px; border:1px solid ${i === currentPage ? '#0d6efd' : '#ddd'}; background:${i === currentPage ? '#0d6efd' : '#fff'}; color:${i === currentPage ? '#fff' : '#333'}; border-radius:6px; cursor:pointer; font-weight:600; font-family:inherit; transition:0.2s;">${i}</button>`;
      }
      paginationHtml += '</div>';
    }
    
    const pageContainer = document.getElementById('store-pagination-container');
    if (pageContainer) {
      pageContainer.innerHTML = paginationHtml;
      pageContainer.querySelectorAll('.store-page-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          currentPage = parseInt(e.target.getAttribute('data-page'));
          updateGrid();
          document.querySelector('.store-main-layout').scrollIntoView({ behavior: 'smooth' });
        });
      });
    }
    
    // Update count text
    const countEl = document.getElementById('store-result-count');
    if (countEl) countEl.innerText = `Showing ${filtered.length} result(s)`;
  }

  
  async function renderAllSecureCanvases() {
    const canvases = document.querySelectorAll('.secure-store-canvas:not(.rendered)');
    for (let canvas of canvases) {
        canvas.classList.add('rendered');
        const id = canvas.getAttribute('data-id');
        const isPurchased = canvas.getAttribute('data-purchased') === 'true';
        const ctx = canvas.getContext('2d');
        
        try {
            const res = await fetch('https://tyagihubfinalbackend.onrender.com/api/preview?id=' + id + '&secure=true');
            const json = await res.json();
            if (!json.encrypted) continue;
            
            const key = "TyagiHubPremiumSecure2026";
            const xored = atob(json.payload);
            let b64 = '';
            for(let i=0; i<xored.length; i++) {
                b64 += String.fromCharCode(xored.charCodeAt(i) ^ key.charCodeAt(i % key.length));
            }
            const svgCode = atob(b64);
            
            const blob = new Blob([svgCode], {type: 'image/svg+xml;charset=utf-8'});
            const url = URL.createObjectURL(blob);
            const img = new Image();
            img.onload = function() {
                const parent = canvas.parentElement;
                canvas.width = parent.clientWidth || 300;
                canvas.height = parent.clientHeight || 200;
                
                const scale = Math.min(canvas.width / img.width, canvas.height / img.height) * 0.9;
                const w = img.width * scale;
                const h = img.height * scale;
                const x = (canvas.width / 2) - (w / 2);
                const y = (canvas.height / 2) - (h / 2);
                
                ctx.clearRect(0,0,canvas.width,canvas.height);
                ctx.drawImage(img, x, y, w, h);
                URL.revokeObjectURL(url);
                
                if (!isPurchased) {
                    ctx.save();
                    ctx.translate(canvas.width/2, canvas.height/2);
                    ctx.rotate(-Math.PI / 4);
                    ctx.font = "bold 24px Arial";
                    ctx.fillStyle = "rgba(255, 65, 108, 0.4)";
                    ctx.textAlign = "center";
                    ctx.fillText("TyagiHub Premium", 0, -30);
                    ctx.fillText("TyagiHub Premium", 0, 0);
                    ctx.fillText("TyagiHub Premium", 0, 30);
                    ctx.restore();
                }
            };
            img.src = url;
        } catch(e) {
            console.error("Canvas Render Failed for " + id, e);
        }
    }
  }

  function bindSidebarEvents() {
    const catLinks = document.querySelectorAll('.store-category-list a');
    catLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        catLinks.forEach(l => l.classList.remove('active'));
        e.currentTarget.classList.add('active');
        currentCategory = e.currentTarget.getAttribute('data-category');
        currentPage = 1;
        updateGrid();
        const mobileSelect = document.getElementById('mobile-cat-select');
        if (mobileSelect) mobileSelect.value = currentCategory;
      });
    });
  }

  function bindMobileEvents() {
    const mobileCat = document.getElementById('mobile-cat-select');
    const mobileType = document.getElementById('mobile-type-select');
    const mobileSort = document.getElementById('mobile-sort-select');
    
    if (mobileCat) {
      mobileCat.addEventListener('change', (e) => {
        currentCategory = e.target.value;
        currentPage = 1;
        updateGrid();
        // Sync desktop links
        document.querySelectorAll('.store-category-list a').forEach(l => {
          l.classList.remove('active');
          if(l.getAttribute('data-category') === currentCategory) l.classList.add('active');
        });
      });
    }
    
        
    // Note: sorting logic can be added later if needed, right now we just re-render
    if (mobileSort) {
      mobileSort.addEventListener('change', (e) => {
        currentPage = 1;
        updateGrid();
      });
    }
  }

  function bindSearchEvents() {
    const searchInput = document.getElementById('store-search-input');
    
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        currentSearch = e.target.value;
        currentPage = 1;
        updateGrid();
      });
    }
  }

  
  setInterval(() => {
    document.querySelectorAll('.store-card-timer').forEach(el => {
       const expires = parseInt(el.getAttribute('data-expires'));
       const timeLeft = Math.floor((expires - Date.now()) / 1000);
       if (timeLeft <= 0) {
           el.innerText = 'Session Expired! Refreshing...';
           setTimeout(() => window.location.reload(), 1000);
       } else {
           el.innerText = 'Download link expires in: ' + timeLeft + 's';
       }
    });
  }, 1000);

  initApp();
}
