// js/ui.js - UI Helpers
import { onUserStateChange, logout } from './auth.js';

// Check if user is logged in and redirect if not
export function requireAuth() {
  onUserStateChange(user => {
    if (!user && !window.location.pathname.includes('signup') && !window.location.pathname.includes('login')) {
      window.location.href = 'login.html';
    }
  });
}

// Update nav bar based on auth state
export function updateNavbar() {
  const navAuth = document.getElementById('nav-auth');
  const navUser = document.getElementById('nav-user');
  const logoutBtn = document.getElementById('logout-btn');

  if (!navAuth || !navUser) return;

  onUserStateChange(user => {
    if (user) {
      navAuth.style.display = 'none';
      navUser.style.display = 'flex';

      if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
          await logout();
          window.location.href = 'login.html';
        });
      }
    } else {
      navAuth.style.display = 'flex';
      navUser.style.display = 'none';
    }
  });
}

// Format currency
export function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(price);
}

// Format date
export function formatDate(timestamp) {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// Show notification
export function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.opacity = '1';
  }, 10);

  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Validate email
export function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// Validate form
export function validateForm(fields) {
  for (const [name, value] of Object.entries(fields)) {
    if (!value || value.trim() === '') {
      showNotification(`${name} is required`, 'error');
      return false;
    }
  }
  return true;
}

// Disable button temporarily
export function disableButton(btn, duration = 1000) {
  btn.disabled = true;
  setTimeout(() => {
    btn.disabled = false;
  }, duration);
}
