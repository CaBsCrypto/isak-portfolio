from pathlib import Path
from base64 import b64encode
from io import BytesIO
from html import escape as e
from PIL import Image
from urllib.parse import quote
photos=[
 ('Marcas','Marea azul','marea-azul','Vestido azul estampado sobre una roca frente al mar','portrait'),
 ('Marcas','Perfil en la costa','perfil-costa','Retrato de perfil con un pendiente de color y el mar al fondo','portrait'),
 ('Marcas','Amarillo en la orilla','vestido-amarillo','Vestido amarillo entre las olas y las rocas','portrait'),
 ('Marcas','Tela al viento','tela-burdeos','Vestido burdeos frente al mar en un día nublado','portrait'),
 ('Retratos','Luz lateral','blanco-y-negro','Retrato de estudio en blanco y negro con luz lateral','portrait'),
 ('Retratos','Silla naranja','silla-naranja','Retrato de cuerpo entero en una silla naranja con luz de estudio','wide'),
 ('Retratos','Bajo la visera','visera','Retrato en blanco y negro con las manos apoyadas sobre una gorra','wide'),
 ('Retratos','Sobre blanco','retrato-luz','Retrato de estudio con traje oscuro y fondo blanco','wide'),
 ('Gastronomía','Junto a la ventana','mesa-ventana','Pizza sobre una tabla de madera iluminada por la ventana','wide'),
 ('Gastronomía','En cocina','en-cocina','Manos preparando una pizza en una fotografía en blanco y negro','portrait'),
 ('Gastronomía','Sobre madera','sobre-madera','Vista cenital de una pizza sobre una mesa de madera','wide'),
 ('Eventos','Entre las filas','evento-uno','Asistentes trabajando con sus computadores en un auditorio','wide'),
 ('Eventos','Sala abierta','evento-dos','Vista general de un auditorio durante un encuentro','wide'),
]
sections=[('retratos','Retratos'),('gastronomia','Gastronomía'),('marcas','Marcas'),('eventos','Eventos')]
media=Path('dist/media')

def make_variant(source, name, max_width, quality):
    """Derive a display asset while keeping the original for older links."""
    destination=media/name
    with Image.open(media/source) as image:
        image.thumbnail((max_width, image.height), Image.Resampling.LANCZOS)
        image.save(destination, format='WEBP', quality=quality, method=6)
        return image.width

photos_by_section={label:[] for _,label in sections}
for i,(chapter,title,slug,alt,shape) in enumerate(photos,1):
    src=f'/media/{slug}-760.webp'; large=f'/media/{slug}-1440.webp'
    with Image.open('dist'+src) as low, Image.open('dist'+large) as high:
        sw,sh=low.size; lw=high.width
    load='fetchpriority="high"' if slug=='blanco-y-negro' else ('decoding="async"' if chapter=='Retratos' else 'decoding="async" loading="lazy"')
    candidates=[f'{src} {sw}w', f'{large} {lw}w']
    if sw>480:
        phone=f'{slug}-480.webp'
        width=make_variant(f'{slug}-760.webp',phone,480,79)
        candidates.insert(0,f'/media/{phone} {width}w')
    srcset=', '.join(candidates)
    # Match the two card shapes to the CSS size on phones, rather than
    # overestimating every image from viewport width alone.
    phone_height='clamp(160px,min(66svh,calc(100svh - 232px)),540px)'
    phone_size=(f'min(88vw,calc({phone_height} * 1.5))' if shape=='wide'
                else f'min(84vw,calc({phone_height} * .667))')
    sizes=f'(max-width: 700px) {phone_size}, '+('550px' if shape=='wide' else '260px')
    if chapter=='Marcas':
        sizes=('(min-width: 960px) and (hover: hover) and (pointer: fine) min(506px, calc((100vw - 120px) / 2)), (max-width: 600px) min(300px, calc(100vw - 32px)), (max-width: 900px) min(196px, calc((100vw - 84px) * .31818)), min(336px, calc((100vw - 144px) * .31818))'
               if slug=='marea-azul' else '(min-width: 960px) and (hover: hover) and (pointer: fine) min(506px, calc((100vw - 120px) / 2)), (max-width: 600px) calc((100vw - 52px) / 3), (max-width: 900px) min(140px, calc((100vw - 84px) / 4.4)), min(240px, calc((100vw - 144px) / 4.4))')
    photos_by_section[chapter].append(f'''<figure class="postal {shape}" id="foto-{i}">
<a class="photo" href="{large}" data-title="{e(title,quote=True)}" aria-label="Ampliar: {e(title)}"><img width="{sw}" height="{sh}" src="{src}" srcset="{srcset}" sizes="{sizes}" {load} alt="{e(alt)}"></a></figure>''')
videos=[
 ('bnb-universidad-de-chile','BNB en la Universidad de Chile',47,'wide'),
 ('road-to-sub0','Road to Sub0',38,'wide'),
 ('avalanche-udp','Avalanche en la UDP',31,'tall'),
]
for slug, *_ in videos:
    make_variant(f'{slug}.webp',f'{slug}-poster.webp',1100,73)

