// ===== TAB SWITCHING =====
function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.form-tab').forEach(tab => {
        tab.classList.remove('active');
    });

    // Remove active class from buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    const selectedTab = document.getElementById(tabName);
    if (selectedTab) {
        selectedTab.classList.add('active');
        event.target.classList.add('active');
    }
}

// ===== LOGIN FORM =====
document.getElementById('loginForm')?.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearLoginErrors();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const redirectPath = document.getElementById('redirectPath').value;

    // Validation
    let isValid = true;

    if (!email) {
        showLoginError('loginEmailError', 'Email is required');
        isValid = false;
    } else if (!isValidEmail(email)) {
        showLoginError('loginEmailError', 'Please enter a valid @gmail.com address');
        isValid = false;
    }

    if (!password) {
        showLoginError('loginPasswordError', 'Password is required');
        isValid = false;
    }

    if (!isValid) return;

    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Signing in...';
    submitBtn.disabled = true;

    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                email: email,
                password: password,
                redirectPath: redirectPath
            })
        });

        const data = await response.json();

        if (response.ok) {
            showNotification('Login successful!', 'success');
            setTimeout(() => {
                window.location.href = `/${data.redirect}`;
            }, 500);
        } else {
            showLoginError('loginEmailError', data.message || 'Login failed');
        }
    } catch (error) {
        console.error('Login error:', error);
        showLoginError('loginEmailError', 'An error occurred. Please try again.');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// ===== REGISTER FORM =====
document.getElementById('registerForm')?.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearRegisterErrors();

    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const preferredRedirect = document.getElementById('registerRedirect').value;

    // Validation
    let isValid = true;

    if (!fullName) {
        showRegisterError('nameError', 'Full name is required');
        isValid = false;
    }

    if (!email) {
        showRegisterError('registerEmailError', 'Email is required');
        isValid = false;
    } else if (!isValidEmail(email)) {
        showRegisterError('registerEmailError', 'Please enter a valid @gmail.com address');
        isValid = false;
    }

    if (!password) {
        showRegisterError('registerPasswordError', 'Password is required');
        isValid = false;
    } else if (password.length < 6) {
        showRegisterError('registerPasswordError', 'Password must be at least 6 characters');
        isValid = false;
    }

    if (!isValid) return;

    // Show loading state
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Creating account...';
    submitBtn.disabled = true;

    try {
        const response = await fetch('/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                full_name: fullName,
                email: email,
                password: password,
                preferred_redirect: preferredRedirect
            })
        });

        const data = await response.json();

        if (response.ok || response.status === 201) {
            showNotification('Account created! Please login.', 'success');
            setTimeout(() => {
                switchTab('login');
                document.getElementById('loginEmail').value = email;
                document.getElementById('loginPassword').value = '';
            }, 500);
        } else {
            showRegisterError('registerEmailError', data.message || 'Registration failed');
        }
    } catch (error) {
        console.error('Register error:', error);
        showRegisterError('registerEmailError', 'An error occurred. Please try again.');
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
});

// ===== HELPER FUNCTIONS =====
function isValidEmail(email) {
    // Only allow gmail.com addresses
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    return emailRegex.test(email);
}

function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const toggle = event.target;

    if (input.type === 'password') {
        input.type = 'text';
        toggle.textContent = '🙈';
    } else {
        input.type = 'password';
        toggle.textContent = '👁️';
    }
}

function showLoginError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.color = '#dc2626';
    }
}

function showRegisterError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.color = '#dc2626';
    }
}

function clearLoginErrors() {
    document.getElementById('loginEmailError').textContent = '';
    document.getElementById('loginPasswordError').textContent = '';
}

function clearRegisterErrors() {
    document.getElementById('nameError').textContent = '';
    document.getElementById('registerEmailError').textContent = '';
    document.getElementById('registerPasswordError').textContent = '';
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 3000;
        animation: slideInRight 0.3s ease;
        font-weight: 500;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function showComingSoon() {
    showNotification('Social login coming soon!', 'success');
}

// Clear errors on focus
document.getElementById('loginEmail')?.addEventListener('focus', () => {
    document.getElementById('loginEmailError').textContent = '';
});

document.getElementById('loginPassword')?.addEventListener('focus', () => {
    document.getElementById('loginPasswordError').textContent = '';
});

document.getElementById('registerEmail')?.addEventListener('focus', () => {
    document.getElementById('registerEmailError').textContent = '';
});

document.getElementById('registerPassword')?.addEventListener('focus', () => {
    document.getElementById('registerPasswordError').textContent = '';
});

document.getElementById('fullName')?.addEventListener('focus', () => {
    document.getElementById('nameError').textContent = '';
});

// Add animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
`;
document.head.appendChild(style);
