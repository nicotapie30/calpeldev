/** Vidriera de proyectos, detalle en `?proyecto=<slug>` y vista previa de la lista. */

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = matchMedia('(min-width: 1024px) and (pointer: fine)');
const PARAM = 'proyecto';

const section = document.querySelector<HTMLElement>('#portfolio');
const stage = section?.querySelector<HTMLElement>('[data-showcase]');
if (section && stage) {
  const videos = setupVideos();
  const showcase = setupShowcase(stage, videos);
  setupDetails(showcase, videos);
  const list = section.querySelector<HTMLElement>('[data-project-list]');
  if (list) setupPreview(list);
}

type Videos = ReturnType<typeof setupVideos>;
type Showcase = ReturnType<typeof setupShowcase>;

/** Videos mudos en bucle: se piden al reproducirlos y, si fallan, queda la imagen. */
function setupVideos() {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-pause]'));
  let paused = false;
  let current: HTMLVideoElement | null = null;

  const buttonFor = (video: HTMLVideoElement) =>
    (video.closest('[data-hero]') ?? video.closest('[data-showcase]'))?.querySelector<HTMLButtonElement>('[data-pause]');

  const sync = () => {
    for (const button of buttons) {
      button.toggleAttribute('data-paused', paused);
      if (button.closest('[data-hero]')) button.textContent = paused ? 'Reproducir' : 'Pausar';
      else button.setAttribute('aria-label', paused ? 'Reproducir el video' : 'Pausar el video');
    }
  };

  const stop = (video: HTMLVideoElement | null) => {
    if (!video) return;
    video.pause();
    if (current === video) current = null;
    const button = buttonFor(video);
    if (button) button.hidden = true;
  };

  const play = (video: HTMLVideoElement | null | undefined) => {
    if (!video || reducedMotion.matches || saveData) return;
    if (current && current !== video) stop(current);
    current = video;
    if (!video.src) {
      video.addEventListener('playing', () => video.toggleAttribute('data-playing', true));
      video.addEventListener('error', () => {
        video.removeAttribute('data-playing');
        stop(video);
      });
      video.src = video.dataset.src!;
    }
    const button = buttonFor(video);
    if (button) button.hidden = false;
    if (!paused) video.play().catch(() => {});
  };

  for (const button of buttons) {
    button.addEventListener('click', () => {
      paused = !paused;
      if (paused) current?.pause();
      else current?.play().catch(() => {});
      sync();
    });
  }
  return { play, stop };
}

