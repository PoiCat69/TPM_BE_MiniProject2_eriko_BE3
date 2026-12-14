import {
  LOW_STOCK_THRESHOLD,
  PANEL_TYPES,
  RACK_CAPACITY,
  RESOLUTIONS,
  findOption,
} from '../data/state.js';
import { formatDate, formatRupiah, getTodayDateString } from '../utils/helpers.js';

const FORM_FIELD_IDS = [
  'model',
  'brandId',
  'screenSize',
  'panelType',
  'resolution',
  'stock',
  'price',
  'rackLocation',
  'dateIn',
  'notes',
];

const BRAND_FIELD_MAP = {
  name: { inputId: 'brand-name', errorId: 'error-brand-name' },
  country: { inputId: 'brand-country', errorId: 'error-brand-country' },
};

const getEl = (id) => document.getElementById(id);

export const renderSelectOptions = (
  selectEl,
  options,
  placeholderLabel,
  placeholderValue = ''
) => {
  if (!selectEl) return;

  const placeholder = document.createElement('option');
  placeholder.value = placeholderValue;
  placeholder.textContent = placeholderLabel;

  const optionEls = options.map(({ id, label }) => {
    const option = document.createElement('option');
    option.value = id;
    option.textContent = label;
    return option;
  });

  selectEl.replaceChildren(placeholder, ...optionEls);
};

export const renderBrandOptions = (
  selectEl,
  brands,
  placeholderLabel,
  placeholderValue = ''
) => {
  if (!selectEl) return;

  const previousValue = selectEl.value;
  const placeholder = document.createElement('option');
  placeholder.value = placeholderValue;
  placeholder.textContent = placeholderLabel;

  const optionEls = brands.map((brand) => {
    const option = document.createElement('option');
    option.value = String(brand.id);
    option.textContent = brand.name;
    return option;
  });

  selectEl.replaceChildren(placeholder, ...optionEls);

  if (
    previousValue &&
    Array.from(selectEl.options).some((opt) => opt.value === previousValue)
  ) {
    selectEl.value = previousValue;
  } else {
    selectEl.value = placeholderValue;
  }
};

