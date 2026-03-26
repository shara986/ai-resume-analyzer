// SaaS Theme Management Hub
document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const themeToggle = document.querySelector('.theme-btn') || document.getElementById('dark-mode-toggle');

    // Recovery of saved preference
    const currentTheme = localStorage.getItem('saas-theme');
    if (currentTheme === 'dark') {
        body.classList.add('dark-mode');
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            body.classList.toggle('dark-mode');
            const mode = body.classList.contains('dark-mode') ? 'dark' : 'light';
            localStorage.setItem('saas-theme', mode);

            // Visual feedback
            themeToggle.querySelector('i').className = mode === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        });
    }
});
