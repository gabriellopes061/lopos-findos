const form = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");
const photosResult = document.getElementById("photosResult");

// 🔑 Sua chave da Unsplash API
const ACCESS_KEY = "ZQabiWYAegyn2PaEN1x_FnvxSMjN4PDjrncJsCFcG0E";

window.addEventListener('load', () => {
  const loader = document.getElementById('loader-wrapper');

  // Adiciona a classe 'loading' ao body para desativar o scroll
  document.body.classList.add('loading');

  // Define um tempo de 2 segundos para a tela de carregamento
  setTimeout(() => {
    // Adiciona a classe 'hidden' para iniciar a transição de fade-out
    loader.classList.add('hidden');
    
    // Remove a classe 'loading' do body para reativar o scroll
    document.body.classList.remove('loading');

  }, 2000); // 2000 milissegundos = 2 segundos
});

// Função para buscar coordenadas (Nominatim)
async function getCoordinates(city) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`;
  const res = await fetch(url);
  const data = await res.json();
  if (!data.length) throw new Error("Cidade não encontrada");
  return { lat: data[0].lat, lon: data[0].lon, name: data[0].display_name };
}


// Função para buscar clima (Open-Meteo)
async function getWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,wind_speed_10m`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Erro ao obter clima");
  return await res.json();
}

// Função para buscar fotos (Unsplash API)
async function getPhotos(city) {
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(city)}&per_page=6&client_id=${ACCESS_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Erro ao obter imagens");
  const data = await res.json();
  return data.results.map(photo => photo.urls.small);
}

// Quando o usuário buscar
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  weatherResult.innerHTML = "Carregando clima...";
  photosResult.innerHTML = "";

  try {
    // Coordenadas
    const coords = await getCoordinates(city);

    // Clima
    const weather = await getWeather(coords.lat, coords.lon);
    const w = weather.current;
    weatherResult.innerHTML = `
      <p><strong>${coords.name}</strong></p>
      <p>🌡️ Temperatura: ${w.temperature_2m}°C</p>
      <p>💨 Vento: ${w.wind_speed_10m} km/h</p>
      <p>📅 Hora da medição: ${new Date().toLocaleString()}</p>
    `;

    // Fotos (Unsplash API)
    const photos = await getPhotos(city);
    if (!photos.length) {
      photosResult.innerHTML = "<p>Nenhuma foto encontrada.</p>";
    } else {
      photosResult.innerHTML = photos
        .map(url => `<img src="${url}" alt="${city}">`)
        .join("");
    }

  } catch (err) {
    weatherResult.innerHTML = `<p style="color:red;">${err.message}</p>`;
  }
});
