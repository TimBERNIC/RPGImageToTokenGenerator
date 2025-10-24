import './style.css';
import { TokenGenerator } from './tokenGenerator.js';

/**
 * Application principale - Générateur de Tokens JDR
 * Architecture modulaire avec event delegation et gestion de la mémoire
 */
class TokenGeneratorApp {
  constructor() {
    // État de l'application
    this.photos = [];
    this.currentTokenGenerator = null;
    this.currentPhotoId = null;

    // Cache des éléments DOM
    this.dom = this.cacheDOMElements();

    // Initialisation
    this.init();
  }

  /**
   * Cache tous les éléments DOM pour améliorer les performances
   */
  cacheDOMElements() {
    return {
      // Galerie
      dropZone: document.getElementById('dropZone'),
      fileInput: document.getElementById('fileInput'),
      gallery: document.getElementById('gallery'),
      emptyState: document.getElementById('emptyState'),
      stats: document.getElementById('stats'),
      photoCount: document.getElementById('photoCount'),

      // Modal
      modal: document.getElementById('tokenModal'),
      closeModal: document.getElementById('closeModal'),
      cancelBtn: document.getElementById('cancelBtn'),
      downloadBtn: document.getElementById('downloadBtn'),
      previewCanvas: document.getElementById('previewCanvas'),
      resetBtn: document.getElementById('resetBtn'),

      // Contrôles
      borderColorInput: document.getElementById('borderColor'),
      iconColorInput: document.getElementById('iconColor'),
      shadowEffect: document.getElementById('shadowEffect'),
      glowEffect: document.getElementById('glowEffect')
    };
  }

  /**
   * Initialise l'application
   */
  init() {
    this.setupEventListeners();
    this.displayPhotos();
  }

  /**
   * Configure tous les événements avec event delegation
   */
  setupEventListeners() {
    // Drop zone
    this.dom.dropZone.addEventListener('click', () => this.dom.fileInput.click());
    this.dom.fileInput.addEventListener('change', (e) => this.handleFiles(e.target.files));

    // Drag & Drop
    this.dom.dropZone.addEventListener('dragover', this.handleDragOver.bind(this));
    this.dom.dropZone.addEventListener('dragleave', this.handleDragLeave.bind(this));
    this.dom.dropZone.addEventListener('drop', this.handleDrop.bind(this));

    // Event delegation pour la galerie
    this.dom.gallery.addEventListener('click', this.handleGalleryClick.bind(this));

    // Modal
    this.dom.closeModal.addEventListener('click', () => this.closeTokenModal());
    this.dom.cancelBtn.addEventListener('click', () => this.closeTokenModal());
    this.dom.modal.addEventListener('click', (e) => {
      if (e.target === this.dom.modal) this.closeTokenModal();
    });

    // Contrôles
    this.dom.resetBtn.addEventListener('click', () => this.resetTokenTransform());
    this.dom.downloadBtn.addEventListener('click', () => this.downloadToken());

    // Event delegation pour les boutons de couleur de bordure
    const colorPresets = document.querySelectorAll('.color-presets')[0];
    if (colorPresets) {
      colorPresets.addEventListener('click', this.handleColorClick.bind(this));
    }

    // Event delegation pour les boutons de couleur d'icône
    const iconColorPresets = document.querySelectorAll('.color-presets')[1];
    if (iconColorPresets) {
      iconColorPresets.addEventListener('click', this.handleIconColorClick.bind(this));
    }

    // Event delegation pour les boutons d'épaisseur
    const thicknessBtns = document.querySelector('.thickness-btns');
    if (thicknessBtns) {
      thicknessBtns.addEventListener('click', this.handleThicknessClick.bind(this));
    }

    // Event delegation pour les icônes
    const iconGrid = document.querySelector('.icon-grid');
    if (iconGrid) {
      iconGrid.addEventListener('click', this.handleIconClick.bind(this));
    }

    // Contrôles directs
    this.dom.borderColorInput.addEventListener('input', this.handleColorInput.bind(this));
    this.dom.iconColorInput.addEventListener('input', this.handleIconColorInput.bind(this));
    this.dom.shadowEffect.addEventListener('change', this.handleEffectChange.bind(this));
    this.dom.glowEffect.addEventListener('change', this.handleEffectChange.bind(this));
  }

  /**
   * Gestion du drag over
   */
  handleDragOver(e) {
    e.preventDefault();
    this.dom.dropZone.classList.add('drag-over');
  }

  /**
   * Gestion du drag leave
   */
  handleDragLeave() {
    this.dom.dropZone.classList.remove('drag-over');
  }