function setupShowcase(root: HTMLElement, videos: Videos) {
  const slides = Array.from(root.querySelectorAll<HTMLElement>('[data-slide]'));
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-go]'));
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  let active = 0;
  let visible = false;
  let suspended = false;

  const updateVideo = () => {
    slides.forEach((slide, i) => {
      const video = slide.querySelector('video');
      if (!video) return;
      if (i === active && visible && !suspended && finePointer.matches) videos.play(video);
      else videos.stop(video);
    });
  };

  const paint = () => {
    root.style.setProperty('--color', slides[active].style.getPropertyValue('--color'));
    slides.forEach((slide, i) => {
      slide.toggleAttribute('data-active', i === active);
      slide.inert = i !== active;
    });
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === active)));
  };

  /** `side`: 1 si la nueva entra desde la derecha, -1 si entra desde la izquierda. */
  const go = (index: number, side = index > active ? 1 : -1) => {
    const next = (index + slides.length) % slides.length;
    if (next === active) return;
    const incoming = slides[next];
    slides[active].style.setProperty('--side', String(-side));
    incoming.style.setProperty('--side', String(side));
    incoming.toggleAttribute('data-snap', true);
    void incoming.offsetWidth;
    incoming.removeAttribute('data-snap');
    active = next;
    root.toggleAttribute('data-moved', true);
    paint();
    status.textContent = tabs[active].textContent;
    updateVideo();
  };

  // Los links pasan a abrir el detalle; sin JavaScript llevan al sitio publicado.
  for (const link of root.querySelectorAll<HTMLAnchorElement>('[data-open]')) {
    link.href = `?${PARAM}=${link.dataset.open}`;
    if (!link.hasAttribute('aria-hidden')) link.setAttribute('aria-haspopup', 'dialog');
  }
  root.querySelectorAll<HTMLElement>('[data-step], [data-tabs]').forEach((el) => (el.hidden = false));
  root.toggleAttribute('data-ready', true);
  paint();

  root.addEventListener('click', (event) => {
    const target = event.target as Element;
    const step = target.closest<HTMLElement>('[data-step]');
    const tab = target.closest<HTMLButtonElement>('[data-go]');
    if (step) go(active + Number(step.dataset.step), Number(step.dataset.step));
    if (tab) go(tabs.indexOf(tab));
  });
  root.addEventListener('keydown', (event) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const inSlide = slides[active].contains(document.activeElement);
    go(active + step, step);
    // El foco estaba en la que sale, que queda inerte: pasa al mismo botón de la nueva.
    if (inSlide) slides[active].querySelector<HTMLElement>('.cta')?.focus({ preventScroll: true });
  });

  // Arrastre con mouse o dedo. El scroll vertical lo maneja el navegador (touch-action).
  let startX: number | null = null;
  let dragged = false;
  root.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    startX = event.clientX;
    dragged = false;
  });
  window.addEventListener('pointerup', (event) => {
    if (startX === null || !event.isPrimary) return;
    const distance = event.clientX - startX;
    startX = null;
    if (Math.abs(distance) < 50) return;
    dragged = true;
    go(active + (distance < 0 ? 1 : -1), distance < 0 ? 1 : -1);
    setTimeout(() => (dragged = false), 0);
  });
  window.addEventListener('pointercancel', () => (startX = null));
  root.addEventListener(
    'click',
    (event) => {
      if (!dragged) return;
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );

  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      updateVideo();
    },
    { threshold: 0.4 },
  ).observe(root);
  finePointer.addEventListener('change', updateVideo);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) root.querySelectorAll('video').forEach(videos.stop);
    else updateVideo();
  });

  return {
    root,
    show: (slug: string) => {
      const index = slides.findIndex((slide) => slide.dataset.slide === slug);
      if (index >= 0) go(index);
    },
    shot: () => slides[active].querySelector<HTMLElement>('.shot')!,
    focus: () => slides[active].querySelector<HTMLElement>('.cta')?.focus({ preventScroll: true }),
    /** Mientras hay un detalle abierto, el video de la vidriera no corre. */
    suspend: (value: boolean) => {
      suspended = value;
      updateVideo();
    },
  };
}

function setupDetails(showcase: Showcase, videos: Videos) {
  const dialogs = new Map(
    Array.from(document.querySelectorAll<HTMLDialogElement>('[data-detail]')).map((d) => [d.dataset.detail!, d]),
  );
  const slugInUrl = () => new URLSearchParams(location.search).get(PARAM) ?? '';
  const opened = () => Array.from(dialogs.values()).find((dialog) => dialog.open);

  /** La captura de la vidriera crece hasta la del detalle, y al revés. */
  const morph = (from: HTMLElement, to: HTMLElement, update: () => void) => {
    if (!document.startViewTransition || reducedMotion.matches) return update();
    from.style.viewTransitionName = 'project-shot';
    const transition = document.startViewTransition(() => {
      from.style.viewTransitionName = '';
      to.style.viewTransitionName = 'project-shot';
      update();
    });
    transition.finished.finally(() => (to.style.viewTransitionName = ''));
  };

  const open = (slug: string, animate = true) => {
    const dialog = dialogs.get(slug);
    if (!dialog || dialog.open) return;
    opened()?.close();
    showcase.show(slug);
    const update = () => {
      dialog.showModal();
      dialog.scrollTop = 0;
    };
    const hero = dialog.querySelector<HTMLElement>('[data-hero]')!;
    if (animate) morph(showcase.shot(), hero, update);
    else update();
    showcase.suspend(true);
    videos.play(hero.querySelector('video'));
  };

  const close = () => {
    const dialog = opened();
    if (!dialog) return;
    const hero = dialog.querySelector<HTMLElement>('[data-hero]')!;
    // Con el detalle scrolleado la captura ya no está a la vista: no hay desde dónde achicarla.
    if (dialog.scrollTop > hero.offsetHeight / 2) dialog.close();
    else morph(hero, showcase.shot(), () => dialog.close());
  };

  document.addEventListener('click', (event) => {
    const link = (event.target as Element).closest<HTMLElement>('[data-open]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    history.pushState({ detail: true }, '', `?${PARAM}=${link.dataset.open}`);
    open(link.dataset.open!);
  });

  for (const [slug, dialog] of dialogs) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog || (event.target as Element).closest('[data-close]')) close();
    });
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      close();
    });
    // Punto único de salida: sirve también si el navegador lo cierra por su cuenta.
    dialog.addEventListener('close', () => {
      videos.stop(dialog.querySelector('video'));
      showcase.suspend(false);
      showcase.focus();
      if (slugInUrl() !== slug) return;
      if (history.state?.detail) history.back();
      else history.replaceState(null, '', `${location.pathname}#portfolio`);
    });
  }

  window.addEventListener('popstate', () => {
    const slug = slugInUrl();
    if (dialogs.has(slug)) open(slug);
    else close();
  });

  // Enlace compartido: se abre cuando termina la intro.
  const initial = slugInUrl();
  if (!dialogs.has(initial)) return;
  const start = () => {
    showcase.root.scrollIntoView({ behavior: 'instant' });
    open(initial, false);
  };
  const intro = document.getElementById('intro-overlay');
  if (!intro) return start();
  const observer = new MutationObserver(() => {
    if (intro.isConnected) return;
    observer.disconnect();
    start();
  });
  observer.observe(intro.parentElement!, { childList: true });
}

