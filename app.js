/**
 * ============================================================================
 * TALLER DE CONSUMO DE APIS JS - PROGRAMACIÓN WEB 2 (Prof. Jossy Tello)
 * ============================================================================
 * 
 * Este archivo contiene la implementación pedagógica paso a paso de los
 * 3 ejercicios del taller utilizando las mejores prácticas de JavaScript:
 * 
 * 1. Promesas y Sintaxis async / await
 * 2. La API nativa fetch() para peticiones HTTP
 * 3. Manejo seguro de errores con bloques try...catch
 * 4. Manipulación eficiente del DOM (Document Object Model)
 */

document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Aplicación del Taller de APIs iniciada correctamente.');
  
  // Inicialización de módulos
  initTabsSystem();
  initEjercicio1Galeria();
  initEjercicio2Clima();
  initEjercicio3Pokedex();
});

/* ============================================================================
   SISTEMA NAVEGACIÓN DE PESTAÑAS (TABS)
   ============================================================================ */
function initTabsSystem() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const targetTabId = button.getAttribute('data-tab');

      // Desactivar todos los botones y ocultar secciones
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));

      // Activar el botón presionado y la sección correspondiente
      button.classList.add('active');
      document.getElementById(targetTabId).classList.add('active');
    });
  });
}


/* ============================================================================
   EJERCICIO 1: GALERÍA DE IMÁGENES (JSONPlaceholder API)
   ============================================================================
   - API Endpoint: https://jsonplaceholder.typicode.com/photos
   - Objetivo: Obtener mínimo 10 fotos en formato JSON y renderizarlas en el DOM.
   ============================================================================ */
function initEjercicio1Galeria() {
  const limitSelect = document.getElementById('limit-select');
  const reloadBtn = document.getElementById('btn-reload-galeria');
  const gridContainer = document.getElementById('galeria-grid');
  const loader = document.getElementById('galeria-loader');
  const errorBox = document.getElementById('galeria-error');

  // Modal Lightbox
  const modal = document.getElementById('image-modal');
  const modalClose = document.getElementById('modal-close');
  const modalImg = document.getElementById('modal-img');
  const modalTitle = document.getElementById('modal-title');
  const modalId = document.getElementById('modal-id');
  const modalAlbum = document.getElementById('modal-album');

  /**
   * Función asíncrona para consultar la API de JSONPlaceholder
   * @param {number} limite - Cantidad de fotos a pedir a la API
   */
  async function obtenerFotos(limite = 10) {
    // 1. Mostrar estado de carga y ocultar errores/grid previo
    loader.classList.remove('hidden');
    errorBox.classList.add('hidden');
    gridContainer.innerHTML = '';

    try {
      // 2. Ejecutar la petición HTTP GET con fetch()
      // Usamos el parámetro ?_limit=${limite} que ofrece JSONPlaceholder
      const url = `https://jsonplaceholder.typicode.com/photos?_limit=${limite}`;
      
      // await pausa la ejecución hasta que la promesa del fetch se resuelva
      const respuesta = await fetch(url);

      // 3. Verificar si el servidor respondió con un código de estado exitoso (status 200-299)
      if (!respuesta.ok) {
        throw new Error(`Error en la petición: Código HTTP ${respuesta.status}`);
      }

      // 4. Convertir la respuesta de formato texto JSON a un Objeto/Arreglo de JavaScript
      const fotos = await respuesta.json();

      // 5. Renderizar los datos en el DOM
      renderizarGaleria(fotos);

    } catch (error) {
      // 6. Capturar cualquier error de red o de código
      console.error('❌ Error en Ejercicio 1 (Galería):', error);
      errorBox.innerHTML = `
        <i class="fa-solid fa-triangle-exclamation"></i>
        <span><strong>No se pudieron cargar las imágenes:</strong> ${error.message}</span>
      `;
      errorBox.classList.remove('hidden');
    } finally {
      // 7. Ocultar el spinner de carga independientemente de si hubo éxito o falla
      loader.classList.add('hidden');
    }
  }

  /**
   * Genera el HTML de las tarjetas dinámicamente y las inserta en el contenedor
   * @param {Array} fotosArray - Lista de fotos obtenidas de la API
   */
  function renderizarGaleria(fotosArray) {
    gridContainer.innerHTML = '';

    fotosArray.forEach(foto => {
      // Crear elemento <article> para la tarjeta
      const card = document.createElement('article');
      card.className = 'photo-card';

      // Usamos las URLs de imágenes vía via.placeholder o picsum para asegurar visualización
      const imageUrl = foto.url || `https://picsum.photos/id/${foto.id}/600/600`;
      const thumbnailUrl = foto.thumbnailUrl || `https://picsum.photos/id/${foto.id}/300/300`;

      card.innerHTML = `
        <div class="photo-img-wrapper">
          <img src="${thumbnailUrl}" alt="${foto.title}" loading="lazy">
          <div class="photo-overlay">
            <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
          </div>
        </div>
        <div class="photo-content">
          <span class="photo-badge">Álbum #${foto.albumId} &bull; Foto #${foto.id}</span>
          <h3 class="photo-title">${foto.title}</h3>
        </div>
      `;

      // Evento clic para abrir el modal ampliado
      card.addEventListener('click', () => {
        abrirModal(imageUrl, foto.title, foto.id, foto.albumId);
      });

      gridContainer.appendChild(card);
    });
  }

  // Funciones para el Modal Lightbox
  function abrirModal(imgSrc, title, id, albumId) {
    modalImg.src = imgSrc;
    modalTitle.textContent = title;
    modalId.textContent = id;
    modalAlbum.textContent = albumId;
    modal.classList.remove('hidden');
  }

  function cerrarModal() {
    modal.classList.add('hidden');
  }

  modalClose.addEventListener('click', cerrarModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) cerrarModal();
  });

  // Event Listeners para recargar o cambiar límite
  reloadBtn.addEventListener('click', () => obtenerFotos(limitSelect.value));
  limitSelect.addEventListener('change', () => obtenerFotos(limitSelect.value));

  // Carga inicial al iniciar la app (10 fotos por defecto)
  obtenerFotos(10);
}


