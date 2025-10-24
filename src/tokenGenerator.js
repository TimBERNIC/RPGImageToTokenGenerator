/**
 * Module de génération de tokens circulaires pour jeu de rôle
 * Optimisé pour les performances avec requestAnimationFrame et debouncing
 */

export class TokenGenerator {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', {
      alpha: true,
      willReadFrequently: false
    });
    this.size = 200;
    this.canvas.width = this.size;
    this.canvas.height = this.size;

    // Configuration par défaut
    this.config = {
      borderColor: '#8B0000',
      borderThickness: 5,
      shadowEffect: true,
      glowEffect: false,
      icon: '',
      iconColor: '#ffffff'
    };

    this.sourceImage = null;
    this.cachedIconImage = null;

    // Paramètres de transformation de l'image
    this.imageTransform = {
      offsetX: 0,
      offsetY: 0,
      scale: 1.0
    };

    // Position de l'icône (en pourcentage 0-1)
    this.iconPosition = {
      x: 0.5, // Centre par défaut
      y: 0.5
    };

    // État du dragging
    this.dragState = {
      isImageDragging: false,
      isIconDragging: false,
      startX: 0,
      startY: 0
    };

    // Animation frame ID pour optimisation
    this.renderScheduled = false;
    this.lastRenderTime = 0;
    this.renderThrottle = 16; // ~60fps max

    // Initialiser les événements
    this.setupEventHandlers();
  }

  /**
   * Configure tous les événements de la souris
   */
  setupEventHandlers() {
    this.canvas.style.cursor = 'grab';

    // Bind des méthodes pour conserver le contexte
    this.boundHandlers = {
      mouseDown: this.handleMouseDown.bind(this),
      mouseMove: this.handleMouseMove.bind(this),
      mouseUp: this.handleMouseUp.bind(this),
      mouseLeave: this.handleMouseLeave.bind(this),
      wheel: this.handleWheel.bind(this)
    };

    // Ajouter les événements
    this.canvas.addEventListener('mousedown', this.boundHandlers.mouseDown);
    this.canvas.addEventListener('mousemove', this.boundHandlers.mouseMove);
    this.canvas.addEventListener('mouseup', this.boundHandlers.mouseUp);
    this.canvas.addEventListener('mouseleave', this.boundHandlers.mouseLeave);
    this.canvas.addEventListener('wheel', this.boundHandlers.wheel, { passive: false });
  }

  /**
   * Nettoie les événements (pour éviter les fuites mémoire)
   */
  destroy() {
    this.canvas.removeEventListener('mousedown', this.boundHandlers.mouseDown);
    this.canvas.removeEventListener('mousemove', this.boundHandlers.mouseMove);
    this.canvas.removeEventListener('mouseup', this.boundHandlers.mouseUp);
    this.canvas.removeEventListener('mouseleave', this.boundHandlers.mouseLeave);
    this.canvas.removeEventListener('wheel', this.boundHandlers.wheel);
  }

  /**
   * Vérifie si le curseur est sur l'icône
   */
  isOverIcon(x, y) {
    if (!this.config.icon) return false;

    const iconSize = 50;
    const iconX = this.iconPosition.x * this.size;
    const iconY = this.iconPosition.y * this.size;

    return Math.abs(x - iconX) < iconSize / 2 &&
           Math.abs(y - iconY) < iconSize / 2;
  }

  /**
   * Gestion de l'événement mousedown
   */
  handleMouseDown(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Priorité au drag de l'icône si elle est présente
    if (this.isOverIcon(x, y)) {
      this.dragState.isIconDragging = true;
      this.canvas.style.cursor = 'grabbing';
    } else {
      this.dragState.isImageDragging = true;
      this.canvas.style.cursor = 'grabbing';
    }

    this.dragState.startX = x;
    this.dragState.startY = y;
  }

  /**
   * Gestion de l'événement mousemove
   */
  handleMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Mise à jour du curseur
    if (!this.dragState.isImageDragging && !this.dragState.isIconDragging) {
      this.canvas.style.cursor = this.isOverIcon(x, y) ? 'move' : 'grab';
    }

    // Drag de l'icône
    if (this.dragState.isIconDragging) {
      this.iconPosition.x = Math.max(0.1, Math.min(0.9, x / this.size));
      this.iconPosition.y = Math.max(0.1, Math.min(0.9, y / this.size));
      this.scheduleRender();
      return;
    }

    // Drag de l'image
    if (this.dragState.isImageDragging) {
      const deltaX = x - this.dragState.startX;
      const deltaY = y - this.dragState.startY;

      this.imageTransform.offsetX += deltaX;
      this.imageTransform.offsetY += deltaY;

      this.dragState.startX = x;
      this.dragState.startY = y;

      this.scheduleRender();
    }
  }

  /**
   * Gestion de l'événement mouseup
   */
  handleMouseUp() {
    this.dragState.isImageDragging = false;
    this.dragState.isIconDragging = false;
    this.canvas.style.cursor = 'grab';
  }

  /**
   * Gestion de l'événement mouseleave
   */
  handleMouseLeave() {
    this.handleMouseUp();
  }

  /**
   * Gestion du zoom avec la molette
   */
  handleWheel(e) {
    e.preventDefault();

    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    this.imageTransform.scale = Math.max(0.5, Math.min(3.0, this.imageTransform.scale + delta));

    this.scheduleRender();
  }

  /**
   * Charge une image source de manière optimisée
   */
  async loadImage(imageSource) {
    const img = new Image();

    return new Promise((resolve, reject) => {
      img.onload = () => {
        this.sourceImage = img;
        resolve(img);
      };
      img.onerror = reject;

      if (imageSource instanceof Image) {
        this.sourceImage = imageSource;
        resolve(imageSource);
      } else {
        img.src = imageSource;
      }
    });
  }

  /**
   * Met à jour la configuration avec optimisation
   */
  updateConfig(newConfig) {
    const needsIconRefresh =
      (newConfig.icon !== undefined && newConfig.icon !== this.config.icon) ||
      (newConfig.iconColor !== undefined && newConfig.iconColor !== this.config.iconColor);

    Object.assign(this.config, newConfig);

    if (needsIconRefresh) {
      this.cachedIconImage = null;
    }

    this.scheduleRender();
  }

  /**
   * Réinitialise les transformations
   */
  resetTransform() {
    this.imageTransform = { offsetX: 0, offsetY: 0, scale: 1.0 };
    this.iconPosition = { x: 0.5, y: 0.5 };
    this.scheduleRender();
  }

  /**
   * Schedule un rendu avec throttling pour optimiser les performances
   */
  scheduleRender() {
    if (this.renderScheduled) return;

    this.renderScheduled = true;
    requestAnimationFrame((timestamp) => {
      if (timestamp - this.lastRenderTime >= this.renderThrottle) {
        this.render();
        this.lastRenderTime = timestamp;
      }
      this.renderScheduled = false;
    });
  }

  /**
   * Calcule les dimensions de l'image avec mise en cache
   */
  getImageDimensions() {
    if (!this.sourceImage) return null;

    const imgAspect = this.sourceImage.width / this.sourceImage.height;
    let baseDrawWidth, baseDrawHeight, baseOffsetX, baseOffsetY;

    if (imgAspect > 1) {
      baseDrawHeight = this.size;
      baseDrawWidth = baseDrawHeight * imgAspect;
      baseOffsetX = -(baseDrawWidth - this.size) / 2;
      baseOffsetY = 0;
    } else {
      baseDrawWidth = this.size;
      baseDrawHeight = baseDrawWidth / imgAspect;
      baseOffsetX = 0;
      baseOffsetY = -(baseDrawHeight - this.size) / 2;
    }

    const drawWidth = baseDrawWidth * this.imageTransform.scale;
    const drawHeight = baseDrawHeight * this.imageTransform.scale;
    const offsetX = baseOffsetX + this.imageTransform.offsetX + (baseDrawWidth - drawWidth) / 2;
    const offsetY = baseOffsetY + this.imageTransform.offsetY + (baseDrawHeight - drawHeight) / 2;

    return { drawWidth, drawHeight, offsetX, offsetY };
  }

  /**
   * Dessine l'image recadrée en cercle (optimisé)
   */
  drawCircularImage() {
    const dimensions = this.getImageDimensions();
    if (!dimensions) return;

    const { drawWidth, drawHeight, offsetX, offsetY } = dimensions;
    const centerX = this.size / 2;
    const centerY = this.size / 2;
    const radius = (this.size / 2) - this.config.borderThickness - 2;

    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    this.ctx.closePath();
    this.ctx.clip();
    this.ctx.drawImage(this.sourceImage, offsetX, offsetY, drawWidth, drawHeight);
    this.ctx.restore();
  }

  /**
   * Dessine la bordure circulaire (optimisé)
   */
  drawBorder() {
    const centerX = this.size / 2;
    const centerY = this.size / 2;
    const radius = (this.size / 2) - (this.config.borderThickness / 2) - 1;

    this.ctx.save();

    if (this.config.glowEffect) {
      this.ctx.shadowColor = this.config.borderColor;
      this.ctx.shadowBlur = 15;
    }

    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    this.ctx.strokeStyle = this.config.borderColor;
    this.ctx.lineWidth = this.config.borderThickness;
    this.ctx.stroke();

    this.ctx.restore();
  }

  /**
   * Dessine l'ombre portée (optimisé avec canvas temporaire)
   */
  drawShadow() {
    if (!this.config.shadowEffect) return;

    const centerX = this.size / 2;
    const centerY = this.size / 2;
    const radius = (this.size / 2) - this.config.borderThickness - 2;

    this.ctx.save();
    this.ctx.globalCompositeOperation = 'destination-over';
    this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    this.ctx.shadowBlur = 10;
    this.ctx.shadowOffsetX = 3;
    this.ctx.shadowOffsetY = 3;

    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    this.ctx.fill();

    this.ctx.restore();
  }

  /**
   * Crée une image canvas pour l'icône (Font Awesome ou texte simple)
   */
  async createIconImage() {
    if (!this.config.icon) return null;
    if (this.cachedIconImage && this.cachedIconImage.icon === this.config.icon) {
      return this.cachedIconImage.canvas;
    }

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 80;
    tempCanvas.height = 80;
    const tempCtx = tempCanvas.getContext('2d');

    // Si c'est un texte simple (commence par TEXT:)
    if (this.config.icon.startsWith('TEXT:')) {
      const text = this.config.icon.replace('TEXT:', '');

      tempCtx.font = 'bold 50px Arial, sans-serif';
      tempCtx.textAlign = 'center';
      tempCtx.textBaseline = 'middle';

      tempCtx.shadowColor = 'rgba(0, 0, 0, 0.7)';
      tempCtx.shadowBlur = 8;
      tempCtx.shadowOffsetX = 2;
      tempCtx.shadowOffsetY = 2;

      tempCtx.fillStyle = this.config.iconColor || '#ffffff';
      tempCtx.fillText(text, 40, 40);

      this.cachedIconImage = {
        icon: this.config.icon,
        canvas: tempCanvas
      };

      return tempCanvas;
    }

    // Sinon, c'est une icône Font Awesome
    const iconElement = document.createElement('i');
    iconElement.className = this.config.icon;
    iconElement.style.fontSize = '50px';
    iconElement.style.position = 'absolute';
    iconElement.style.visibility = 'hidden';
    document.body.appendChild(iconElement);

    const computedStyle = window.getComputedStyle(iconElement, '::before');
    const iconContent = computedStyle.getPropertyValue('content');

    document.body.removeChild(iconElement);

    if (!iconContent || iconContent === 'none') return null;

    const iconChar = iconContent.replace(/["']/g, '');

    tempCtx.font = '50px "Font Awesome 6 Free"';
    tempCtx.fontWeight = '900';
    tempCtx.textAlign = 'center';
    tempCtx.textBaseline = 'middle';

    tempCtx.shadowColor = 'rgba(0, 0, 0, 0.7)';
    tempCtx.shadowBlur = 8;
    tempCtx.shadowOffsetX = 2;
    tempCtx.shadowOffsetY = 2;

    tempCtx.fillStyle = this.config.iconColor || '#ffffff';
    tempCtx.fillText(iconChar, 40, 40);

    this.cachedIconImage = {
      icon: this.config.icon,
      canvas: tempCanvas
    };

    return tempCanvas;
  }

  /**
   * Dessine l'icône à la position configurée
   */
  async drawIcon() {
    if (!this.config.icon) return;

    const iconImage = await this.createIconImage();
    if (!iconImage) return;

    const iconX = this.iconPosition.x * this.size - iconImage.width / 2;
    const iconY = this.iconPosition.y * this.size - iconImage.height / 2;

    this.ctx.drawImage(iconImage, iconX, iconY);
  }

  /**
   * Rendu complet du token (optimisé)
   */
  async render() {
    if (!this.sourceImage) return;

    // Effacer le canvas une seule fois
    this.ctx.clearRect(0, 0, this.size, this.size);

    // Dessiner dans l'ordre optimisé
    this.drawCircularImage();
    this.drawBorder();
    this.drawShadow();
    await this.drawIcon();
  }

  /**
   * Exporte le token en blob PNG
   */
  exportAsBlob() {
    return new Promise((resolve) => {
      this.canvas.toBlob(resolve, 'image/png', 1.0);
    });
  }

  /**
   * Télécharge le token
   */
  async download(filename = 'token.png') {
    const blob = await this.exportAsBlob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;
    link.click();

    // Nettoyage immédiat
    setTimeout(() => URL.revokeObjectURL(url), 100);
  }
}
