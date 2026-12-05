'use strict';

window.Notebox = (() => {
  let csrf = null;

  async function loadCsrf() {
    if (csrf) return csrf;

    const response = await fetch('/api/csrf', {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' }
    });

    if (!response.ok) {
      throw new Error(`Unable to obtain CSRF token (HTTP ${response.status}).`);
    }

    const data = await response.json();
    if (!data || typeof data.token !== 'string' || typeof data.headerName !== 'string' || typeof data.parameterName !== 'string') {
      throw new Error('The /api/csrf response does not match the documented contract.');
    }
    csrf = data;
    return csrf;
  }

  async function prepareCsrfForms() {
    const tokenData = await loadCsrf();
    document.querySelectorAll('form').forEach((form) => {
      let field = form.querySelector(`input[name="${CSS.escape(tokenData.parameterName)}"]`);
      if (!field) {
        field = document.createElement('input');
        field.type = 'hidden';
        field.name = tokenData.parameterName;
        form.appendChild(field);
      }
      field.value = tokenData.token;
    });
  }

  async function apiFetch(url, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const headers = new Headers(options.headers || {});
    headers.set('Accept', 'application/json');

    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      const tokenData = await loadCsrf();
      headers.set(tokenData.headerName, tokenData.token);
    }

    if (options.body && typeof options.body !== 'string' && !(options.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
      options = { ...options, body: JSON.stringify(options.body) };
    }

    return fetch(url, {
      ...options,
      method,
      headers,
      credentials: 'same-origin'
    });
  }

  async function responseMessage(response) {
    if (response.status === 204) return '';
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const body = await response.json();
      return body.message || body.error || '';
    }
    return (await response.text()).trim();
  }

  function showNotice(element, message, type = 'error') {
    if (!element) return;
    element.textContent = message;
    element.className = `notice notice-${type}`;
    element.hidden = !message;
  }

  function redirectIfUnauthorized(response) {
    if (response.status === 401) {
      window.location.assign('/login.html?expired=1');
      return true;
    }
    return false;
  }

  return { apiFetch, loadCsrf, prepareCsrfForms, responseMessage, showNotice, redirectIfUnauthorized };
})();
