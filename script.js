(() => {
  'use strict';

  const AIRBNB_URL = 'https://www.airbnb.fr/rooms/1191285205798971214';
  const MANIFEST_URL = 'images/manifest.json';
  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('.main-nav');
  const galleryGrid = document.getElementById('gallery-grid');
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightbox-image');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.querySelector('.lightbox-close');
  const lightboxPrev = document.querySelector('.lightbox-prev');
  const lightboxNext = document.querySelector('.lightbox-next');

  let galleryPhotos = [];
  let galleryIndex = 0;
  let manifest = null;

  document.querySelectorAll(`a[href="${AIRBNB_URL}"]`).forEach((link) => {
    link.addEventListener('click', () => {
      // The official listing remains the only booking destination.
    }, { passive: true });
  });

  function setMenu(open) {
    if (!menuToggle || !mainNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    mainNav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  }

  menuToggle?.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenu(!isOpen);
  });

  mainNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 720) setMenu(false);
  }, { passive: true });

  function observeReveals() {
    const revealTargets = document.querySelectorAll(
      '.intro-main, .house-mosaic, .house-story, .detail-columns, .gallery-item, .region-feature, .village-card, .guide-row, .practical-grid'
    );
    revealTargets.forEach((element) => element.classList.add('reveal'));

    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      revealTargets.forEach((element) => element.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -35px 0px' });

    revealTargets.forEach((element) => observer.observe(element));
  }

  function makePlaceholder(title, note, number) {
    const placeholder = document.createElement('span');
    placeholder.className = 'image-placeholder';

    if (number) {
      const marker = document.createElement('span');
      marker.className = 'placeholder-number';
      marker.textContent = number;
      placeholder.append(marker);
    }

    const heading = document.createElement('strong');
    heading.textContent = title || 'Photographie à ajouter';
    const label = document.createElement('small');
    label.textContent = note || 'EMPLACEMENT PHOTO À COMPLÉTER';
    placeholder.append(heading, label);
    return placeholder;
  }

  function loadStaticSlots(photoManifest) {
    document.querySelectorAll('img[data-image]').forEach((image) => {
      const key = image.dataset.image;
      const item = photoManifest.slots?.[key];
      const frame = image.closest('[data-image-frame]');
      if (!item || !item.src || !frame) {
        image.remove();
        frame?.classList.add('photo-missing');
        return;
      }

      image.alt = item.alt || 'Photographie du petit Marius';
      image.addEventListener('load', () => {
        frame.classList.add('has-photo');
        frame.classList.remove('photo-missing');
      }, { once: true });
      image.addEventListener('error', () => {
        frame.classList.remove('has-photo');
        frame.classList.add('photo-missing');
        image.removeAttribute('src');
      }, { once: true });
      image.src = item.src;
    });
  }

  function createGalleryItem(key, item, index) {
    const button = document.createElement('button');
    button.className = 'gallery-item image-frame';
    button.type = 'button';
    button.disabled = true;
    button.setAttribute('aria-label', `Photographie ${index + 1} : ${item.title || 'du petit Marius'}`);
    button.setAttribute('aria-haspopup', 'dialog');

    const image = document.createElement('img');
    image.alt = item.alt || `Photographie ${index + 1} du petit Marius`;
    image.loading = 'lazy';
    image.decoding = 'async';

    const placeholder = makePlaceholder(item.title, item.placeholder || 'PHOTO À AJOUTER', String(index + 1).padStart(2, '0'));
    const caption = document.createElement('span');
    caption.className = 'gallery-caption';
    const captionText = document.createElement('span');
    captionText.textContent = item.title || `Vue ${index + 1}`;
    const captionIcon = document.createElement('span');
    captionIcon.setAttribute('aria-hidden', 'true');
    captionIcon.textContent = '↗';
    caption.append(captionText, captionIcon);
    button.append(image, placeholder, caption);

    image.addEventListener('load', () => {
      button.classList.add('has-photo');
      button.disabled = false;
      button.dataset.src = item.src;
      button.dataset.alt = image.alt;
      button.dataset.caption = item.title || `Vue ${index + 1}`;
      galleryPhotos.push({ button, position: index, src: item.src, alt: image.alt, caption: item.title || `Vue ${index + 1}` });
      galleryPhotos.sort((first, second) => first.position - second.position);
    }, { once: true });
    image.addEventListener('error', () => {
      button.classList.remove('has-photo');
      image.removeAttribute('src');
    }, { once: true });
    image.src = item.src;

    button.addEventListener('click', () => {
      const selectedIndex = galleryPhotos.findIndex((photo) => photo.button === button);
      if (selectedIndex >= 0) openLightbox(selectedIndex);
    });

    return button;
  }

  function buildGallery(photoManifest) {
    if (!galleryGrid) return;
    galleryGrid.replaceChildren();
    galleryPhotos = [];
    const keys = Array.isArray(photoManifest.gallery) ? photoManifest.gallery : [];

    keys.forEach((key, index) => {
      const item = photoManifest.slots?.[key];
      if (item?.src) galleryGrid.append(createGalleryItem(key, item, index));
    });

    if (!galleryGrid.children.length) {
      const note = document.createElement('p');
      note.className = 'gallery-footnote';
      note.textContent = 'Les photographies de la galerie seront ajoutées ici.';
      galleryGrid.append(note);
    }
  }

  function refreshLightbox(index) {
    if (!galleryPhotos.length) return;
    galleryIndex = (index + galleryPhotos.length) % galleryPhotos.length;
    const current = galleryPhotos[galleryIndex];
    lightboxImage.src = current.src;
    lightboxImage.alt = current.alt;
    lightboxCaption.textContent = current.caption;
    lightboxCounter.textContent = `${String(galleryIndex + 1).padStart(2, '0')} / ${String(galleryPhotos.length).padStart(2, '0')}`;
  }

  function openLightbox(index) {
    if (!lightbox || !galleryPhotos.length) return;
    refreshLightbox(index);
    if (typeof lightbox.showModal === 'function') lightbox.showModal();
    else lightbox.setAttribute('open', '');
  }

  function closeLightbox() {
    if (!lightbox) return;
    if (typeof lightbox.close === 'function' && lightbox.open) lightbox.close();
    else lightbox.removeAttribute('open');
    lightboxImage.removeAttribute('src');
  }

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => refreshLightbox(galleryIndex - 1));
  lightboxNext?.addEventListener('click', () => refreshLightbox(galleryIndex + 1));
  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  lightbox?.addEventListener('close', () => lightboxImage.removeAttribute('src'));
  document.addEventListener('keydown', (event) => {
    if (!lightbox?.open) return;
    if (event.key === 'ArrowLeft') refreshLightbox(galleryIndex - 1);
    if (event.key === 'ArrowRight') refreshLightbox(galleryIndex + 1);
  });

  async function initPhotos() {
    try {
      const response = await fetch(MANIFEST_URL, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`Impossible de charger le manifeste photos (${response.status}).`);
      manifest = await response.json();
      loadStaticSlots(manifest);
      buildGallery(manifest);
      observeReveals();
    } catch (error) {
      console.warn('Le registre des photos n’a pas pu être chargé :', error);
      document.querySelectorAll('[data-image-frame]').forEach((frame) => frame.classList.add('photo-missing'));
      if (galleryGrid) {
        galleryGrid.replaceChildren();
        const note = document.createElement('p');
        note.textContent = 'La galerie photo est momentanément indisponible.';
        galleryGrid.append(note);
      }
      observeReveals();
    }
  }

  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  initPhotos();
})();
