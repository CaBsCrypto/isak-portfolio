# Portafolio Isak

Sitio fotográfico y audiovisual de Isak, versión 22. El repositorio incluye el código, las fotos y los tres videos usados en la web. No requiere ChatGPT, Drive ni claves.

## Clonar y ver

```sh
git clone https://github.com/CaBsCrypto/isak-portfolio.git
cd isak-portfolio
python -m http.server 8000 --directory dist
```

Abre http://localhost:8000/. En Windows también puedes usar `py` en vez de `python`.

## Editar y publicar

- `build.py`: contenido y generación de HTML y variantes de fotos. Para regenerar, ejecuta `pip install -r requirements.txt` y después `python build.py`.
- `dist/carlos.css` y `dist/carlos.js`: diseño y navegación.
- `dist/media/`: medios listos para la web; no incluye originales del Drive.
- `tests/`: pruebas de navegación, fotos y video.
- Hosting estático: publica `dist` sin comando de build. Primero comprueba la URL temporal y coordina el cambio de DNS con quien administra `isak.cl`.
