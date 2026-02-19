const loginForm = document.getElementById('loginForm');
const loginMessage = document.getElementById('loginMessage');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginMessage.textContent = '';
    loginMessage.className = 'text-sm min-h-[1.25rem]';
    loginMessage.classList.remove('text-red-600', 'text-emerald-600');
    const cid = document.getElementById('cid').value.trim();
    const password = document.getElementById('password').value;
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cid, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        loginMessage.textContent = data.message || 'Login failed.';
        loginMessage.classList.add('text-red-600');
        return;
      }
      loginMessage.textContent = data.message || 'Login successful.';
      loginMessage.classList.add('text-emerald-600');
      setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
    } catch (err) {
      loginMessage.textContent = 'Network error. Please try again.';
      loginMessage.classList.add('text-red-600');
    }
  });
}
