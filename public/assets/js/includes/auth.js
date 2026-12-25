document.addEventListener('DOMContentLoaded', () => {
  const desktopLoginBtns = document.querySelectorAll('.th-nav-auth-container .btn-primary');
  const desktopLoginBtn = document.getElementById('loginBtn');
  const mobileLoginBtn = document.getElementById('mobileLoginBtn');
  const mobileProfileText = document.querySelector('.sidebar-profile-login');
  
  const authModal = document.getElementById('auth-modal');
  const closeBtn = document.getElementById('auth-close-btn');
  const errorMsg = document.getElementById('auth-error');

  const CLIENT_ID = "1052184634573-pa4qebig69ntj46lfhgkbui319bd91e9.apps.googleusercontent.com";
  let googleAuthInitialized = false;

  window.initGoogleAuth = function(retries = 25) {
    const btnContainer = document.getElementById('google-btn-container');
    if (!btnContainer) return;

    if (window.TyagiHubAppBridge) {
      btnContainer.innerHTML = `
        <button type="button" id="app-google-login-btn" style="display:flex;align-items:center;justify-content:center;gap:10px;width:100%;max-width:280px;padding:12px 18px;background:#1a73e8;border:none;border-radius:24px;font-size:15px;font-weight:600;color:#fff;cursor:pointer;box-shadow:0 2px 6px rgba(26,115,232,0.3);">
          <svg width="20" height="20" viewBox="0 0 24 24" style="background:#fff;border-radius:50%;padding:2px;"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
          <span>Continue with Google</span>
        </button>
      `;
      const appBtn = document.getElementById('app-google-login-btn');
      if (appBtn) {
        appBtn.onclick = function() {
          if (window.TyagiHubAppBridge) {
            window.TyagiHubAppBridge.postMessage('requestGoogleSignIn');
          }
        };
      }
      return;
    }

    if (window.google && window.google.accounts && window.google.accounts.id) {
      try {
        if (!googleAuthInitialized) {
          window.google.accounts.id.initialize({
            client_id: CLIENT_ID,
            callback: window.handleGoogleCallback,
            auto_select: false
          });
          googleAuthInitialized = true;
        }

        if (btnContainer.children.length === 0) {
          btnContainer.innerHTML = '';
          window.google.accounts.id.renderButton(btnContainer, { 
            theme: "filled_blue", 
            size: "large", 
            shape: "pill",
            text: "continue_with"
          });
        }

        try {
          window.google.accounts.id.prompt();
        } catch(e) {}
      } catch (err) {
        console.error("Error initializing Google Auth:", err);
      }
    } else if (retries > 0) {
      setTimeout(() => window.initGoogleAuth(retries - 1), 100);
    }
  };

  // Handle Chrome OAuth callback if redirected with id_token in hash
  if (window.location.hash && window.location.hash.includes('id_token=')) {
    try {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const idToken = hashParams.get('id_token');
      if (idToken) {
        localStorage.setItem('auth_token', idToken);
        window.location.hash = '';
        window.location.href = 'tyagihub://auth?token=' + encodeURIComponent(idToken);
      }
    } catch(e) {}
  }

  // Auto-open modal and trigger Google Account Chooser if opened in Chrome via ?app_login=1
  if (window.location.search && window.location.search.includes('app_login=1')) {
    function autoTriggerGoogle() {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        const targetModal = authModal || document.getElementById('auth-modal');
        if (targetModal) {
          targetModal.classList.add('active');
        }
        window.initGoogleAuth();
        try {
          window.google.accounts.id.prompt();
        } catch(e) {}
      } else {
        setTimeout(autoTriggerGoogle, 100);
      }
    }
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      autoTriggerGoogle();
    } else {
      window.addEventListener('DOMContentLoaded', autoTriggerGoogle);
    }
  }

  function openModal(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (window.tcCurrentUser) return; // Do not open modal if logged in

    // If inside TyagiHub Mobile App:
    // Open Chrome directly so Google shows ALL user emails from the browser without blank page!
    if (window.TyagiHubAppBridge) {
      window.TyagiHubAppBridge.postMessage('requestGoogleSignIn');
      return;
    }

    const targetModal = authModal || document.getElementById('auth-modal');
    if (targetModal) {
      targetModal.classList.add('active');
      window.initGoogleAuth();
    }
  }
  window.openAuthModal = openModal;

  function closeModal() {
    const targetModal = authModal || document.getElementById('auth-modal');
    if (targetModal) targetModal.classList.remove('active');
  }
  window.closeAuthModal = closeModal;

  if (desktopLoginBtns && desktopLoginBtns.length > 0) {
    desktopLoginBtns.forEach(btn => btn.addEventListener('click', openModal));
  }
  if (desktopLoginBtn) desktopLoginBtn.addEventListener('click', openModal);
  
  // Mobile login bindings
  function handleMobileClick(e) {
    if (window.tcCurrentUser) {
       e.preventDefault();
       e.stopPropagation();
       let dd = document.getElementById('mobile-user-dropdown-menu'); 
       if(dd) dd.style.display = dd.style.display === 'none' ? 'block' : 'none'; 
    } else {
       openModal(e);
    }
  }

  if (mobileLoginBtn) mobileLoginBtn.addEventListener('click', handleMobileClick);
  if (mobileProfileText) mobileProfileText.addEventListener('click', handleMobileClick);

  function showError(msg) {
    if (errorMsg) {
      errorMsg.textContent = msg;
      errorMsg.style.display = 'block';
    } else {
      alert(msg);
    }
  }

  window.handleGoogleCallback = async function(response) {
    if (response.credential) {
      localStorage.setItem('auth_token', response.credential);
      closeModal();
      checkSession();
      // If user logged in via Chrome for the App, pass token back to App!
      if (window.location.search && window.location.search.includes('app_login=1')) {
        window.location.href = 'tyagihub://auth?token=' + encodeURIComponent(response.credential);
      }
    } else {
      showError("Google login failed.");
    }
  };

  function parseJwt(token) {
    try {
      let base64Url = token.split('.')[1];
      let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      let jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join(''));
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  }

  function checkSession() {
    const token = localStorage.getItem('auth_token');
    let user = null;
    if (token) {
      user = parseJwt(token);
      if (user && user.exp * 1000 < Date.now()) {
        localStorage.removeItem('auth_token');
        user = null;
      }
    }
    
    if (user) {
      user.id = user.id || user.sub;
    }
    window.tcCurrentUser = user;
    if (window._tcLinkOneSignalUser) {
      window._tcLinkOneSignalUser();
    } 
    if (window.renderNotifications) {
      window.renderNotifications();
    }

    // --- DESKTOP PROFILE PILL SETUP ---
    let profilePill = document.getElementById('user-profile-pill');
    if (!profilePill && desktopLoginBtn) {
      profilePill = document.createElement('div');
      profilePill.id = 'user-profile-pill';
      profilePill.className = 'user-profile-pill';
      profilePill.style.display = 'none';
      profilePill.style.position = 'relative';

      profilePill.innerHTML = `
        <div id="profile-pill-trigger" style="display: flex; align-items: center; gap: 8px;">
          <div id="user-avatar-char" class="user-avatar" style="background-size: cover; background-position: center;"></div>
          <div id="user-name-display" class="user-name-text"></div>
        </div>
        <div id="user-dropdown-menu" style="display: none; position: absolute; top: 110%; right: 0; background: #fff; border: 1px solid #e0e0e0; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); width: 220px; z-index: 1000; overflow: hidden;">
          <div style="padding: 10px 16px; border-bottom: 1px solid #f0f0f0; margin-bottom: 5px;">
            <div id="dd-name-display" style="font-size: 14px; font-weight: bold; color: #202124; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"></div>
            <div id="dd-email-display" style="font-size: 11px; color: #5f6368; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"></div>
          </div>
          <ul style="list-style: none; margin: 0; padding: 0;">
            <li><a href="mailto:help@tyagihub.in" style="display: block; padding: 9px 16px; font-size: 13px; color: #333; text-decoration: none;">💬 Help & Support</a></li>
            <li style="border-top: 1px solid #f0f0f0; margin-top: 5px; padding-top: 5px;">
              <button id="dd-logout-btn" style="width: 100%; border: none; background: none; text-align: left; color: #333; padding: 9px 16px; font-size: 13px; cursor: pointer;">🚪 Logout</button>
            </li>
            <li style="border-top: 1px solid #f0f0f0; margin-top: 5px; padding-top: 5px;">
              <span id="dd-delete-btn" style="display: block; padding: 9px 16px; font-size: 13px; color: #d93025; font-weight: bold; cursor: pointer;">⚠️ Delete Account</span>
            </li>
          </ul>
        </div>
      `;

      desktopLoginBtn.parentNode.insertBefore(profilePill, desktopLoginBtn.nextSibling);

      const trigger = document.getElementById('profile-pill-trigger');
      const menu = document.getElementById('user-dropdown-menu');
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        menu.style.display = menu.style.display === 'none' ? 'block' : 'none';
      });

      window.addEventListener('click', (e) => {
        if (!profilePill.contains(e.target)) menu.style.display = 'none';
      });

      document.getElementById('dd-logout-btn').addEventListener('click', handleLogout);
      document.getElementById('dd-delete-btn').addEventListener('click', handleDeleteAccount);
    }

    if (user) {
      const name = user.name || user.email.split('@')[0];
      const avatarUrl = user.picture;
      const avatarChar = name.charAt(0).toUpperCase();

      // Update Desktop
      if (desktopLoginBtn) desktopLoginBtn.style.display = 'none';
      if (profilePill) {
        profilePill.style.display = 'block';
        document.getElementById('user-name-display').textContent = name;
        document.getElementById('dd-name-display').textContent = name;
        document.getElementById('dd-email-display').textContent = user.email;
        const avDiv = document.getElementById('user-avatar-char');
        avDiv.textContent = avatarUrl ? '' : avatarChar;
        avDiv.style.backgroundImage = avatarUrl ? `url('${avatarUrl}')` : 'none';
      }

      // Update Mobile
      if (mobileLoginBtn) {
        const mt = mobileLoginBtn.querySelector('.sidebar-profile-login');
        const me = mobileLoginBtn.querySelector('.sidebar-profile-email');
        const ma = mobileLoginBtn.querySelector('.sidebar-profile-img');
        if(mt) mt.innerText = name;
        if(me) me.innerText = user.email;
        if(ma) {
          ma.innerHTML = avatarUrl ? `<img src="${avatarUrl}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">` : `<div style="width: 100%; height: 100%; border-radius: 50%; background: var(--blue); color: white; display: flex; align-items: center; justify-content: center; font-weight: bold;">${avatarChar}</div>`;
        }

        let mobileDropdown = document.getElementById('mobile-user-dropdown-menu');
        if (!mobileDropdown) {
          mobileDropdown = document.createElement('div');
          mobileDropdown.id = 'mobile-user-dropdown-menu';
          mobileDropdown.style.display = 'none';
          mobileDropdown.style.background = 'var(--bg-color)';
          mobileDropdown.style.borderTop = '1px solid var(--border-color)';
          mobileDropdown.style.borderBottom = '1px solid var(--border-color)';
          mobileDropdown.style.padding = '10px 0';
          mobileDropdown.style.marginTop = '10px';
          mobileDropdown.style.width = '100%';
          
          mobileDropdown.innerHTML = `
            <ul style='list-style: none; margin: 0; padding: 0;'>
              <li><a href='mailto:help@tyagihub.in' style='display: block; padding: 12px 20px; font-size: 14px; color: var(--text-color); text-decoration: none;'>💬 Help & Support</a></li>
              <li><button id='mobile-logout-btn' style='width: 100%; border: none; background: none; text-align: left; color: var(--text-color); padding: 12px 20px; font-size: 14px; cursor: pointer;'>🚪 Logout</button></li>
              <li><span id='mobile-delete-btn' style='display: block; padding: 12px 20px; font-size: 14px; color: #d93025; font-weight: bold; cursor: pointer;'>⚠️ Delete Account</span></li>
            </ul>`;
          mobileLoginBtn.parentNode.insertBefore(mobileDropdown, mobileLoginBtn.nextSibling);
          
          document.getElementById('mobile-logout-btn').addEventListener('click', handleLogout);
          document.getElementById('mobile-delete-btn').addEventListener('click', handleDeleteAccount);
        }
      }
      
      if (window.fetchComments) window.fetchComments();
      if (window._tcLinkOneSignalUser) window._tcLinkOneSignalUser();
    } else {
      // Desktop state
      if (desktopLoginBtn) {
        desktopLoginBtn.style.display = 'flex';
        desktopLoginBtn.textContent = 'Login';
      }
      if (profilePill) profilePill.style.display = 'none';

      // Mobile state
      if (mobileLoginBtn) {
        const mt = mobileLoginBtn.querySelector('.sidebar-profile-login');
        const me = mobileLoginBtn.querySelector('.sidebar-profile-email');
        const ma = mobileLoginBtn.querySelector('.sidebar-profile-img');
        if(mt) mt.innerText = 'Sign In / Register';
        if(me) me.innerText = 'Sync your progress';
        if(ma) ma.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`;
      }
      const mobileDropdown = document.getElementById('mobile-user-dropdown-menu');
      if (mobileDropdown) mobileDropdown.remove();
    }
  }

  function thShowConfirm(title, message, confirmLabel, isDanger) {
    return new Promise(function(resolve) {
      let overlay = document.getElementById('th-auth-confirm-overlay');
      if (!overlay) {
        if (!document.getElementById('th-auth-confirm-styles')) {
          const style = document.createElement('style');
          style.id = 'th-auth-confirm-styles';
          style.textContent = `
            #th-auth-confirm-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.58); backdrop-filter: blur(4px); -webkit-backdrop-filter: blur(4px); z-index: 999999; display: flex; align-items: center; justify-content: center; padding: 16px; opacity: 0; transition: opacity 0.18s ease; }
            #th-auth-confirm-overlay.th-open { opacity: 1; }
            .th-confirm-box { width: 100%; max-width: 360px; background: var(--card-bg, #ffffff); color: var(--text-primary, #0f172a); border: 1px solid var(--border-color, #e2e8f0); border-radius: 16px; padding: 22px 20px 18px; box-shadow: 0 20px 40px rgba(0,0,0,0.22); transform: scale(0.95); transition: transform 0.18s ease; font-family: inherit; }
            #th-auth-confirm-overlay.th-open .th-confirm-box { transform: scale(1); }
            .th-confirm-icon { width: 42px; height: 42px; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-bottom: 12px; }
            .th-confirm-icon.danger { background: rgba(220, 38, 38, 0.12); color: #dc2626; }
            .th-confirm-icon.info { background: rgba(37, 99, 235, 0.12); color: #2563eb; }
            .th-confirm-title { font-size: 1.08rem; font-weight: 700; margin: 0 0 6px; color: var(--text-primary, #0f172a); }
            .th-confirm-msg { font-size: 0.92rem; line-height: 1.5; margin: 0 0 18px; color: var(--text-secondary, #64748b); }
            .th-confirm-actions { display: flex; gap: 10px; justify-content: flex-end; }
            .th-confirm-btn { border: none; border-radius: 10px; padding: 9px 16px; font-size: 0.9rem; font-weight: 600; cursor: pointer; transition: opacity 0.15s ease, transform 0.1s ease; }
            .th-confirm-btn:active { transform: scale(0.97); }
            .th-confirm-cancel { background: var(--bg-surface-alt, #f1f5f9); color: var(--text-primary, #334155); border: 1px solid var(--border-color, #e2e8f0); }
            .th-confirm-ok.danger { background: #dc2626; color: #ffffff; }
            .th-confirm-ok.info { background: #2563eb; color: #ffffff; }
          `;
          document.head.appendChild(style);
        }
        overlay = document.createElement('div');
        overlay.id = 'th-auth-confirm-overlay';
        overlay.innerHTML = `
          <div class="th-confirm-box" role="dialog" aria-modal="true">
            <div class="th-confirm-icon"></div>
            <h3 class="th-confirm-title"></h3>
            <p class="th-confirm-msg"></p>
            <div class="th-confirm-actions">
              <button type="button" class="th-confirm-btn th-confirm-cancel">Cancel</button>
              <button type="button" class="th-confirm-btn th-confirm-ok">Confirm</button>
            </div>
          </div>
        `;
        document.body.appendChild(overlay);
      }

      const iconEl = overlay.querySelector('.th-confirm-icon');
      const okBtn = overlay.querySelector('.th-confirm-ok');
      const cancelBtn = overlay.querySelector('.th-confirm-cancel');

      iconEl.className = 'th-confirm-icon ' + (isDanger ? 'danger' : 'info');
      iconEl.innerHTML = isDanger
        ? '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>'
        : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>';

      overlay.querySelector('.th-confirm-title').textContent = title;
      overlay.querySelector('.th-confirm-msg').textContent = message;
      okBtn.textContent = confirmLabel || 'Confirm';
      okBtn.className = 'th-confirm-btn th-confirm-ok ' + (isDanger ? 'danger' : 'info');

      function cleanup(result) {
        overlay.classList.remove('th-open');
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
      requestAnimationFrame(function() { overlay.classList.add('th-open'); });
    });
  }

  async function handleLogout(e) {
    if(e) e.preventDefault();
    const confirmed = await thShowConfirm(
      "Log Out?",
      "Are you sure you want to log out of your TyagiHub account?",
      "Log Out",
      false
    );
    if(confirmed) {
      localStorage.removeItem('auth_token');
      checkSession();
      if (window.fetchComments) window.fetchComments();
    }
  }

  async function handleDeleteAccount(e) {
    if(e) e.preventDefault();
    const confirmed = await thShowConfirm(
      "Delete Account?",
      "Are you sure you want to permanently delete your account and all associated comments, ratings, and data? This action cannot be undone!",
      "Delete Account",
      true
    );
    if(!confirmed) {
      return;
    }
    const token = localStorage.getItem('auth_token');
    if (!token) return;

    try {
      const res = await fetch('/api/user/delete', {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/json'
        }
      });
      if (res.ok) {
        localStorage.removeItem('auth_token');
        if (typeof idbKeyval !== 'undefined') {
          try { await idbKeyval.del('tc_notifications'); } catch(err) {}
        }
        checkSession();
        if (window.fetchComments) window.fetchComments(true);
        if (window.renderNotifications) window.renderNotifications();
        await thShowAlert(
          "Account Deleted",
          "Your account and all your comments and ratings have been deleted successfully.",
          false
        );
      } else {
        const data = await res.json().catch(() => ({}));
        await thShowAlert(
          "Deletion Failed",
          "Failed to delete account: " + (data.error || "Please try again later."),
          true
        );
      }
    } catch (err) {
      console.error("Account deletion error:", err);
      await thShowAlert(
        "Deletion Error",
        "Error deleting account: " + err.message,
        true
      );
    }
  }

  function thShowAlert(title, message, isError) {
    return thShowConfirm(title, message, "OK", !!isError).then(function() {});
  }

  if (closeBtn && authModal) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      closeModal();
    });
    closeBtn.addEventListener('touchstart', (e) => {
      e.stopPropagation();
      e.preventDefault();
      closeModal();
    }, {passive: false});
  }

  window.addEventListener('click', (e) => {
    if (authModal && e.target === authModal) {
      closeModal();
    }
  });

  checkSession();
  window.initGoogleAuth(15);
});
