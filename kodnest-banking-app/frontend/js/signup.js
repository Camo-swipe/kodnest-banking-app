const signupForm = document.getElementById('signupForm');
const signupMessage = document.getElementById('signupMessage');

if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    signupMessage.textContent = '';
    signupMessage.className = 'text-sm min-h-[1.25rem]';
    signupMessage.classList.remove('text-red-600', 'text-emerald-600');
    const cid = document.getElementById('cid').value.trim();
    const cname = document.getElementById('cname').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    try {
      const response = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cid, cname, email, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        signupMessage.textContent = data.message || 'Signup failed.';
        signupMessage.classList.add('text-red-600');
        return;
      }
      signupMessage.textContent = data.message || 'Signup successful.';
      signupMessage.classList.add('text-emerald-600');
      setTimeout(() => { window.location.href = 'login.html'; }, 1200);
    } catch (err) {
      signupMessage.textContent = 'Network error. Please try again.';
      signupMessage.classList.add('text-red-600');
    }
  });
}