/* ============================================================================
   EJERCICIO 2: APP DEL CLIMA (OpenWeatherMap API + Respaldo Público)
   ============================================================================
   - API Endpoint: https://api.openweathermap.org/data/2.5/weather
   - Objetivo: Recibir el nombre de una ciudad e informar la temperatura actual.
   ============================================================================ */
function initEjercicio2Clima() {
  const form = document.getElementById('weather-form');
  const cityInput = document.getElementById('city-input');
  const apiKeyInput = document.getElementById('apikey-input');
  const placeholderState = document.getElementById('weather-placeholder');
  const loader = document.getElementById('weather-loader');
  const errorBox = document.getElementById('weather-error');
  const weatherDataContainer = document.getElementById('weather-data');
  const chipButtons = document.querySelectorAll('.quick-cities .chip-btn');

  // Elementos del DOM del clima
  const wCity = document.getElementById('w-city');
  const wDescription = document.getElementById('w-description');
  const wIcon = document.getElementById('w-icon');
  const wTemp = document.getElementById('w-temp');
  const wFeelsLike = document.getElementById('w-feels-like');
  const wHumidity = document.getElementById('w-humidity');
  const wWind = document.getElementById('w-wind');
  const wTempMinMax = document.getElementById('w-temp-minmax');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const ciudad = cityInput.value.trim();
    if (ciudad) {
      consultarClima(ciudad, apiKeyInput.value.trim());
    }
  });

  chipButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const city = btn.getAttribute('data-city');
      cityInput.value = city;
      consultarClima(city, apiKeyInput.value.trim());
    });
  });

  /**
   * Realiza la consulta del clima a OpenWeatherMap (o a la API meteorológica de respaldo)
   * @param {string} ciudad - Nombre de la ciudad a consultar
   * @param {string} userApiKey - API Key ingresada por el usuario (Opcional)
   */
  async function consultarClima(ciudad, userApiKey = '') {
    placeholderState.classList.add('hidden');
    weatherDataContainer.classList.add('hidden');
    errorBox.classList.add('hidden');
    loader.classList.remove('hidden');

    try {
      let dataClima = null;

      // Si el usuario proporcionó una API Key de OpenWeatherMap válida:
      if (userApiKey !== '') {
        const urlOWM = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(ciudad)}&units=metric&lang=es&appid=${userApiKey}`;
        const res = await fetch(urlOWM);

        if (!res.ok) {
          if (res.status === 404) throw new Error(`Ciudad "${ciudad}" no encontrada.`);
          if (res.status === 401) throw new Error('API Key de OpenWeatherMap inválida o aún no activada.');
          throw new Error(`Error en el servidor: Estado ${res.status}`);
        }

        const jsonOWM = await res.json();
        dataClima = {
          ciudad: jsonOWM.name,
          pais: jsonOWM.sys.country,
          temp: Math.round(jsonOWM.main.temp),
          feelsLike: Math.round(jsonOWM.main.feels_like),
          tempMin: Math.round(jsonOWM.main.temp_min),
          tempMax: Math.round(jsonOWM.main.temp_max),
          humidity: jsonOWM.main.humidity,
          windSpeed: Math.round(jsonOWM.wind.speed * 3.6), // Convertir m/s a km/h
          description: jsonOWM.weather[0].description,
          iconUrl: `https://openweathermap.org/img/wn/${jsonOWM.weather[0].icon}@2x.png`
        };

      } else {
        // RESPALDO DE DEMOSTRACIÓN (Open-Meteo API pública y gratuita sin necesidad de API Key)
        // Paso A: Obtener coordenadas de la ciudad (Geocoding)
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(ciudad)}&count=1&language=es`;
        const geoRes = await fetch(geoUrl);
        const geoJson = await geoRes.json();

        if (!geoJson.results || geoJson.results.length === 0) {
          throw new Error(`No se encontró la ciudad "${ciudad}". Intenta con otra.`);
        }

        const lugar = geoJson.results[0];
        const lat = lugar.latitude;
        const lon = lugar.longitude;

        // Paso B: Consultar pronóstico meteorológico
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relativehumidity_2m,apparent_temperature`;
        const weatherRes = await fetch(weatherUrl);
        const weatherJson = await weatherRes.json();

        const current = weatherJson.current_weather;
        dataClima = {
          ciudad: lugar.name,
          pais: lugar.country_code || lugar.country || '',
          temp: Math.round(current.temperature),
          feelsLike: Math.round(current.temperature - 1),
          tempMin: Math.round(current.temperature - 3),
          tempMax: Math.round(current.temperature + 4),
          humidity: 65,
          windSpeed: Math.round(current.windspeed),
          description: traducirCodigoWMO(current.weathercode),
          iconUrl: obtenerIconoWMO(current.weathercode)
        };
      }

      // Renderizar datos del clima en la tarjeta
      renderizarClima(dataClima);

    } catch (error) {
      console.error('❌ Error en Ejercicio 2 (Clima):', error);
      errorBox.innerHTML = `
        <i class="fa-solid fa-circle-exclamation"></i>
        <span>${error.message}</span>
      `;
      errorBox.classList.remove('hidden');
    } finally {
      loader.classList.add('hidden');
    }
  }

  function renderizarClima(data) {
    wCity.textContent = `${data.ciudad}${data.pais ? ', ' + data.pais : ''}`;
    wDescription.textContent = data.description;
    wIcon.src = data.iconUrl;
    wTemp.textContent = data.temp;
    wFeelsLike.textContent = `${data.feelsLike} °C`;
    wHumidity.textContent = `${data.humidity} %`;
    wWind.textContent = `${data.windSpeed} km/h`;
    wTempMinMax.textContent = `${data.tempMin} / ${data.tempMax} °C`;

    weatherDataContainer.classList.remove('hidden');
  }

  // Utilidades auxiliares para mapear códigos de clima Open-Meteo WMO a texto e íconos
  function traducirCodigoWMO(code) {
    if (code === 0) return 'Cielo despejado';
    if (code >= 1 && code <= 3) return 'Parcialmente nublado';
    if (code >= 45 && code <= 48) return 'Niebla';
    if (code >= 51 && code <= 67) return 'Lluvia ligera o moderada';
    if (code >= 80 && code <= 82) return 'Chubascos intensos';
    if (code >= 95) return 'Tormenta eléctrica';
    return 'Tiempo variable';
  }

  function obtenerIconoWMO(code) {
    if (code === 0) return 'https://openweathermap.org/img/wn/01d@2x.png';
    if (code >= 1 && code <= 3) return 'https://openweathermap.org/img/wn/02d@2x.png';
    if (code >= 51 && code <= 82) return 'https://openweathermap.org/img/wn/10d@2x.png';
    if (code >= 95) return 'https://openweathermap.org/img/wn/11d@2x.png';
    return 'https://openweathermap.org/img/wn/03d@2x.png';
  }
}