  /**
   * Gestion du drop
   */
  handleDrop(e) {
    e.preventDefault();
    this.dom.dropZone.classList.remove('drag-over');
    this.handleFiles(e.dataTransfer.files);
  }

  /**
   * Gestion des clics sur la galerie (event delegation)
   */
  handleGalleryClick(e) {
    const deleteBtn = e.target.closest('.delete-btn');
    if (deleteBtn) {
      const card = deleteBtn.closest('.photo-card');
      const photoId = parseFloat(card.dataset.id);
      this.deletePhoto(photoId);
      return;
    }

    const photoCard = e.target.closest('.photo-card');
    if (photoCard) {
      const photoId = parseFloat(photoCard.dataset.id);
      this.openTokenModal(photoId);
    }
  }

  /**
   * Gestion des clics sur les couleurs (event delegation)
   */
  handleColorClick(e) {
    const colorBtn = e.target.closest('.color-btn');
    if (!colorBtn) return;

    const color = colorBtn.dataset.color;
    this.dom.borderColorInput.value = color;

    // Mise à jour du style actif
    document.querySelectorAll('.color-btn').forEach(btn => btn.classList.remove('active'));
    colorBtn.classList.add('active');

    // Mettre à jour le token
    if (this.currentTokenGenerator) {
      this.currentTokenGenerator.updateConfig({ borderColor: color });
    }
  }

  /**
   * Gestion du sélecteur de couleur de bordure
   */
  handleColorInput(e) {
    const color = e.target.value;
    document.querySelectorAll('.color-btn').forEach(btn => btn.classList.remove('active'));

    if (this.currentTokenGenerator) {
      this.currentTokenGenerator.updateConfig({ borderColor: color });
    }
  }

  /**
   * Gestion des clics sur les couleurs d'icône (event delegation)
   */
  handleIconColorClick(e) {
    const colorBtn = e.target.closest('.icon-color-btn');
    if (!colorBtn) return;

    const color = colorBtn.dataset.color;
    this.dom.iconColorInput.value = color;

    // Mise à jour du style actif
    document.querySelectorAll('.icon-color-btn').forEach(btn => btn.classList.remove('active'));
    colorBtn.classList.add('active');

    // Mettre à jour le token
    if (this.currentTokenGenerator) {
      this.currentTokenGenerator.updateConfig({ iconColor: color });
    }
  }

  /**
   * Gestion du sélecteur de couleur d'icône personnalisé
   */
  handleIconColorInput(e) {
    const color = e.target.value;
    document.querySelectorAll('.icon-color-btn').forEach(btn => btn.classList.remove('active'));

    if (this.currentTokenGenerator) {
      this.currentTokenGenerator.updateConfig({ iconColor: color });
    }
  }

  /**
   * Gestion des clics sur l'épaisseur (event delegation)
   */
  handleThicknessClick(e) {
    const thicknessBtn = e.target.closest('.thickness-btn');
    if (!thicknessBtn) return;

    const thickness = parseInt(thicknessBtn.dataset.thickness);

    // Mise à jour du style actif
    document.querySelectorAll('.thickness-btn').forEach(btn => btn.classList.remove('active'));
    thicknessBtn.classList.add('active');

    // Mettre à jour le token
    if (this.currentTokenGenerator) {
      this.currentTokenGenerator.updateConfig({ borderThickness: thickness });
    }
  }

  /**
   * Gestion des changements d'effets
   */
  handleEffectChange(e) {
    if (!this.currentTokenGenerator) return;

    const config = {};
    config[e.target.id] = e.target.checked;
    this.currentTokenGenerator.updateConfig(config);
  }

  /**
   * Gestion des clics sur les icônes (event delegation)
   */
  handleIconClick(e) {
    const iconBtn = e.target.closest('.icon-btn');
    if (!iconBtn) return;

    const icon = iconBtn.dataset.icon;

    // Mise à jour du style actif
    document.querySelectorAll('.icon-btn').forEach(btn => btn.classList.remove('active'));
    iconBtn.classList.add('active');

    // Mettre à jour le token
    if (this.currentTokenGenerator) {
      this.currentTokenGenerator.updateConfig({ icon });
    }
  }

