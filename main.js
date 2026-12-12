/* =========================================================
   main.js — navigation, search, filters, modal, form, toasts
   ========================================================= */
(function () {
  'use strict';

  var MAX_IMAGES = 5;
  var MAX_FILE_MB = 8;
  var MAX_IMAGE_EDGE = 1200;

  var state = {
    query: '',
    category: 'all',
    sort: 'featured',
    highlightId: null
  };

  var els = {};
  var pendingImages = [];
  var lastFocusedElement = null;
  var confirmCallback = null;

  document.addEventListener('DOMContentLoaded', init);

  /* =======================================================
     Init
     ======================================================= */
  function init() {
    els = {
      header: document.getElementById('siteHeader'),
      nav: document.getElementById('primaryNav'),
      navToggle: document.getElementById('navToggle'),
      navLinks: Array.prototype.slice.call(document.querySelectorAll('.nav__link')),

      heroSearchForm: document.getElementById('heroSearchForm'),
      heroSearch: document.getElementById('heroSearch'),
      exploreSearch: document.getElementById('exploreSearch'),
      sortSelect: document.getElementById('sortSelect'),
      chips: Array.prototype.slice.call(document.querySelectorAll('.chip[data-category]')),
      countEls: Array.prototype.slice.call(document.querySelectorAll('[data-count]')),
      grid: document.getElementById('projectGrid'),
      empty: document.getElementById('emptyState'),
      resultsMeta: document.getElementById('resultsMeta'),
      resetFilters: document.getElementById('resetFilters'),

      modal: document.getElementById('detailsOverlay'),
      modalBody: document.getElementById('detailsBody'),
      modalClose: document.getElementById('detailsClose'),

      confirmOverlay: document.getElementById('confirmOverlay'),
      confirmMessage: document.getElementById('confirmMessage'),
      confirmOk: document.getElementById('confirmOk'),
      confirmCancel: document.getElementById('confirmCancel'),

      form: document.getElementById('sellForm'),
      formSuccess: document.getElementById('formSuccess'),
      successText: document.getElementById('successText'),
      successLink: document.getElementById('successLink'),

      titleInput: document.getElementById('projectTitle'),
      priceInput: document.getElementById('projectPrice'),
      sellerInput: document.getElementById('projectSeller'),
      descInput: document.getElementById('projectDesc'),
      componentsInput: document.getElementById('projectComponents'),
      phoneInput: document.getElementById('projectPhone'),
      imageInput: document.getElementById('projectImages'),
      dropzone: document.getElementById('dropzone'),
      previewGrid: document.getElementById('previewGrid'),

      toastStack: document.getElementById('toastStack'),
      footerYear: document.getElementById('footerYear')
    };

    els.footerYear.textContent = String(new Date().getFullYear());

    setupNavigation();
    setupSearch();
    setupFilters();
    setupGrid();
    setupModal();
    setupConfirm();
    setupForm();
    setupScrollSpy();
    updateHeaderState();

    if (!window.StorageService.isPersistent()) {
      showToast('Local storage is blocked in this browser — new listings will only last for this session.', 'error');
    }

    renderProjects();
  }

  /* =======================================================
     Navigation
     ======================================================= */
  function setupNavigation() {
    els.navToggle.addEventListener('click', function () { toggleNav(); });

    els.nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) toggleNav(false);
    });

    document.addEventListener('click', function (event) {
      if (!els.nav.classList.contains('is-open')) return;
      if (els.nav.contains(event.target) || els.navToggle.contains(event.target)) return;
      toggleNav(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && els.nav.classList.contains('is-open')) {
        toggleNav(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 860 && els.nav.classList.contains('is-open')) {
        toggleNav(false);
      }
    });

    window.addEventListener('scroll', updateHeaderState, { passive: true });
  }

  function toggleNav(force) {
    var isOpen = typeof force === 'boolean'
      ? force
      : !els.nav.classList.contains('is-open');

    els.nav.classList.toggle('is-open', isOpen);
    els.navToggle.classList.toggle('is-active', isOpen);
    els.navToggle.setAttribute('aria-expanded', String(isOpen));
    els.navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  }

  function updateHeaderState() {
    els.header.classList.toggle('is-scrolled', window.scrollY > 8);
  }

  function setupScrollSpy() {
    var sections = ['home', 'explore', 'sell', 'about']
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    if (!('IntersectionObserver' in window) || !sections.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        els.navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(function (section) { observer.observe(section); });
  }

  /* =======================================================
     Search
     ======================================================= */
  function setupSearch() {
    function apply(value) {
      state.query = value;
      if (els.heroSearch.value !== value) els.heroSearch.value = value;
      if (els.exploreSearch.value !== value) els.exploreSearch.value = value;
      renderProjects();
    }

    els.heroSearch.addEventListener('input', function (event) {
      apply(event.target.value);
    });

    els.exploreSearch.addEventListener('input', function (event) {
      apply(event.target.value);
    });

    els.heroSearchForm.addEventListener('submit', function (event) {
      event.preventDefault();
      apply(els.heroSearch.value);
      scrollToSection('explore');
    });
  }

  function scrollToSection(id) {
    var section = document.getElementById(id);
    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* =======================================================
     Filters & sorting
     ======================================================= */
  function setupFilters() {
    els.chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        state.category = chip.getAttribute('data-category');
        renderProjects();
      });
    });

    els.sortSelect.addEventListener('change', function (event) {
      state.sort = event.target.value;
      renderProjects();
    });

    els.resetFilters.addEventListener('click', function () {
      state.query = '';
      state.category = 'all';
      state.sort = 'featured';
      els.heroSearch.value = '';
      els.exploreSearch.value = '';
      els.sortSelect.value = 'featured';
      renderProjects();
      els.exploreSearch.focus();
    });
  }

  function sortProjects(list, sort) {
    var copy = list.slice();

    if (sort === 'price-asc') {
      return copy.sort(function (a, b) { return a.price - b.price; });
    }
    if (sort === 'price-desc') {
      return copy.sort(function (a, b) { return b.price - a.price; });
    }
    if (sort === 'newest') {
      return copy.sort(function (a, b) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
    }

    /* featured: user listings first (newest first), then demo projects */
    return copy.sort(function (a, b) {
      var aRank = a.source === 'user' ? 0 : 1;
      var bRank = b.source === 'user' ? 0 : 1;
      if (aRank !== bRank) return aRank - bRank;
      if (aRank === 0) {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return 0;
    });
  }

  /* =======================================================
     Rendering
     ======================================================= */
  function renderProjects() {
    var all = window.ProjectData.getAll();
    var list = all.slice();
    var query = state.query.trim().toLowerCase();

    if (query) {
      list = list.filter(function (project) {
        var haystack = [
          project.title,
          project.description,
          (project.components || []).join(' '),
          project.category,
          project.seller
        ].join(' ').toLowerCase();
        return haystack.indexOf(query) !== -1;
      });
    }

    if (state.category !== 'all') {
      list = list.filter(function (project) {
        return String(project.category).toLowerCase() === state.category;
      });
    }

    list = sortProjects(list, state.sort);

    els.grid.innerHTML = list.map(function (project) {
      return window.ProjectData.cardHTML(project, state.highlightId === project.id);
    }).join('');

    els.grid.hidden = list.length === 0;
    els.empty.hidden = list.length !== 0;

    els.resultsMeta.textContent = list.length === 0
      ? 'No projects found'
      : 'Showing ' + list.length + ' of ' + all.length + ' project' + (all.length === 1 ? '' : 's');

    updateCounts();
    updateChips();

    state.highlightId = null;
  }

  function updateCounts() {
    var counts = window.ProjectData.countByCategory();
    els.countEls.forEach(function (el) {
      var key = el.getAttribute('data-count');
      el.textContent = String(counts[key] || 0);
    });
  }

  function updateChips() {
    els.chips.forEach(function (chip) {
      chip.classList.toggle('is-active', chip.getAttribute('data-category') === state.category);
    });
  }

  function setupGrid() {
    els.grid.addEventListener('click', function (event) {
      var deleteButton = event.target.closest('[data-action="delete"]');
      if (deleteButton) {
        requestDelete(deleteButton.getAttribute('data-id'));
        return;
      }
      var card = event.target.closest('.project-card');
      if (card) openDetails(card.getAttribute('data-id'));
    });
  }

  /* =======================================================
     Details modal
     ======================================================= */
  function setupModal() {
    els.modalClose.addEventListener('click', closeModal);

    els.modal.addEventListener('click', function (event) {
      if (event.target === els.modal) closeModal();
    });

    els.modalBody.addEventListener('click', function (event) {
      var thumb = event.target.closest('[data-thumb]');
      if (thumb) {
        swapGalleryImage(Number(thumb.getAttribute('data-thumb')), thumb);
        return;
      }
      var deleteButton = event.target.closest('[data-action="delete"]');
      if (deleteButton) {
        requestDelete(deleteButton.getAttribute('data-id'));
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      if (els.confirmOverlay.classList.contains('is-open')) {
        closeOverlay(els.confirmOverlay);
      } else if (els.modal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  function swapGalleryImage(index, thumb) {
    var project = els.modalBody.querySelector('.details');
    if (!project) return;

    var mainImage = document.getElementById('galleryMain');
    var images = els.modalBody.querySelectorAll('.gallery__thumb img');
    if (!mainImage || !images[index]) return;

    mainImage.src = images[index].getAttribute('src');
    mainImage.alt = 'Project image ' + (index + 1);

    Array.prototype.forEach.call(els.modalBody.querySelectorAll('.gallery__thumb'), function (el) {
      el.classList.remove('is-active');
    });
    thumb.classList.add('is-active');
  }

  function openDetails(id) {
    var project = window.ProjectData.getById(id);
    if (!project) {
      showToast('That project is no longer available.', 'error');
      return;
    }

    lastFocusedElement = document.activeElement;
    els.modalBody.innerHTML = window.ProjectData.detailsHTML(project);
    openOverlay(els.modal);
    els.modalClose.focus();
  }

  function closeModal() {
    if (!els.modal.classList.contains('is-open')) return;
    closeOverlay(els.modal);
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
    lastFocusedElement = null;
  }

  function openOverlay(overlay) {
    overlay.hidden = false;
    document.body.classList.add('is-locked');
    window.requestAnimationFrame(function () {
      overlay.classList.add('is-open');
    });
  }

  function closeOverlay(overlay) {
    overlay.classList.remove('is-open');
    if (!document.querySelector('.overlay.is-open')) {
      document.body.classList.remove('is-locked');
    }
    window.setTimeout(function () {
      if (!overlay.classList.contains('is-open')) overlay.hidden = true;
    }, 280);
  }

  /* =======================================================
     Delete / confirm
     ======================================================= */
  function setupConfirm() {
    els.confirmOk.addEventListener('click', function () {
      var callback = confirmCallback;
      confirmCallback = null;
      closeOverlay(els.confirmOverlay);
      if (typeof callback === 'function') callback();
    });

    els.confirmCancel.addEventListener('click', function () {
      confirmCallback = null;
      closeOverlay(els.confirmOverlay);
    });

    els.confirmOverlay.addEventListener('click', function (event) {
      if (event.target !== els.confirmOverlay) return;
      confirmCallback = null;
      closeOverlay(els.confirmOverlay);
    });
  }

  function requestDelete(id) {
    var project = window.ProjectData.getById(id);
    if (!project || project.source !== 'user') return;

    els.confirmMessage.textContent = '“' + project.title +
      '” will be removed from this browser. This cannot be undone.';

    confirmCallback = function () {
      var removed = window.StorageService.removeProject(id);
      if (removed) {
        closeModal();
        renderProjects();
        showToast('Listing deleted.', 'success');
      } else {
        showToast('Could not delete the listing. Please try again.', 'error');
      }
    };

    openOverlay(els.confirmOverlay);
    els.confirmCancel.focus();
  }

  /* =======================================================
     Sell form
     ======================================================= */
  function setupForm() {
    els.form.addEventListener('submit', handleSubmit);
    els.form.addEventListener('reset', handleReset);

    els.imageInput.addEventListener('change', function (event) {
      handleFiles(event.target.files);
    });

    ['dragenter', 'dragover'].forEach(function (type) {
      els.dropzone.addEventListener(type, function (event) {
        event.preventDefault();
        els.dropzone.classList.add('is-dragover');
      });
    });

    ['dragleave', 'dragend'].forEach(function (type) {
      els.dropzone.addEventListener(type, function () {
        els.dropzone.classList.remove('is-dragover');
      });
    });

    els.dropzone.addEventListener('drop', function (event) {
      event.preventDefault();
      els.dropzone.classList.remove('is-dragover');
      if (event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files.length) {
        handleFiles(event.dataTransfer.files);
      }
    });

    els.previewGrid.addEventListener('click', function (event) {
      var button = event.target.closest('[data-remove-image]');
      if (!button) return;
      pendingImages.splice(Number(button.getAttribute('data-remove-image')), 1);
      renderPreviews();
    });

    els.form.addEventListener('input', clearErrorForEvent);
    els.form.addEventListener('change', clearErrorForEvent);
  }

  function clearErrorForEvent(event) {
    var field = event.target.closest ? event.target.closest('.field') : null;
    if (field && field.classList.contains('has-error')) clearFieldError(field);
  }

  function getFieldMap() {
    return {
      title: { control: els.titleInput, error: document.getElementById('err-title') },
      category: { control: document.getElementById('catHardware'), error: document.getElementById('err-category') },
      price: { control: els.priceInput, error: document.getElementById('err-price') },
      description: { control: els.descInput, error: document.getElementById('err-description') },
      seller: { control: els.sellerInput, error: document.getElementById('err-seller') },
      phone: { control: els.phoneInput, error: document.getElementById('err-phone') },
      images: { control: els.imageInput, error: document.getElementById('err-images') }
    };
  }

  function clearFieldError(field) {
    field.classList.remove('has-error');
    var error = field.querySelector('.field__error');
    if (error) error.textContent = '';
  }

  function clearAllErrors() {
    var map = getFieldMap();
    Object.keys(map).forEach(function (key) {
      var field = map[key].control.closest('.field');
      if (field) clearFieldError(field);
    });
  }

  function applyErrors(errors) {
    var map = getFieldMap();
    Object.keys(map).forEach(function (key) {
      var field = map[key].control.closest('.field');
      if (!field) return;
      if (errors[key]) {
        field.classList.add('has-error');
        map[key].error.textContent = errors[key];
      } else {
        clearFieldError(field);
      }
    });
  }

  function validateForm(data) {
    var errors = {};

    if (data.title.length < 6) {
      errors.title = 'Use at least 6 characters for the title.';
    } else if (data.title.length > 80) {
      errors.title = 'Keep the title under 80 characters.';
    }

    if (!data.category) {
      errors.category = 'Choose Hardware or Software.';
    }

    if (!data.price) {
      errors.price = 'Enter a price in INR.';
    } else if (!isFinite(data.price) || data.price <= 0) {
      errors.price = 'Price must be greater than ₹0.';
    } else if (data.price > 1000000) {
      errors.price = 'Keep the price under ₹10,00,000.';
    }

    if (data.description.length < 30) {
      errors.description = 'Describe your project in at least 30 characters.';
    }

    if (data.seller.length < 2) {
      errors.seller = 'Enter your name.';
    }

    var digits = String(data.phone).replace(/\D/g, '');
    var validPhone = digits.length === 10 || (digits.length === 12 && digits.indexOf('91') === 0);
    if (!validPhone) {
      errors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }

    if (pendingImages.length === 0) {
      errors.images = 'Add at least one project image.';
    }

    return errors;
  }

  function handleSubmit(event) {
    event.preventDefault();

    var checkedCategory = els.form.querySelector('input[name="category"]:checked');

    var data = {
      title: els.titleInput.value.trim(),
      price: Number(String(els.priceInput.value).replace(/[^\d.]/g, '')),
      seller: els.sellerInput.value.trim(),
      category: checkedCategory ? checkedCategory.value : '',
      description: els.descInput.value.trim(),
      components: els.componentsInput.value,
      phone: els.phoneInput.value.trim()
    };

    var errors = validateForm(data);
    applyErrors(errors);

    if (Object.keys(errors).length) {
      var map = getFieldMap();
      var firstKey = Object.keys(errors)[0];
      var control = map[firstKey] && map[firstKey].control;
      if (control) {
        control.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (typeof control.focus === 'function') control.focus({ preventScroll: true });
      }
      showToast('Please fix the highlighted fields.', 'error');
      return;
    }

    var project = {
      id: window.ProjectData.createId(),
      source: 'user',
      title: data.title,
      category: data.category,
      price: Math.round(data.price),
      description: data.description,
      components: data.components.split(',')
        .map(function (item) { return item.trim(); })
        .filter(Boolean)
        .slice(0, 12),
      seller: data.seller,
      phone: window.ProjectData.normalizePhone(data.phone),
      images: pendingImages.slice(),
      createdAt: new Date().toISOString()
    };

    var result = window.StorageService.addProject(project);

    if (!result.ok) {
      showToast(result.error || 'Could not save your listing.', 'error');
      return;
    }

    state.highlightId = project.id;
    state.category = 'all';
    state.sort = 'featured';
    state.query = '';
    els.heroSearch.value = '';
    els.exploreSearch.value = '';
    els.sortSelect.value = 'featured';

    els.form.reset();
    pendingImages.length = 0;
    renderPreviews();
    renderProjects();
    showSuccess(project);

    showToast(
      result.persisted
        ? 'Your project is live in the marketplace.'
        : 'Saved for this session only — local storage is unavailable.',
      result.persisted ? 'success' : 'error'
    );

    scrollToSection('explore');
  }

  function handleReset() {
    pendingImages.length = 0;
    renderPreviews();
    clearAllErrors();
    els.formSuccess.hidden = true;
    els.dropzone.classList.remove('is-dragover');
  }

  function showSuccess(project) {
    els.successText.textContent = '“' + project.title + '” is now live in the marketplace.';
    els.formSuccess.hidden = false;
  }

  /* ---------- images ---------- */
  function handleFiles(fileList) {
    var files = Array.prototype.slice.call(fileList || []);
    var available = MAX_IMAGES - pendingImages.length;

    if (available <= 0) {
      showToast('You can add up to ' + MAX_IMAGES + ' images.', 'error');
      els.imageInput.value = '';
      return;
    }

    var images = files.filter(function (file) {
      return file && file.type && file.type.indexOf('image/') === 0;
    });

    if (!images.length) {
      showToast('Please choose image files only.', 'error');
      els.imageInput.value = '';
      return;
    }

    var batch = images.slice(0, available);
    if (images.length > batch.length) {
      showToast('Only the first ' + batch.length + ' image(s) were added (max ' + MAX_IMAGES + ').', 'error');
    }

    var chain = Promise.resolve();

    batch.forEach(function (file) {
      chain = chain.then(function () {
        if (file.size > MAX_FILE_MB * 1024 * 1024) {
          showToast(file.name + ' is larger than ' + MAX_FILE_MB + 'MB and was skipped.', 'error');
          return null;
        }
        return resizeImage(file).then(function (dataUrl) {
          pendingImages.push(dataUrl);
          renderPreviews();
          return null;
        }).catch(function (error) {
          showToast(error.message || 'Could not process that image.', 'error');
          return null;
        });
      });
    });

    chain.then(function () {
      els.imageInput.value = '';
      var imagesField = els.imageInput.closest('.field');
      if (imagesField) clearFieldError(imagesField);
    });
  }

  function resizeImage(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();

      reader.onerror = function () {
        reject(new Error('Could not read ' + file.name + '.'));
      };

      reader.onload = function (event) {
        var image = new Image();

        image.onerror = function () {
          reject(new Error('Unsupported image file: ' + file.name + '.'));
        };

        image.onload = function () {
          var width = image.width;
          var height = image.height;

          if (width > MAX_IMAGE_EDGE || height > MAX_IMAGE_EDGE) {
            var scale = Math.min(MAX_IMAGE_EDGE / width, MAX_IMAGE_EDGE / height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }

          var canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          var context = canvas.getContext('2d');
          context.fillStyle = '#F3EDE1';
          context.fillRect(0, 0, width, height);
          context.drawImage(image, 0, 0, width, height);

          try {
            resolve(canvas.toDataURL('image/jpeg', 0.82));
          } catch (error) {
            reject(new Error('Could not compress ' + file.name + '.'));
          }
        };

        image.src = event.target.result;
      };

      reader.readAsDataURL(file);
    });
  }

  function renderPreviews() {
    els.previewGrid.innerHTML = pendingImages.map(function (src, index) {
      return '<div class="preview">' +
        '<img src="' + src + '" alt="Selected image ' + (index + 1) + '">' +
        '<button type="button" class="preview__remove" data-remove-image="' + index + '"' +
        ' aria-label="Remove image ' + (index + 1) + '">&#215;</button>' +
        '</div>';
    }).join('');
  }

  /* =======================================================
     Toasts
     ======================================================= */
  function showToast(message, type) {
    var toast = document.createElement('div');
    toast.className = 'toast toast--' + (type || 'info');

    var text = document.createElement('p');
    text.textContent = message;
    toast.appendChild(text);

    els.toastStack.appendChild(toast);

    window.setTimeout(function () {
      toast.classList.add('is-leaving');
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 320);
    }, 4200);
  }
})();