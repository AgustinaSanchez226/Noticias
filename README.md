# Noticias - Aplicación de Noticias con Carrusel

Aplicación web para mostrar noticias de diferentes categorías en un carrusel interactivo.

## 🚀 Despliegue en Vercel

### Pasos para desplegar:

1. **Sube tu proyecto a GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin TU_REPOSITORIO_GITHUB
   git push -u origin main
   ```

2. **Conecta con Vercel**
   - Ve a [vercel.com](https://vercel.com)
   - Importa tu repositorio de GitHub
   - Vercel detectará automáticamente la configuración

3. **Configuración de variables de entorno (Opcional)**
   - En el dashboard de Vercel, ve a Settings > Environment Variables
   - Agrega: `NEWS_API_KEY` = tu clave de API de NewsAPI
   - Si no la agregas, se usará la clave por defecto

### 📝 Notas importantes:

- La aplicación usa una API route (`/api/news.js`) como proxy para evitar problemas de CORS
- Si la API route no funciona, hay un fallback automático que usa un proxy público
- La aplicación intentará primero la API route, y si falla, usará automáticamente el proxy público
- No necesitas hacer nada adicional, la aplicación maneja esto automáticamente

## 🛠️ Desarrollo local

Para desarrollo local, puedes usar:
- Un servidor local simple (ej: `python -m http.server` o `npx serve`)
- O configurar Vercel CLI para desarrollo local

## 📦 Estructura del proyecto

```
├── api/
│   └── news.js          # API route para Vercel (proxy)
├── index.html
├── script.js
├── style.css
├── vercel.json          # Configuración de Vercel
└── README.md
```

