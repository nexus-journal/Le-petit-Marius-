(() => {
  'use strict';

  const AIRBNB_URL = 'https://www.airbnb.fr/rooms/1191285205798971214';
  const MANIFEST_URL = 'images/manifest.json';
  const MAP_LIBRARY_URL = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
  const FAVORITES_KEY = 'petitMariusFavoritesV1';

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
      // The official Airbnb listing remains the only booking destination.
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
      '.intro-main, .house-mosaic, .house-story, .detail-columns, .gallery-item, .region-feature, .village-card, .guide-row, .practical-grid, .outing-planner, .activity-map-layout'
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

  // Approximate village-centre markers and verified public trailhead coordinates.
  // The rental's exact address is deliberately not shown on this map.
  const ACTIVITY_PLACES = [
    {
      id: 'fayence', name: 'Fayence', category: 'villages', categoryLabel: 'Village & marché',
      lat: 43.624076, lng: 6.694103, icon: '⌂', mapQuery: 'Place de l’Église, Fayence, France',
      description: 'Flâner dans les ruelles, découvrir la Tour de l’horloge et profiter du marché provençal.',
      detail: 'Marché le samedi matin toute l’année ; marchés supplémentaires certains mardis et jeudis en saison (vérifier le calendrier).',
      source: 'https://www.paysdefayence.com/evenements/marche-de-fayence/', sourceLabel: 'Jours du marché'
    },
    {
      id: 'tourrettes', name: 'Tourrettes', category: 'villages', categoryLabel: 'Village perché',
      lat: 43.6236, lng: 6.7015, icon: '⌂', mapQuery: 'Place de la Mairie, Tourrettes, France',
      description: 'Un village perché aux ruelles en pente, passages voûtés et points de vue depuis la tour de l’Horloge.',
      detail: 'Une promenade tranquille dans les ruelles et autour des placettes.',
      source: 'https://www.visitvar.fr/decouvrir/villes-villages/tourettes', sourceLabel: 'Découvrir Tourrettes'
    },
    {
      id: 'seillans', name: 'Seillans', category: 'villages', categoryLabel: 'Village de caractère',
      lat: 43.6364, lng: 6.6446, icon: '⌂', mapQuery: 'Place du Thouron, Seillans, France',
      description: 'Ruelles pavées, fontaines et placettes ombragées dans un village médiéval du Pays de Fayence.',
      detail: 'À découvrir à pied, en prenant le temps de parcourir les calades.',
      source: 'https://www.paysdefayence.com/profiter-sur-place/circuit-des-villages-perches/', sourceLabel: 'Circuit des villages perchés'
    },
    {
      id: 'callian', name: 'Callian', category: 'villages', categoryLabel: 'Village perché',
      lat: 43.6231, lng: 6.7519, icon: '⌂', mapQuery: 'Village de Callian, Var, France',
      description: 'Des ruelles qui s’enroulent autour d’un ancien château féodal et de belles vues sur les reliefs.',
      detail: 'Le château est une propriété privée ; la découverte se fait depuis les espaces publics du village.',
      source: 'https://www.paysdefayence.com/profiter-sur-place/circuit-des-villages-perches/', sourceLabel: 'Circuit des villages perchés'
    },
    {
      id: 'mons', name: 'Mons', category: 'villages', categoryLabel: 'Village & panorama',
      lat: 43.69071, lng: 6.71383, icon: '⌂', mapQuery: 'Place Frédéric Mistral, Mons, Var, France',
      description: 'Un village perché à plus de 800 mètres d’altitude, connu pour ses vues ouvertes sur les reliefs.',
      detail: 'Une idée de détour pour les amateurs de patrimoine et de panoramas.',
      source: 'https://www.paysdefayence.com/profiter-sur-place/circuit-des-villages-perches/', sourceLabel: 'Découvrir les villages'
    },
    {
      id: 'saint-cassien', name: 'Lac de Saint-Cassien', category: 'water', categoryLabel: 'Lac & activités nautiques',
      lat: 43.568708, lng: 6.801042, icon: '≈', mapQuery: 'Maison du Lac de Saint-Cassien, Tanneron, France',
      description: 'Une journée au bord de l’eau : promenades, baignade surveillée en saison et activités nautiques selon les prestataires.',
      detail: 'Le sentier de la Maison du Lac longe les rives sur environ 3 km. Vérifier les conditions et les activités ouvertes.',
      source: 'https://www.paysdefayence.com/le-pays-de-fayence/tous-nos-incontournables/lac-de-saint-cassien/', sourceLabel: 'Infos officielles du lac'
    },
    {
      id: 'pont-tuves', name: 'Pont des Tuves', category: 'nature', categoryLabel: 'Promenade & cascade',
      lat: 43.633227, lng: 6.782144, icon: '↟', mapQuery: 'Parking du stade de Montauroux, France',
      description: 'Une promenade vers un ancien pont et une cascade, au départ du parking du stade de Montauroux.',
      detail: 'Environ 2 h 30. Le sentier comporte une descente raide et caillouteuse ; prudence près de l’eau et après la pluie.',
      source: 'https://www.paysdefayence.com/itineraires/randonnee-le-pont-des-tuves/', sourceLabel: 'Fiche randonnée officielle'
    },
    {
      id: 'gorges-blavet', name: 'Gorges du Blavet', category: 'nature', categoryLabel: 'Nature & randonnée',
      lat: 43.528869, lng: 6.654967, icon: '↟', mapQuery: 'Parking des Gorges du Blavet, Bagnols-en-Forêt, France',
      description: 'Un paysage de falaises rouges et de sous-bois dans les contreforts de l’Estérel.',
      detail: 'La boucle décrite par l’Office de tourisme dure environ 2 h 30. Le parcours est à éviter par temps de pluie et comporte des passages de ruisseau.',
      source: 'https://www.paysdefayence.com/itineraires/randonnee-les-gorges-du-blavet/', sourceLabel: 'Fiche randonnée officielle'
    }
  ];

  const ITINERARIES = {
    villages: {
      title: 'Une journée au fil des villages',
      description: 'Commencez à Fayence, puis laissez-vous guider vers Tourrettes et Seillans. Ajoutez Callian ou Mons selon votre envie de route.',
      ids: ['fayence', 'tourrettes', 'seillans', 'callian', 'mons']
    },
    nature: {
      title: 'Prendre le temps dehors',
      description: 'Deux idées de promenade : le Pont des Tuves ou les Gorges du Blavet. Consultez les fiches avant de partir, notamment selon la météo.',
      ids: ['pont-tuves', 'gorges-blavet']
    },
    water: {
      title: 'Une parenthèse au bord du lac',
      description: 'Direction la Maison du Lac pour découvrir les rives de Saint-Cassien, les promenades et les activités proposées selon la saison.',
      ids: ['saint-cassien']
    }
  };

  const activityList = document.getElementById('activity-list');
  const activityMapElement = document.getElementById('activity-map');
  const activitySearch = document.getElementById('activity-search');
  const activityCount = document.getElementById('activity-result-count');
  const favoriteCount = document.getElementById('favorite-count');
  const itineraryTitle = document.getElementById('itinerary-title');
  const itineraryDescription = document.getElementById('itinerary-description');
  let activeFilter = 'all';
  let activeItinerary = null;
  let favorites = readFavorites();
  let mapInstance = null;
  let markerLayer = null;
  let mapStarted = false;
  const markers = new Map();

  function readFavorites() {
    try {
      const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
      return new Set(Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : []);
    } catch (error) {
      return new Set();
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify([...favorites]));
    } catch (error) {
      // The feature remains usable for the current page even if storage is blocked.
    }
    if (favoriteCount) favoriteCount.textContent = String(favorites.size);
  }

  function getVisiblePlaces() {
    const query = (activitySearch?.value || '').trim().toLocaleLowerCase('fr');
    return ACTIVITY_PLACES.filter((place) => {
      const matchesFilter = activeFilter === 'all'
        || (activeFilter === 'favorites' ? favorites.has(place.id) : place.category === activeFilter);
      const matchesItinerary = !activeItinerary || activeItinerary.ids.includes(place.id);
      const searchText = `${place.name} ${place.categoryLabel} ${place.description} ${place.detail}`.toLocaleLowerCase('fr');
      const matchesSearch = !query || searchText.includes(query);
      return matchesFilter && matchesItinerary && matchesSearch;
    });
  }

  function makeActionLink(label, href, className) {
    const link = document.createElement('a');
    link.className = className;
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = label;
    return link;
  }

  function createActivityCard(place) {
    const article = document.createElement('article');
    article.className = 'activity-card';
    article.dataset.placeId = place.id;

    const top = document.createElement('div');
    top.className = 'activity-card-top';
    const category = document.createElement('span');
    category.className = 'activity-category';
    category.textContent = place.categoryLabel;
    const favoriteButton = document.createElement('button');
    favoriteButton.type = 'button';
    favoriteButton.className = `favorite-toggle${favorites.has(place.id) ? ' is-saved' : ''}`;
    favoriteButton.setAttribute('aria-pressed', String(favorites.has(place.id)));
    favoriteButton.setAttribute('aria-label', favorites.has(place.id) ? `Retirer ${place.name} de ma sélection` : `Garder ${place.name} dans ma sélection`);
    favoriteButton.textContent = favorites.has(place.id) ? '♥' : '♡';
    favoriteButton.addEventListener('click', () => {
      if (favorites.has(place.id)) favorites.delete(place.id);
      else favorites.add(place.id);
      saveFavorites();
      renderActivityResults();
    });
    top.append(category, favoriteButton);

    const heading = document.createElement('h4');
    heading.textContent = place.name;
    const description = document.createElement('p');
    description.className = 'activity-description';
    description.textContent = place.description;
    const detail = document.createElement('p');
    detail.className = 'activity-detail';
    detail.textContent = place.detail;

    const actions = document.createElement('div');
    actions.className = 'activity-card-actions';
    const mapButton = document.createElement('button');
    mapButton.type = 'button';
    mapButton.className = 'activity-focus-button';
    mapButton.textContent = 'Voir sur la carte';
    mapButton.addEventListener('click', () => focusPlace(place.id));
    const directions = makeActionLink('Itinéraire ↗', `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place.mapQuery)}`, 'activity-directions');
    const source = makeActionLink(place.sourceLabel, place.source, 'activity-source');
    actions.append(mapButton, directions);
    article.append(top, heading, description, detail, actions, source);
    return article;
  }

  function renderActivityResults() {
    if (!activityList) return;
    const visiblePlaces = getVisiblePlaces();
    activityList.replaceChildren();
    visiblePlaces.forEach((place) => activityList.append(createActivityCard(place)));
    if (!visiblePlaces.length) {
      const empty = document.createElement('p');
      empty.className = 'activity-empty';
      empty.textContent = activeFilter === 'favorites'
        ? 'Aucun lieu dans votre sélection pour le moment. Touchez le cœur d’une fiche pour la garder ici.'
        : 'Aucun lieu ne correspond à cette recherche. Essayez un autre mot ou un autre filtre.';
      activityList.append(empty);
    }
    if (activityCount) activityCount.textContent = `${visiblePlaces.length} ${visiblePlaces.length > 1 ? 'lieux' : 'lieu'}`;
    updateMapMarkers(visiblePlaces);
  }

  function updateMapMarkers(places) {
    if (!mapInstance || !markerLayer || !window.L) return;
    markerLayer.clearLayers();
    markers.clear();
    places.forEach((place) => {
      const markerIcon = window.L.divIcon({
        className: 'marius-map-marker',
        html: `<span class="pin-shape" aria-hidden="true"><span>${place.icon}</span></span>`,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });
      const marker = window.L.marker([place.lat, place.lng], { icon: markerIcon, title: place.name });
      const popup = document.createElement('div');
      popup.className = 'marius-popup';
      const popupTitle = document.createElement('strong');
      popupTitle.textContent = place.name;
      const popupText = document.createElement('span');
      popupText.textContent = place.categoryLabel;
      popup.append(popupTitle, popupText);
      marker.bindPopup(popup);
      marker.on('click', () => highlightActivityCard(place.id));
      marker.addTo(markerLayer);
      markers.set(place.id, marker);
    });
    if (places.length > 1) {
      const bounds = window.L.latLngBounds(places.map((place) => [place.lat, place.lng]));
      mapInstance.fitBounds(bounds, { padding: [30, 30], maxZoom: 11 });
    } else if (places.length === 1) {
      mapInstance.setView([places[0].lat, places[0].lng], 13);
    }
  }

  function highlightActivityCard(id) {
    document.querySelectorAll('.activity-card.is-selected').forEach((card) => card.classList.remove('is-selected'));
    const card = activityList?.querySelector(`[data-place-id="${id}"]`);
    card?.classList.add('is-selected');
    card?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  }

  function focusPlace(id) {
    const marker = markers.get(id);
    const place = ACTIVITY_PLACES.find((item) => item.id === id);
    if (!place) return;
    if (mapInstance && marker) {
      mapInstance.setView([place.lat, place.lng], Math.max(mapInstance.getZoom(), 13), { animate: true });
      marker.openPopup();
    }
    highlightActivityCard(id);
  }

  function setFilter(filter) {
    activeFilter = filter;
    activeItinerary = null;
    document.querySelectorAll('[data-filter]').forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-itinerary]').forEach((button) => {
      button.classList.remove('is-active');
      button.setAttribute('aria-pressed', 'false');
    });
    if (itineraryTitle) itineraryTitle.textContent = 'Composez votre escapade';
    if (itineraryDescription) itineraryDescription.textContent = 'Trois inspirations pour commencer : villages, grand air ou journée au bord de l’eau.';
    renderActivityResults();
  }

  function chooseItinerary(key) {
    const itinerary = ITINERARIES[key];
    if (!itinerary) return;
    activeItinerary = itinerary;
    activeFilter = 'all';
    document.querySelectorAll('[data-filter]').forEach((button) => {
      const active = button.dataset.filter === 'all';
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    document.querySelectorAll('[data-itinerary]').forEach((button) => {
      const active = button.dataset.itinerary === key;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (itineraryTitle) itineraryTitle.textContent = itinerary.title;
    if (itineraryDescription) itineraryDescription.textContent = itinerary.description;
    if (activitySearch) activitySearch.value = '';
    renderActivityResults();
  }

  function loadMapLibrary() {
    return new Promise((resolve, reject) => {
      if (window.L) return resolve();
      const existing = document.querySelector('script[data-leaflet-library]');
      if (existing) {
        existing.addEventListener('load', resolve, { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = MAP_LIBRARY_URL;
      script.defer = true;
      script.dataset.leafletLibrary = 'true';
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
  }

  async function startActivityMap() {
    if (mapStarted || !activityMapElement) return;
    mapStarted = true;
    const loadingMessage = activityMapElement.querySelector('.map-loading');
    try {
      await loadMapLibrary();
      if (!window.L) throw new Error('Leaflet non disponible');
      if (loadingMessage) loadingMessage.remove();
      mapInstance = window.L.map(activityMapElement, { scrollWheelZoom: false, tap: true, zoomControl: true });
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>'
      }).addTo(mapInstance);
      markerLayer = window.L.layerGroup().addTo(mapInstance);
      updateMapMarkers(getVisiblePlaces());
      window.setTimeout(() => mapInstance?.invalidateSize(), 120);
    } catch (error) {
      console.warn('La carte interactive n’a pas pu être chargée :', error);
      if (loadingMessage) {
        loadingMessage.innerHTML = '<strong>Carte momentanément indisponible</strong><small>La liste des lieux et les liens d’itinéraire restent utilisables.</small>';
        loadingMessage.classList.add('map-error');
      }
    }
  }

  function initActivityMap() {
    if (!activityList || !activityMapElement) return;
    saveFavorites();
    renderActivityResults();
    document.querySelectorAll('[data-filter]').forEach((button) => {
      button.addEventListener('click', () => setFilter(button.dataset.filter));
    });
    document.querySelectorAll('[data-itinerary]').forEach((button) => {
      button.addEventListener('click', () => chooseItinerary(button.dataset.itinerary));
    });
    activitySearch?.addEventListener('input', () => {
      activeItinerary = null;
      renderActivityResults();
    });

    const mapSection = document.getElementById('experiences');
    if ('IntersectionObserver' in window) {
      const mapObserver = new IntersectionObserver((entries, observer) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          startActivityMap();
          observer.disconnect();
        }
      }, { rootMargin: '450px 0px' });
      mapObserver.observe(mapSection || activityMapElement);
    } else {
      startActivityMap();
    }
  }

  const year = document.getElementById('current-year');
  if (year) year.textContent = String(new Date().getFullYear());

  initPhotos();
  initActivityMap();
})();