  /**
   * Traitement des fichiers avec validation
   */
  handleFiles(files) {
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));

    if (imageFiles.length === 0) {
      this.showAlert('Veuillez sélectionner des fichiers images valides (JPG, PNG, GIF, etc.)');
      return;
    }

    // Utilisation de Promise.all pour charger toutes les images en parallèle
    const loadPromises = imageFiles.map(file => this.loadImageFile(file));

    Promise.all(loadPromises).then(() => {
      this.displayPhotos();
    });
  }

  /**
   * Charge un fichier image
   */
  loadImageFile(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const photo = {
          id: Date.now() + Math.random(),
          name: file.name,
          url: e.target.result
        };

        this.photos.push(photo);
        resolve(photo);
      };

      reader.readAsDataURL(file);
    });
  }

  /**
   * Affiche les photos dans la galerie (optimisé)
   */
  displayPhotos() {
    if (this.photos.length === 0) {
      this.dom.gallery.innerHTML = '';
      this.dom.emptyState.style.display = 'block';
      this.dom.stats.style.display = 'none';
      return;
    }

    this.dom.emptyState.style.display = 'none';
    this.dom.stats.style.display = 'block';
    this.dom.photoCount.textContent = this.photos.length;

    // Utilisation de createDocumentFragment pour optimiser le DOM
    const fragment = document.createDocumentFragment();

    this.photos.forEach(photo => {
      const card = this.createPhotoCard(photo);
      fragment.appendChild(card);
    });

    this.dom.gallery.innerHTML = '';
    this.dom.gallery.appendChild(fragment);
  }

  /**
   * Crée une carte photo (optimisé)
   */
  createPhotoCard(photo) {
    const card = document.createElement('div');
    card.className = 'photo-card';
    card.dataset.id = photo.id;

    card.innerHTML = `
      <button class="delete-btn" aria-label="Supprimer">×</button>
      <img src="${photo.url}" alt="${this.escapeHtml(photo.name)}" loading="lazy">
      <div class="photo-info">
        <div class="photo-name">${this.escapeHtml(photo.name)}</div>
      </div>
    `;

    return card;
  }

  /**
   * Échappe le HTML pour éviter les injections XSS
   */
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Supprime une photo
   */
  deletePhoto(id) {
    this.photos = this.photos.filter(photo => photo.id !== id);
    this.displayPhotos();
  }

  /**
   * Ouvre la modal de création de token
   */
  async openTokenModal(photoId) {
    this.currentPhotoId = photoId;
    const photo = this.photos.find(p => p.id === photoId);
    if (!photo) return;

    // Nettoyer l'ancien générateur s'il existe
    if (this.currentTokenGenerator) {
      this.currentTokenGenerator.destroy();
    }

    // Initialiser le nouveau générateur
    this.currentTokenGenerator = new TokenGenerator(this.dom.previewCanvas);

    try {
      await this.currentTokenGenerator.loadImage(photo.url);
      await this.currentTokenGenerator.render();

      // Réinitialiser les contrôles
      this.resetControls();

      // Ouvrir la modale
      this.dom.modal.classList.add('active');
    } catch (error) {
      console.error('Erreur lors du chargement de l\'image:', error);
      this.showAlert('Erreur lors du chargement de l\'image');
    }
  }

  /**
   * Réinitialise les contrôles de la modal
   */
  resetControls() {
    // Réinitialiser la couleur
    this.dom.borderColorInput.value = '#8B0000';
    document.querySelectorAll('.color-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector('.color-btn[data-color="#8B0000"]')?.classList.add('active');

    // Réinitialiser l'épaisseur
    document.querySelectorAll('.thickness-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector('.thickness-btn[data-thickness="5"]')?.classList.add('active');

    // Réinitialiser les effets
    this.dom.shadowEffect.checked = true;
    this.dom.glowEffect.checked = false;

    // Réinitialiser les icônes
    document.querySelectorAll('.icon-btn').forEach(btn => btn.classList.remove('active'));
  }

  /**
   * Ferme la modal
   */
  closeTokenModal() {
    this.dom.modal.classList.remove('active');

    // Nettoyer le générateur
    if (this.currentTokenGenerator) {
      this.currentTokenGenerator.destroy();
      this.currentTokenGenerator = null;
    }

    this.currentPhotoId = null;
  }

  /**
   * Réinitialise la transformation du token
   */
  resetTokenTransform() {
    if (this.currentTokenGenerator) {
      this.currentTokenGenerator.resetTransform();
    }
  }

  /**
   * Télécharge le token
   */
  async downloadToken() {
    if (!this.currentTokenGenerator) return;

    const photo = this.photos.find(p => p.id === this.currentPhotoId);
    const filename = photo
      ? `token-${photo.name.replace(/\.[^/.]+$/, '')}.png`
      : 'token.png';

    try {
      await this.currentTokenGenerator.download(filename);
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      this.showAlert('Erreur lors du téléchargement du token');
    }
  }

  /**
   * Affiche une alerte (peut être remplacé par un système de notifications)
   */
  showAlert(message) {
    alert(message);
  }
}

// Initialisation de l'application au chargement du DOM
document.addEventListener('DOMContentLoaded', () => {
  new TokenGeneratorApp();
});
