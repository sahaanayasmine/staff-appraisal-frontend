const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const card = $('#card');
const loginForm = $('#loginForm');
const resetForm = $('#resetForm');
const fields = [$('#identifier'), $('#resetId')];
const routes = {
  Admin: 'dashboard.html',
  Staff: 'details.html',
};
const API_BASE = 'https://staff-appraisal-backend.onrender.com';
const FRONTEND_BASE = 'https://staff-appraisal-frontend.onrender.com';
let role = '';

const go = (view) => { card.dataset.view = view; };

function setRole(name) {
  role = name;
  const isAdmin = name === 'Admin';
  const label = isAdmin ? 'Email' : 'Username';

  $$('[data-badge]').forEach((el) => (el.textContent = isAdmin ? 'System Administrator' : name));
  $$('[data-id-label]').forEach((el) => (el.textContent = label));
  $$('[data-id-label-lower]').forEach((el) => (el.textContent = label.toLowerCase()));

  fields.forEach((input) => {
    input.type = isAdmin ? 'email' : 'text';
    input.autocomplete = isAdmin ? 'email' : 'username';
    input.placeholder = isAdmin ? 'name@college.edu' : 'Enter your username';
  });

  loginForm.reset();
  resetForm.reset();
  showMsg($('#msg'), '');
  showMsg($('#resetMsg'), '');
  go('login');
  $('#identifier').focus();
}

function showMsg(el, text, isError = false) {
  el.textContent = text;
  el.classList.toggle('error', isError);
}

$$('[data-role]').forEach((btn) => btn.addEventListener('click', () => setRole(btn.dataset.role)));
$$('[data-go]').forEach((btn) => btn.addEventListener('click', () => go(btn.dataset.go)));

$('#toggle').addEventListener('click', (e) => {
  const input = $('#password');
  const visible = input.type === 'password';
  input.type = visible ? 'text' : 'password';
  e.currentTarget.classList.toggle('on', visible);
  e.currentTarget.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
});

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const msg = $('#msg');
  if (!loginForm.checkValidity()) {
    showMsg(msg, 'Please enter valid credentials.', true);
    return;
  }

  const payload = {
    role,
    identifier: $('#identifier').value.trim(),
    password: $('#password').value,
  };

  showMsg(msg, 'Signing in…');

  try {
    const res = await fetch(`${API_BASE}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      showMsg(msg, data.error || 'Sign in failed.', true);
      return;
    }

    sessionStorage.setItem('auth', JSON.stringify(data.user));

    const target = routes[data.user.role] || data.redirect;
    if (!target) {
      showMsg(msg, `The ${data.user.role} dashboard is not available yet.`, true);
      return;
    }

    if (target.startsWith('http')) {
      location.href = target;
    } else {
      const normalized = target.startsWith('/') ? target : `/${target}`;
      location.href = `${FRONTEND_BASE}${normalized}`;
    }
  } catch {
    showMsg(msg, 'Could not reach the backend server.', true);
  }
});

resetForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const msg = $('#resetMsg');
  if (!resetForm.checkValidity()) {
    showMsg(msg, `Please enter a valid ${role === 'Admin' ? 'email' : 'username'}.`, true);
    return;
  }
  console.log('Password reset request:', { role, identifier: $('#resetId').value.trim() });
  showMsg(msg, 'If the account exists, reset instructions have been sent.');
});