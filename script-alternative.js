// ALTERNATIVA: Script usando API que funciona desde el navegador
// Si la API route de Vercel no funciona, puedes usar este script

// Opción 1: Usando GNews API (requiere registro gratuito en gnews.io)
// Reemplaza 'TU_API_KEY' con tu clave de GNews
const traerNoticiasGNews = async (categoria = "general") => {
  const apiKey = "TU_API_KEY_GNEWS"; // Obtén una en https://gnews.io/
  
  // Mapeo de categorías a términos de búsqueda
  const categoryMap = {
    general: "news",
    technology: "technology",
    business: "business",
    sports: "sports",
    health: "health",
    science: "science",
    entertainment: "entertainment"
  };
  
  const searchTerm = categoryMap[categoria] || "news";
  const url = `https://gnews.io/api/v4/top-headlines?category=${searchTerm}&lang=en&country=us&apikey=${apiKey}`;

  try {
    const respuesta = await fetch(url);
    const datos = await respuesta.json();

    if (!respuesta.ok || datos.errors) {
      throw new Error(datos.errors?.[0] || "Error al obtener noticias");
    }

    // Convertir formato de GNews al formato esperado
    return datos.articles?.map(article => ({
      title: article.title,
      description: article.description,
      url: article.url,
      urlToImage: article.image,
      author: article.source?.name,
      publishedAt: article.publishedAt
    })) || [];
  } catch (error) {
    console.log("Error al obtener noticias:", error);
    return [];
  }
};

// Opción 2: Usando API pública sin CORS (mediante proxy público)
const traerNoticiasConProxy = async (categoria = "general") => {
  const apiKey = "d7ed621838da49d28706dc44ea4e2e63";
  // Usar un proxy público para evitar CORS
  const proxyUrl = "https://api.allorigins.win/raw?url=";
  const newsApiUrl = `https://newsapi.org/v2/top-headlines?country=us&category=${categoria}&apiKey=${apiKey}`;
  const url = `${proxyUrl}${encodeURIComponent(newsApiUrl)}`;

  try {
    const respuesta = await fetch(url);
    
    if (!respuesta.ok) {
      throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    const datos = await respuesta.json();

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

// Exportar la función que quieras usar
// Descomenta la que prefieras:

// export default traerNoticiasGNews;  // Si usas GNews
// export default traerNoticiasConProxy;  // Si usas proxy público

