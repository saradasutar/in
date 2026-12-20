(function () {
  'use strict';

  function init({request, signIn, notifyLogin, reauthenticate}) {
    const $ = id => document.getElementById(id);
    const passwordForm = $('passwordForm');
    const generated = $('generatedPassword');
    const credentialForm = $('managedCredentialsForm');
    const credentialPassword = $('credentialPassword');
    const confirmation = $('confirmCredentialPassword');
    let endpointUrl = '';
    let passwordMode = 'legacy';
    let configured = false;
    let supported = null;
    let passwordEnabled = null;
    let access = null;
    let prepared = null;
    let setupTimer;
    let signingIn = false;
    let working = false;
    let generation = 0;

    function message(text, error = false) {
      const status = $('adminAccessStatus');
      status.textContent = text;
      status.classList.toggle('is-error', error);
    }

    function showMethod(method, focus = false) {
      const usePassword = method === 'password';
      $('emailLogin').hidden = usePassword;
      $('passwordLogin').hidden = !usePassword;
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
        if (usePassword) {
          $(passwordEnabled === false ? 'useEmailCode' : 'loginId').focus();
        } else {
          $($('codeForm').hidden ? 'email' : 'code').focus();
        }
      }
    }

    function showChoices() {
      const setupNeeded = passwordEnabled === false;
      const focusInForm = passwordForm.contains(document.activeElement);
      $('loginMethods').hidden = !configured;
      passwordForm.hidden = setupNeeded;
      $('passwordSetupPrompt').hidden = !setupNeeded;
      $('passwordSignIn').disabled = !configured || setupNeeded || signingIn;
      $('passwordSetupHelp').textContent = supported === false
        ? 'Update to Apps Script v1.3, then sign in with an email code to set up a password.'
        : 'Sign in with an email code, then open Admin sign-in to create your ID and password.';
      if (setupNeeded && focusInForm) $('useEmailCode').focus();
    }

    function togglePassword(input, button) {
      const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password';
      button.textContent = visible ? 'Hide' : 'Show';
      button.setAttribute('aria-pressed', String(visible));
    }

    function clearCredentialPassword() {
      credentialPassword.value = confirmation.value = '';
      credentialPassword.type = 'password';
      $('showCredentialPassword').textContent = 'Show';
      $('showCredentialPassword').setAttribute('aria-pressed', 'false');
    }

    function hex(bytes) {
      return Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
    }

    async function passwordProof(password, salt, iterations) {
      if (!globalThis.crypto?.subtle || !/^[a-f0-9]{32}$/.test(salt || '') || iterations !== 600000) {
        throw Error('Open the secure admin page to use password sign-in.');
      }
      const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
      const saltBytes = Uint8Array.from(salt.match(/.{2}/g), value => parseInt(value, 16));
      const bits = await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: saltBytes, iterations}, key, 256);
      return hex(new Uint8Array(bits));
    }

    async function readHealth() {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch(endpointUrl, {credentials: 'omit', cache: 'no-store', signal: controller.signal});
        const result = await response.json();
        return response.ok && result.ready ? result : null;
      } catch (_) {
        return null;
      } finally {
        clearTimeout(timer);
      }
    }

    function updateControls() {
      $('prepareAdminPassword').disabled = working;
      $('activateAdminPassword').disabled = working || !prepared;
      $('disableAdminPassword').disabled = working;
      $('newAdminId').disabled = working;
      $('clearGeneratedPassword').disabled = working;
      for (const field of credentialForm.elements) field.disabled = working;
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
      const current = $('adminAccessCurrent');
      current.classList.toggle('is-active', Boolean(access?.passwordEnabled));
      const custom = Boolean(access?.controls);
      $('adminAccessForm').hidden = !access?.canManage || custom;
      credentialForm.hidden = !custom || !access?.canManage;
      $('verifyAdminByEmail').hidden = !custom || Boolean(access?.canManage);
      $('adminAccessActions').hidden = !access?.canManage || !access?.passwordEnabled;
      if (!access) {
        current.textContent = 'Password setup requires Apps Script v1.3.';
        $('adminAccessHint').textContent = 'Update the existing deployment, then sign in again with an email code.';
        return;
      }
      supported = true;
      passwordEnabled = access.passwordEnabled;
      showChoices();
      $('newAdminId').value = access.adminId || 'sarada-admin';
      $('prepareAdminPassword').textContent = passwordEnabled ? 'Generate new password' : 'Generate password';
      current.textContent = passwordEnabled ? 'Active for ' + access.adminId : 'Password sign-in is off.';
      if (custom) {
        const hasCustomPassword = access.managed && access.passwordEnabled;
        passwordMode = access.managed ? (access.passwordEnabled ? 'managed' : 'off')
          : (access.passwordEnabled ? 'legacy' : 'off');
        clearCredentialPassword();
        $('credentialUsername').value = access.adminId || '';
        $('credentialPasswordFields').open = !hasCustomPassword;
        $('adminAccessHint').textContent = access.canManage
          ? (hasCustomPassword ? 'Enter a new username or choose a new password.' : 'Choose your username and password to set up the new controls.')
          : 'Sign in with an email code to change your username or password.';
      } else {
        $('adminAccessHint').textContent = access.canManage
          ? 'Choose your ID, then generate, save and activate your password.'
          : 'Sign in with an email code to change your ID or password.';
      }
    }

    function load(summary) {
      clearPrepared();
      message('');
      showSettings(summary);
    }

    function reset() {
      generation++;
      working = false;
      clearPrepared();
      passwordForm.reset();
      credentialForm.reset();
      clearCredentialPassword();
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
        if (active()) message(error.message, true);
      } finally {
        if (active()) {
          working = false;
          updateControls();
        }
      }
    }

    $('emailChoice').onclick = () => { if (!signingIn) showMethod('email', true); };
    $('passwordChoice').onclick = () => { if (!signingIn) showMethod('password', true); };
    $('useEmailCode').onclick = () => { if (!signingIn) showMethod('email', true); };
    $('toggleLoginPassword').onclick = () => togglePassword($('loginPassword'), $('toggleLoginPassword'));
    passwordForm.onsubmit = async event => {
      event.preventDefault();
      if (signingIn || !configured || passwordEnabled === false) return;
      signingIn = true;
      for (const id of ['emailChoice', 'passwordChoice', 'passwordSignIn']) $(id).disabled = true;
      notifyLogin('Signing in…');
      try {
        const adminId = $('loginId').value.trim();
        const password = $('loginPassword').value;
        $('loginPassword').value = '';
        const health = await readHealth();
        if (health) passwordMode = health.passwordMode || (health.passwordEnabled ? 'legacy' : 'off');
        if (passwordMode === 'off') throw Error('Password sign-in is off. Use an email code.');
        let session;
        if (passwordMode === 'managed') {
          const {salt, iterations} = health?.passwordKdf || {};
          const proof = await passwordProof(password, salt, iterations);
          session = await request('loginManagedPassword', {adminId, proof});
        } else {
          session = await request('loginPassword', {adminId, password});
        }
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

    $('verifyAdminByEmail').onclick = reauthenticate;
    $('showCredentialPassword').onclick = () => togglePassword(credentialPassword, $('showCredentialPassword'));

    credentialForm.onsubmit = event => {
      event.preventDefault();
      if (!access?.controls || !access.canManage) return;
      const adminId = $('credentialUsername').value.trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(adminId)) {
        message('Use 3 to 40 letters, numbers, dots, hyphens or underscores. Start with a letter or number.', true);
        return;
      }
      const password = credentialPassword.value;
      const changePassword = Boolean(password || confirmation.value);
      if (!changePassword && (!access.managed || !access.passwordEnabled)) {
        message('Enter and confirm a new password.', true);
        credentialPassword.focus();
        return;
      }
      if (changePassword && (Array.from(password).length < 15 || !password.trim() || password !== confirmation.value)) {
        message('Enter matching passwords of at least 15 characters.', true);
        credentialPassword.focus();
        return;
      }
      if (!changePassword && adminId === access.adminId) {
        message('Enter a different username or choose a new password.');
        return;
      }

      run(async active => {
        message('Saving sign-in details…');
        const input = {adminId, changePassword};
        try {
          if (changePassword) {
            input.salt = hex(crypto.getRandomValues(new Uint8Array(16)));
            input.proof = await passwordProof(password, input.salt, 600000);
          }
          if (!active()) return;
          const summary = await request('saveAdminCredentials', input);
          if (!active()) return;
          showSettings(summary);
          message(changePassword ? 'Sign-in details saved. Use your new password next time.' : 'Username changed. Use it next time you sign in.');
        } catch (error) {
          if (active() && /recent email code/.test(error.message)) showSettings({...access, canManage: false});
          throw error;
        } finally {
          if (active()) clearCredentialPassword();
        }
      });
    };

    $('newAdminId').oninput = () => {
      if (!prepared) return;
      clearPrepared();
      message('Generate a new password for this ID.');
    };
    $('adminAccessForm').onsubmit = event => {
      event.preventDefault();
      const adminId = $('newAdminId').value.trim().toLowerCase();
      if (!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(adminId)) {
        message('Use 3 to 40 letters, numbers, dots, hyphens or underscores for the ID. Start with a letter or number.', true);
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
          message('This setup expired. Generate a new password.', true);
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
        message('Password sign-in is active. Choose ID and password the next time you sign in.');
      });
    };
    $('disableAdminPassword').onclick = () => {
      if (!confirm('Turn off password sign-in and end all sessions started with the password?')) return;
      run(async active => {
        const action = access?.managed ? 'disableManagedPassword' : 'disableAdminPassword';
        const summary = await request(action);
        if (!active()) return;
        clearPrepared();
        showSettings(summary);
        message('Password sign-in is off. You can still use an email code.');
      });
    };

    async function check(endpoint) {
      endpointUrl = endpoint;
      configured = true;
      showChoices();
      const health = await readHealth();
      if (access || !health) return;
      supported = Array.isArray(health.features) && health.features.includes('adminPassword');
      passwordEnabled = supported && health.passwordEnabled === true;
      passwordMode = health.passwordMode || (passwordEnabled ? 'legacy' : 'off');
      showChoices();
    }

    return {load, reset, check};
  }

  window.SaradaAdminAccess = {init};
})();
