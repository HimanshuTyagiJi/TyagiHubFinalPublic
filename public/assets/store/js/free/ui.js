export function renderSidebar() {
  return `
    <aside class="store-sidebar">
      <div class="store-sidebar-inner">
        <div class="store-search-container">
          <input type="text" id="store-search-input" class="store-search-box" placeholder="Search products...">
          <button id="store-search-btn" class="store-search-btn" aria-label="Search Store">
             <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
               <circle cx="11" cy="11" r="8"></circle>
               <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
             </svg>
          </button>
        </div>

        <div class="desktop-categories">
          <h3 class="store-filter-title">Categories</h3>
          <ul class="store-category-list" id="store-category-list">
            <li><a href="#" data-category="all" class="active">All Products</a></li>
            <li><a href="#" data-category="svg">SVG Icons</a></li>
            <li><a href="#" data-category="image">Images & Graphics</a></li>
            <li><a href="#" data-category="doc">Documents (Word, Excel)</a></li>
            <li><a href="#" data-category="pdf">PDF Guides & Notes</a></li>
            <li><a href="#" data-category="website">Website Templates</a></li>
            <li><a href="#" data-category="theme">Blogger Themes</a></li>
          </ul>
        </div>
      </div>
    </aside>
  `;
}

export function renderProductCard(product) {
  let badgeHtml = '';
  if (product.badge) {
    let badgeClass = product.badge.toLowerCase() === 'new' ? 'new' : 'bestseller';
    badgeHtml = `<span class="store-badge ${badgeClass}">${product.badge}</span>`;
  }

  let mediaHtml = '';
  const fType = (product.fileType || '').toLowerCase();
  
  let isPurchased = false;
  let expires = 0;
  
  try {
      const savedData = localStorage.getItem('premium_' + product.id);
      if (savedData) {
          const parsed = JSON.parse(savedData);
          if (Date.now() < parsed.expires) {
              isPurchased = true;
              expires = parsed.expires;
          } else {
              localStorage.removeItem('premium_' + product.id);
          }
      }
  } catch(e) {}

  if ((fType === 'svg' || fType === 'template') && product.price > 0) {
     mediaHtml = `
     <div style="position: relative; width: 100%; height: 100%; overflow: hidden; background: #020408; display:flex; align-items:center; justify-content:center;">
       <canvas class="secure-store-canvas" data-id="${product.id}" data-purchased="${isPurchased ? 'true' : 'false'}" style="max-width:100%; max-height:100%; z-index: 1;"></canvas>
       <div oncontextmenu="return false;" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: 5; cursor: pointer;"></div>
     </div>`;
  } else {
     let imageSrc = product.image || product.previewPath || product.previewUrl || '/assets/images/default.jpg';
     mediaHtml = `<img src="${imageSrc}" alt="${product.title}" loading="lazy" style="width: 100%; height: 100%; object-fit: contain; background: #020408;" title="TyagiHub Media">`;
  }

  let buttonHtml = '<button class="store-btn-add-cart">View Details</button>';
  let timerHtml = '';
  
  if (isPurchased) {
      timerHtml = `<div class="store-card-timer" data-expires="${expires}" style="color:#dc3545; font-size:12px; font-weight:bold; margin-top:5px; text-align:center;">Expires in...</div>`;
      buttonHtml = '<button class="store-btn-add-cart" style="background:#15803d; color:white; border-color:#15803d;">Download File</button>';
  } else if (product.price > 0) {
      buttonHtml = `<button class="store-btn-add-cart" style="background:#ff416c; color:white; border-color:#ff416c;">₹${product.price} - Buy Now</button>`;
  }

  return `
    <a href="/store/product/${product.id}/" style="text-decoration: none; color: inherit; display: block;">
      <div class="store-product-card" data-id="${product.id}">
        <div class="store-product-image">
          ${badgeHtml}
          ${mediaHtml}
        </div>
        <div class="store-product-info">
          <div class="store-product-meta">${product.fileType}</div>
          <h3 class="store-product-title">${product.title}</h3>
          ${buttonHtml}
          ${timerHtml}
        </div>
      </div>
    </a>
  `;
}

export function renderGrid(productsHtml) {
  return `
    <div class="store-content">
      <div class="store-banner">
        <div class="banner-content">
          <h2>Premium Digital Assets</h2>
          <p>Download high-quality SVG, templates, themes, and documents for your next project.</p>
        </div>
      </div>
      
      <!-- Mobile 3-Dropdown Line -->
      <div class="store-mobile-controls">
        <select id="mobile-cat-select" class="mobile-select" aria-label="Category">
          <option value="all">Categories (All)</option>
          <option value="svg">SVG Icons</option>
          <option value="image">Images</option>
          <option value="doc">Documents</option>
          <option value="pdf">PDFs</option>
          <option value="website">Websites</option>
          <option value="theme">Themes</option>
        </select>
        
        <select id="mobile-sort-select" class="mobile-select" aria-label="Sort Order">
          <option value="newest">Newest</option>
          <option value="low">Low to High</option>
          <option value="high">High to Low</option>
        </select>
      </div>

      <div class="store-grid-header">
        <h3 class="store-grid-title" id="store-result-count">Loading...</h3>
      </div>
      <div id="store-product-grid" class="store-product-grid">
        ${productsHtml}
      </div>
      <div id="store-pagination-container"></div>
    </div>
  `;
}

// renderCanvasPreviews - stub only, no paid logic
export function renderCanvasPreviews() {
  // No paid preview logic - payment integration removed
}
