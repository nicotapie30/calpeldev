import type { ImageMetadata } from 'astro';
import estudioJuridico from '../assets/projects/estudio-juridico.png';
import estudioContable from '../assets/projects/estudio-contable.png';
import gimnasio from '../assets/projects/gimnasio.png';
import almaCafe from '../assets/projects/alma-cafe.png';
import espacioSereno from '../assets/projects/espacio-sereno.png';
import geoArgentina from '../assets/projects/geo-argentina.png';
import gallegoInicio from '../assets/projects/gallego-cazaux/inicio.webp';
import gallegoPropiedades from '../assets/projects/gallego-cazaux/propiedades.webp';
import gallegoFicha from '../assets/projects/gallego-cazaux/ficha.webp';
import gallegoPanel from '../assets/projects/gallego-cazaux/panel-muestra.webp';
import gallegoCelular from '../assets/projects/gallego-cazaux/celular.webp';
import gallegoCelularListado from '../assets/projects/gallego-cazaux/celular-listado.webp';
import lenaInicio from '../assets/projects/lena/inicio.webp';
import lenaCapas from '../assets/projects/lena/capas.webp';
import lenaCaja from '../assets/projects/lena/caja.webp';
import lenaSello from '../assets/projects/lena/sello.webp';
import lenaCelular from '../assets/projects/lena/celular.webp';
import lenaCelularCapas from '../assets/projects/lena/celular-capas.webp';
import tacitoInicio from '../assets/projects/tacito/inicio.webp';
import tacitoDespiece from '../assets/projects/tacito/despiece.webp';
import tacitoDatos from '../assets/projects/tacito/datos.webp';
import tacitoColores from '../assets/projects/tacito/colores.webp';
import tacitoCelular from '../assets/projects/tacito/celular.webp';
import tacitoCelularDespiece from '../assets/projects/tacito/celular-despiece.webp';
import isolinaInicio from '../assets/projects/isolina/inicio.webp';
import isolinaColeccion from '../assets/projects/isolina/coleccion.webp';
import isolinaManifiesto from '../assets/projects/isolina/manifiesto.webp';
import isolinaFicha from '../assets/projects/isolina/ficha.webp';
import isolinaCelular from '../assets/projects/isolina/celular.webp';
import isolinaCelularColeccion from '../assets/projects/isolina/celular-coleccion.webp';

/** Captura del detalle. `alt` dice qué parte del sitio muestra. */
export type Shot = {
  src: ImageMetadata;
  alt: string;
  /** Texto visible sobre la imagen. Obligatorio si no es una captura real del sitio. */
  caption?: string;
  /** Qué borde conservar cuando la pieza recorta la captura. */
  keep?: 'top' | 'bottom';
};

type BaseProject = {
  name: string;
  /** Arranca diciendo qué es: "Cliente", "Demo", "Proyecto propio" o "Marca ficticia". */
  type: string;
  link: string;
};

/** Proyecto de la vidriera, con detalle propio en `/?proyecto=<slug>`. */
export type FeaturedProject = BaseProject & {
  slug: string;
  summary: string;
  stack: string[];
  /** Fondo de la vidriera. Oscuro: el texto va en claro y tiene que cumplir AA. */
  color: string;
  /** Video mudo en bucle, en `public/projects/`. Si falta o falla, queda `hero`. */
  video?: string;
  detail: {
    solved: string;
    highlights: { title: string; text: string }[];
    /** Capturas de 1440×900 (2x) y, en `phones`, de 360×740 (3x). */
    hero: Shot;
    phones: [Shot, Shot];
    main: Shot;
    pair: [Shot, Shot];
  };
};

export type ListedProject = BaseProject & { image: ImageMetadata };

