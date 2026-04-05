document.addEventListener('DOMContentLoaded', () => {
    const searchBtn = document.getElementById('search-btn');
    const bookNameInput = document.getElementById('book-name');
    const numRecsInput = document.getElementById('num-recs');
    const loader = document.getElementById('loader');
    const btnText = searchBtn.querySelector('span');
    const resultsSection = document.getElementById('results-section');
    const cardsGrid = document.getElementById('cards-grid');
    const errorMessage = document.getElementById('error-message');

    const API_URL = 'http://127.0.0.1:5000/recommend';
    const GENRE_API_URL = 'http://127.0.0.1:5000/recommend_by_genre';

    // ── Personalised Genre Recommendations ────────────────────────────────
    const sessionUser  = JSON.parse(sessionStorage.getItem('bookai_user') || 'null');
    const userGenres   = sessionUser?.genres || [];
    let genrePool      = [];          // cache of fetched books
    const DISPLAY_COUNT = 8;          // how many to show at once
    const FETCH_COUNT   = 40;         // pool size fetched from backend

    if (userGenres.length > 0) {
        initGenreRecommendations(userGenres);
        document.getElementById('refresh-personal').addEventListener('click', () => {
            showRandomFromPool();
        });
    }

    // Fetch the pool once, then show a random slice
    async function initGenreRecommendations(genres) {
        const section    = document.getElementById('personal-section');
        const loaderEl   = document.getElementById('personal-loader');
        const subtitleEl = document.getElementById('personal-subtitle');
        const divider    = document.getElementById('section-divider');

        section.classList.remove('hidden');
        divider.classList.remove('hidden');
        loaderEl.style.display = 'flex';
        subtitleEl.textContent = `Based on your love for: ${genres.slice(0, 4).join(', ')}${genres.length > 4 ? '…' : ''}`;

        try {
            const encoded  = encodeURIComponent(genres.join(','));
            const response = await fetch(`${GENRE_API_URL}?genres=${encoded}&n=${FETCH_COUNT}`);
            const data     = await response.json();

            loaderEl.style.display = 'none';

            if (!response.ok || !Array.isArray(data) || data.length === 0) {
                document.getElementById('personal-grid').innerHTML =
                    `<p style="color:var(--text-secondary);font-size:0.95rem;">
                        No matches found for your genres yet. Try searching below!</p>`;
                return;
            }

            genrePool = data;           // cache the pool
            showRandomFromPool();       // display first random batch
        } catch (err) {
            loaderEl.style.display = 'none';
            console.warn('Genre recommendations unavailable:', err);
        }
    }

    // Pick DISPLAY_COUNT random books from the pool without repeating last set
    function showRandomFromPool() {
        const grid = document.getElementById('personal-grid');
        if (genrePool.length === 0) return;

        // Fisher-Yates shuffle on a copy
        const shuffled = [...genrePool].sort(() => Math.random() - 0.5);
        const batch    = shuffled.slice(0, DISPLAY_COUNT);

        // Fade out → clear → render → fade in
        grid.style.opacity = '0';
        grid.style.transform = 'translateY(10px)';
        grid.style.transition = 'opacity 0.25s ease, transform 0.25s ease';

        setTimeout(() => {
            grid.innerHTML = '';
            batch.forEach((book, index) => {
                grid.appendChild(buildCard(book, index, false));
            });
            grid.style.opacity = '1';
            grid.style.transform = 'translateY(0)';
        }, 250);
    }

    searchBtn.addEventListener('click', fetchRecommendations);
    bookNameInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') fetchRecommendations();
    });

    async function fetchRecommendations() {
        const bookName = bookNameInput.value.trim();
        const n = parseInt(numRecsInput.value);

        // Validation
        if (!bookName) {
            showError('Please enter a book title.');
            return;
        }
        if (isNaN(n) || n < 1 || n > 20) {
            showError('Please enter a valid number between 1 and 20.');
            return;
        }

        // Setup UI for loading
        hideError();
        resultsSection.classList.add('hidden');
        cardsGrid.innerHTML = '';
        
        btnText.style.display = 'none';
        loader.style.display = 'block';
        searchBtn.disabled = true;

        try {
            // Fetch API
            const response = await fetch(`${API_URL}?book_name=${encodeURIComponent(bookName)}&n=${n}`);
            const data = await response.json();

            if (!response.ok) {
                // Backend might return an error message in data.error
                throw new Error(data.error || 'Server error occurred.');
            }

            if (data.length === 0) {
                showError('No recommendations found for this book.');
            } else {
                renderCards(data);
            }
        } catch (error) {
            showError(error.message || 'Failed to fetch recommendations. Ensure backend is running.');
            console.error('Error fetching recommendations:', error);
        } finally {
            // Restore UI
            btnText.style.display = 'block';
            loader.style.display = 'none';
            searchBtn.disabled = false;
        }
    }

    function renderCards(books) {
        books.forEach((book, index) => {
            cardsGrid.appendChild(buildCard(book, index, true));
        });
        resultsSection.classList.remove('hidden');
    }

    // ── Shared card builder ────────────────────────────────────────────────
    function buildCard(book, index, showScore) {
        const card = document.createElement('div');
        card.className = 'card';
        card.style.animationDelay = `${index * 0.08}s`;

        // Genre pills (up to 3)
        let genresHTML = '';
        if (book.genres) {
            const genres = book.genres.split(',').slice(0, 3);
            genresHTML = `<div class="card-genres">${genres.map(g =>
                `<span class="genre-pill">${escapeHTML(g.trim())}</span>`).join('')}</div>`;
        }

        // Star rating
        const rating = parseFloat(book.avg_rating);
        const ratingHTML = !isNaN(rating)
            ? `<span class="rating-badge">⭐ ${rating.toFixed(1)}</span>`
            : '';

        // Score badge (only for search results)
        const scoreHTML = showScore && book.score !== undefined
            ? `<span class="score-badge">${Math.round(book.score * 100)}% Match</span>`
            : '';

        // Goodreads link
        const linkHTML = book.url
            ? `<a class="goodreads-link" href="${escapeHTML(book.url)}" target="_blank" rel="noopener noreferrer">
                   View on Goodreads ↗
               </a>`
            : '';

        card.innerHTML = `
            <div class="card-title">${escapeHTML(book.title)}</div>
            ${book.author ? `<div class="card-author">by ${escapeHTML(book.author)}</div>` : ''}
            ${genresHTML}
            <div class="card-desc">${escapeHTML(book.description)}</div>
            <div class="card-meta">
                ${ratingHTML}
                ${scoreHTML}
            </div>
            ${linkHTML}
        `;

        return card;
    }


    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.remove('hidden');
        resultsSection.classList.add('hidden');
    }

    function hideError() {
        errorMessage.classList.add('hidden');
        errorMessage.textContent = '';
    }

    // Utility: prevent XSS if API returns arbitrary text
    function escapeHTML(str) {
        if (!str) return '';
        const div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }
});
