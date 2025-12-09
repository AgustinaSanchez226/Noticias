// 1️⃣ Función que trae las noticias de la API por categoría
const traerNoticias = async (categoria = "general") => {
  const apiKey = "d7ed621838da49d28706dc44ea4e2e63";

  // Intentar primero con la API route de Vercel (proxy)
  try {
    const apiUrl = "/api/news";
    const url = `${apiUrl}?country=us&category=${categoria}`;

    const respuesta = await fetch(url);

    // Si funciona, usar esta respuesta
    if (respuesta.ok) {
      const datos = await respuesta.json();

      if (datos.status === "error") {
        throw new Error(datos.message || "Error de la API");
      }

      return datos.articles || [];
    }
  } catch (error) {
    console.log(
      "API route no disponible, intentando con proxy público...",
      error
    );
  }

  // Fallback: usar proxy público para evitar CORS
  try {
    const proxyUrl = "https://api.allorigins.win/raw?url=";
    const newsApiUrl = `https://newsapi.org/v2/top-headlines?country=us&category=${categoria}&apiKey=${apiKey}`;
    const url = `${proxyUrl}${encodeURIComponent(newsApiUrl)}`;

    const respuesta = await fetch(url);

    if (!respuesta.ok) {
      throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    const datos = await respuesta.json();

    // Verificar el status de la respuesta de la API
    if (datos.status === "error") {
      console.error("Error de la API:", datos.message);
      return [];
    }

    return datos.articles || [];
  } catch (error) {
    console.log("Error al obtener noticias:", error);
    return [];
  }
};

// Mapeo de categorías a nombres en español
const categoryNames = {
  general: "General",
  technology: "Tecnología",
  business: "Negocios",
  sports: "Deportes",
  health: "Salud",
  science: "Ciencia",
  entertainment: "Entretenimiento",
};

// Variables del carrusel
let currentIndex = 0;
let noticias = [];
let autoplayInterval = null;
let categoriaActual = "general";
// Guardar el índice actual de cada categoría
let indicesPorCategoria = {};

// 2️⃣ Función que muestra las noticias en el carrusel
const mostrarNoticias = async (categoria = "general") => {
  const loading = document.getElementById("loading");
  const carouselTrack = document.getElementById("carouselTrack");
  const carouselDots = document.getElementById("carouselDots");
  const currentCategoryElement = document.getElementById("currentCategory");

  // Guardar el índice actual de la categoría anterior antes de cambiar
  if (categoriaActual && noticias.length > 0) {
    indicesPorCategoria[categoriaActual] = currentIndex;
  }

  // Mostrar loading
  if (loading) {
    loading.classList.remove("hidden");
  }

  // Ocultar carrusel mientras carga
  const carouselWrapper = document.querySelector(".carousel-wrapper");
  if (carouselWrapper) {
    carouselWrapper.style.opacity = "0.5";
  }

  // Obtener noticias de la categoría seleccionada
  noticias = await traerNoticias(categoria);
  categoriaActual = categoria;

  // Actualizar categoría actual
  if (currentCategoryElement) {
    currentCategoryElement.innerHTML = `
      <span>Categoría actual: <strong>${
        categoryNames[categoria] || categoria
      }</strong></span>
      <span class="news-count">${noticias.length} noticias</span>
    `;
  }

  // Ocultar el loading
  if (loading) {
    loading.classList.add("hidden");
  }

  // Restaurar opacidad del carrusel
  if (carouselWrapper) {
    carouselWrapper.style.opacity = "1";
  }

  // Restaurar el índice guardado de esta categoría, o empezar desde 0 si es primera vez
  if (
    indicesPorCategoria.hasOwnProperty(categoria) &&
    indicesPorCategoria[categoria] < noticias.length
  ) {
    currentIndex = indicesPorCategoria[categoria];
  } else {
    currentIndex = 0;
    indicesPorCategoria[categoria] = 0;
  }

  if (!noticias || noticias.length === 0) {
    carouselTrack.innerHTML =
      '<p style="text-align: center; padding: 3rem; background: white; border-radius: 16px; color: #64748b; font-size: 1.1rem; box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);">No hay noticias disponibles en esta categoría en este momento.</p>';
    carouselDots.innerHTML = "";
    return;
  }

  // Limpiar contenido
  carouselTrack.innerHTML = "";
  carouselDots.innerHTML = "";

  // Crear slides y dots
  noticias.forEach((noticia, index) => {
    const imagen = noticia.urlToImage
      ? `<img src="${noticia.urlToImage}" alt="${
          noticia.title || "Imagen de noticia"
        }" onerror="this.style.display='none'">`
      : "";

    const slide = document.createElement("div");
    slide.className = "carousel-slide";
    if (index === currentIndex) slide.classList.add("active");

    slide.innerHTML = `
      <article class="noticia">
        ${imagen}
        <div class="noticia-content">
          <div class="category-badge">${
            categoryNames[categoria] || categoria
          }</div>
          <h2>${noticia.title || "Sin título"}</h2>
          <p>${noticia.description || "Sin descripción disponible"}</p>
          ${
            noticia.author ? `<p class="author">Por: ${noticia.author}</p>` : ""
          }
          <a href="${noticia.url}" target="_blank" rel="noopener noreferrer">
            Leer noticia completa
          </a>
        </div>
      </article>
    `;

    carouselTrack.appendChild(slide);

    // Crear dot indicador
    const dot = document.createElement("button");
    dot.className = "carousel-dot";
    if (index === currentIndex) dot.classList.add("active");
    dot.setAttribute("aria-label", `Ir a noticia ${index + 1}`);
    dot.addEventListener("click", () => goToSlide(index));
    carouselDots.appendChild(dot);
  });

  // Inicializar carrusel
  updateCarousel();
  resetAutoplay();
};

// Función para actualizar el carrusel
const updateCarousel = () => {
  const slides = document.querySelectorAll(".carousel-slide");
  const dots = document.querySelectorAll(".carousel-dot");

  slides.forEach((slide, index) => {
    slide.classList.toggle("active", index === currentIndex);
  });

  dots.forEach((dot, index) => {
    dot.classList.toggle("active", index === currentIndex);
  });

  // Mover el track
  const carouselTrack = document.getElementById("carouselTrack");
  if (carouselTrack) {
    carouselTrack.style.transform = `translateX(-${currentIndex * 100}%)`;
  }
};

// Función para guardar el índice actual de la categoría
const guardarIndiceActual = () => {
  if (categoriaActual) {
    indicesPorCategoria[categoriaActual] = currentIndex;
  }
};

// Función para ir a un slide específico
const goToSlide = (index) => {
  if (index < 0 || index >= noticias.length) return;
  currentIndex = index;
  guardarIndiceActual();
  updateCarousel();
  resetAutoplay();
};

// Función para siguiente slide
const nextSlide = () => {
  currentIndex = (currentIndex + 1) % noticias.length;
  guardarIndiceActual();
  updateCarousel();
  resetAutoplay();
};

// Función para slide anterior
const prevSlide = () => {
  currentIndex = (currentIndex - 1 + noticias.length) % noticias.length;
  guardarIndiceActual();
  updateCarousel();
  resetAutoplay();
};

// Autoplay del carrusel
const startAutoplay = () => {
  autoplayInterval = setInterval(() => {
    nextSlide();
  }, 5000); // Cambia cada 5 segundos
};

const resetAutoplay = () => {
  clearInterval(autoplayInterval);
  startAutoplay();
};

// Variables para el scroll del header
let lastScrollTop = 0;
let scrollThreshold = 100; // Píxeles de scroll antes de ocultar el header

// Función para manejar el scroll y ocultar/mostrar el header
const handleScroll = () => {
  const header = document.querySelector(".header");
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

  // Si scrolleamos más del threshold y hacia abajo, ocultar header
  if (scrollTop > scrollThreshold && scrollTop > lastScrollTop) {
    // Scroll hacia abajo
    header?.classList.add("hidden");
  } else if (scrollTop < lastScrollTop) {
    // Scroll hacia arriba
    header?.classList.remove("hidden");
  }

  // Si estamos en la parte superior, asegurarse de que el header esté visible
  if (scrollTop <= scrollThreshold) {
    header?.classList.remove("hidden");
  }

  lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
};

// Event listeners para los botones
document.addEventListener("DOMContentLoaded", () => {
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");

  if (prevBtn) {
    prevBtn.addEventListener("click", prevSlide);
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", nextSlide);
  }

  // Event listeners para categorías
  const categoryButtons = document.querySelectorAll(".category-btn");
  categoryButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const categoria = btn.getAttribute("data-category");

      // Remover active de todos los botones
      categoryButtons.forEach((b) => b.classList.remove("active"));

      // Agregar active al botón clickeado
      btn.classList.add("active");

      // Cargar noticias de la categoría seleccionada
      mostrarNoticias(categoria);
    });
  });

  // Pausar autoplay al hacer hover
  const carouselWrapper = document.querySelector(".carousel-wrapper");
  if (carouselWrapper) {
    carouselWrapper.addEventListener("mouseenter", () => {
      clearInterval(autoplayInterval);
    });

    carouselWrapper.addEventListener("mouseleave", () => {
      startAutoplay();
    });
  }

  // Navegación con teclado
  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") prevSlide();
    if (e.key === "ArrowRight") nextSlide();
  });

  // Event listener para el scroll
  window.addEventListener("scroll", handleScroll, { passive: true });
});

// 3️⃣ Ejecuto la función con categoría por defecto
mostrarNoticias("general");
