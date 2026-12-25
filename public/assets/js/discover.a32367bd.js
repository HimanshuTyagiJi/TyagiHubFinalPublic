document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("discover-search");
    const postWrapper = document.getElementById("post-wrapper");
    const categoryButtons = document.querySelectorAll(".discover-cat-btn");
    const paginationNav = document.getElementById("pagination-nav");

    let allPosts = [];
    const POSTS_PER_PAGE = 25;
    let currentPage = 1;
    let currentCategory = "all";
    let searchQuery = "";
    
    // Check if we are on a static paginated page by looking at the URL
    // e.g., /discover/page2/
    let isStaticPage = window.location.pathname.includes('/page');
    let hasLoadedData = false;
    let searchActive = false;
    let filterActive = false;

    // Get URL parameters for initial load
    const urlParams = new URLSearchParams(window.location.search);
    const catParam = urlParams.get("category");
    if (catParam) {
        currentCategory = catParam.toLowerCase();
        filterActive = true;
    }

    async function loadDiscoverData() {
        if (hasLoadedData) return;
        try {
            // Get base URL for fetching
            const baseUrl = (typeof window.siteBaseUrl !== 'undefined' && window.siteBaseUrl) ? window.siteBaseUrl : 'https://tyagihub.in';
            const response = await fetch(`${baseUrl}/posts.json`);
            if (!response.ok) throw new Error("Failed to load posts.json");
            const data = await response.json();
            
            // Sort by date descending
            allPosts = data.sort((a, b) => new Date(b.date) - new Date(a.date));
            hasLoadedData = true;
            
            // Only render if we actually have active filters or search
            // This preserves the statically generated HTML for normal page loads
            if (searchActive || filterActive) {
                renderPosts();
            }
        } catch (error) {
            console.error("Error loading discover posts:", error);
        }
    }

    function renderPosts() {
        if (!hasLoadedData) return;
        
        const currentLang = document.documentElement.lang || document.querySelector('.js-post')?.getAttribute('data-lang') || 'en';
        let filtered = allPosts.filter(p => p.lang === currentLang);

        // 1. Category Filter
        if (currentCategory !== "all") {
            filtered = filtered.filter(p => {
                let pCats = p.categories || [];
                if (typeof pCats === 'string') pCats = [pCats];
                return pCats.some(c => c.toLowerCase() === currentCategory);
            });
        }

        // 2. Search Filter
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            filtered = filtered.filter(p => {
                const titleMatch = (p.title || "").toLowerCase().includes(q);
                const descMatch = (p.description || "").toLowerCase().includes(q);
                return titleMatch || descMatch;
            });
        }

        // 3. Pagination
        const totalPages = Math.ceil(filtered.length / POSTS_PER_PAGE) || 1;
        if (currentPage > totalPages) currentPage = totalPages;
        
        const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
        const endIndex = startIndex + POSTS_PER_PAGE;
        const pagePosts = filtered.slice(startIndex, endIndex);
        
        // Get base URL for rendering links
        const baseUrl = (typeof window.siteBaseUrl !== 'undefined' && window.siteBaseUrl) ? window.siteBaseUrl : 'https://tyagihub.in';

        // 4. Render HTML
        if (pagePosts.length === 0) {
            postWrapper.innerHTML = `
                <div class="no-results-state" style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                    <h3>No articles found</h3>
                    <p>Try adjusting your search or category filters.</p>
                </div>
            `;
            paginationNav.innerHTML = "";
            return;
        }

        let html = "";
        pagePosts.forEach(post => {
            const displayCat = post.display_chip || "Technology";
            const pDate = post.date || "";
            const catSlug = Array.isArray(post.categories) ? post.categories[0] : post.category || 'technology';
            
            html += `
            <div class="discover-blog-card js-post" data-lang="${post.lang}" data-categories="${catSlug}" data-post-url="${post.url}">
                <div class="discover-card-thumb">
                    <a href="${baseUrl}${post.url}" aria-label="${post.title}" tabindex="-1">
                        <img src="${baseUrl}${post.image}" alt="${post.title} - TyagiHub" title="${post.title} - TyagiHub" loading="lazy" width="354" height="236">
                    </a>
                </div>
                <div class="discover-card-body">
                    <div class="card-meta-line">
                        <span><i class="fa-regular fa-calendar"></i> ${pDate}</span>
                        <span>•</span>
                        <a href="${baseUrl}/categories/?category=${catSlug}">🧠 ${displayCat}</a>
                        <span>•</span>
                        <a href="${baseUrl}/profile/?author=himanshutyagi">👤 ${post.author}</a>
                    </div>
                    <h2 class="discover-card-title">
                        <a href="${baseUrl}${post.url}" class="card-stretched-link" aria-label="${post.title}">${post.title}</a>
                    </h2>
                    <p class="discover-card-desc">
                        ${post.description}
                    </p>
                    <div class="discover-card-actions">
                        <a href="${baseUrl}${post.url}" class="discover-action-btn discover-btn-read" aria-label="Read full article: ${post.title}">
                            <span><span class="sr-only">${post.title} </span>Read Article</span>
                        </a>
                    </div>
                </div>
            </div>`;
        });
        
        postWrapper.innerHTML = html;
        renderPagination(totalPages);
        
        // Hide static pagination if we are rendering JS pagination
        const staticPagination = document.querySelector('.static-pagination');
        if (staticPagination) {
            staticPagination.style.display = 'none';
        }
        paginationNav.style.display = 'flex';
    }

    function renderPagination(totalPages) {
        if (totalPages <= 1) {
            paginationNav.innerHTML = "";
            return;
        }
        
        let html = "";
        
        // Prev button
        if (currentPage > 1) {
            html += `<button class="page-btn" data-page="${currentPage - 1}"><i class="fa-solid fa-chevron-left"></i></button>`;
        } else {
            html += `<button class="page-btn disabled" disabled><i class="fa-solid fa-chevron-left"></i></button>`;
        }
        
        // Page numbers
        for (let i = 1; i <= totalPages; i++) {
            // Logic for ellipsis
            if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                if (i === currentPage) {
                    html += `<button class="page-btn active" data-page="${i}">${i}</button>`;
                } else {
                    html += `<button class="page-btn" data-page="${i}">${i}</button>`;
                }
            } else if (i === currentPage - 2 || i === currentPage + 2) {
                html += `<span class="page-dots">...</span>`;
            }
        }
        
        // Next button
        if (currentPage < totalPages) {
            html += `<button class="page-btn" data-page="${currentPage + 1}"><i class="fa-solid fa-chevron-right"></i></button>`;
        } else {
            html += `<button class="page-btn disabled" disabled><i class="fa-solid fa-chevron-right"></i></button>`;
        }
        
        paginationNav.innerHTML = html;
        
        // Add click events to pagination buttons
        const pageButtons = paginationNav.querySelectorAll(".page-btn:not(.disabled)");
        pageButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                currentPage = parseInt(btn.getAttribute("data-page"));
                renderPosts();
                document.querySelector('.discover-feed-section').scrollIntoView({ behavior: 'smooth' });
            });
        });
    }

    function updateCategoryButtons() {
        categoryButtons.forEach(btn => {
            if (btn.getAttribute("data-cat") === currentCategory) {
                btn.classList.add("active");
            } else {
                btn.classList.remove("active");
            }
        });
    }

    // Event Listeners
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            searchQuery = e.target.value.trim();
            currentPage = 1;
            
            if (searchQuery.length > 0) {
                searchActive = true;
                if (!hasLoadedData) {
                    loadDiscoverData(); // Load on demand if not loaded yet
                } else {
                    renderPosts();
                }
            } else if (searchQuery.length === 0 && !filterActive) {
                searchActive = false;
                // Only reload if we are not already on a static page showing correct content
                if (isStaticPage) {
                    window.location.reload();
                } else {
                    window.location.reload(); 
                }
            } else {
                renderPosts();
            }
        });
    }

    categoryButtons.forEach(btn => {
        // Remove standard onclick attributes since we are handling it dynamically
        btn.removeAttribute("onclick");
        
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const cat = btn.getAttribute("data-cat");
            
            // If clicking same category, deselect (back to all)
            if (currentCategory === cat && cat !== "all") {
                currentCategory = "all";
                filterActive = false;
            } else {
                currentCategory = cat;
                filterActive = (cat !== "all");
            }
            
            currentPage = 1;
            updateCategoryButtons();
            
            // Update URL parameters without reloading
            const url = new URL(window.location);
            if (currentCategory === "all") {
                url.searchParams.delete('category');
            } else {
                url.searchParams.set('category', currentCategory);
            }
            window.history.pushState({}, '', url);
            
            if (filterActive || searchActive) {
                if (!hasLoadedData) {
                    loadDiscoverData();
                } else {
                    renderPosts();
                }
            } else {
                // If no filters active, reload to show static content
                window.location.href = window.location.pathname;
            }
        });
    });

    // Handle initial state
    updateCategoryButtons();
    if (filterActive) {
        // If there's a filter in URL on load, we must load JSON and render
        loadDiscoverData();
    }
});
