# Universal Voice Reader 404 · Audiobook Studio v6.4

Aplicación web premium, estática y lista para GitHub Pages para leer documentos con voz, extraer texto, buscar, resumir, preguntar al documento, hacer OCR y crear audiolibros WAV por partes.

La v6.4 mantiene skins e historial reabrible, arranca con skin Oro editorial, fuerza el aviso legal al entrar en cada sesión y mejora la lectura por voz con detección de fallos, watchdog de arranque y cambio automático de voz si Microsoft Laura u otra voz del sistema no responde.

## Enfoque de privacidad

- Procesamiento client-side: el archivo se procesa en el navegador.
- Sin backend propio.
- Sin subida de documentos a un servidor de la app.
- Sin biblioteca pública de audiolibros.
- Sin enlaces compartidos de audios generados.
- Botón **Borrar sesión** para eliminar historial, texto extraído guardado localmente, marcadores, ajustes, skin, endpoint IA y consentimiento local.

> Las librerías se cargan desde CDN. Para una versión de privacidad máxima, descarga esas librerías y sírvelas desde el mismo repositorio.

## Formatos soportados

- PDF
- DOCX / Word
- TXT
- Markdown
- EPUB
- HTML / HTM
- RTF básico
- CSV
- JSON
- XML
- LOG
- MOBI experimental

> MOBI no es un formato cómodo para una web estática. Si un MOBI no se extrae bien, conviértelo a EPUB con Calibre.

## Mejoras v6.4

- Selector de skins: Oro editorial, 404 Nocturno, Criterio Omega, Lectura limpia, Papel antiguo, Abisal y Carpenter 1987.
- La skin elegida queda guardada en localStorage.
- Historial útil: permite reabrir texto extraído guardado localmente sin volver a subir el archivo, cuando el tamaño lo permite.
- Botón para vaciar historial.
- Avisos claros: la vista visual de un PDF requiere volver a subir el archivo original; el historial recupera texto.
- CSP añadida para endurecer la publicación estática sin romper CDN, OCR, PDF.js, TTS ni endpoint local/Ollama.
- Manifest y Service Worker subidos a v6.3, con estrategia network-first para evitar que GitHub Pages sirva una versión antigua desde caché.


### Corrección v6.4: legal y voces

- El aviso legal aparece al entrar en cada sesión del navegador.
- Se usa una nueva clave de consentimiento legal para que la actualización vuelva a mostrar el aviso aunque existiera aceptación de versiones anteriores.
- El selector de voz ya no depende de una voz concreta. Si Microsoft Laura aparece pero falla, no arranca o queda muda al inicio, queda marcada como fallida en esa sesión y la app cambia automáticamente a otra voz española/local disponible.
- El botón **Actualizar** limpia voces fallidas de la sesión y vuelve a consultar las voces reales del navegador.

## Mejoras v6

- Página `legal.html` con términos de uso, privacidad, copyright, IA externa y reporte de infracción.
- Modal inicial de uso responsable.
- Checkbox obligatorio antes de preparar, previsualizar o descargar audiolibros.
- Mensaje visible de procesamiento local.
- Botón **Legal** en la cabecera.
- Botón **Borrar sesión** ampliado: elimina también ajustes, endpoint IA y aceptación legal local.
- Manifest y Service Worker actualizados a v6.4.

## Mejoras v5 mantenidas

- Interfaz premium.
- Drag & drop global.
- Navegación avanzada de páginas:
  - Primera página.
  - Retroceder 10.
  - Página anterior.
  - Campo de página.
  - Barra deslizante.
  - Página siguiente.
  - Avanzar 10.
  - Última página.
- Pestaña Audiolibro visible y accesible.
- Controles flotantes de voz siempre disponibles mientras lee.
- Pausar, reanudar y detener reforzados contra bloqueos habituales de Web Speech API.
- Atajos de teclado:
  - Flecha izquierda: página anterior.
  - Flecha derecha: página siguiente.
  - Inicio: primera página.
  - Fin: última página.
  - Espacio: pausar/reanudar lectura.
  - Escape: detener lectura.

## Funciones principales

- Subida por botón o arrastrar/soltar.
- Extracción de texto con PDF.js, Mammoth.js y JSZip.
- OCR de PDF escaneado con Tesseract.js.
- Lectura en voz alta con las voces del navegador/sistema.
- Selector de voz, velocidad, tono y volumen.
- Leer documento completo, página actual, selección, resumen o respuesta.
- Resumen extractivo local.
- Preguntas locales al documento.
- IA opcional mediante endpoint compatible con Ollama o proxy propio.
- Audiolibro descargable en WAV por partes.
- ZIP con todas las partes del audiolibro.
- Exportar TXT y Markdown.
- Historial local reabrible, con límite de tamaño, y marcadores.
- PWA instalable.

## Sobre las voces

La lectura normal usa `window.speechSynthesis`, por lo que las voces dependen del navegador y del sistema operativo. En Windows con Edge o Chrome suelen aparecer varias voces si están instaladas.

La exportación de audiolibro usa un motor TTS web exportable para generar WAV. No es la misma voz exacta que la del navegador, porque Web Speech API no permite exportar audio directamente de forma fiable.

## Cómo usar

1. Abre `index.html` en un servidor local o en GitHub Pages.
2. Acepta el aviso inicial de uso responsable.
3. Sube o arrastra un documento.
4. Usa la barra de páginas para moverte rápido.
5. Pulsa `Leer documento`, `Página` o `Selección`.
6. Mientras lee, usa la barra flotante inferior para pausar, reanudar o detener.
7. En la pestaña `Audiolibro`, marca la declaración de derechos.
8. Prepara partes y descarga WAV o ZIP.

## Cómo publicar en GitHub Pages

1. Crea un repositorio.
2. Sube estos archivos:
   - `index.html`
   - `legal.html`
   - `styles.css`
   - `app.js`
   - `manifest.json`
   - `icon.svg`
   - `sw.js`
   - `README.md`
   - `.nojekyll`
3. En GitHub: `Settings` → `Pages`.
4. Selecciona rama `main` y carpeta raíz.
5. Abre la URL publicada.

## Seguridad

Los scripts externos se cargan desde versiones fijas de jsDelivr y con CSP restrictiva. En esta entrega se evita usar hashes SRI no verificados para no bloquear la app en GitHub Pages por un hash incorrecto. Para producción comercial máxima, descarga las librerías al repositorio o genera SRI real con el archivo exacto publicado.

No introduzcas claves privadas de Claude, Gemini, OpenAI, ElevenLabs, Google, Azure u otros servicios directamente en una web estática. Para IA real externa usa un backend/proxy seguro.

## Limitaciones reales

- OCR puede ser lento en PDFs grandes.
- MOBI es experimental.
- MP3 no está incluido; la exportación estable es WAV.
- Los textos legales incluidos son una base práctica, no sustituyen una revisión legal profesional si vas a monetizar la herramienta.
- Para producción comercial real conviene añadir tests E2E con Playwright y probar en móviles físicos.
