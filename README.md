# Portafolio Isak, versión 22

## Recuperar el proyecto

Descomprime ambos ZIP en el mismo lugar. Los dos crean la carpeta `isak-portfolio`: combina las carpetas. No hay archivos duplicados. La primera parte trae el código, todas las fotos y un video; la segunda agrega los otros dos videos en `dist/media/`.

Desde la carpeta `isak-portfolio`, ejecuta `python -m http.server 8000 --directory dist` (en Windows también puedes usar `py` en vez de `python`). Abre http://localhost:8000/. No necesitas cuenta, claves ni conexión externa para ver las imágenes y los videos.

## Editar y publicar

- `build.py`: contenido y generación de HTML y variantes de fotos.
- `dist/carlos.css` y `dist/carlos.js`: diseño y comportamiento.
- `dist/media/`: fotos, portadas y los tres videos usados en la web. No incluye los originales del Drive.
- Para regenerar desde la raíz: `pip install -r requirements.txt`, luego `python build.py`.
- Para publicar en un servicio de hosting estático, usa `dist` como carpeta de salida. Si subes el proyecto a GitHub, incluye el código y la carpeta `dist` en el mismo repositorio.
