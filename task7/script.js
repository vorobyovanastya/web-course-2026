const API_URL = 'https://jsonplaceholder.typicode.com/posts';
const LIMIT = 10;

const postsList = document.getElementById('postsList');
const searchInput = document.getElementById('searchInput');
const statusBox = document.getElementById('statusBox');
const errorBox = document.getElementById('errorBox');

let allPosts = [];
let page = 1;
let isLoading = false;
let hasMore = true;
let debounceTimer = null;

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove('hidden');
}

function clearError() {
  errorBox.textContent = '';
  errorBox.classList.add('hidden');
}

function updateStatus() {
  if (isLoading) {
    statusBox.textContent = 'Загрузка…';
    return;
  }

  const query = searchInput.value.trim().toLowerCase();
  const filtered = getFilteredPosts(query);

  if (query && filtered.length === 0) {
    statusBox.textContent = 'Ничего не найдено среди загруженных постов';
    return;
  }

  if (!hasMore) {
    statusBox.textContent = 'Больше постов нет';
    return;
  }

  statusBox.textContent = '';
}

function getFilteredPosts(query) {
  if (!query) return allPosts;
  return allPosts.filter((post) => post.title.toLowerCase().includes(query));
}

function renderPosts() {
  const query = searchInput.value.trim().toLowerCase();
  const postsToShow = getFilteredPosts(query);

  postsList.innerHTML = '';

  postsToShow.forEach((post) => {
    const card = document.createElement('article');
    card.className = 'post-card';

    const meta = document.createElement('div');
    meta.className = 'post-meta';
    meta.textContent = `Автор ID: ${post.userId} · Пост #${post.id}`;

    const title = document.createElement('h2');
    title.className = 'post-title';
    title.textContent = post.title;

    const body = document.createElement('p');
    body.className = 'post-body';
    body.textContent = post.body;

    card.append(meta, title, body);
    postsList.appendChild(card);
  });

  updateStatus();
}

async function loadPosts() {
  if (isLoading || !hasMore) return;

  isLoading = true;
  clearError();
  updateStatus();

  try {
    const response = await fetch(`${API_URL}?_page=${page}&_limit=${LIMIT}`);
    if (!response.ok) {
      throw new Error(`Ошибка сервера: ${response.status}`);
    }

    const newPosts = await response.json();

    if (!Array.isArray(newPosts) || newPosts.length === 0) {
      hasMore = false;
    } else {
      allPosts = allPosts.concat(newPosts);
      page += 1;

      // В API всего 100 постов: если пришло меньше лимита, больше точно нет
      if (newPosts.length < LIMIT || allPosts.length >= 100) {
        hasMore = false;
      }
    }

    renderPosts();
  } catch (err) {
    showError(`Не удалось загрузить посты: ${err.message}`);
  } finally {
    isLoading = false;
    updateStatus();
  }
}

function handleScroll() {
  if (isLoading || !hasMore) return;

  const docHeight = document.documentElement.scrollHeight;
  const currentBottom = window.scrollY + window.innerHeight;

  if (docHeight - currentBottom <= 200) {
    loadPosts();
  }
}

searchInput.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    renderPosts();
  }, 300);
});

window.addEventListener('scroll', handleScroll);

// Первая загрузка при открытии страницы
loadPosts();