export const renderItemList = (items, { onEdit, onDelete }) => {
  const tbody = getEl('tv-list');
  if (!tbody) return;

  if (!items.length) {
    const emptyRow = document.createElement('tr');
    const emptyCell = document.createElement('td');
    emptyCell.colSpan = 7;
    emptyCell.className = 'empty-state';
    emptyCell.textContent = 'Belum ada TV yang cocok dengan pencarian';
    emptyRow.appendChild(emptyCell);
    tbody.replaceChildren(emptyRow);
    return;
  }

  const rows = items.map((item) => {
    const {
      id,
      model,
      brand,
      screenSize,
      panelType,
      resolution,
      stock,
      price,
      rackLocation,
      dateIn,
      notes,
      totalValue,
    } = item;

    const brandLabel = brand?.name ?? 'Tanpa Merek';
    const panelLabel = findOption(PANEL_TYPES, panelType)?.label ?? panelType;
    const resLabel = findOption(RESOLUTIONS, resolution)?.label ?? resolution;
    const numericStock = Number(stock) || 0;
    const isLowStock = numericStock <= LOW_STOCK_THRESHOLD;

    const row = document.createElement('tr');

    const modelCell = document.createElement('td');
    const modelBox = document.createElement('div');
    modelBox.className = 'model-cell';

    const modelTitle = document.createElement('strong');
    modelTitle.textContent = model;
    modelBox.appendChild(modelTitle);

    const subInfo = document.createElement('span');
    subInfo.className = 'subtext';
    subInfo.textContent = `${brandLabel} · Masuk ${formatDate(dateIn)}`;
    modelBox.appendChild(subInfo);

    if (notes) {
      const notesEl = document.createElement('span');
      notesEl.className = 'note-text';
      notesEl.textContent = notes;
      modelBox.appendChild(notesEl);
    }
    modelCell.appendChild(modelBox);

    const specCell = document.createElement('td');
    specCell.className = 'spec-cell';
    specCell.textContent = `${screenSize}" · ${panelLabel} · ${resLabel}`;

    const rackCell = document.createElement('td');
    const rackLabel = document.createElement('span');
    rackLabel.className = 'rack-label';
    rackLabel.textContent = rackLocation;
    rackCell.appendChild(rackLabel);

    const stockCell = document.createElement('td');
    const stockBox = document.createElement('div');
    stockBox.className = 'stock-cell';

    const stockText = document.createElement('span');
    stockText.className = 'stock-count';
    stockText.textContent = `${numericStock.toLocaleString('id-ID')} unit`;
    stockBox.appendChild(stockText);

    const capacityBar = document.createElement('div');
    capacityBar.className = 'capacity-bar';
    capacityBar.setAttribute('aria-hidden', 'true');
    capacityBar.title = `${numericStock} dari ${RACK_CAPACITY} unit kapasitas rak`;

    const capacityFill = document.createElement('div');
    capacityFill.className = isLowStock
      ? 'capacity-fill capacity-fill--low'
      : 'capacity-fill';
    const ratioPercent =
      numericStock > 0
        ? Math.max(Math.min(numericStock / RACK_CAPACITY, 1) * 100, 2)
        : 0;
    capacityFill.style.width = `${ratioPercent}%`;
    capacityBar.appendChild(capacityFill);
    stockBox.appendChild(capacityBar);

    if (isLowStock) {
      const lowTag = document.createElement('span');
      lowTag.className = 'tag-low';
      lowTag.textContent = 'Stok menipis';
      stockBox.appendChild(lowTag);
    }
    stockCell.appendChild(stockBox);

    const priceCell = document.createElement('td');
    priceCell.className = 'num';
    priceCell.textContent = formatRupiah(price);

    const totalCell = document.createElement('td');
    totalCell.className = 'num';
    totalCell.textContent = formatRupiah(totalValue);

    const actionCell = document.createElement('td');
    const actionGroup = document.createElement('div');
    actionGroup.className = 'action-group';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-sm btn-edit';
    editBtn.dataset.id = String(id);
    editBtn.textContent = 'Edit';
    editBtn.setAttribute('aria-label', `Edit ${model}`);
    editBtn.addEventListener('click', () => onEdit(id));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-sm btn-delete';
    deleteBtn.dataset.id = String(id);
    deleteBtn.textContent = 'Hapus';
    deleteBtn.setAttribute('aria-label', `Hapus ${model}`);
    deleteBtn.addEventListener('click', () => onDelete(id));

    actionGroup.append(editBtn, deleteBtn);
    actionCell.appendChild(actionGroup);

    row.append(modelCell, specCell, rackCell, stockCell, priceCell, totalCell, actionCell);
    return row;
  });

  tbody.replaceChildren(...rows);
};

export const renderSummary = ({ modelCount, totalUnits, totalValue, lowStockCount }) => {
  const modelsEl = getEl('summary-models');
  const unitsEl = getEl('summary-units');
  const valueEl = getEl('summary-value');
  const lowEl = getEl('summary-low');

  if (modelsEl) modelsEl.textContent = `${modelCount} model`;
  if (unitsEl) unitsEl.textContent = `${Number(totalUnits).toLocaleString('id-ID')} unit`;
  if (valueEl) valueEl.textContent = formatRupiah(totalValue);
  if (lowEl) {
    lowEl.textContent = `${lowStockCount} model`;
    lowEl.classList.toggle('summary-value--alert', lowStockCount > 0);
  }
};

