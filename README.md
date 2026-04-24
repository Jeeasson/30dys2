# H30 — Calculadora Camuflaje + Habit Tracker

PWA minimalista que funciona como calculadora iOS funcional y, al introducir un PIN secreto, desbloquea un tracker de hábitos de 30 días.

![Estado](https://img.shields.io/badge/estado-estable-success)
![Versión](https://img.shields.io/badge/versi%C3%B3n-4.0-blue)

## ✨ Características

- **Calculadora completa** con soporte para teclado físico, efectos ripple y responsive design.
- **Habit Tracker** con vista de registro diario, estadísticas y categorías.
- **Timer integrado** para hábitos con duración (doble tap en celda del día actual).
- **Diseño oscuro** con glassmorphism, animaciones suaves y adaptación a safe-areas.
- **100% Offline** gracias al Service Worker.
- **Exportación JSON** de todos tus datos.

## 🚀 Despliegue en GitHub Pages

1. Haz fork o sube esta carpeta a un repositorio.
2. Ve a **Settings → Pages**.
3. Selecciona la rama principal y la carpeta `/ (root)`.
4. Tu app estará disponible en `https://<usuario>.github.io/h30-pwa/`.

> El workflow de GitHub Actions incluido automatiza el despliegue en cada push.

## 📁 Estructura

```
h30-pwa/
├── index.html          # Entry point
├── manifest.json       # PWA manifest
├── sw.js               # Service Worker (cache)
├── css/
│   └── styles.css      # Estilos completos
├── js/
│   ├── calc.js         # Lógica de calculadora
│   └── app.js          # Lógica del habit tracker
├── .github/
│   └── workflows/
│       └── static.yml  # CI/CD para GitHub Pages
└── README.md
```

## 🔐 Acceso

Usa la calculadora normalmente. Para acceder al tracker, introduce cualquiera de los PINs válidos y pulsa `=`.

## 📱 Instalación

En iOS/Safari: **Compartir → Añadir a pantalla de inicio**.
En Android/Chrome: **Menú → Añadir a pantalla de inicio**.

## 🛠 Tecnologías

- HTML5, CSS3 (variables, grid, flexbox, backdrop-filter)
- Vanilla JavaScript (ES6+)
- LocalStorage para persistencia
- Web Audio API para notificaciones sonoras

---

Desarrollado con fines de productividad personal.
