function initDiscover() {
    const searchInput = document.getElementById("discover-search");
    const postWrapper = document.getElementById("post-wrapper");
    const categoryButtons = [...document.querySelectorAll(".discover-cat-btn")];
    if (!searchInput || !postWrapper) return;

    const isHindi = (document.documentElement.lang || "en") === "hi";
    // The static builder omits this element when there is only one page.
    // Create it so category, search and share initialization never depend on pagination.
    let paginationNav = document.getElementById("pagination-nav");
    if (!paginationNav) {
        paginationNav = document.createElement("nav");
        paginationNav.id = "pagination-nav";
        paginationNav.className = "pagination-center discover-pagination";
        paginationNav.setAttribute("aria-label", isHindi ? "गाइड पृष्ठ नेविगेशन" : "Pagination Navigation");
        postWrapper.after(paginationNav);
    }
    const baseUrl = (window.siteBaseUrl || "https://tyagihub.in").replace(/\/$/, "");
    const labels = isHindi ? {
        read: "आर्टिकल पढ़ें", readLabel: "पूरा आर्टिकल पढ़ें: ", share: "शेयर करें: ",
        empty: "कोई आर्टिकल नहीं मिला", emptyHelp: "खोज शब्द या कैटेगरी बदलकर फिर प्रयास करें।",
        prev: "पिछला पेज", next: "अगला पेज", copied: "लिंक कॉपी हो गया", copyPrompt: "आर्टिकल का लिंक कॉपी करें:"
    } : {
        read: "Read Article", readLabel: "Read full article: ", share: "Share article: ",
        empty: "No articles found", emptyHelp: "Try adjusting your search or category filters.",
        prev: "Previous page", next: "Next page", copied: "Link copied", copyPrompt: "Copy the article link:"
    };
    const POSTS_PER_PAGE = 25;
    const originalCards = [...postWrapper.querySelectorAll(".js-post")];
    const validCategories = new Set(categoryButtons.map(btn => btn.dataset.cat));
    let allPosts = null;
    let loadingPromise = null;
    let currentPage = 1;
    let currentCategory = "all";
    let searchQuery = "";

    const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[c]);
    const siteUrl = value => {
        try { return new URL(value || "/", baseUrl + "/").href; }
        catch (_) { return baseUrl + "/"; }
    };
    const postCategories = p => Array.isArray(p.categories) ? p.categories :
        [p.categories || p.category || "technology"];
    const normalizeCategory = value => validCategories.has(value) ? value : "all";
    const readCategory = () => normalizeCategory((new URLSearchParams(location.search).get("category") || "all").toLowerCase());

    async function loadDiscoverData() {
        if (allPosts) return true;
        if (!loadingPromise) {
            loadingPromise = (async () => {
                try {
                    const response = await fetch(baseUrl + "/posts.json");
                    if (!response.ok) throw new Error("Failed to load posts.json");
                    const data = await response.json();
                    if (!Array.isArray(data)) throw new Error("Invalid posts feed");
                    // The shared feed can contain the same shield article twice.
                    // A guide must appear only once per language and canonical URL.
                    const uniquePosts = new Map();
                    for (const post of data) {
                        if (post && post.lang === (isHindi ? "hi" : "en") && post.url && !uniquePosts.has(post.url)) {
                            uniquePosts.set(post.url, post);
                        }
                    }
                    allPosts = [...uniquePosts.values()].sort((a, b) =>
                        (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
                    return true;
                } catch (error) {
                    console.error("Error loading discover posts:", error);
                    return false;
                } finally {
                    loadingPromise = null;
                }
            })();
        }
        return loadingPromise;
    }

    function emptyState() {
        return '<div class="no-results-state" style="grid-column:1/-1;text-align:center;padding:40px;">' +
            '<h3>' + labels.empty + '</h3><p>' + labels.emptyHelp + '</p></div>';
    }

    // If loading the JSON fails, keep the already-rendered articles usable.
    function renderStaticFallback() {
        const q = searchQuery.toLowerCase();
        let shown = 0;
        postWrapper.replaceChildren(...originalCards);
        originalCards.forEach(card => {
            const matchesCategory = currentCategory === "all" || card.dataset.categories === currentCategory;
            const matchesSearch = !q || card.textContent.toLowerCase().includes(q);
            card.hidden = !(matchesCategory && matchesSearch);
            card.style.display = card.hidden ? "none" : "";
            if (!card.hidden) shown++;
        });
        if (!shown) postWrapper.insertAdjacentHTML("beforeend", emptyState());
        paginationNav.innerHTML = "";
    }

    function renderPosts() {
        if (!allPosts) return renderStaticFallback();
        const q = searchQuery.toLowerCase();
        const filtered = allPosts.filter(post => {
            const matchesCategory = currentCategory === "all" ||
                postCategories(post).some(cat => String(cat).toLowerCase() === currentCategory);
            const matchesSearch = !q || (post.title || "").toLowerCase().includes(q) ||
                (post.description || "").toLowerCase().includes(q);
            return matchesCategory && matchesSearch;
        });
        const totalPages = Math.ceil(filtered.length / POSTS_PER_PAGE) || 1;
        currentPage = Math.min(Math.max(1, currentPage), totalPages);
        const pagePosts = filtered.slice((currentPage - 1) * POSTS_PER_PAGE, currentPage * POSTS_PER_PAGE);

        if (pagePosts.length === 0) {
            postWrapper.innerHTML = emptyState();
            paginationNav.innerHTML = "";
            return;
        }

        postWrapper.innerHTML = pagePosts.map(post => {
            const title = escapeHtml(post.title);
            const author = escapeHtml(post.author);
            const catSlug = escapeHtml(postCategories(post)[0]);
            const displayCat = escapeHtml(post.display_chip || (isHindi ? "टेक्नोलॉजी" : "Technology"));
            const articleUrl = escapeHtml(siteUrl(post.url));
            const imageUrl = escapeHtml(siteUrl(post.image || "/assets/images/logo.png"));
            const authorUrl = escapeHtml(baseUrl + "/profile/?author=" + encodeURIComponent(post.author || ""));
            return `
            <div class="discover-blog-card js-post" data-lang="${isHindi ? "hi" : "en"}" data-categories="${catSlug}" data-post-url="${escapeHtml(post.url)}">
                <div class="discover-card-thumb">
                    <a href="${articleUrl}" aria-label="${title}" tabindex="-1">
                        <img src="${imageUrl}" alt="${title} - TyagiHub" title="${title} - TyagiHub" loading="lazy" width="354" height="236">
                    </a>
                </div>
                <div class="discover-card-body">
                    <div class="card-meta-line">
                        <span><i class="fa-regular fa-calendar"></i> ${escapeHtml(post.date)}</span>
                        <span>•</span>
                        <a href="${baseUrl}/categories/?category=${catSlug}">🧠 ${displayCat}</a>
                        <span>•</span>
                        <a href="${authorUrl}">👤 ${author}</a>
                    </div>
                    <h2 class="discover-card-title">
                        <a href="${articleUrl}" class="card-stretched-link" aria-label="${title}">${title}</a>
                    </h2>
                    <p class="discover-card-desc">${escapeHtml(post.description)}</p>
                    <div class="discover-card-actions">
                        <a href="${articleUrl}" class="discover-action-btn discover-btn-read" aria-label="${labels.readLabel}${title}">
                            <span><span class="sr-only">${title} </span>${labels.read}</span>
                        </a>
                        <button type="button" class="discover-action-btn discover-btn-share" aria-label="${labels.share}${title}">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>
                        </button>
                    </div>
                </div>
            </div>`;
        }).join("");
        renderPagination(totalPages);
        paginationNav.classList.remove("static-pagination");
    }

    function renderPagination(totalPages) {
        if (totalPages <= 1) {
            paginationNav.innerHTML = "";
            return;
        }
        let html = `<button type="button" class="page-btn" aria-label="${labels.prev}" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""}>‹</button>`;
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || Math.abs(i - currentPage) <= 1) {
                html += `<button type="button" class="page-btn${i === currentPage ? " active" : ""}" data-page="${i}" ${i === currentPage ? 'aria-current="page"' : ""}>${i}</button>`;
            } else if (Math.abs(i - currentPage) === 2) {
                html += '<span class="page-dots">…</span>';
            }
        }
        html += `<button type="button" class="page-btn" aria-label="${labels.next}" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""}>›</button>`;
        paginationNav.innerHTML = html;
        paginationNav.style.display = "flex";
    }

    function updateCategoryButtons() {
        categoryButtons.forEach(btn => {
            const active = btn.dataset.cat === currentCategory;
            btn.classList.toggle("active", active);
            btn.setAttribute("aria-pressed", String(active));
        });
    }

    async function refreshPosts() {
        await loadDiscoverData();
        renderPosts();
    }

    searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value.trim();
        currentPage = 1;
        refreshPosts();
    });

    categoryButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const cat = normalizeCategory(btn.dataset.cat);
            currentCategory = currentCategory === cat && cat !== "all" ? "all" : cat;
            currentPage = 1;
            updateCategoryButtons();
            const url = new URL(location.href);
            if (currentCategory === "all") url.searchParams.delete("category");
            else url.searchParams.set("category", currentCategory);
            if (url.href !== location.href) history.pushState({}, "", url);
            refreshPosts();
        });
    });

    paginationNav.addEventListener("click", event => {
        const btn = event.target.closest("button[data-page]");
        if (!btn || btn.disabled || !allPosts) return;
        const page = Number(btn.dataset.page);
        if (!Number.isInteger(page) || page < 1) return;
        currentPage = page;
        renderPosts();
        document.querySelector(".discover-feed-section")?.scrollIntoView({ behavior: "smooth" });
    });

    window.addEventListener("popstate", () => {
        currentCategory = readCategory();
        currentPage = 1;
        updateCategoryButtons();
        refreshPosts();
    });

    // The same share control works on the initial cards and filtered results.
    postWrapper.addEventListener("click", async event => {
        const button = event.target.closest(".discover-btn-share");
        if (!button) return;
        event.preventDefault();
        const articleLink = button.closest(".js-post")?.querySelector(".discover-card-title a");
        if (!articleLink) return;
        const title = articleLink.textContent.trim();
        const url = articleLink.href;
        if (typeof navigator.share === "function") {
            try { await navigator.share({ title, url }); return; }
            catch (error) { if (error?.name === "AbortError") return; }
        }
        try {
            if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
            await navigator.clipboard.writeText(url);
            const previous = button.innerHTML;
            const previousLabel = button.getAttribute("aria-label");
            button.textContent = "✓";
            button.setAttribute("aria-label", labels.copied);
            button.title = labels.copied;
            setTimeout(() => {
                button.innerHTML = previous;
                button.setAttribute("aria-label", previousLabel);
                button.title = "";
            }, 1600);
        } catch (_) {
            window.prompt(labels.copyPrompt, url);
        }
    });

    currentCategory = readCategory();
    updateCategoryButtons();
    if (currentCategory !== "all") refreshPosts();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDiscover, { once: true });
} else {
    initDiscover();
}
