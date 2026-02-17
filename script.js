/**
 * КиноМир - Modern Engine (Restored & Polished)
 */

const API_KEY = '8265a3d71954dbff31fddd6315ee6168';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

// App State
let appState = {
    user: {
        isLoggedIn: false,
        name: "Алексей Смирнов",
        email: "alex@premium.ru",
        isPro: false,
        bio: ""
    }
};

const ui = {
    grid: document.getElementById('movies-grid'),
    searchInput: document.getElementById('search-input'),
    searchBtn: document.getElementById('search-button'),
    signinBtn: document.getElementById('signin-btn'),
    userBox: document.getElementById('user-profile'),
    tabs: document.querySelectorAll('.tab-btn'),
    modals: {
        login: document.getElementById('login-modal'),
        register: document.getElementById('register-modal'),
        profile: document.getElementById('profile-modal'),
        movie: document.getElementById('movie-modal')
    }
};

document.addEventListener('DOMContentLoaded', () => {
    loadSession();
    fetchMovies(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=ru-RU`);
    bindEvents();
});

function loadSession() {
    const saved = localStorage.getItem('kinomir_premium_v1');
    if (saved) appState.user = JSON.parse(saved);
    renderUserUI();
}

function saveSession() {
    localStorage.setItem('kinomir_premium_v1', JSON.stringify(appState.user));
    renderUserUI();
}

function renderUserUI() {
    const { user } = appState;
    if (user.isLoggedIn) {
        ui.signinBtn?.classList.add('hidden');
        ui.userBox?.classList.remove('hidden');
    } else {
        ui.signinBtn?.classList.remove('hidden');
        ui.userBox?.classList.add('hidden');
    }

    const headerPro = document.getElementById('header-pro-badge');
    const modalPro = document.getElementById('modal-pro-badge');
    const upsell = document.getElementById('pro-upsell-box');

    if (user.isPro) {
        headerPro?.classList.remove('hidden');
        modalPro?.classList.remove('hidden');
        upsell?.classList.add('hidden');
    } else {
        headerPro?.classList.add('hidden');
        modalPro?.classList.add('hidden');
        upsell?.classList.remove('hidden');
    }

    document.getElementById('display-name').textContent = user.name;
    document.getElementById('display-email').textContent = user.email;
    document.getElementById('edit-name').value = user.name;
    document.getElementById('edit-bio').value = user.bio;

    const avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=ed1d24&color=fff&bold=true&rounded=true`;
    document.getElementById('header-avatar').src = avatar;
    document.getElementById('modal-avatar').src = avatar;
}

function bindEvents() {
    ui.signinBtn.onclick = () => showModal('login');
    ui.userBox.onclick = () => showModal('profile');

    document.getElementById('do-login-btn').onclick = () => {
        appState.user.isLoggedIn = true;
        saveSession();
        closeModals();
    };

    document.getElementById('do-register-btn').onclick = () => {
        const name = document.getElementById('reg-name').value;
        if (name) {
            appState.user.name = name;
            appState.user.email = document.getElementById('reg-email').value;
            appState.user.isLoggedIn = true;
            saveSession();
            closeModals();
        }
    };

    document.getElementById('signout-btn').onclick = () => {
        appState.user.isLoggedIn = false;
        appState.user.isPro = false;
        saveSession();
        closeModals();
    };

    document.getElementById('get-pro-btn').onclick = () => {
        appState.user.isPro = true;
        saveSession();
    };

    document.getElementById('save-profile-btn').onclick = () => {
        appState.user.name = document.getElementById('edit-name').value;
        appState.user.bio = document.getElementById('edit-bio').value;
        saveSession();
        closeModals();
    };

    document.querySelectorAll('.close-modal').forEach(btn => btn.onclick = closeModals);

    ui.tabs.forEach(tab => {
        tab.onclick = () => {
            ui.tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const type = tab.dataset.type;
            if (type === 'marvel') {
                fetchMovies(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=Marvel&language=ru-RU`);
            } else {
                fetchMovies(`${BASE_URL}/movie/${type}?api_key=${API_KEY}&language=ru-RU`);
            }
        };
    });

    ui.searchBtn.onclick = handleSearch;
    ui.searchInput.onkeypress = (e) => e.key === 'Enter' && handleSearch();

    document.getElementById('go-to-register').onclick = (e) => {
        e.preventDefault();
        showModal('register');
        ui.modals.login.style.display = 'none';
    };
    document.getElementById('go-to-login').onclick = (e) => {
        e.preventDefault();
        showModal('login');
        ui.modals.register.style.display = 'none';
    };
}

function handleSearch() {
    const term = ui.searchInput.value.trim();
    if (term) fetchMovies(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(term)}&language=ru-RU`);
}

async function fetchMovies(url) {
    try {
        ui.grid.innerHTML = Array(12).fill('<div class="skeleton-card" style="height: 400px; background: rgba(255,255,255,0.02); border-radius: 28px;"></div>').join('');
        const res = await fetch(url);
        const data = await res.json();
        if (data.results && data.results.length > 0) {
            renderMovies(data.results.slice(0, 15));
        } else {
            ui.grid.innerHTML = '<div class="empty-state"><h3>Ничего не найдено 🎬</h3></div>';
        }
    } catch (err) { console.error(err); }
}

function renderMovies(movies) {
    ui.grid.innerHTML = '';
    movies.forEach(m => {
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.innerHTML = `
            <div class="movie-card__img-container">
                <img src="${m.poster_path ? IMG_URL + m.poster_path : 'https://via.placeholder.com/500x750'}" class="movie-card__img" loading="lazy">
                <div class="movie-card__rating">${m.vote_average.toFixed(1)}</div>
            </div>
            <div class="movie-card__content">
                <h3 class="movie-card__title" style="font-weight: 800; font-size: 1.1rem; margin-bottom: 0.3rem;">${m.title}</h3>
                <div style="color: var(--text-muted); font-weight: 600;">${m.release_date?.split('-')[0] || '—'}</div>
            </div>
        `;
        card.onclick = () => openMovie(m.id);
        ui.grid.appendChild(card);
    });
}

async function openMovie(id) {
    try {
        const res = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=ru-RU`);
        const m = await res.json();
        const modalBody = document.getElementById('modal-body');
        modalBody.innerHTML = `
            <div style="background: linear-gradient(to right, #0f172a 40%, rgba(15,23,42,0.7)), url('https://image.tmdb.org/t/p/original${m.backdrop_path}') center/cover; padding: 4rem;">
                <div style="display: flex; gap: 3rem; align-items: start;">
                    <img src="${IMG_URL + m.poster_path}" style="width: 320px; border-radius: 25px; box-shadow: 0 20px 50px rgba(0,0,0,0.6);">
                    <div style="flex: 1;">
                        <h2 style="font-size: 3.5rem; font-weight: 900; line-height: 1.1; margin-bottom: 1.5rem;">${m.title}</h2>
                        <div style="display: flex; gap: 2rem; margin-bottom: 2rem; font-weight: 800; color: var(--accent-color);">
                            <span>⭐ ${m.vote_average.toFixed(1)}</span>
                            <span>⏱️ ${m.runtime} МИН</span>
                            <span>📅 ${m.release_date.split('-')[0]}</span>
                        </div>
                        <p style="font-size: 1.2rem; line-height: 1.8; margin-bottom: 2.5rem; color: #cbd5e1;">${m.overview || 'Описание отсутствует.'}</p>
                        <button class="btn btn--primary">▶️ СМОТРЕТЬ</button>
                    </div>
                </div>
            </div>
        `;
        showModal('movie');
    } catch (e) { console.error(e); }
}

function showModal(name) {
    ui.modals[name].style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeModals() {
    Object.values(ui.modals).forEach(m => m.style.display = 'none');
    document.body.style.overflow = 'auto';
}