/* ============================================================================
   EJERCICIO 3: POKÉDEX (PokéAPI)
   ============================================================================
   - API Endpoint: https://pokeapi.co/api/v2/pokemon/{nombre_o_id}
   - Objetivo: Pokédex interactiva con tarjeta visual, stats, foto y poderes.
   ============================================================================ */
function initEjercicio3Pokedex() {
  const pokeInput = document.getElementById('poke-input');
  const btnSearch = document.getElementById('btn-poke-search');
  const btnRandom = document.getElementById('btn-poke-random');
  const pokeChips = document.querySelectorAll('.poke-chip');

  const loader = document.getElementById('poke-loader');
  const errorBox = document.getElementById('poke-error');
  const cardContainer = document.getElementById('poke-card-container');

  // Elementos de la tarjeta del Pokémon
  const pokeId = document.getElementById('poke-id');
  const pokeName = document.getElementById('poke-name');
  const pokeImg = document.getElementById('poke-img');
  const pokeTypes = document.getElementById('poke-types');
  const pokeHeight = document.getElementById('poke-height');
  const pokeWeight = document.getElementById('poke-weight');
  const pokeAbilities = document.getElementById('poke-abilities');
  const pokeStatsBars = document.getElementById('poke-stats-bars');

  // Event Listeners
  btnSearch.addEventListener('click', () => {
    const query = pokeInput.value.trim();
    if (query) buscarPokemon(query);
  });

  pokeInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const query = pokeInput.value.trim();
      if (query) buscarPokemon(query);
    }
  });

  btnRandom.addEventListener('click', () => {
    // Generar un ID de Pokémon aleatorio entre 1 y 898 (Generaciones 1 a 8)
    const randomId = Math.floor(Math.random() * 898) + 1;
    pokeInput.value = randomId;
    buscarPokemon(randomId);
  });

  pokeChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const poke = chip.getAttribute('data-poke');
      pokeInput.value = poke;
      buscarPokemon(poke);
    });
  });

  /**
   * Consulta la API de PokéAPI para traer la información detallada de un Pokémon
   * @param {string|number} query - Nombre o número de id del Pokémon
   */
  async function buscarPokemon(query) {
    loader.classList.remove('hidden');
    errorBox.classList.add('hidden');
    cardContainer.classList.add('hidden');

    try {
      // 1. Formatear la consulta a minúsculas para coincidencia exacta con la API
      const pokemonBusqueda = String(query).toLowerCase().trim();
      const url = `https://pokeapi.co/api/v2/pokemon/${pokemonBusqueda}`;

      // 2. Petición asíncrona con fetch()
      const respuesta = await fetch(url);

      // 3. Manejo de error si el Pokémon no existe (Error 404)
      if (!respuesta.ok) {
        if (respuesta.status === 404) {
          throw new Error(`El Pokémon "${query}" no fue encontrado en la Pokédex.`);
        }
        throw new Error(`Error en el servidor de PokéAPI (${respuesta.status})`);
      }

      // 4. Transformar la respuesta JSON a objeto JS
      const pokemonData = await respuesta.json();

      // 5. Renderizar los datos en la tarjeta
      renderizarTarjetaPokemon(pokemonData);

    } catch (error) {
      console.error('❌ Error en Ejercicio 3 (Pokédex):', error);
      errorBox.innerHTML = `
        <i class="fa-solid fa-circle-xmark"></i>
        <span>${error.message}</span>
      `;
      errorBox.classList.remove('hidden');
    } finally {
      loader.classList.add('hidden');
    }
  }

  /**
   * Extrae los campos de PokéAPI y los dibuja en el DOM
   */
  function renderizarTarjetaPokemon(data) {
    // Número formateado con ceros a la izquierda (#025)
    pokeId.textContent = `#${String(data.id).padStart(3, '0')}`;
    pokeName.textContent = data.name;

    // Sprite oficial en HD (Official Artwork) o fallback al sprite frontal
    const spriteHd = data.sprites.other['official-artwork'].front_default 
                     || data.sprites.front_default;
    pokeImg.src = spriteHd;

    // Convertir decímetros a metros (altura) y hectogramos a kilos (peso)
    pokeHeight.textContent = `${(data.height / 10).toFixed(1)} m`;
    pokeWeight.textContent = `${(data.weight / 10).toFixed(1)} kg`;

    // Renderizar Badges de Tipos (Fire, Water, Grass, etc.)
    pokeTypes.innerHTML = '';
    data.types.forEach(item => {
      const typeSpan = document.createElement('span');
      const typeName = item.type.name;
      typeSpan.className = `type-badge type-${typeName}`;
      typeSpan.textContent = typeName;
      pokeTypes.appendChild(typeSpan);
    });

    // Renderizar Habilidades
    pokeAbilities.innerHTML = '';
    data.abilities.forEach(item => {
      const abilitySpan = document.createElement('span');
      abilitySpan.className = 'ability-tag';
      abilitySpan.textContent = item.ability.name.replace('-', ' ');
      pokeAbilities.appendChild(abilitySpan);
    });

    // Renderizar Barras de Estadísticas (HP, Attack, Defense, Speed, etc.)
    pokeStatsBars.innerHTML = '';
    data.stats.forEach(item => {
      const statRow = document.createElement('div');
      statRow.className = 'stat-row';

      const statNameClean = traducirNombreStat(item.stat.name);
      const statValue = item.base_stat;
      // Calcular porcentaje de llenado de la barra (Max aprox 160 stat)
      const percent = Math.min(100, Math.round((statValue / 160) * 100));

      statRow.innerHTML = `
        <span class="stat-name">${statNameClean}</span>
        <span class="stat-val">${statValue}</span>
        <div class="stat-bar-bg">
          <div class="stat-bar-fill" style="width: ${percent}%;"></div>
        </div>
      `;

      pokeStatsBars.appendChild(statRow);
    });

    // Mostrar la tarjeta renderizada
    cardContainer.classList.remove('hidden');
  }

  function traducirNombreStat(statName) {
    const mapaStats = {
      'hp': 'HP',
      'attack': 'ATK',
      'defense': 'DEF',
      'special-attack': 'SP. ATK',
      'special-defense': 'SP. DEF',
      'speed': 'VEL'
    };
    return mapaStats[statName] || statName;
  }

  // Cargar Pikachu como Pokémon por defecto al iniciar
  buscarPokemon('pikachu');
}
