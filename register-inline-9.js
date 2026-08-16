
      function togglePassVis(inputId, btn) {
        const inp = document.getElementById(inputId);
        const icon = btn.querySelector('i');
        if (inp.type === 'password') {
          inp.type = 'text';
          icon.className = 'bi bi-eye';
        } else {
          inp.type = 'password';
          icon.className = 'bi bi-eye-slash';
        }
      }

      function checkStrength(p) {
        const bar = document.getElementById('passStrengthBar');
        let s = 0;
        if (p.length >= 6) s += 33;
        if (/[A-Z]/.test(p) || /[0-9]/.test(p)) s += 33;
        if (/[^a-zA-Z0-9]/.test(p)) s += 34;
        bar.style.width = s + '%';
        bar.className = 'progress-bar bg-' + (s > 66 ? 'success' : s > 33 ? 'warning' : 'danger');
      }

      function isGoogleSecureOrigin() {
        const protocol = window.location.protocol;
        const host = window.location.hostname;
        return protocol === 'https:' || host === 'localhost' || host === '127.0.0.1';
      }

      function isGoogleSecureOrigin() {
        const protocol = window.location.protocol;
        const host = window.location.hostname;
        return protocol === 'https:' || host === 'localhost' || host === '127.0.0.1';
      }

      function handleGoogleCredential(response) {
        if (!response || !response.credential) {
          if (window.toast) window.toast('فشل تسجيل الدخول بحساب Google. حاول مرة أخرى.', 'danger');
          return;
        }

        try {
          const payload = JSON.parse(atob(response.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
          const name = payload.name || (payload.email ? payload.email.split('@')[0] : 'مستخدم Google');
          const email = payload.email || '';
          const picture = payload.picture || '';

          if (!email) {
            throw new Error('No email in Google user payload');
          }

          const user = {
            email,
            name,
            avatar: picture || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=4285F4&color=fff&bold=true`,
            provider: 'google',
            plan: 'free',
            isVerified: true,
            createdAt: Date.now()
          };

          if (typeof DB !== 'undefined' && typeof DB.getUser === 'function') {
            DB.getUser(email).then(existing => {
              if (!existing) {
                return DB.saveUser(user);
              }
              Object.assign(existing, {
                avatar: existing.avatar || user.avatar,
                provider: 'google',
                isVerified: true,
                plan: existing.plan || 'free'
              });
              return DB.saveUser(existing);
            }).then(() => {
              Auth._setSession(user);
              if (window.toast) window.toast(`أهلاً بك يا ${user.name}! تم تسجيل الدخول بحساب Google ✅`, 'success');
              setTimeout(() => { location.href = 'dashboard.html'; }, 700);
            }).catch(err => {
              console.error(err);
              Auth._setSession(user);
              setTimeout(() => { location.href = 'dashboard.html'; }, 700);
            });
            return;
          }

          Auth._setSession(user);
          if (window.toast) window.toast(`أهلاً بك يا ${user.name}! تم تسجيل الدخول بحساب Google ✅`, 'success');
          setTimeout(() => { location.href = 'dashboard.html'; }, 700);
        } catch (err) {
          console.error(err);
          if (window.toast) window.toast('تعذر قراءة بيانات حساب Google. حاول مرة أخرى.', 'danger');
        }
      }

      function startGoogleOAuth() {
        const configuredClientId = window.GOOGLE_OAUTH_CONFIG && window.GOOGLE_OAUTH_CONFIG.clientId;
        const clientId = configuredClientId && !String(configuredClientId).includes('YOUR_') ? configuredClientId : '';

        if (!clientId) {
          const msg = 'Google sign-in is not configured yet. Add a valid Google OAuth client ID to enable real Google login.';
          if (window.toast) return window.toast(msg, 'warning');
          alert(msg);
          return;
        }

        if (!isGoogleSecureOrigin()) {
          const msg = 'Google sign-in requires HTTPS or localhost. Use a secure domain to enable real Google login.';
          if (window.toast) return window.toast(msg, 'warning');
          alert(msg);
          return;
        }

        if (typeof google !== 'undefined' && google.accounts) {
          google.accounts.id.initialize({
            client_id: clientId,
            callback: handleGoogleCredential,
            auto_select: false,
            cancel_on_tap_outside: true,
            use_fedcm_for_prompt: false,
          });
          google.accounts.id.prompt();
          return;
        }

        const redirectUri = encodeURIComponent(location.origin + location.pathname.replace('register.html', '') + 'oauth-callback.html');
        const scope = encodeURIComponent('openid email profile');
        const state = btoa(JSON.stringify({ provider: 'google', next: 'dashboard.html' }));
        location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${redirectUri}&response_type=token+id_token&scope=${scope}&state=${state}&nonce=${Math.random().toString(36).substring(2)}&prompt=select_account`;
      }

      function startFacebookOAuth() {
        const appId = window.FACEBOOK_APP_ID;
        if (appId && !String(appId).includes('YOUR_')) {
          const redirectUri = encodeURIComponent(location.origin + location.pathname.replace('register.html', '') + 'oauth-callback.html');
          const state = btoa(JSON.stringify({ provider: 'facebook', next: 'dashboard.html' }));
          location.href = `https://www.facebook.com/v19.0/dialog/oauth?client_id=${encodeURIComponent(appId)}&redirect_uri=${redirectUri}&scope=email,public_profile&state=${state}`;
        } else {
          location.href = 'login.html';
        }
      }

      function triggerOTPModal() {
        const phone = document.getElementById('regPhone').value.trim();
        let code = '123456';
        if (Auth && Auth.sendOTP) {
          code = Auth.sendOTP(phone);
        }
        const infoEl = document.getElementById('otpModalInfo');
        if (infoEl) {
          infoEl.innerHTML = `تم توليد وإرسال رمز التحقق (OTP) الفعلي إلى رقمك <strong data-i18n-ar="${phone}" data-i18n-en="${phone}">${phone}</strong>.<br><span class="badge bg-primary fs-6 mt-2" data-i18n-ar="أدخل الرمز الحقيقي: ${code}" data-i18n-en="أدخل الرمز الحقيقي: ${code}">أدخل الرمز الحقيقي: ${code}</span>`;
        }
        const modal = new bootstrap.Modal(document.getElementById('otpModal'));
        modal.show();
      }

      async function verifyAndRegister() {
        const code = document.getElementById('otpCodeInp').value.trim();
        if (Auth && Auth.verifyOTP && !Auth.verifyOTP(code)) {
          toast('رمز التحقق OTP غير صحيح', 'danger');
          return;
        }

        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const phone = document.getElementById('regPhone').value.trim();
        const pass = document.getElementById('regPass').value.trim();

        try {
          await Auth.register({ name, email, phone, pass });
          toast('تم توثيق الحساب وإنشاؤه بنجاح 🎉', 'success');
          const modal = bootstrap.Modal.getInstance(document.getElementById('otpModal'));
          if (modal) modal.hide();
          setTimeout(() => (location.href = 'dashboard.html'), 800);
        } catch (err) {
          toast('هذا البريد الإلكتروني مسجل بالفعل', 'danger');
        }
      }
    