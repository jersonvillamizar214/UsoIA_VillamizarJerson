const searchButton = document.getElementById('searchButton');
const searchInput = document.getElementById('searchInput');
const charactersDiv = document.getElementById('characters');
const suggestionsDiv = document.getElementById('suggestions');

let debounceTimer;

async function searchCharacters(name = 'Rick') {
    try {
        charactersDiv.innerHTML = '<p>Cargando...</p>';

        const response = await fetch(`https://rickandmortyapi.com/api/character/?name=${name}`);
        const data = await response.json();

        charactersDiv.innerHTML = '';

        data.results.forEach(character => {
            const card = document.createElement('div');
            card.className = 'character-card';
            card.innerHTML = `
                <img src="${character.image}" alt="${character.name}">
                <div class="character-info">
                    <div class="character-name">${character.name}</div>
                    <div class="character-status">Estado: ${character.status}</div>
                </div>
            `;
            charactersDiv.appendChild(card);
        });
    } catch (error) {
        charactersDiv.innerHTML = '<p>Error: No se encontraron personajes</p>';
    }
}

function capitalizeWords(str) {
    return str.split(' ').map(word =>
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    ).join(' ');
}

async function getSuggestions(query) {
    if (query.length < 2) {
        hideSuggestions();
        return;
    }

    try {
        const response = await fetch(`https://rickandmortyapi.com/api/character/?name=${query}`);
        const data = await response.json();

        if (data.results && data.results.length > 0) {
            showSuggestions(data.results);
        } else {
            hideSuggestions();
        }
    } catch (error) {
        hideSuggestions();
    }
}

function showSuggestions(characters) {
    suggestionsDiv.innerHTML = '';
    characters.forEach(character => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.textContent = character.name;
        item.addEventListener('click', () => {
            searchInput.value = character.name;
            hideSuggestions();
            searchCharacters(character.name);
        });
        suggestionsDiv.appendChild(item);
    });
    suggestionsDiv.classList.add('show');
}

function hideSuggestions() {
    suggestionsDiv.classList.remove('show');
    suggestionsDiv.innerHTML = '';
}

searchInput.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    const query = e.target.value.trim();

    if (query.length >= 2) {
        debounceTimer = setTimeout(() => {
            getSuggestions(query);
        }, 300);
    } else {
        hideSuggestions();
    }
});

searchButton.addEventListener('click', () => {
    const query = searchInput.value.trim() ? capitalizeWords(searchInput.value.trim()) : 'Rick';
    hideSuggestions();
    searchCharacters(query);
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const query = searchInput.value.trim() ? capitalizeWords(searchInput.value.trim()) : 'Rick';
        hideSuggestions();
        searchCharacters(query);
    }
});

document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !suggestionsDiv.contains(e.target)) {
        hideSuggestions();
    }
});

searchCharacters();
