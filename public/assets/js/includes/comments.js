document.addEventListener('DOMContentLoaded', () => {
  const feedEl = document.getElementById('tc-feed');
  if (!feedEl) return;

  const mainInput = document.getElementById('tc-input');
  const postMainBtn = document.getElementById('tc-post-main-btn');
  const stars = document.querySelectorAll('.tc-s');
  const authModal = document.getElementById('auth-modal');
  const submitRatingBtn = document.getElementById('tc-submit-rating-btn');

  let commentsData = [];
  let currentRating = 0;
  let userHasRated = false;
  let userPreviousRating = 0;

  function requireAuth() {
    if (!window.tcCurrentUser) {
      if (typeof window.openAuthModal === 'function') {
        window.openAuthModal();
      } else {
        const modal = authModal || document.getElementById('auth-modal');
        if (modal) modal.classList.add('active');
        if (typeof window.initGoogleAuth === 'function') {
          window.initGoogleAuth();
        }
      }
      return false;
    }
    return true;
  }

  function getPageUrl() {
    return window.location.pathname;
  }

  function getToken() {
    return localStorage.getItem('auth_token');
  }

  let lastDataStr = '';
  
  window.fetchComments = async function(forceRender = false) {
    try {
      const res = await fetch('/api/comments?page_url=' + encodeURIComponent(getPageUrl()) + '&t=' + Date.now());
      if (!res.ok) throw new Error("Failed to fetch");
      const { data } = await res.json();
      commentsData = data || [];
      
      const newDataStr = JSON.stringify(commentsData);
      const isInteracting = document.querySelector('.tc-inline-box.active') !== null || document.activeElement === document.getElementById('tc-input');
      
      if (forceRender || (newDataStr !== lastDataStr && !isInteracting)) {
        lastDataStr = newDataStr;
        renderComments();
      }
    } catch (err) {
      console.error("Error fetching comments:", err);
    }
  };

  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, tag => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
      }[tag]));
  }

  function timeAgo(dateString, updatedString) {
    if (!dateString) return "Just now";
    
    const d = new Date(dateString.replace(' ', 'T') + 'Z');
    const options = { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true };
    let formatted = d.toLocaleString('en-IN', options);
    
    if (updatedString && updatedString !== dateString) {
       formatted += " (Edited)";
    }
    
    return formatted;
  }

  // --- Star Ratings Logic ---
  stars.forEach(s => {
    s.addEventListener('click', () => {
      const val = parseInt(s.getAttribute('data-val')) || 0;
      currentRating = val;
      updateStars(currentRating);

      const hint = document.querySelector('.tc-rate-text');
      if (submitRatingBtn) {
        submitRatingBtn.style.display = 'inline-block';
        submitRatingBtn.disabled = false;

        if (userHasRated) {
          if (hint) {
            hint.innerHTML = '⭐ Change your rating to ' + currentRating + ' stars? Click update:';
            hint.style.color = '#10b981';
            hint.style.fontWeight = 'bold';
          }
          submitRatingBtn.textContent = 'Update Rating (' + currentRating + ' Stars)';
        } else {
          if (hint) {
            hint.innerHTML = '⭐ ' + currentRating + ' Star selected! Click button below to save:';
            hint.style.color = '#10b981';
            hint.style.fontWeight = 'bold';
          }
          submitRatingBtn.textContent = 'Submit ' + currentRating + ' Star Rating';
        }
      }
    });

    s.addEventListener('mouseover', () => {
      const hoverVal = parseInt(s.getAttribute('data-val')) || 0;
      updateStars(hoverVal);
    });

    s.addEventListener('mouseout', () => {
      updateStars(currentRating || userPreviousRating || 0);
    });
  });

  function updateStars(v) {
    stars.forEach(s => {
      const sVal = parseInt(s.getAttribute("data-val")) || 0;
      s.innerHTML = sVal <= v 
        ? '<svg viewBox="0 0 24 24" style="width:24px;height:24px;fill:#fbbc04;pointer-events:none;"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:24px;height:24px;color:var(--border-color);pointer-events:none;"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
    });
  }

  // Dedicated Rating Submit Button
  if (submitRatingBtn) {
    submitRatingBtn.addEventListener('click', async () => {
      if (!requireAuth()) return;
      if (currentRating === 0) {
        alert("Please select a star rating first by clicking on a star.");
        return;
      }

      submitRatingBtn.disabled = true;
      submitRatingBtn.textContent = userHasRated ? "Updating Rating..." : "Saving Rating...";

      try {
        await submitComment('__RATING_ONLY__', null, currentRating);

        userHasRated = true;
        userPreviousRating = currentRating;

        const hint = document.querySelector('.tc-rate-text');
        if (hint) {
          hint.innerHTML = '✅ Rating saved successfully (' + userPreviousRating + ' ⭐)! You can update it anytime.';
          hint.style.color = '#10b981';
          hint.style.fontWeight = 'bold';
        }

        submitRatingBtn.style.display = 'none';
        submitRatingBtn.disabled = false;
        submitRatingBtn.textContent = "Submit Rating";
        currentRating = 0;
      } catch (err) {
        submitRatingBtn.disabled = false;
        submitRatingBtn.textContent = userHasRated ? 'Update Rating (' + currentRating + ' Stars)' : 'Submit ' + currentRating + ' Star Rating';
      }
    });
  }

  function renderComments() {
    if (!feedEl) return;
    const adminEmails = [
      // --- ADMIN EMAIL GAP: Add admin emails below if needed ---
      // "admin@example.com"
    ];
    
    // Sort logic
    const sorted = [...commentsData].sort((a,b) => new Date(b.created_at || new Date()) - new Date(a.created_at || new Date()));
    const allVisible = sorted.map(c => {
      let isOwner = false;
      let isAdmin = false;
      if (window.tcCurrentUser) {
        if (c.user_email === window.tcCurrentUser.email) isOwner = true;
        if (adminEmails.includes(window.tcCurrentUser.email)) isAdmin = true;
      }
      c.isOwner = isOwner;
      c.is_admin = adminEmails.includes(c.user_email);
      c.canEditDelete = isOwner || isAdmin;
      return c;
    });

    const parents = allVisible.filter(c => !c.parent_id);

    // --- Strictly 1 Rating Per User Per Page calculation ---
    const userRatingsMap = new Map();
    allVisible.forEach(c => {
      if (!c.parent_id && c.rating && c.rating > 0 && c.user_email) {
        // Keep the latest rating for this user
        if (!userRatingsMap.has(c.user_email)) {
          userRatingsMap.set(c.user_email, parseInt(c.rating));
        }
      }
    });

    const totalVotes = userRatingsMap.size;
    let avgRating = 0;
    if (totalVotes > 0) {
      let sum = 0;
      userRatingsMap.forEach(r => sum += r);
      avgRating = (sum / totalVotes).toFixed(1);
    }
    const avgNumEl = document.getElementById('tc-avg-num');
    const totalVotesEl = document.getElementById('tc-total-votes');
    const avgStarsEl = document.getElementById('tc-avg-stars');
    if (avgNumEl) avgNumEl.textContent = avgRating > 0 ? avgRating : "0.0";
    if (totalVotesEl) totalVotesEl.textContent = totalVotes + (totalVotes === 1 ? " review" : " reviews");
    if (avgStarsEl) {
       let sHtml = '';
       let r = Math.round(avgRating);
       for(let i=0; i<5; i++){
          sHtml += i < r ? '<svg viewBox="0 0 24 24" style="width:18px;height:18px;fill:#fbbc04"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px;color:var(--border-color)"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
       }
       avgStarsEl.innerHTML = sHtml;
    }

    // Pre-fill user's existing rating if they already rated and haven't touched stars in this session
    if (window.tcCurrentUser) {
      if (userRatingsMap.has(window.tcCurrentUser.email)) {
        userHasRated = true;
        userPreviousRating = userRatingsMap.get(window.tcCurrentUser.email);
        if (currentRating === 0) {
          updateStars(userPreviousRating);
          const hint = document.querySelector('.tc-rate-text');
          if (hint) {
            hint.innerHTML = 'Your rating: ' + userPreviousRating + ' ⭐ (Tap any star to update your rating)';
            hint.style.color = '#10b981';
            hint.style.fontWeight = 'bold';
          }
        }
      }
    }

    // Render feed: Deduplicate __RATING_ONLY__ cards so each user has at most ONE rating card
    const seenRatingOnlyUsers = new Set();
    const filteredParents = parents.filter(p => {
      if (p.comment_text === '__RATING_ONLY__') {
        if (!p.user_email || seenRatingOnlyUsers.has(p.user_email)) return false;
        seenRatingOnlyUsers.add(p.user_email);
      }
      return true;
    });

    let html = '';
    if (filteredParents.length === 0) {
      html = '<div style="color:var(--text-muted); font-size:0.95rem;">No comments yet. Be the first to share your thoughts!</div>';
    } else {
      filteredParents.forEach(p => { html += renderCard(p, allVisible); });
    }

    feedEl.innerHTML = html;
  }

  function renderCard(c, allVisible) {
    const replies = allVisible.filter(x => x.parent_id === c.id);
    const isOwner = c.canEditDelete;
    const isReply = !!c.parent_id;

    // Filter __RATING_ONLY__
    if (c.comment_text === '__RATING_ONLY__') {
       if (c.rating > 0 && !isReply) {
         let starHtml = '';
         for(let i=0; i<5; i++){
            starHtml += i < c.rating 
            ? '<svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:#fbbc04"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;color:var(--border-color)"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
         }
         return `<div class="tc-card" style="padding:10px; border-left:3px solid #fbbc04;"><div class="tc-card-header"><img src="${c.user_avatar || 'https://www.gravatar.com/avatar/?d=mp'}" alt="Avatar" class="tc-avatar" style="border-radius: 50%; width: 28px; height: 28px; object-fit: cover;"><div class="tc-card-meta"><div class="tc-card-name">${escapeHTML(c.user_name)} <span style="font-weight:normal; margin-left:8px;">${starHtml}</span></div></div></div></div>`;
       }
       return '';
    }

    // Standard card
    let starHtml = '';
    if (c.rating > 0 && !isReply) {
       for(let i=0; i<5; i++){
          starHtml += i < c.rating 
          ? '<svg viewBox="0 0 24 24" style="width:14px;height:14px;fill:#fbbc04"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>'
          : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;color:var(--border-color)"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>';
       }
       starHtml = '<span style="margin-left:8px;">' + starHtml + '</span>';
    }

    const likesCount = (c.comment_likes || []).filter(l => l.is_like === true || l.is_like === 1).length;
    const dislikesCount = (c.comment_likes || []).filter(l => l.is_like === false || l.is_like === 0).length;
    
    let myLikeState = null;
    if (window.tcCurrentUser) {
       const myLike = (c.comment_likes || []).find(l => l.user_email === window.tcCurrentUser.email);
       if (myLike) myLikeState = myLike.is_like;
    }

    const likeSvg = '<svg viewBox="0 0 24 24"><path d="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05C22.97 11.46 23 11.24 23 11v-2z"/></svg>';
    const dislikeSvg = '<svg viewBox="0 0 24 24"><path d="M15 3H6c-.83 0-1.54.5-1.84 1.22l-3.02 7.05c-.09.23-.14.46-.14.68v2c0 1.1.9 2 2 2h6.31l-.95 4.57-.03.32c0 .41.17.79.44 1.06L9.83 23l6.59-6.59c.36-.36.58-.86.58-1.41V5c0-1.1-.9-2-2-2zm4 0v12h4V3h-4z"/></svg>';
    const avatarHtml = `<img src="${c.user_avatar || 'https://www.gravatar.com/avatar/?d=mp'}" alt="Avatar" class="tc-avatar" style="border-radius: 50%; width: 32px; height: 32px; object-fit: cover;">`;

    const html = `
      <div class="tc-card ${isReply ? 'tc-reply' : ''}" ${isReply ? 'style="margin-left: 30px; border-left: 2px solid var(--border-color);"' : ''}>
        <div class="tc-card-header">
          ${avatarHtml}
          <div class="tc-card-meta">
            <div class="tc-card-name">
              ${escapeHTML(c.user_name)}
              ${c.is_admin ? '<span class="tc-admin-badge">Admin</span>' : ''}
              ${starHtml}
            </div>
            <div class="tc-card-time">${timeAgo(c.created_at, c.updated_at)}</div>
          </div>
        </div>
        <div class="tc-card-body" id="body-${c.id}">${escapeHTML(c.comment_text)}</div>
        <div class="tc-actions">
          <button class="tc-like-btn ${myLikeState === true || myLikeState === 1 ? 'active-like' : ''}" onclick="window.tcToggleLike('${c.id}', true)" aria-label="Like this comment (${likesCount} likes)">${likeSvg} <span class="tc-like-num">${likesCount > 0 ? likesCount : ''}</span></button>
          <button class="tc-like-btn ${myLikeState === false || myLikeState === 0 ? 'active-dislike' : ''}" onclick="window.tcToggleLike('${c.id}', false)" aria-label="Dislike this comment (${dislikesCount} dislikes)">${dislikeSvg} <span class="tc-like-num">${dislikesCount > 0 ? dislikesCount : ''}</span></button>
          <button class="tc-action-btn" onclick="window.tcAction('${c.id}', 'reply')">Reply</button>
          ${isOwner ? `<button class="tc-action-btn" onclick="window.tcAction('${c.id}', 'edit')">Edit</button>` : ''}
          ${isOwner ? `<button class="tc-action-btn delete" onclick="window.tcDelete('${c.id}')">Delete</button>` : ''}
        </div>
        <div id="box-${c.id}" class="tc-inline-box"></div>
      </div>
      ${replies.map(r => renderCard(r, allVisible)).join('')}
    `;
    return html;
  }

  window.tcAction = function(id, mode) {
    if (!requireAuth()) return;
    document.querySelectorAll('.tc-inline-box').forEach(b => {
      b.classList.remove('active');
      b.innerHTML = '';
    });
    const box = document.getElementById(`box-${id}`);
    if (!box) return;

    let initialValue = '';
    if (mode === 'edit') {
      const c = commentsData.find(x => x.id === id);
      initialValue = c ? c.comment_text : '';
    }

    box.innerHTML = `
      <textarea id="inline-in-${id}" placeholder="${mode === 'reply' ? 'Write a reply...' : 'Edit comment...'}" style="width:100%; min-height:60px; padding:10px; border-radius:8px; border:1px solid var(--border-color); font-family:inherit; outline:none; background:var(--bg-body); color:var(--text-color); margin-bottom:8px;"></textarea>
      <div style="text-align:right;">
        <button class="tc-action-btn" onclick="document.getElementById('box-${id}').classList.remove('active')">Cancel</button>
        <button class="tc-post-btn" style="padding:6px 14px; font-size:0.85rem;" onclick="window.tcSubmitInline('${id}', '${mode}')">${mode === 'reply' ? 'Post Reply' : 'Save'}</button>
      </div>
    `;
    box.classList.add('active');
    document.getElementById(`inline-in-${id}`).value = initialValue;
    document.getElementById(`inline-in-${id}`).focus();
  };

  window.tcSubmitInline = async function(id, mode) {
    const input = document.getElementById(`inline-in-${id}`);
    const text = input.value.trim();
    if (!text) return;
    input.disabled = true;
    if (mode === 'reply') {
      await submitComment(text, id, 0);
    } else if (mode === 'edit') {
      await updateComment(id, text);
    }
  };

  function tcShowConfirm(title, message, confirmLabel) {
    return new Promise(function(resolve) {
      let overlay = document.getElementById('tc-confirm-overlay');
      if (!overlay) {
        if (!document.getElementById('tc-confirm-styles')) {
          const style = document.createElement('style');
          style.id = 'tc-confirm-styles';
          style.textContent = `
            #tc-confirm-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.58); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); z-index: 999999; display: flex; align-items: center; justify-content: center; padding: 16px; opacity: 0; transition: opacity 0.18s ease; }
            #tc-confirm-overlay.tc-open { opacity: 1; }
            .tc-confirm-box { width: 100%; max-width: 360px; background: var(--card-bg, #ffffff); color: var(--text-primary, #0f172a); border: 1px solid var(--border-color, #e2e8f0); border-radius: 16px; padding: 22px 20px 18px; box-shadow: 0 20px 40px rgba(0,0,0,0.22); transform: scale(0.95); transition: transform 0.18s ease; font-family: inherit; }
            #tc-confirm-overlay.tc-open .tc-confirm-box { transform: scale(1); }
            .tc-confirm-icon { width: 42px; height: 42px; border-radius: 12px; background: rgba(220, 38, 38, 0.12); color: #dc2626; display: flex; align-items: center; justify-content: center; margin-bottom: 12px; }
            .tc-confirm-title { font-size: 1.08rem; font-weight: 700; margin: 0 0 6px; color: var(--text-primary, #0f172a); }
            .tc-confirm-msg { font-size: 0.92rem; line-height: 1.5; margin: 0 0 18px; color: var(--text-secondary, #64748b); }
            .tc-confirm-actions { display: flex; gap: 10px; justify-content: flex-end; }
            .tc-confirm-btn { border: none; border-radius: 10px; padding: 9px 16px; font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: opacity 0.15s ease, transform 0.1s ease; }
            .tc-confirm-btn:active { transform: scale(0.97); }
            .tc-confirm-cancel { background: var(--bg-surface-alt, #f1f5f9); color: var(--text-primary, #334155); border: 1px solid var(--border-color, #e2e8f0); }
            .tc-confirm-ok { background: #dc2626; color: #ffffff; }
          `;
          document.head.appendChild(style);
        }
        overlay = document.createElement('div');
        overlay.id = 'tc-confirm-overlay';
        overlay.innerHTML = `
          <div class="tc-confirm-box" role="dialog" aria-modal="true">
            <div class="tc-confirm-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
            </div>
            <h3 class="tc-confirm-title"></h3>
            <p class="tc-confirm-msg"></p>
            <div class="tc-confirm-actions">
              <button type="button" class="tc-confirm-btn tc-confirm-cancel">Cancel</button>
              <button type="button" class="tc-confirm-btn tc-confirm-ok">Delete</button>
            </div>
          </div>
        `;
        document.body.appendChild(overlay);
      }

      overlay.querySelector('.tc-confirm-title').textContent = title;
      overlay.querySelector('.tc-confirm-msg').textContent = message;
      overlay.querySelector('.tc-confirm-ok').textContent = confirmLabel || 'Delete';

      const cancelBtn = overlay.querySelector('.tc-confirm-cancel');
      const okBtn = overlay.querySelector('.tc-confirm-ok');

      function cleanup(result) {
        overlay.classList.remove('tc-open');
        setTimeout(function() {
          overlay.style.display = 'none';
          resolve(result);
        }, 160);
        cancelBtn.onclick = null;
        okBtn.onclick = null;
        overlay.onclick = null;
        document.removeEventListener('keydown', onKey);
      }

      function onKey(e) {
        if (e.key === 'Escape') cleanup(false);
      }

      cancelBtn.onclick = function() { cleanup(false); };
      okBtn.onclick = function() { cleanup(true); };
      overlay.onclick = function(e) { if (e.target === overlay) cleanup(false); };
      document.addEventListener('keydown', onKey);

      overlay.style.display = 'flex';
      requestAnimationFrame(function() { overlay.classList.add('tc-open'); });
    });
  }

  window.tcDelete = async function(id) {
    const confirmed = await tcShowConfirm(
      "Delete Comment?",
      "Are you sure you want to delete this comment? This action cannot be undone.",
      "Delete"
    );
    if (!confirmed) return;
    try {
      const res = await fetch('/api/comments?id=' + id, {
        method: 'DELETE',
        headers: { 'Authorization': 'Bearer ' + getToken() }
      });
      if (!res.ok) throw new Error("Failed to delete");
      await fetchComments(true);
    } catch (err) {
      console.error(err);
      alert("Failed to delete comment.");
    }
  };

  window.tcToggleLike = async function(commentId, isLike) {
    if (!requireAuth()) return;
    try {
      const res = await fetch('/api/comments/like', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + getToken() },
        body: JSON.stringify({ comment_id: commentId, is_like: isLike })
      });
      if (!res.ok) throw new Error("Failed to like");
      await fetchComments(true);
    } catch (err) {
      console.error("Error toggling like:", err);
    }
  };

  if (postMainBtn) {
    postMainBtn.addEventListener('click', async () => {
      if (!requireAuth()) return;
      let text = mainInput.value.trim();
      if (!text) return;

      postMainBtn.disabled = true;
      postMainBtn.textContent = "Posting...";
      try {
        // Regular comments are posted with rating: 0 so they don't affect or duplicate page ratings
        await submitComment(text, null, 0);
        mainInput.value = '';
      } finally {
        postMainBtn.disabled = false;
        postMainBtn.textContent = "Post Comment";
      }
    });
  }

  async function submitComment(text, parentId, rating) {
    try {
      const payload = {
        page_url: getPageUrl(),
        comment_text: text,
        rating: rating || 0,
        parent_id: parentId || null
      };
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + getToken() },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || errData.details || "Failed to post");
      }
      await fetchComments(true);
      if (window.renderNotifications) window.renderNotifications();
    } catch (err) {
      console.error(err);
      alert("Failed to save: " + err.message);
      throw err;
    }
  }

  async function updateComment(id, text) {
    try {
      const payload = { id: id, comment_text: text };
      const res = await fetch('/api/comments', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + getToken() },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Failed to update comment");
      await fetchComments(true);
    } catch (err) {
      console.error(err);
      alert("Failed to update comment.");
    }
  }

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting) {
        window.fetchComments(true);
        obs.disconnect();
      }
    }, { rootMargin: "500px" });
    observer.observe(feedEl);
  } else {
    setTimeout(window.fetchComments, 1000);
  }
  setInterval(() => window.fetchComments(false), 2000);
});
