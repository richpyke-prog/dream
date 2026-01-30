const dreamForm = document.getElementById('dreamForm');
const dreamList = document.getElementById('dreamList');
const dreamCardTemplate = document.getElementById('dreamCardTemplate');
const totalDreams = document.getElementById('totalDreams');
const weekDreams = document.getElementById('weekDreams');
const lucidDreams = document.getElementById('lucidDreams');
const clearAll = document.getElementById('clearAll');

const storageKey = 'dream-log-entries';

const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

const loadDreams = () => {
  const stored = localStorage.getItem(storageKey);
  if (!stored) {
    return [];
  }
  try {
    return JSON.parse(stored);
  } catch (error) {
    console.error('Failed to parse dreams', error);
    return [];
  }
};

const saveDreams = (dreams) => {
  localStorage.setItem(storageKey, JSON.stringify(dreams));
};

const createEmptyState = () => {
  const empty = document.createElement('div');
  empty.className = 'empty-state';
  empty.textContent = 'No dreams logged yet. Add one to begin tracking your nights.';
  return empty;
};

const renderDreams = (dreams) => {
  dreamList.innerHTML = '';
  if (dreams.length === 0) {
    dreamList.appendChild(createEmptyState());
    return;
  }

  dreams
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .forEach((dream) => {
      const card = dreamCardTemplate.content.cloneNode(true);
      card.querySelector('.dream-title').textContent = dream.title;
      card.querySelector('.dream-date').textContent = formatDate(dream.date);
      card.querySelector('.dream-mood').textContent = dream.mood;
      card.querySelector('.dream-story').textContent = dream.story;

      const themesContainer = card.querySelector('.dream-themes');
      if (dream.themes.length === 0) {
        themesContainer.textContent = 'No themes listed';
      } else {
        dream.themes.forEach((theme) => {
          const tag = document.createElement('span');
          tag.textContent = theme;
          themesContainer.appendChild(tag);
        });
      }

      const lucid = card.querySelector('.dream-lucid');
      lucid.textContent = dream.lucid ? 'Lucid dream' : 'Standard dream';

      dreamList.appendChild(card);
    });
};

const updateStats = (dreams) => {
  totalDreams.textContent = dreams.length;
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(now.getDate() - 7);
  const weekCount = dreams.filter((dream) => new Date(dream.date) >= weekAgo).length;
  weekDreams.textContent = weekCount;
  lucidDreams.textContent = dreams.filter((dream) => dream.lucid).length;
};

const updateUI = (dreams) => {
  renderDreams(dreams);
  updateStats(dreams);
};

const handleSubmit = (event) => {
  event.preventDefault();
  const formData = new FormData(dreamForm);
  const dreams = loadDreams();

  const entry = {
    id: crypto.randomUUID(),
    title: formData.get('title').trim(),
    date: formData.get('date'),
    mood: formData.get('mood'),
    story: formData.get('story').trim(),
    themes: formData
      .get('themes')
      .split(',')
      .map((theme) => theme.trim())
      .filter(Boolean),
    lucid: formData.get('lucid') === 'on',
  };

  dreams.push(entry);
  saveDreams(dreams);
  updateUI(dreams);
  dreamForm.reset();
  dreamForm.elements.title.focus();
};

const handleClear = () => {
  if (!dreamList.children.length) {
    return;
  }
  const confirmed = window.confirm('Clear all dream entries?');
  if (!confirmed) {
    return;
  }
  saveDreams([]);
  updateUI([]);
};

const init = () => {
  const dreams = loadDreams();
  updateUI(dreams);

  const today = new Date().toISOString().split('T')[0];
  dreamForm.elements.date.value = today;
};

clearAll.addEventListener('click', handleClear);
dreamForm.addEventListener('submit', handleSubmit);

init();
