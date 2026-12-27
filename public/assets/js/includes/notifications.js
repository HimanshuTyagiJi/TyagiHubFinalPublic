
window.toggleNotificationDropdown = function(e) {
  e.stopPropagation();
  const panel = document.getElementById("tc-notif-dropdown");
  if (panel) {
    const isMobile = window.innerWidth <= 768;
    if (panel.style.display === "none" || panel.style.display === "") {
      panel.style.display = "block";
      if (isMobile) {
        panel.style.position = "fixed";
        panel.style.top = "60px";
        panel.style.right = "10px";
        panel.style.left = "10px";
        panel.style.width = "auto";
        panel.style.zIndex = "999999";
        panel.style.backgroundColor = getComputedStyle(document.body).getPropertyValue('--bg-color') || "#ffffff";
        document.body.appendChild(panel);
      }
      // Mark all current notifications as seen when opening dropdown
      localStorage.setItem("tc_last_read_time", Date.now().toString());
      document.querySelectorAll(".tc-notif-badge-class").forEach(b => b.style.setProperty("display", "none", "important"));
      renderNotifications();
    } else {
      panel.style.display = "none";
    }
  }
};

window.clearNotifications = async function(e) {
  e.stopPropagation();
  if (typeof idbKeyval !== "undefined") {
    try { await idbKeyval.del("tc_notifications"); } catch(err) {}
  }
  const now = Date.now().toString();
  localStorage.setItem("tc_cleared_at", now);
  localStorage.setItem("tc_last_read_time", now);
  document.querySelectorAll(".tc-notif-badge-class").forEach(b => b.style.setProperty("display", "none", "important"));
  renderNotifications();
};

// The Android WebView uses native push; its in-app inbox does not depend on Web Push permission.
function _tcIsNativeAppInbox() {
  return !!(window.TyagiHubAppBridge || window.Android ||
    /TyagiHubApp/i.test(navigator.userAgent || ''));
}

// Keep the first eligible visit timestamp across app restarts and browser reloads.
function _tcPublicNotificationStart() {
  const nativeInbox = _tcIsNativeAppInbox();
  const key = nativeInbox ? 'th_native_inbox_since' : 'th_notif_subscribed_at';
  let since = Number(localStorage.getItem(key)) || 0;
  if (!since && (nativeInbox || (typeof Notification !== 'undefined' && Notification.permission === 'granted'))) {
    // Migrate existing app readers from their last known read/clear time; a new installation starts now.
    since = nativeInbox
      ? Math.max(Number(localStorage.getItem('tc_last_read_time')) || 0,
                 Number(localStorage.getItem('tc_cleared_at')) || 0) || Date.now()
      : Date.now();
    localStorage.setItem(key, String(since));
  }
  return since;
}

