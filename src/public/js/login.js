const SERVER = 'http://localhost:9000'; // your backend

document.getElementById('login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const err = document.getElementById('err');
  err.textContent = '';

  try {
    const res = await fetch(`${SERVER}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
      }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Login failed');

    sessionStorage.setItem('token', json.data.accessToken); // from your login response
    location.href = 'chat.html';
  } catch (error) {
    err.textContent = error.message;
  }
});