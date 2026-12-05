'use strict';

document.addEventListener('DOMContentLoaded', async () => {
  const notice = document.getElementById('notice');
  const params = new URLSearchParams(window.location.search);

  if (params.has('error')) {
    Notebox.showNotice(notice, 'The username or password was incorrect. Please try again.');
  } else if (params.has('logout')) {
    Notebox.showNotice(notice, 'You have been signed out.', 'success');
  } else if (params.has('expired')) {
    Notebox.showNotice(notice, 'Your session has ended. Sign in again to continue.');
  } else if (params.has('registered')) {
    Notebox.showNotice(notice, 'Your account is ready. Sign in to continue.', 'success');
  }

  try {
    await Notebox.prepareCsrfForms();
  } catch (error) {
    Notebox.showNotice(notice, error.message);
  }

  const registerForm = document.getElementById('register-form');
  if (!registerForm) return;

  registerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    const submitButton = registerForm.querySelector('button[type="submit"]');

    if (password !== confirmPassword) {
      Notebox.showNotice(notice, 'The passwords do not match.');
      return;
    }
    if (username.length < 3 || username.length > 30 || password.length < 8) {
      Notebox.showNotice(notice, 'Use a username of 3–30 characters and a password of at least 8 characters.');
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Creating account…';
    try {
      const response = await Notebox.apiFetch('/api/auth/register', {
        method: 'POST',
        body: { username, password }
      });
      if (!response.ok) {
        const message = await Notebox.responseMessage(response);
        throw new Error(message || `Registration failed (HTTP ${response.status}).`);
      }
      window.location.assign('/login.html?registered=1');
    } catch (error) {
      Notebox.showNotice(notice, error.message || 'Unable to create your account.');
      submitButton.disabled = false;
      submitButton.innerHTML = 'Create account <span aria-hidden="true">→</span>';
    }
  });
});