function _tcEscapeNotif(str) {
  if (!str) return '';
  return String(str).replace(/[&<>'"]/g, tag => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  }[tag] || tag));
}

window.renderNotifications = async function() {
  const list = document.getElementById("tc-notif-list");
  const badges = document.querySelectorAll(".tc-notif-badge-class");
  const panel = document.getElementById("tc-notif-dropdown");
  const isDropdownOpen = panel && (panel.style.display === "block");

  const notifMap = new Map();
  const publicStart = _tcPublicNotificationStart();

  // 1. Fetch saved push notifications from IndexedDB
  if (typeof idbKeyval !== "undefined") {
    try {
      const saved = (await idbKeyval.get("tc_notifications")) || [];
      saved.forEach(n => {
        if (n && (n.title || n.body) && (n.type === 'reply' ||
            (publicStart && new Date(n.time || 0).getTime() >= publicStart))) {
          const key = n.id || (n.title + '_' + (n.time || ''));
          notifMap.set(key, n);
        }
      });
    } catch(e) {}
  }

  // 2. Fetch live site updates & user comment replies from Cloudflare API
  const token = localStorage.getItem('auth_token');
  const user = window.tcCurrentUser;
  try {
    let notifApiUrl = '/api/notifications?t=' + Date.now();
    if (user && user.email) notifApiUrl += '&email=' + encodeURIComponent(user.email);
    const headers = {};
    if (token) headers['Authorization'] = 'Bearer ' + token;

    const res = await fetch(notifApiUrl, { headers });
    if (res.ok) {
      const jsonRes = await res.json();
      
      // Ignore all public updates published before the first eligible visit or subscription.
      if (publicStart) {
        const subTime = publicStart;
        const updates = jsonRes.updates || [];
        updates.forEach(u => {
          const uTime = u.time ? new Date(u.time).getTime() : 0;
          if (uTime && uTime >= subTime) {
            const key = u.id || ('update_' + (u.url || u.title));
            notifMap.set(key, {
              id: key,
              type: u.type || 'page',
              title: u.title,
              body: u.body || '',
              url: u.url || '/',
              time: u.time
            });
          }
        });
      }

      // B. Add targeted comment replies
      const replies = jsonRes.replies || [];
      replies.forEach(r => {
        const key = "reply_" + r.id;
        notifMap.set(key, {
          id: key,
          type: "reply",
          title: r.title || ((r.user_name || "Someone") + " replied to your comment"),
          body: r.body || r.comment_text || "",
          url: r.url || r.page_url || "/",
          time: r.time || (r.created_at ? (r.created_at.includes('T') ? r.created_at : r.created_at.replace(' ', 'T') + 'Z') : new Date().toISOString())
        });
      });
    }
  } catch (e) {
    console.warn("Could not fetch API notifications:", e);
  }

  // Static /assets/data/updates.json fallback removed so new users don't see pre-existing posts before subscribing.

  // 3. Filter against clearedAt timestamp
  let clearedAt = parseInt(localStorage.getItem("tc_cleared_at") || "0");
  let notifs = Array.from(notifMap.values());
  if (clearedAt > 0) {
    notifs = notifs.filter(n => {
      const t = new Date(n.time || 0).getTime();
      return isNaN(t) || t > clearedAt;
    });
  }

  // 5. Sort notifications: newest first
  notifs.sort((a, b) => new Date(b.time || 0) - new Date(a.time || 0));

  // 6. Calculate Unread Count for Badge
  const lastReadTime = parseInt(localStorage.getItem("tc_last_read_time") || "0");
  const unreadCount = notifs.filter(n => {
    const t = new Date(n.time || 0).getTime();
    return !isNaN(t) && t > lastReadTime;
  }).length;

  if (unreadCount > 0 && !isDropdownOpen) {
    const countText = unreadCount > 9 ? "9+" : unreadCount.toString();
    badges.forEach(b => {
      b.textContent = countText;
      b.style.setProperty("display", "inline-flex", "important");
      b.setAttribute("aria-label", unreadCount + " unread notifications");
    });
  } else {
    badges.forEach(b => {
      b.style.setProperty("display", "none", "important");
    });
  }

  // 7. Render Notifications List HTML
  const emptyHtml = `<div style="padding: 24px 16px; text-align: center; color: #5f6368; font-size: 13px; background: var(--bg-color, #fff);">
    <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 8px; opacity: 0.6;"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
    <div>No new notifications</div>
  </div>`;

  if (notifs.length === 0) {
    if (list) list.innerHTML = emptyHtml;
    return;
  }

  let html = "";
  for (let i = 0; i < notifs.length; i++) {
    const n = notifs[i];
    let timeStr = "";
    if (n.time) {
      const d = new Date(n.time);
      if (!isNaN(d.getTime())) {
        timeStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + " " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      }
    }

    const isUnread = new Date(n.time || 0).getTime() > lastReadTime;
    const isReply = n.type === 'reply';
    const isFormula = n.type === 'formula';
    let iconSvg = '';
    if (isReply) {
      iconSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="color: #1a73e8; flex-shrink: 0;"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>`;
    } else if (isFormula) {
      iconSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#9333ea" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;"><polyline points="4 4 20 4 12 12 20 20 4 20"/></svg>`;
    } else {
      iconSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" style="color: #ea4335; flex-shrink: 0;"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`;
    }

    html += `<a href="${n.url || '#'}" style="display: block; padding: 12px 16px; border-bottom: 1px solid var(--border-color, #eee); text-decoration: none; color: inherit; background: ${isUnread ? 'rgba(26, 115, 232, 0.05)' : 'var(--bg-color, #fff)'}; transition: background 0.2s;">
      <div style="font-size: 13px; font-weight: 600; margin-bottom: 4px; color: var(--text-color, #333); display: flex; align-items: center; gap: 8px;">
        ${iconSvg}
        <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1;">${_tcEscapeNotif(n.title)}</span>
        ${isUnread ? '<span style="width: 7px; height: 7px; background: #1a73e8; border-radius: 50%; flex-shrink: 0;"></span>' : ''}
      </div>
      <div style="font-size: 12.5px; color: var(--text-secondary, #666); line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; padding-left: 24px;">${_tcEscapeNotif(n.body)}</div>
      ${timeStr ? `<div style="font-size: 11px; color: #9aa0a6; margin-top: 6px; padding-left: 24px;">${timeStr}</div>` : ''}
    </a>`;
  }

  if (list) list.innerHTML = html;
};

document.addEventListener("click", function (e) {
  const notifPanel = document.getElementById("tc-notif-dropdown");
  if (notifPanel && !e.target.closest(".th-nav-notification-container") && !e.target.closest("#mobile-alert-btn")) {
    notifPanel.style.display = "none";
  }
});

document.addEventListener("DOMContentLoaded", function() {
  _tcPublicNotificationStart();
  if (_tcIsNativeAppInbox()) {
    // Refresh when the user returns to the app and periodically while it is visible.
    let lastRefresh = 0;
    const refreshInbox = function() {
      if (document.visibilityState === 'hidden' || Date.now() - lastRefresh < 5000) return;
      lastRefresh = Date.now();
      renderNotifications();
    };
    document.addEventListener('visibilitychange', refreshInbox);
    window.addEventListener('focus', refreshInbox);
    setInterval(refreshInbox, 60000);
  }
  if (typeof idbKeyval !== "undefined") {
    renderNotifications();
  } else {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/idb-keyval@6/dist/umd.js";
    script.onload = renderNotifications;
    document.head.appendChild(script);
  }
  setTimeout(function() { if (window._tcInitPush) window._tcInitPush(); }, 1500);

  // === REAL-TIME BELL ICON UPDATE via OneSignal Frontend Listener ===
  if (window.OneSignalDeferred) {
    window.OneSignalDeferred.push(function(OneSignal) {
      if (OneSignal.Notifications && OneSignal.Notifications.addEventListener) {
        async function handlePushIncoming(event) {
          const notif = event.notification || {};
          const title = notif.title || 'TyagiHub';
          const body = notif.body || 'New update';
          const url = notif.launchURL || notif.launchUrl || notif.url || (notif.additionalData && notif.additionalData.url) || '/';
          const notifId = notif.notificationId || ("push_" + Date.now() + "_" + Math.floor(Math.random() * 1000));

          const notifData = {
            id: notifId,
            type: title.toLowerCase().includes('formula') ? 'formula' : (title.toLowerCase().includes('reply') ? 'reply' : 'page'),
            title: title,
            body: body,
            url: url,
            time: new Date().toISOString()
          };

          if (typeof idbKeyval !== "undefined") {
            try {
              let saved = (await idbKeyval.get("tc_notifications")) || [];
              if (!saved.some(n => n.id === notifData.id || (n.body === notifData.body && n.title === notifData.title))) {
                saved.unshift(notifData);
                if (saved.length > 30) saved = saved.slice(0, 30);
                await idbKeyval.set("tc_notifications", saved);
              }
            } catch(e) {}
          }
          renderNotifications();
        }

        OneSignal.Notifications.addEventListener('foregroundWillDisplay', handlePushIncoming);
        OneSignal.Notifications.addEventListener('click', handlePushIncoming);
      }
    });
  }
});

// === AUTO-LOGIN to OneSignal on every page load ===
// This is the KEY fix - we link the logged-in Supabase user ID to OneSignal
// immediately on page load, not just when they click the bell icon.
// Without this, OneSignal never knows who the user is, so targeted pushes fail.
function _tcLinkOneSignalUser() {
  if (window.OneSignalDeferred && window.tcCurrentUser && window.tcCurrentUser.id) {
    window.OneSignalDeferred.push(async function(OneSignal) {
      try {
        await OneSignal.login(window.tcCurrentUser.id);
        if (window.tcCurrentUser.email) {
          OneSignal.User.addEmail(window.tcCurrentUser.email);
        }
        console.log("OneSignal: Linked user", window.tcCurrentUser.id);
      } catch(e) {
        console.warn("OneSignal login error:", e);
      }
    });
  }
}

// Try linking immediately, and also after auth state changes
setTimeout(_tcLinkOneSignalUser, 2000);
// This will be called by comments.js after Supabase auth resolves
window._tcLinkOneSignalUser = _tcLinkOneSignalUser;

window._tcInitPush = async function(requestPermission = false) {
  if (!requestPermission) return;
  
  if (window.OneSignalDeferred) {
    window.OneSignalDeferred.push(async function(OneSignal) {
      await OneSignal.User.PushSubscription.optIn();
      if (!_tcIsNativeAppInbox() && OneSignal.User.PushSubscription.optedIn &&
          !Number(localStorage.getItem('th_notif_subscribed_at'))) {
        localStorage.setItem('th_notif_subscribed_at', String(Date.now()));
        renderNotifications();
      }
      
      if (window.tcCurrentUser && window.tcCurrentUser.id) {
        await OneSignal.login(window.tcCurrentUser.id);
        if (window.tcCurrentUser.email) {
          OneSignal.User.addEmail(window.tcCurrentUser.email);
        }
      }
      
      alert("Subscribed to notifications successfully!");
    });
  } else {
    alert("OneSignal is not loaded yet. Please try again in a few seconds.");
  }
};