video_cards=''.join(f'''<li class="clip"><div class="clip-media {shape}">
<video controls muted playsinline preload="none" poster="/media/{slug}-poster.webp" aria-labelledby="{slug}-titulo">
<source src="/media/{slug}.mp4" type="video/mp4"><a href="/media/{slug}.mp4">Abrir el video</a></video></div>
<div class="clip-info"><span id="{slug}-titulo">{e(title)}</span><span class="time">0:{seconds:02}</span></div></li>'''
for slug,title,seconds,shape in videos)
def section(slug,label,first):
    story_class='story story-brands' if slug=='marcas' else 'story'
    gallery_class='brand-grid' if slug=='marcas' else 'rail photo-rail'
    tabstop='' if slug=='marcas' else ' tabindex="0"'
    return f'''<div class="{story_class}" id="{slug}"><section class="series" aria-labelledby="{slug}-titulo">
<header class="series-head">{'<span id="galeria"></span>' if first else ''}<h2 id="{slug}-titulo">{e(label)}</h2></header>
<div class="{gallery_class}" id="fila-{slug}"{tabstop} role="region" aria-label="{e(label)}">{''.join(photos_by_section[label])}</div>
</section></div>'''
def whatsapp(text):
    return e('https://wa.me/56966881103?text='+quote(text,safe=''),quote=True)
meet=whatsapp("Hola, Isak. Vi tu portafolio. Me gustaría agendar una reunión para conversar sobre un proyecto de fotografía o video. ¿Qué horarios te acomodan?")
contact=whatsapp("Hola, Isak. Vi tu portafolio y me gustaría cotizar un proyecto de fotografía o video. Te cuento qué necesito:")
nav=''.join(f'<a href="#{slug}">{e(label)}</a>' for slug,label in sections+[('video','Videos'),('sobre-mi','Sobre mí')])
rows='\n'.join(section(slug,name,i==0) for i,(slug,name) in enumerate(sections))
bio = ('Soy Carlos Araujo, publicista, fotógrafo y realizador audiovisual, radicado en Santiago de Chile.', 'Mi trabajo nace de la curiosidad por las personas, el movimiento, la estética y las distintas formas de contar historias a través de las imágenes.', 'Mi formación en publicidad me permite abordar cada proyecto desde una mirada tanto creativa como estratégica, entendiendo la fotografía y el lenguaje audiovisual como herramientas para comunicar, transmitir emociones y construir identidad.', 'Mi vínculo con la danza también ha influido en mi manera de observar, interpretar y capturar el mundo, desarrollando una sensibilidad especial por el movimiento, la expresión y la composición.', 'Actualmente, a través de ISAK, desarrollo proyectos visuales para personas, marcas y organizaciones, buscando un equilibrio entre la intención, la estética y la autenticidad.', 'Más que crear imágenes atractivas, me interesa crear imágenes con sentido.')
# Embed the approved portrait so it does not rely on a separate asset request.
with Image.open(Path('dist/media/isak-sobre-mi-960.webp')) as original:
    portrait = original.convert('L').resize((720, 900), Image.Resampling.LANCZOS)
    encoded = BytesIO()
    portrait.save(encoded, format='JPEG', quality=81, optimize=True, progressive=True)
    portrait_src = 'data:image/jpeg;base64,' + b64encode(encoded.getvalue()).decode('ascii')
bio_html = '\n'.join((
    f'<p class="about-lede">{e(bio[0])}</p>',
    '<div class="about-body">' + '\n'.join(f'<p>{e(line)}</p>' for line in bio[1:-1]) + '</div>',
    f'<p class="about-close">{e(bio[-1])}</p>',
))
Path('dist/index.html').write_text(f'''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#090909"><meta name="robots" content="noindex,nofollow"><meta name="description" content="Portafolio de Isak. Retratos, gastronomía, marcas, eventos y video."><title>Isak | Fotografía y video</title><link rel="stylesheet" href="/carlos.css?v=22-brands-pc"><script src="/carlos.js?v=22-brands-pc" defer></script></head>
<body><div class="page"><div id="inicio"></div><a class="skip" href="#retratos">Saltar a las fotos</a>
<header class="mast">
<div class="mast-main"><a class="brand" href="#inicio">Isak<span>.</span></a>
<nav class="contact-nav" aria-label="Contacto"><a href="#cotizar">Contacto</a><a href="https://www.instagram.com/isak.cl/" aria-label="Instagram: @isak.cl">Instagram</a><a class="pill" href="{meet}" aria-label="Agenda una reunión por WhatsApp">Agenda<span class="agenda-long"> una reunión</span></a></nav></div>
<nav class="categories" aria-label="Categorías">{nav}</nav>
</header>
<main>
<h1 class="visually-hidden">Portafolio de Isak: fotografía y video</h1>
{rows}
<div class="story" id="video"><section class="series video-series" aria-labelledby="video-titulo">
<header class="series-head"><h2 id="video-titulo">Videos</h2></header>
<ul id="clips" class="rail clips" tabindex="0" aria-label="Videos del portafolio">{video_cards}</ul>
</section></div>
<section class="about" id="sobre-mi" aria-labelledby="sobre-mi-titulo">
<div class="about-inner">
<figure class="about-portrait"><img src="{portrait_src}" width="720" height="900" alt="Retrato en blanco y negro de Carlos Araujo"></figure>
<div class="about-copy"><h2 id="sobre-mi-titulo">Sobre mí</h2>
{bio_html}
</div>
</div>
</section>
<div class="end-panel"><section class="contact" id="cotizar" aria-labelledby="contacto-titulo">
<div class="contact-copy"><h2 id="contacto-titulo">Cotizaciones</h2><p>Cuéntame qué tienes en mente.</p></div><a class="pill" href="{contact}">Cotiza por WhatsApp</a>
</section>
<footer><span>Isak / Fotografía y video</span><a href="#inicio">Volver arriba</a></footer></div>
</main>
</div>
<dialog aria-labelledby="zoom-title" id="zoom"><div class="zoom-head"><h2 id="zoom-title"></h2><form method="dialog"><button autofocus>Cerrar</button></form></div><img alt=""></dialog>
</body></html>''',encoding='utf-8')
