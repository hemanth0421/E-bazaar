// js/theme.js - Theme Management
export function initTheme() {
    // Load saved theme preference
    const savedTheme = localStorage.getItem('theme');
    const toggle = document.getElementById('themeToggle');

    if (savedTheme === 'dark') {
        document.body.classList.add('dark');
        if (toggle) toggle.textContent = '☀️';
    } else {
        document.body.classList.remove('dark');
        if (toggle) toggle.textContent = '🌙';
    }

    // Set up toggle button
    if (toggle) {
        toggle.onclick = () => {
            document.body.classList.toggle('dark');
            const isDark = document.body.classList.contains('dark');
            toggle.textContent = isDark ? '☀️' : '🌙';
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        };
    }
}

// Auto-initialize theme on page load
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
});