export const renderBrandList = (brands, { onEdit, onDelete }) => {
  const listEl = getEl('brand-list');
  if (!listEl) return;

  if (!brands.length) {
    const empty = document.createElement('li');
    empty.className = 'brand-empty';
    empty.textContent = 'Belum ada merek TV terdaftar.';
    listEl.replaceChildren(empty);
    return;
  }

  const items = brands.map((brand) => {
    const li = document.createElement('li');
    li.className = 'brand-item';

    const meta = document.createElement('div');
    meta.className = 'brand-meta';

    const titleRow = document.createElement('div');
    titleRow.className = 'brand-title-row';

    const nameEl = document.createElement('strong');
    nameEl.textContent = brand.name;

    const slugBadge = document.createElement('span');
    slugBadge.className = 'brand-slug-badge';
    slugBadge.textContent = brand.slug;

    titleRow.append(nameEl, slugBadge);

    const sub = document.createElement('span');
    sub.className = 'brand-sub';
    const tvCount = Number(brand.televisionCount) || 0;
    const countryLabel = brand.country ? `${brand.country} · ` : '';
    sub.textContent = `${countryLabel}${tvCount} model TV`;

    meta.append(titleRow, sub);

    const actions = document.createElement('div');
    actions.className = 'action-group';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-sm btn-edit';
    editBtn.textContent = 'Edit';
    editBtn.setAttribute('aria-label', `Edit merek ${brand.name}`);
    editBtn.addEventListener('click', () => onEdit(brand.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-sm btn-delete';
    deleteBtn.textContent = 'Hapus';
    deleteBtn.setAttribute('aria-label', `Hapus merek ${brand.name}`);
    deleteBtn.addEventListener('click', () => onDelete(brand.id));

    actions.append(editBtn, deleteBtn);
    li.append(meta, actions);
    return li;
  });

  listEl.replaceChildren(...items);
};

export const showFieldErrors = (errors = {}) => {
  Object.entries(errors).forEach(([field, message]) => {
    const input = getEl(field);
    const errorEl = getEl(`error-${field}`);

    if (input) {
      input.classList.add('invalid');
      input.setAttribute('aria-invalid', 'true');
    }
    if (errorEl) {
      errorEl.textContent = message;
    }
  });
};

export const clearFieldError = (field) => {
  const input = getEl(field);
  const errorEl = getEl(`error-${field}`);

  if (input) {
    input.classList.remove('invalid');
    input.setAttribute('aria-invalid', 'false');
  }
  if (errorEl) {
    errorEl.textContent = '';
  }
};

export const clearFieldErrors = () => {
  FORM_FIELD_IDS.forEach((field) => clearFieldError(field));
};

export const showBrandFieldErrors = (errors = {}) => {
  Object.entries(errors).forEach(([field, message]) => {
    const mapping = BRAND_FIELD_MAP[field];
    if (!mapping) return;

    const input = getEl(mapping.inputId);
    const errorEl = getEl(mapping.errorId);
    if (input) {
      input.classList.add('invalid');
      input.setAttribute('aria-invalid', 'true');
    }
    if (errorEl) {
      errorEl.textContent = message;
    }
  });
};

export const clearBrandFieldError = (inputId) => {
  const entry = Object.values(BRAND_FIELD_MAP).find((item) => item.inputId === inputId);
  if (!entry) return;

  const input = getEl(entry.inputId);
  const errorEl = getEl(entry.errorId);
  if (input) {
    input.classList.remove('invalid');
    input.setAttribute('aria-invalid', 'false');
  }
  if (errorEl) {
    errorEl.textContent = '';
  }
};

export const clearBrandFieldErrors = () => {
  Object.values(BRAND_FIELD_MAP).forEach(({ inputId }) => clearBrandFieldError(inputId));
};

export const fillBrandForm = ({ name = '', country = '' } = {}) => {
  const nameInput = getEl('brand-name');
  const countryInput = getEl('brand-country');
  if (nameInput) nameInput.value = name ?? '';
  if (countryInput) countryInput.value = country ?? '';
};

export const resetBrandForm = () => {
  const brandForm = getEl('brand-form');
  if (brandForm) brandForm.reset();
  clearBrandFieldErrors();
};

export const setBrandFormMode = (mode) => {
  const submitBtn = getEl('brand-submit-btn');
  const cancelBtn = getEl('brand-cancel-btn');
  const isEdit = mode === 'edit';

  if (submitBtn) {
    submitBtn.textContent = isEdit ? 'Perbarui Merek' : 'Tambah Merek';
  }
  if (cancelBtn) {
    cancelBtn.hidden = !isEdit;
  }
};

export const showBrandModalFeedback = (message, type = 'info') => {
  const el = getEl('brand-modal-feedback');
  if (!el) return;

  el.textContent = message;
  el.className = `modal-feedback modal-feedback--${type}`;
  el.hidden = false;
};

export const clearBrandModalFeedback = () => {
  const el = getEl('brand-modal-feedback');
  if (!el) return;

  el.textContent = '';
  el.className = 'modal-feedback';
  el.hidden = true;
};

export const fillForm = ({
  model,
  brandId,
  screenSize,
  panelType,
  resolution,
  stock,
  price,
  rackLocation,
  dateIn,
  notes = '',
}) => {
  const setVal = (id, val) => {
    const el = getEl(id);
    if (el) el.value = val ?? '';
  };

  setVal('model', model);
  setVal('brandId', brandId ? String(brandId) : '');
  setVal('screenSize', screenSize);
  setVal('panelType', panelType);
  setVal('resolution', resolution);
  setVal('stock', stock);
  setVal('price', price);
  setVal('rackLocation', rackLocation);
  setVal('dateIn', dateIn);
  setVal('notes', notes);
};

export const resetForm = () => {
  const form = getEl('tv-form');
  if (form) form.reset();

  const dateInput = getEl('dateIn');
  if (dateInput) dateInput.value = getTodayDateString();

  clearFieldErrors();
  updateValuePreview('Rp 0');
};

export const setFormMode = (mode) => {
  const titleEl = getEl('form-title');
  const submitBtn = getEl('submit-btn');
  const cancelBtn = getEl('cancel-btn');
  const isEdit = mode === 'edit';

  if (titleEl) {
    titleEl.textContent = isEdit ? 'Edit data TV' : 'Tambah TV ke gudang';
  }
  if (submitBtn) {
    submitBtn.textContent = isEdit ? 'Perbarui TV' : 'Simpan TV';
  }
  if (cancelBtn) {
    cancelBtn.hidden = !isEdit;
  }
};

export const setLoading = (isLoading, message = 'Memuat data…') => {
  const overlay = getEl('loading-overlay');
  const messageEl = getEl('loading-message');
  const submitBtn = getEl('submit-btn');
  const cancelBtn = getEl('cancel-btn');
  const brandSubmitBtn = getEl('brand-submit-btn');
  const brandCancelBtn = getEl('brand-cancel-btn');

  if (messageEl) messageEl.textContent = message;
  if (overlay) overlay.hidden = !isLoading;
  if (submitBtn) submitBtn.disabled = isLoading;
  if (cancelBtn) cancelBtn.disabled = isLoading;
  if (brandSubmitBtn) brandSubmitBtn.disabled = isLoading;
  if (brandCancelBtn) brandCancelBtn.disabled = isLoading;
};

export const showApiErrorBanner = (message) => {
  const banner = getEl('api-error-banner');
  const textEl = getEl('api-error-text');
  if (textEl) textEl.textContent = message;
  if (banner) banner.hidden = false;
};

export const hideApiErrorBanner = () => {
  const banner = getEl('api-error-banner');
  if (banner) banner.hidden = true;
};

export const showToast = (message, type = 'info') => {
  const container = getEl('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
};

export const updateValuePreview = (text) => {
  const previewEl = getEl('value-preview');
  if (previewEl) previewEl.textContent = text;
};
