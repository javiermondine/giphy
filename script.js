// Giphy Mini App - vanilla JS
// API: https://developers.giphy.com/
// Tip: añade ?key=TU_API_KEY a la URL o guarda en localStorage.setItem('giphy_api_key', 'TU_KEY')

(() => {
  const API_BASE = 'https://api.giphy.com/v1/gifs';
  const DEFAULT_TERM = 'cats';

  // Intenta tomar la API key de: query string ?key=..., luego localStorage, si no usa una clave demo
  const urlKey = new URLSearchParams(location.search).get('key');
  const storedKey = typeof localStorage !== 'undefined' ? localStorage.getItem('giphy_api_key') : null;
  const API_KEY = urlKey || storedKey || 'dc6zaTOxFJmzC'; // Demo/legacy key. Reemplázala por tu propia key si falla.

  const els = {
    term: document.getElementById('term'),
    searchBtn: document.getElementById('searchBtn'),
    nextBtn: document.getElementById('nextBtn'),
    gif: document.getElementById('gif'),
    status: document.getElementById('status'),
  };

  let state = {
    term: DEFAULT_TERM,
    offset: 0, // para paginar/nuevo gif del mismo término
  };

  function showLoading(msg = 'Cargando...') {
    els.status.textContent = msg;
    els.status.classList.remove('error');
    els.gif.style.display = 'none';
  }

  function showError(msg) {
    els.status.textContent = msg;
    els.status.classList.add('error');
    els.gif.style.display = 'none';
  }

  function renderGif(url) {
    els.gif.src = url;
    els.gif.onload = () => {
      els.status.textContent = '';
      els.gif.style.display = 'block';
    };
    els.gif.onerror = () => {
      showError('No se pudo cargar la imagen.');
    };
  }

  // Obtiene un GIF usando el endpoint search con limit=1 y offset variable
  async function getGif(term, offset = 0) {
    const q = encodeURIComponent(term);
    const url = `${API_BASE}/search?api_key=${API_KEY}&q=${q}&limit=1&offset=${offset}&rating=g&lang=es`;
    showLoading();
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Error de red');
    const json = await resp.json();
    if (!json.data || json.data.length === 0) throw new Error('Sin resultados para ese término');
    const img = json.data[0].images?.downsized?.url || json.data[0].images?.original?.url;
    if (!img) throw new Error('No se encontró imagen válida');
    return img;
  }

  // Variante: translate (devuelve 1 gif "random" por término)
  async function translateGif(term) {
    const q = encodeURIComponent(term);
    const url = `${API_BASE}/translate?api_key=${API_KEY}&s=${q}`;
    showLoading();
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('Error de red');
    const json = await resp.json();
    const img = json.data?.images?.downsized?.url || json.data?.images?.original?.url;
    if (!img) throw new Error('No se encontró imagen');
    return img;
  }

  async function search(term) {
    try {
      state.term = term || DEFAULT_TERM;
      state.offset = 0;
      const url = await getGif(state.term, state.offset);
      renderGif(url);
    } catch (e) {
      showError(e.message || 'No se encontró ningún GIF');
    }
  }

  async function nextGif() {
    try {
      // Opción A: usar search con offset creciente
      state.offset += 1;
      const url = await getGif(state.term, state.offset);
      renderGif(url);
      // Opción B alternativa (aleatorio por término):
      // const url = await translateGif(state.term);
      // renderGif(url);
    } catch (e) {
      showError(e.message || 'No se pudo cargar un nuevo GIF');
    }
  }

  // Eventos
  els.searchBtn.addEventListener('click', () => {
    const term = els.term.value.trim();
    search(term || DEFAULT_TERM);
  });

  els.nextBtn.addEventListener('click', () => {
    nextGif();
  });

  els.term.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const term = els.term.value.trim();
      search(term || DEFAULT_TERM);
    }
  });

  // Inicial
  search(DEFAULT_TERM);
})();
