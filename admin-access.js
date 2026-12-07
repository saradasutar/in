(function () {
  'use strict';

  function init({request, signIn, notifyLogin}) {
    const $ = id => document.getElementById(id);
    const passwordForm = $('passwordForm');
    const signInSettings = $('adminAccessPanel');
    const generated = $('generatedPassword');
    let configured = false;
    let supported = null;
    let passwordEnabled = null;
    let access = null;
    let prepared = null;
    let setupTimer;
    let signingIn = false;
    let working = false;
    let generation = 0;

    function message(text) {
      $('adminAccessStatus').textContent = text;
    }

    function showMethod(method, focus = false) {
      const usePassword = method === 'password';
      $('emailLogin').hidden = usePassword;
      passwordForm.hidden = !usePassword;
      $('emailChoice').setAttribute('aria-pressed', String(!usePassword));
      $('passwordChoice').setAttribute('aria-pressed', String(usePassword));
      if (!usePassword) {
        $('loginPassword').value = '';
        $('loginPassword').type = 'password';
        $('toggleLoginPassword').textContent = 'Show';
        $('toggleLoginPassword').setAttribute('aria-pressed', 'false');
      }
      if (focus) {
        notifyLogin('');
        $(usePassword ? 'loginId' : ($('codeForm').hidden ? 'email' : 'code')).focus();
      }
    }

    function showChoices() {
      $('loginMethods').hidden = !configured;
      $('passwordSignIn').disabled = !configured || passwordEnabled === false || signingIn;
      $('passwordLoginHelp').textContent = supported === false
        ? 'Update to Apps Script v1.3, then sign in with an email code to set up a password.'
        : (passwordEnabled === false ? 'First sign in with an email code and set up a password in Admin sign-in.' : 'Forgot your password? Switch to Email code.');
    }

    function togglePassword(input, button) {
      const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password';
      button.textContent = visible ? 'Hide' : 'Show';
      button.setAttribute('aria-pressed', String(visible));
    }

    function updateControls() {
      $('prepareAdminPassword').disabled = working;
      $('activateAdminPassword').disabled = working || !prepared;
      $('disableAdminPassword').disabled = working;
      $('newAdminId').disabled = working;
      $('clearGeneratedPassword').disabled = working;
    }

    function clearPrepared() {
      clearTimeout(setupTimer);
      prepared = null;
      generated.value = '';
      generated.type = 'password';
      $('toggleGeneratedPassword').textContent = 'Show';
      $('toggleGeneratedPassword').setAttribute('aria-pressed', 'false');
      $('generatedPasswordBox').hidden = true;
      $('activateAdminPassword').hidden = false;
      updateControls();
    }

    function showSettings(summary) {
      access = summary || null;
      $('adminAccessForm').hidden = !access?.canManage;
      $('adminAccessActions').hidden = !access?.canManage || !access?.passwordEnabled;
      if (!access) {
        $('adminAccessCurrent').textContent = 'To use an admin ID and password, update your Apps Script deployment to version 1.3.';
        $('adminAccessHint').textContent = '';
        return;
      }
      supported = true;
      passwordEnabled = access.passwordEnabled;
      showChoices();
      $('newAdminId').value = access.adminId || 'sarada-admin';
      $('adminAccessCurrent').textContent = passwordEnabled ? 'Password sign-in is enabled for ' + access.adminId + '.' : 'Password sign-in is off.';
      $('adminAccessHint').textContent = access.canManage
        ? 'Generate a password and save it privately before activating it. Email sign-in stays available.'
        : 'Sign in again with an email code to change your admin ID or password.';
    }

    function load(summary) {
      clearPrepared();
      message('');
      showSettings(summary);
      if (location.hash === '#adminAccessPanel') {
        signInSettings.open = true;
        signInSettings.scrollIntoView({block: 'start'});
      }
    }

    function reset() {
      generation++;
      working = false;
      clearPrepared();
      passwordForm.reset();
      signInSettings.open = false;
      message('');
      showMethod('email');
    }

    async function run(work) {
      if (working) return;
      const start = generation;
      const active = () => generation === start;
      working = true;
      updateControls();
      try {
        await work(active);
      } catch (error) {
        if (active()) message(error.message);
      } finally {
        if (active()) {
          working = false;
          updateControls();
        }
      }
    }

    $('emailChoice').onclick = () => { if (!signingIn) showMethod('email', true); };
    $('passwordChoice').onclick = () => { if (!signingIn) showMethod('password', true); };
    $('toggleLoginPassword').onclick = () => togglePassword($('loginPassword'), $('toggleLoginPassword'));
    passwordForm.onsubmit = async event => {
      event.preventDefault();
      if (signingIn || !configured || passwordEnabled === false) return;
      signingIn = true;
      for (const id of ['emailChoice', 'passwordChoice', 'passwordSignIn']) $(id).disabled = true;
      notifyLogin('Signing in…');
      try {
        const session = await request('loginPassword', {adminId: $('loginId').value.trim(), password: $('loginPassword').value});
        $('loginPassword').value = '';
        await signIn(session);
      } catch (error) {
        $('loginPassword').value = '';
        notifyLogin(error.message);
      } finally {
        signingIn = false;
        for (const id of ['emailChoice', 'passwordChoice']) $(id).disabled = false;
        showChoices();
      }
    };

    $('adminAccessNav').onclick = () => { signInSettings.open = true; };
    $('newAdminId').oninput = () => {
      if (!prepared) return;
      clearPrepared();
      message('Generate a new password for this ID.');
    };
    $('adminAccessForm').onsubmit = event => {
      event.preventDefault();
      const adminId = $('newAdminId').value.trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(adminId)) {
        message('Use 3 to 40 letters, numbers, dots, hyphens or underscores for the ID. Start with a letter or number.');
        return;
      }
      run(async active => {
        clearPrepared();
        message('Generating a password…');
        const candidate = await request('prepareAdminPassword', {adminId});
        if (!active()) return;
        prepared = {setupId: candidate.setupId, expires: candidate.expires};
        $('newAdminId').value = candidate.adminId;
        generated.value = candidate.password;
        $('generatedPasswordBox').hidden = false;
        setupTimer = setTimeout(() => {
          clearPrepared();
          message('This setup expired. Generate a new password.');
        }, Math.max(0, prepared.expires - Date.now()));
        message('Save the generated password, then select Activate password sign-in.');
      });
    };
    $('toggleGeneratedPassword').onclick = () => togglePassword(generated, $('toggleGeneratedPassword'));
    $('copyGeneratedPassword').onclick = async () => {
      if (!generated.value) return;
      try {
        await navigator.clipboard.writeText(generated.value);
        if (generated.value) message('Password copied. Save it in your password manager.');
      } catch (_) {
        generated.focus();
        generated.select();
        if (generated.value) message('Copy the selected password with your device’s copy command.');
      }
    };
    $('clearGeneratedPassword').onclick = () => {
      clearPrepared();
      message('');
    };
    $('activateAdminPassword').onclick = () => {
      if (!prepared) return;
      run(async active => {
        const summary = await request('activateAdminPassword', {setupId: prepared.setupId});
        if (!active()) return;
        clearTimeout(setupTimer);
        prepared = null;
        showSettings(summary);
        $('activateAdminPassword').hidden = true;
        message('Password sign-in is active. Save this password before closing the page.');
      });
    };
    $('disableAdminPassword').onclick = () => {
      if (!confirm('Turn off password sign-in and end all sessions started with the password?')) return;
      run(async active => {
        const summary = await request('disableAdminPassword');
        if (!active()) return;
        clearPrepared();
        showSettings(summary);
        message('Password sign-in is off. You can still use an email code.');
      });
    };

    async function check(endpoint) {
      configured = true;
      showChoices();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      try {
        const result = await fetch(endpoint, {credentials: 'omit', cache: 'no-store', signal: controller.signal});
        const health = await result.json();
        if (access || !result.ok || !health.ready) return;
        supported = Array.isArray(health.features) && health.features.includes('adminPassword');
        passwordEnabled = supported && health.passwordEnabled === true;
        showChoices();
      } catch (_) {
        // Email sign-in remains available if the optional status check fails.
      } finally {
        clearTimeout(timer);
      }
    }

    return {load, reset, check};
  }

  window.SaradaAdminAccess = {init};
})();
