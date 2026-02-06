// Auth DOM Elements
const authModal = document.getElementById('authModal');
const loginBtn = document.getElementById('loginBtn');
const closeModal = document.querySelector('.close-modal');
const authTabs = document.querySelectorAll('.auth-tab');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

// Check Auth State on Load
document.addEventListener('DOMContentLoaded', () => {
    checkAuthState();
});

function checkAuthState() {
    const token = localStorage.getItem('token');
    const loginBtn = document.getElementById('loginBtn');

    if (token) {
        // Change Login to Logout
        loginBtn.textContent = 'Logout';
        loginBtn.classList.add('logout-state');
        // Admin link visibility already handled in app.js
    } else {
        loginBtn.textContent = 'Login';
        loginBtn.classList.remove('logout-state');
    }
}

// Event Listeners
loginBtn.addEventListener('click', () => {
    if (loginBtn.classList.contains('logout-state')) {
        handleLogout();
    } else {
        authModal.style.display = 'flex';
    }
});

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('token');
        location.reload();
    }
}

closeModal.addEventListener('click', () => {
    authModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === authModal) {
        authModal.style.display = 'none';
    }
});

authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        authTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        const mode = tab.getAttribute('data-tab');
        if (mode === 'login') {
            loginForm.classList.remove('hidden');
            registerForm.classList.add('hidden');
        } else {
            loginForm.classList.add('hidden');
            registerForm.classList.remove('hidden');
        }
    });
});

// Login Handlers
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailInput = loginForm.querySelector('input[type="email"]');
    const passwordInput = loginForm.querySelector('input[type="password"]');
    const submitBtn = loginForm.querySelector('button');

    submitBtn.disabled = true;
    submitBtn.innerText = 'Logging in...';

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: emailInput.value, password: passwordInput.value })
        });
        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            location.reload();
        } else {
            alert(data.message || 'Login failed');
        }
    } catch (error) {
        console.error('Login failed:', error);
        alert('Could not connect to server.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = 'Login';
    }
});

registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const emailInput = registerForm.querySelector('input[type="email"]');
    const passwordInput = registerForm.querySelector('input[type="password"]');
    const submitBtn = registerForm.querySelector('button');

    submitBtn.disabled = true;
    submitBtn.innerText = 'Creating account...';

    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: emailInput.value, password: passwordInput.value })
        });
        const data = await response.json();

        if (response.ok) {
            alert('Registration successful! Please login.');
            authTabs[0].click(); // Switch to login
        } else {
            alert(data.message || 'Registration failed');
        }
    } catch (error) {
        console.error('Registration failed:', error);
        alert('Could not connect to server.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerText = 'Sign Up';
    }
});