export const featuredProjects: FeaturedProject[] = [
  {
    slug: 'gallego-cazaux',
    name: 'Gallego Cazaux',
    type: 'Cliente · Sitio institucional + CMS',
    link: 'https://gallegocazaux.com/',
    summary:
      'La inmobiliaria carga, edita y publica sus propiedades desde un panel propio, sin depender de nadie.',
    stack: ['Next.js', 'Sanity', 'Tailwind', 'Vercel'],
    color: '#0b1c5c',
    detail: {
      solved:
        'Una inmobiliaria necesita que lo que se ve en la web sea lo que hoy está disponible. Cada propiedad se carga una vez en el panel y aparece en el listado, en su ficha y en la página de su ciudad.',
      highlights: [
        { title: 'Panel propio', text: 'Cargar, editar y publicar sin tocar código ni pedirle nada a nadie.' },
        { title: 'Búsqueda con filtros', text: 'Por operación, tipo, precio y dormitorios.' },
        { title: 'Una página por ciudad y por tipo', text: 'Para que Google muestre la que el comprador busca.' },
      ],
      hero: { src: gallegoInicio, alt: 'Portada de Gallego Cazaux con el buscador de propiedades' },
      phones: [
        { src: gallegoCelular, alt: 'Portada de Gallego Cazaux en celular' },
        { src: gallegoCelularListado, alt: 'Propiedades destacadas en celular' },
      ],
      main: {
        src: gallegoPanel,
        alt: 'Panel de Sanity con una lista de propiedades y el formulario para editar una',
        caption: 'Sanity Studio (imagen de muestra, con datos inventados)',
      },
      pair: [
        { src: gallegoPropiedades, alt: 'Listado de propiedades con filtros por operación, tipo y precio' },
        { src: gallegoFicha, alt: 'Ficha de una propiedad con galería, precio y consulta por WhatsApp' },
      ],
    },
  },
  {
    slug: 'lena',
    name: 'Leña',
    type: 'Marca ficticia · Web gastronómica',
    link: 'https://lena-pizzeria.vercel.app/',
    summary: 'Elegís una de siete pizzas y, al scrollear, se separa en capas y termina en su caja.',
    stack: ['Next.js', 'Tailwind', 'GSAP', 'Blender'],
    color: '#6b2614',
    video: '/projects/lena.mp4',
    detail: {
      solved:
        'Una pizzería vende por los ojos. Acá la pizza es la protagonista: se abre en capas, muestra de qué está hecha y llega a la caja, con el pedido por WhatsApp siempre a mano.',
      highlights: [
        { title: 'Siete pizzas, un recorrido', text: 'La que elegís en la portada es la que se arma al bajar.' },
        { title: 'Pedido en un toque', text: 'Cada plato de la carta abre WhatsApp con el mensaje escrito.' },
        { title: 'Liviana en el celular', text: '97 de rendimiento en Lighthouse mobile (diciembre de 2026).' },
      ],
      hero: { src: lenaInicio, alt: 'Portada de Leña con la pizza Margherita y sus ingredientes flotando' },
      phones: [
        { src: lenaCelular, alt: 'Portada de Leña en celular' },
        { src: lenaCelularCapas, alt: 'La pizza separada en capas, en celular' },
      ],
      main: { src: lenaCaja, alt: 'La pizza ya armada dentro de su caja abierta' },
      pair: [
        { src: lenaCapas, alt: 'Las cuatro capas de la Margherita, cada una con su nombre' },
        { src: lenaSello, alt: 'La caja cerrada con el sello de Leña y el botón para pedir' },
      ],
    },
  },
  {
    slug: 'tacito',
    name: 'TÁCITO T-1',
    type: 'Marca ficticia · Lanzamiento de producto en 3D',
    link: 'https://studio-auriculares.nicotapie.workers.dev/',
    summary: 'Un auricular modelado desde cero que se desarma pieza por pieza con el scroll.',
    stack: ['Astro', 'Three.js', 'GSAP', 'Blender'],
    color: '#4a453b',
    video: '/projects/tacito.mp4',
    detail: {
      solved:
        'Mostrar un producto que todavía no se puede tocar. El auricular se desarma a medida que bajás, y cada pieza explica para qué está.',
      highlights: [
        { title: 'Modelo propio', text: 'Hecho desde cero en Blender, pieza por pieza.' },
        { title: '3D en el navegador', text: 'Con imágenes de respaldo para los equipos que no lo soportan.' },
        { title: 'Rápida igual', text: '93 de rendimiento en celular y 100 en compu (PageSpeed, diciembre de 2026).' },
      ],
      hero: { src: tacitoInicio, alt: 'Portada de TÁCITO T-1 con el auricular sobre el título "El silencio, bien construido"' },
      phones: [
        { src: tacitoCelular, alt: 'Portada de TÁCITO T-1 en celular' },
        { src: tacitoCelularDespiece, alt: 'El auricular desarmado, en celular' },
      ],
      main: { src: tacitoDespiece, alt: 'El auricular separado en piezas junto al texto "Aluminio, acero y vidrio"' },
      pair: [
        { src: tacitoDatos, alt: 'Ficha técnica con peso, conexión, códecs y carga' },
        { src: tacitoColores, alt: 'Selector de los tres colores: grafito, hueso y oliva', keep: 'bottom' },
      ],
    },
  },
  {
    slug: 'isolina',
    name: 'Isolina',
    type: 'Cliente · Sitio editorial con colección',
    link: 'https://isolina.pages.dev/',
    summary: 'La colección de un atelier de Santa Rosa, con ficha por pieza y consulta por WhatsApp.',
    stack: ['Astro', 'Tailwind', 'Cloudflare Pages'],
    color: '#6d1420',
    detail: {
      solved:
        'La ropa a medida se elige mirando y conversando. El sitio muestra cada pieza en grande, cuenta cómo se hace y lleva la consulta directo a WhatsApp.',
      highlights: [
        { title: 'Ocho piezas con su ficha', text: 'Cada una tiene su página, lista para compartir.' },
        { title: 'El proceso, explicado', text: 'Cómo se trabaja una prenda a medida, desde la primera charla.' },
        { title: 'Consulta directa', text: 'WhatsApp a mano en todo el recorrido.' },
      ],
      hero: { src: isolinaInicio, alt: 'Portada de Isolina con un vestido rojo' },
      phones: [
        { src: isolinaCelular, alt: 'Portada de Isolina en celular' },
        { src: isolinaCelularColeccion, alt: 'La colección en celular' },
      ],
      main: { src: isolinaColeccion, alt: 'Dos vestidos de la colección en tamaño grande' },
      pair: [
        { src: isolinaFicha, alt: 'Ficha de una pieza de la colección' },
        { src: isolinaManifiesto, alt: 'Texto de presentación: "Coser despacio es una forma de decir algo"' },
      ],
    },
  },
];

export const listedProjects: ListedProject[] = [
  {
    name: 'Gimnasio Oxígeno',
    type: 'Demo · Sitio comercial con clases y horarios',
    link: 'https://demo-gym-oxigeno.vercel.app/',
    image: gimnasio,
  },
  {
    name: 'Estudio Jurídico',
    type: 'Demo · Landing institucional premium',
    link: 'https://demo-estudio-juridico.vercel.app/',
    image: estudioJuridico,
  },
  {
    name: 'Estudio Contable',
    type: 'Demo · Landing profesional + bento de métricas',
    link: 'https://estudio-contable-xi.vercel.app/',
    image: estudioContable,
  },
  {
    name: 'Alma Café',
    type: 'Demo · Sitio gastronómico + reservas',
    link: 'https://demo-cafeteria-web.vercel.app/',
    image: almaCafe,
  },
  {
    name: 'Espacio Sereno',
    type: 'Demo · Landing bienestar + agenda de clases',
    link: 'https://yoga-website-design.vercel.app/',
    image: espacioSereno,
  },
  {
    name: 'Geo Argentina API',
    type: 'Proyecto propio · API REST pública',
    link: 'https://geo-argentina-api.vercel.app/',
    image: geoArgentina,
  },
];
