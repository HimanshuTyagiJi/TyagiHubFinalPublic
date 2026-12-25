document.addEventListener("DOMContentLoaded", () => {
  // Sidebar Widgets Population (Runs on post pages too)
  const hiddenPosts = document.querySelectorAll("#related-posts-data .related-post-item");
  const container = document.getElementById("related-posts-container");
  if (hiddenPosts.length && container) {
    const posts = [...hiddenPosts].sort(() => Math.random() - 0.5).slice(0, 3);
    posts.forEach(post => {
      container.insertAdjacentHTML("beforeend", `<a href="${post.dataset.url}" class="related-post-card"><img src="${post.dataset.image}" alt="${post.dataset.title}" class="related-thumb" loading="lazy" title="TyagiHub Media"><span class="related-title">${post.dataset.title}</span></a>`);
    });
  }

  const trendingPosts = [...document.querySelectorAll("#trending-posts-data .trending-post-item")];
  const trendingContainer = document.getElementById("trending-posts-container");
  if (trendingPosts.length && trendingContainer) {
    trendingPosts.sort(() => Math.random() - 0.5).slice(0, 5).forEach(post => {
      trendingContainer.insertAdjacentHTML("beforeend", `<a href="${post.dataset.url}" class="related-post-card"><img src="${post.dataset.image}" alt="${post.dataset.title}" class="related-thumb" loading="lazy" title="TyagiHub Media"><span class="related-title">${post.dataset.title}</span></a>`);
    });
  }

  const POSTS_PER_PAGE = 25;
  
  const wrapper = document.getElementById("post-wrapper");
  const pagination = document.getElementById("pagination-nav");
  const searchInput = document.getElementById("shield-search");

  if (!wrapper || !pagination) return;

  const pageLang = wrapper.getAttribute("data-page-lang") || "en";

  const params = new URLSearchParams(window.location.search);
  let currentPage = parseInt(params.get("page")) || 1;
  let searchQuery = ""; 
  
  let allShieldData = [];
  let filteredPosts = [];

  fetch("/shield.json")
    .then(res => res.json())
    .then(data => {
      // Sort data by date descending (newest first)
      data.sort((a, b) => new Date(b.date) - new Date(a.date));
      allShieldData = data;
      // DO NOT call applyFiltersAndRender() on load to preserve static HTML pagination
    })
    .catch(err => console.error("Shield JSON fetch error:", err));

  function applyFiltersAndRender() {
    if (!allShieldData.length) return;

    filteredPosts = allShieldData.filter(post => {
      const postLang = post.lang || "en";
      if (postLang !== pageLang) return false;

      const searchPool = `${post.title} ${post.description} ${post.category}`.toLowerCase();
      return searchPool.includes(searchQuery);
    });

    const totalPages = Math.ceil(filteredPosts.length / POSTS_PER_PAGE) || 1;
    if (currentPage > totalPages) {
      currentPage = totalPages;
      updateURL();
    }

    renderPosts();
    renderPagination();
  }

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.toLowerCase().trim();
      if (searchQuery === "") {
        window.location.reload();
        return;
      }
      currentPage = 1; 
      // Do not update URL during search to avoid interfering with static routes
      applyFiltersAndRender();
    });
  }

  function updateURL() {
    const newUrl = currentPage === 1 ? window.location.pathname : `?page=${currentPage}`;
    window.history.replaceState({}, "", newUrl);
  }

  function renderPosts() {
    wrapper.innerHTML = ""; 
    
    if (filteredPosts.length === 0) {
      const noResultsText = pageLang === "hi" 
        ? "कोई सुरक्षा निर्देशिका नहीं मिली। कृपया दूसरा सर्च कीवर्ड आज़माएं।" 
        : "No safeguards found. Please try another search query.";
      wrapper.innerHTML = `<p style="text-align:center; padding:40px; color:#666; font-size:18px; grid-column:1/-1;">${noResultsText}</p>`;
      return;
    }

    const start = (currentPage - 1) * POSTS_PER_PAGE;
    const end = start + POSTS_PER_PAGE;
    const chunk = filteredPosts.slice(start, end);

    const isHi = (pageLang === "hi");
    const ariaLabel = isHi ? "" : "Read full article: ";

    chunk.forEach(p => {
      const escapedTitle = p.title.replace(/"/g, '&quot;');
      const readMoreHTML = isHi 
        ? `<span>और पढ़ें <span class="sr-only">${escapedTitle} के बारे में</span></span>` 
        : `<span><span class="sr-only">${escapedTitle} </span>Read Article</span>`;
      
      const cardHTML = `
        <div class="shield-blog-card js-post" data-lang="${p.lang || 'en'}" data-post-url="${p.url}">
          <div class="shield-card-thumb">
            <a href="${p.url}" aria-label="${escapedTitle}" tabindex="-1">
              <img src="${p.image || '/assets/images/default-thumb.png'}" alt="${escapedTitle} - TyagiHub" title="${escapedTitle} - TyagiHub" loading="lazy" width="354" height="236">
            </a>
          </div>
          <div class="shield-card-body">
            <div class="card-meta-line">
              <span><i class="fa-regular fa-calendar"></i> ${p.date}</span>
              <span>•</span>
              <a href="${isHi ? '/hi' : ''}/categories/?category=${p.category ? p.category.toLowerCase().replace(/\\s+/g, '') : 'technology'}">🧠 ${p.display_chip || 'Technology'}</a>
              <span>•</span>
              <a href="${isHi ? '/hi' : ''}/profile/?author=${p.author ? p.author.toLowerCase().replace(/\\s+/g, '') : 'himanshutyagi'}">👤 ${p.author || 'Himanshu Tyagi'}</a>
            </div>
            <h2 class="shield-card-title">
              <a href="${p.url}" class="card-stretched-link" aria-label="${escapedTitle}">${escapedTitle}</a>
            </h2>
            <p class="shield-card-desc">${p.description || ''}</p>
            <div class="shield-card-actions">
              <a href="${p.url}" class="shield-action-btn shield-btn-read" aria-label="${ariaLabel}${escapedTitle}">
                ${readMoreHTML}
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
              </a>
            </div>
          </div>
        </div>
      `;
      wrapper.insertAdjacentHTML("beforeend", cardHTML);
    });
  }

  function renderPagination() {
    pagination.innerHTML = "";
    const totalPages = Math.ceil(filteredPosts.length / POSTS_PER_PAGE);

    if (totalPages <= 1) return;

    function createBtn(page, text = page) {
      const btn = document.createElement("button");
      btn.innerText = text;
      btn.className = "page-btn";
      if (page === currentPage) btn.classList.add("active");
      
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        currentPage = page;
        updateURL();
        applyFiltersAndRender();
        window.scrollTo({ top: wrapper.offsetTop - 100, behavior: "smooth" });
      });
      pagination.appendChild(btn);
    }

    function createDots() {
      const dots = document.createElement("span");
      dots.innerText = "...";
      dots.className = "page-dots";
      pagination.appendChild(dots);
    }

    if (currentPage > 1) createBtn(currentPage - 1, "←");

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
        createBtn(i);
      } else if (i === currentPage - 2 || i === currentPage + 2) {
        createDots();
      }
    }

    if (currentPage < totalPages) createBtn(currentPage + 1, "→");
    
    const children = Array.from(pagination.children);
    for (let i = children.length - 1; i > 0; i--) {
      if (children[i].innerText === "..." && children[i-1].innerText === "...") {
        pagination.removeChild(children[i]);
      }
    }
  }
});
