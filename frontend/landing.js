/**
 * landing.js
 * Handles: navbar scroll, modals, sign-in, sign-up, password strength,
 * toggle visibility, genre preferences, and localStorage-based auth.
 */

// ── Helpers ──────────────────────────────────────────────────────────────────
const $  = (id) => document.getElementById(id);
const qs = (sel) => document.querySelector(sel);

// ── All available genres with emojis ─────────────────────────────────────────
const ALL_GENRES = [
    { label: 'Fantasy',           emoji: '🧙' },
    { label: 'Science Fiction',   emoji: '🚀' },
    { label: 'Mystery',           emoji: '🔍' },
    { label: 'Thriller',          emoji: '🔪' },
    { label: 'Romance',           emoji: '💕' },
    { label: 'Historical Fiction',emoji: '🏰' },
    { label: 'Horror',            emoji: '👻' },
    { label: 'Adventure',         emoji: '🗺️' },
    { label: 'Young Adult',       emoji: '🌟' },
    { label: 'Biography',         emoji: '📖' },
    { label: 'Self-Help',         emoji: '💡' },
    { label: 'Psychology',        emoji: '🧠' },
    { label: 'Philosophy',        emoji: '🤔' },
    { label: 'Business',          emoji: '💼' },
    { label: 'Children\'s',       emoji: '🧸' },
    { label: 'Literary Fiction',  emoji: '📝' },
    { label: 'Poetry',            emoji: '🌸' },
    { label: 'Comics & Graphic',  emoji: '💥' },
    { label: 'Health & Wellness', emoji: '🌿' },
    { label: 'Travel',            emoji: '✈️' },
];

const MIN_GENRES = 3;
let selectedGenres = new Set();

// ── Navbar scroll shadow ──────────────────────────────────────────────────────
window.addEventListener('scroll', () => {
    $('navbar').classList.toggle('scrolled', window.scrollY > 40);
});

// ── Hamburger (mobile nav) ────────────────────────────────────────────────────
$('hamburger').addEventListener('click', () => {
    const links   = qs('.nav-links');
    const actions = qs('.nav-actions');
    if (links)   links.style.display   = links.style.display   === 'flex' ? 'none' : 'flex';
    if (actions) actions.style.display = actions.style.display === 'flex' ? 'none' : 'flex';
});

// ── Modal Control ─────────────────────────────────────────────────────────────
function openModal(overlayId) {
    $(overlayId).classList.add('active');
    document.body.style.overflow = 'hidden';
}
function closeModal(overlayId) {
    $(overlayId).classList.remove('active');
    document.body.style.overflow = '';
}

// Open sign-in / sign-up
['open-signin', 'switch-to-signin'].forEach(id => {
    $(id)?.addEventListener('click', () => {
        closeModal('signup-overlay');
        openModal('signin-overlay');
    });
});
['open-signup', 'hero-signup', 'cta-signup', 'switch-to-signup'].forEach(id => {
    $(id)?.addEventListener('click', () => {
        closeModal('signin-overlay');
        openModal('signup-overlay');
    });
});

// Close buttons
$('close-signin').addEventListener('click', () => closeModal('signin-overlay'));
$('close-signup').addEventListener('click', () => closeModal('signup-overlay'));

// Close on overlay click (not on genre modal — user must complete it)
['signin-overlay', 'signup-overlay'].forEach(id => {
    $(id).addEventListener('click', e => {
        if (e.target === $(id)) closeModal(id);
    });
});

// Close on Escape (not genre modal)
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        closeModal('signin-overlay');
        closeModal('signup-overlay');
    }
});

// ── Password Visibility Toggle ────────────────────────────────────────────────
document.querySelectorAll('.toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
        const input = $(btn.dataset.target);
        const isText = input.type === 'text';
        input.type = isText ? 'password' : 'text';
        btn.textContent = isText ? '👁' : '🙈';
    });
});

// ── Password Strength Meter ───────────────────────────────────────────────────
$('signup-password').addEventListener('input', function () {
    const val = this.value;
    const bar = $('pw-strength');
    let score = 0;
    if (val.length >= 6)           score++;
    if (val.length >= 10)          score++;
    if (/[A-Z]/.test(val))         score++;
    if (/[0-9]/.test(val))         score++;
    if (/[^A-Za-z0-9]/.test(val))  score++;

    const levels = [
        { pct: '0%',   color: '#1e293b' },
        { pct: '25%',  color: '#ef4444' },
        { pct: '50%',  color: '#f97316' },
        { pct: '75%',  color: '#eab308' },
        { pct: '100%', color: '#22c55e' },
    ];
    const l = levels[Math.min(score, 4)];
    bar.style.setProperty('--strength', l.pct);
    bar.style.setProperty('--strength-color', l.color);
});