/** Imagen que sigue al cursor sobre la lista, con las mismas reglas que la carta de Leña. */
function setupPreview(list: HTMLElement) {
  const GAP = 40;
  const EDGE = 16;
  const NAVBAR = 76;
  let box: HTMLElement | null = null;
  let active: HTMLElement | null = null;
  let frame = 0;
  const now = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };

  // Recién con el primer hover: las capturas no se piden antes.
  const create = () => {
    const el = document.createElement('div');
    el.className = 'project-preview';
    el.setAttribute('aria-hidden', 'true');
    for (const row of list.querySelectorAll<HTMLElement>('li[data-preview]')) {
      const img = new Image();
      img.src = row.dataset.preview!;
      img.alt = '';
      el.append(img);
    }
    document.body.append(el);
    return el;
  };

  const place = () => {
    if (box) box.style.transform = `translate3d(${now.x}px, ${now.y}px, 0)`;
  };
  const step = () => {
    now.x += (target.x - now.x) * 0.16;
    now.y += (target.y - now.y) * 0.16;
    place();
    const moving = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.3;
    frame = moving ? requestAnimationFrame(step) : 0;
  };
  const hide = () => {
    active?.removeAttribute('data-active');
    active = null;
    box?.removeAttribute('data-on');
  };
  const show = (row: HTMLElement, cursorX: number, cursorY: number) => {
    box ??= create();
    const { offsetWidth: width, offsetHeight: height } = box;
    // A 40 px del cursor o del borde de la lista: nunca encima de una fila.
    const x = Math.max(cursorX, list.getBoundingClientRect().right) + GAP;
    target.x = Math.max(EDGE, Math.min(x, document.documentElement.clientWidth - EDGE - width));
    target.y = Math.min(Math.max(NAVBAR, cursorY - height / 2), innerHeight - height - EDGE);
    const appearing = !active;
    if (row !== active) {
      active?.removeAttribute('data-active');
      active = row;
      row.toggleAttribute('data-active', true);
      for (const img of box.querySelectorAll('img')) {
        img.toggleAttribute('data-on', img.getAttribute('src') === row.dataset.preview);
      }
      box.toggleAttribute('data-on', true);
    }
    if (appearing || reducedMotion.matches) {
      Object.assign(now, target);
      place();
    } else if (!frame) frame = requestAnimationFrame(step);
  };

  const rowOf = (node: EventTarget | null) => (node as Element | null)?.closest<HTMLElement>('li[data-preview]');
  list.addEventListener('pointermove', (event) => {
    if (!finePointer.matches || event.pointerType !== 'mouse') return;
    const row = rowOf(event.target);
    if (row) show(row, event.clientX, event.clientY);
    else hide();
  });
  list.addEventListener('pointerleave', hide);
  list.addEventListener('focusin', (event) => {
    const row = rowOf(event.target);
    if (!finePointer.matches || !row || !(event.target as Element).matches(':focus-visible')) return hide();
    const { top, height } = row.getBoundingClientRect();
    show(row, 0, top + height / 2);
  });
  list.addEventListener('focusout', hide);
  window.addEventListener('wheel', hide, { passive: true });
}