// ── LocalStorage Auth Helpers ─────────────────────────────────────────────────
function getUsers()       { return JSON.parse(localStorage.getItem('bookai_users') || '{}'); }
function saveUsers(users) { localStorage.setItem('bookai_users', JSON.stringify(users)); }
function setSession(name, email) {
    sessionStorage.setItem('bookai_user', JSON.stringify({ name, email }));
}

// ── Sign Up Form ──────────────────────────────────────────────────────────────
$('signup-form').addEventListener('submit', function (e) {
    e.preventDefault();
    const errorBox = $('signup-error');
    errorBox.classList.add('hidden');

    const name     = $('signup-name').value.trim();
    const email    = $('signup-email').value.trim().toLowerCase();
    const password = $('signup-password').value;

    if (!name)                     { showError(errorBox, 'Please enter your full name.'); return; }
    if (!isValidEmail(email))      { showError(errorBox, 'Please enter a valid email address.'); return; }
    if (password.length < 6)       { showError(errorBox, 'Password must be at least 6 characters.'); return; }

    const users = getUsers();
    if (users[email]) {
        showError(errorBox, 'An account with this email already exists. Please sign in.');
        return;
    }

    // Save new user (no genres yet — will be filled after genre step)
    users[email] = { name, password: btoa(password), genres: [] };
    saveUsers(users);
    setSession(name, email);

    // Close signup modal, open genre preferences
    closeModal('signup-overlay');
    openGenreModal();
});

// ── Sign In Form ──────────────────────────────────────────────────────────────
$('signin-form').addEventListener('submit', function (e) {
    e.preventDefault();
    const errorBox = $('signin-error');
    errorBox.classList.add('hidden');

    const email    = $('signin-email').value.trim().toLowerCase();
    const password = $('signin-password').value;

    if (!isValidEmail(email)) { showError(errorBox, 'Please enter a valid email address.'); return; }
    if (!password)             { showError(errorBox, 'Please enter your password.'); return; }

    const users = getUsers();
    const user  = users[email];

    if (!user || atob(user.password) !== password) {
        showError(errorBox, 'Incorrect email or password. Please try again.');
        return;
    }

    setSession(user.name, email);

    // Show genre modal only if user has never set preferences
    if (!user.genres || user.genres.length === 0) {
        closeModal('signin-overlay');
        openGenreModal();
    } else {
        // Restore saved genres into session and go straight to app
        sessionStorage.setItem('bookai_user', JSON.stringify({
            name: user.name,
            email,
            genres: user.genres
        }));
        window.location.href = 'index.html';
    }
});

// ── Genre Preferences Modal ────────────────────────────────────────────────────
function buildGenreChips() {
    const grid = $('genre-grid');
    grid.innerHTML = '';
    ALL_GENRES.forEach(({ label, emoji }) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'genre-chip';
        chip.dataset.genre = label;
        chip.innerHTML = `
            <span class="chip-emoji">${emoji}</span>
            <span>${label}</span>
            <span class="chip-check">✓</span>
        `;
        chip.addEventListener('click', () => toggleGenre(chip, label));
        grid.appendChild(chip);
    });
}

function toggleGenre(chip, label) {
    if (selectedGenres.has(label)) {
        selectedGenres.delete(label);
        chip.classList.remove('selected');
    } else {
        selectedGenres.add(label);
        chip.classList.add('selected');
    }
    updateGenreCount();
}

function updateGenreCount() {
    const count = selectedGenres.size;
    const saveBtn = $('genre-save-btn');
    $('genre-count').textContent = `${count} selected`;
    saveBtn.disabled = count < MIN_GENRES;
    saveBtn.style.opacity = count < MIN_GENRES ? '0.5' : '1';
}

function openGenreModal() {
    selectedGenres.clear();
    buildGenreChips();
    updateGenreCount();
    openModal('genre-overlay');
}

// Save genres and proceed to app
$('genre-save-btn').addEventListener('click', () => {
    const sessionUser = JSON.parse(sessionStorage.getItem('bookai_user'));
    if (!sessionUser) return;

    const users = getUsers();
    if (users[sessionUser.email]) {
        users[sessionUser.email].genres = [...selectedGenres];
        saveUsers(users);
    }

    // Store genres in session too for quick access on index.html
    sessionUser.genres = [...selectedGenres];
    sessionStorage.setItem('bookai_user', JSON.stringify(sessionUser));

    closeModal('genre-overlay');
    window.location.href = 'index.html';
});

// ── Utilities ─────────────────────────────────────────────────────────────────
function showError(box, msg) {
    box.textContent = msg;
    box.classList.remove('hidden');
}
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
