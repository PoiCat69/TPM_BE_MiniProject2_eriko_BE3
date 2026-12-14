import {
  PANEL_TYPES,
  RACK_CAPACITY,
  RESOLUTIONS,
  findBrand,
  findItem,
  getBrands,
  getItems,
  getWarehouseSummary,
  setBrands,
  setItems,
  setWarehouseSummary,
} from './data/state.js';
import {
  calculateStockValue,
  formatRupiah,
  getTodayDateString,
  validateBrand,
  validateItem,
} from './utils/helpers.js';
import {
  createBrand,
  createTelevision,
  deleteBrand,
  deleteTelevision,
  fetchBrands,
  fetchTelevisions,
  updateBrand,
  updateTelevision,
} from './api/client.js';
import {
  clearBrandFieldError,
  clearBrandFieldErrors,
  clearBrandModalFeedback,
  clearFieldError,
  clearFieldErrors,
  fillBrandForm,
  fillForm,
  hideApiErrorBanner,
  renderBrandList,
  renderBrandOptions,
  renderItemList,
  renderSelectOptions,
  renderSummary,
  resetBrandForm,
  resetForm,
  setBrandFormMode,
  setFormMode,
  setLoading,
  showApiErrorBanner,
  showBrandFieldErrors,
  showBrandModalFeedback,
  showFieldErrors,
  showToast,
  updateValuePreview,
} from './ui/render.js';

let editingId = null;
let editingBrandId = null;
let searchTimerId = null;

const form = document.getElementById('tv-form');
const brandSelect = document.getElementById('brandId');
const panelTypeSelect = document.getElementById('panelType');
const resolutionSelect = document.getElementById('resolution');
const stockInput = document.getElementById('stock');
const priceInput = document.getElementById('price');
const dateInput = document.getElementById('dateIn');
const cancelBtn = document.getElementById('cancel-btn');
const searchInput = document.getElementById('search-input');
const filterBrandSelect = document.getElementById('filter-brand');
const retryBtn = document.getElementById('retry-btn');

const manageBrandsBtn = document.getElementById('manage-brands-btn');
const brandModal = document.getElementById('brand-modal');
const closeBrandModalBtn = document.getElementById('close-brand-modal');
const brandForm = document.getElementById('brand-form');
const brandCancelBtn = document.getElementById('brand-cancel-btn');

const renderCurrentState = () => {
  renderItemList(getItems(), {
    onEdit: handleEdit,
    onDelete: handleDelete,
  });
  renderSummary(getWarehouseSummary());
};

const renderBrandDependentUI = () => {
  const brands = getBrands();
  renderBrandOptions(brandSelect, brands, '-- Pilih Merek --', '');
  renderBrandOptions(filterBrandSelect, brands, 'Semua Merek', 'all');
  renderBrandList(brands, {
    onEdit: handleEditBrand,
    onDelete: handleDeleteBrand,
  });
};

const loadTelevisionsOnly = async () => {
  const query = searchInput?.value ?? '';
  const brandId = filterBrandSelect?.value ?? 'all';

  const response = await fetchTelevisions({ search: query, brandId });
  setItems(response?.data ?? []);
  setWarehouseSummary(response?.meta?.warehouseSummary ?? response?.meta?.summary ?? {});
  hideApiErrorBanner();
  renderCurrentState();
};

const loadAllFromServer = async () => {
  const query = searchInput?.value ?? '';
  const brandId = filterBrandSelect?.value ?? 'all';

  const [brandsRes, tvRes] = await Promise.all([
    fetchBrands(),
    fetchTelevisions({ search: query, brandId }),
  ]);

  setBrands(brandsRes?.data ?? []);
  setItems(tvRes?.data ?? []);
  setWarehouseSummary(tvRes?.meta?.warehouseSummary ?? tvRes?.meta?.summary ?? {});

  hideApiErrorBanner();
  renderBrandDependentUI();
  renderCurrentState();
};

const handleValuePreview = () => {
  const stockVal = Number(stockInput?.value ?? 0);
  const priceVal = Number(priceInput?.value ?? 0);
  const estimated = calculateStockValue(stockVal, priceVal);
  updateValuePreview(formatRupiah(estimated));
};

const handleEdit = (id) => {
  const item = findItem(id);
  if (!item) return;

  clearFieldErrors();
  fillForm(item);
  editingId = Number(id);
  setFormMode('edit');
  handleValuePreview();

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  form?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
};

const handleDelete = async (id) => {
  const item = findItem(id);
  if (!item) return;

  const brandLabel = item.brand?.name ?? 'TV';
  const confirmed = window.confirm(
    `Hapus ${brandLabel} ${item.model} (${item.stock} unit) dari gudang?`
  );
  if (!confirmed) return;

  try {
    setLoading(true, 'Menghapus data TV dari database…');
    await deleteTelevision(id);

    if (editingId === Number(id)) {
      editingId = null;
      resetForm();
      setFormMode('add');
    }

    await loadAllFromServer();
    showToast('Data TV dihapus dari gudang', 'success');
  } catch (error) {
    const message = error?.message || 'Gagal menghapus data TV, coba lagi';
    showApiErrorBanner(message);
    showToast(message, 'error');
  } finally {
    setLoading(false);
  }
};

const handleFormSubmit = async (event) => {
  event.preventDefault();
  if (!form) return;

  const rawData = Object.fromEntries(new FormData(form));
  const {
    model = '',
    brandId = '',
    screenSize = '',
    panelType = '',
    resolution = '',
    stock = '',
    price = '',
    rackLocation = '',
    dateIn = '',
    notes = '',
  } = rawData;

  const toNumberOrEmpty = (val) => {
    const trimmed = String(val).trim();
    return trimmed === '' ? '' : Number(trimmed);
  };

  const payload = {
    model: String(model).trim(),
    brandId: toNumberOrEmpty(brandId),
    screenSize: toNumberOrEmpty(screenSize),
    panelType: String(panelType).trim(),
    resolution: String(resolution).trim(),
    stock: toNumberOrEmpty(stock),
    price: toNumberOrEmpty(price),
    rackLocation: String(rackLocation).trim().toUpperCase(),
    dateIn: String(dateIn).trim(),
    notes: String(notes).trim(),
  };

  clearFieldErrors();
  const errors = validateItem(payload, {
    brands: getBrands(),
    panelTypes: PANEL_TYPES,
    resolutions: RESOLUTIONS,
    rackCapacity: RACK_CAPACITY,
  });

  const errorKeys = Object.keys(errors);
  if (errorKeys.length > 0) {
    showFieldErrors(errors);
    document.getElementById(errorKeys[0])?.focus();
    showToast('Periksa kembali isian yang ditandai merah', 'error');
    return;
  }

  try {
    setLoading(true, editingId ? 'Memperbarui data TV…' : 'Menyimpan data TV ke database…');

    if (editingId) {
      await updateTelevision(editingId, payload);
      showToast('Data TV diperbarui di database', 'success');
    } else {
      await createTelevision(payload);
      showToast('TV baru tersimpan di database', 'success');
    }

    editingId = null;
    resetForm();
    setFormMode('add');
    await loadAllFromServer();
  } catch (error) {
    if (error?.errors && typeof error.errors === 'object') {
      showFieldErrors(error.errors);
      const firstKey = Object.keys(error.errors)[0];
      if (firstKey) document.getElementById(firstKey)?.focus();
    }
    const message = error?.message || 'Gagal menyimpan data, coba lagi';
    showToast(message, 'error');
  } finally {
    setLoading(false);
  }
};

const handleCancelEdit = () => {
  editingId = null;
  resetForm();
  setFormMode('add');
};

const handleSearchInput = () => {
  if (searchTimerId) {
    clearTimeout(searchTimerId);
  }
  searchTimerId = setTimeout(async () => {
    try {
      await loadTelevisionsOnly();
    } catch (error) {
      const message = error?.message || 'Gagal memfilter daftar TV';
      showApiErrorBanner(message);
      showToast(message, 'error');
    }
  }, 250);
};

const handleBrandFilterChange = async () => {
  try {
    setLoading(true, 'Memfilter inventaris TV…');
    await loadTelevisionsOnly();
  } catch (error) {
    const message = error?.message || 'Gagal memfilter daftar TV';
    showApiErrorBanner(message);
    showToast(message, 'error');
  } finally {
    setLoading(false);
  }
};

const handleRetryLoad = async () => {
  try {
    setLoading(true, 'Menghubungkan ulang ke server…');
    await loadAllFromServer();
    showToast('Data inventaris berhasil dimuat ulang', 'success');
  } catch (error) {
    const message = error?.message || 'Gagal memuat data dari server';
    showApiErrorBanner(message);
    showToast(message, 'error');
  } finally {
    setLoading(false);
  }
};

const handleOpenBrandModal = () => {
  if (!brandModal) return;
  editingBrandId = null;
  resetBrandForm();
  setBrandFormMode('add');
  clearBrandModalFeedback();
  renderBrandList(getBrands(), {
    onEdit: handleEditBrand,
    onDelete: handleDeleteBrand,
  });
  brandModal.showModal();
  document.getElementById('brand-name')?.focus();
};

const handleCloseBrandModal = () => {
  editingBrandId = null;
  resetBrandForm();
  setBrandFormMode('add');
  clearBrandModalFeedback();
  if (brandModal?.open) {
    brandModal.close();
  }
};

const handleEditBrand = (id) => {
  const brand = findBrand(id);
  if (!brand) return;

  clearBrandFieldErrors();
  clearBrandModalFeedback();
  fillBrandForm(brand);
  editingBrandId = Number(id);
  setBrandFormMode('edit');
  document.getElementById('brand-name')?.focus();
};

const handleCancelBrandEdit = () => {
  editingBrandId = null;
  resetBrandForm();
  setBrandFormMode('add');
  clearBrandModalFeedback();
};

const handleBrandFormSubmit = async (event) => {
  event.preventDefault();
  if (!brandForm) return;

  const raw = Object.fromEntries(new FormData(brandForm));
  const payload = {
    name: String(raw.name ?? '').trim(),
    country: String(raw.country ?? '').trim(),
  };

  clearBrandFieldErrors();
  clearBrandModalFeedback();
  const errors = validateBrand(payload);

  if (Object.keys(errors).length > 0) {
    showBrandFieldErrors(errors);
    showBrandModalFeedback('Periksa kembali isian merek yang ditandai merah', 'error');
    return;
  }

  try {
    setLoading(true, editingBrandId ? 'Memperbarui merek…' : 'Menambahkan merek baru…');

    if (editingBrandId) {
      await updateBrand(editingBrandId, payload);
      showBrandModalFeedback('Data merek berhasil diperbarui', 'success');
      showToast('Data merek berhasil diperbarui', 'success');
    } else {
      await createBrand(payload);
      showBrandModalFeedback('Merek baru berhasil ditambahkan', 'success');
      showToast('Merek baru berhasil ditambahkan', 'success');
    }

    editingBrandId = null;
    resetBrandForm();
    setBrandFormMode('add');
    await loadAllFromServer();
  } catch (error) {
    if (error?.errors && typeof error.errors === 'object') {
      showBrandFieldErrors(error.errors);
    }
    const message = error?.message || 'Gagal menyimpan data merek';
    showBrandModalFeedback(message, 'error');
    showToast(message, 'error');
  } finally {
    setLoading(false);
  }
};

const handleDeleteBrand = async (id) => {
  const brand = findBrand(id);
  if (!brand) return;

  const confirmed = window.confirm(`Hapus merek "${brand.name}"?`);
  if (!confirmed) return;

  clearBrandModalFeedback();
  try {
    setLoading(true, 'Menghapus merek…');
    await deleteBrand(id);

    if (editingBrandId === Number(id)) {
      editingBrandId = null;
      resetBrandForm();
      setBrandFormMode('add');
    }

    await loadAllFromServer();
    showBrandModalFeedback(`Merek "${brand.name}" berhasil dihapus`, 'success');
    showToast(`Merek "${brand.name}" dihapus`, 'success');
  } catch (error) {
    const message = error?.message || 'Gagal menghapus merek';
    showBrandModalFeedback(message, 'error');
    showToast(message, 'error');
  } finally {
    setLoading(false);
  }
};

const bindEvents = () => {
  form?.addEventListener('submit', handleFormSubmit);
  cancelBtn?.addEventListener('click', handleCancelEdit);
  searchInput?.addEventListener('input', handleSearchInput);
  filterBrandSelect?.addEventListener('change', handleBrandFilterChange);
  stockInput?.addEventListener('input', handleValuePreview);
  priceInput?.addEventListener('input', handleValuePreview);
  retryBtn?.addEventListener('click', handleRetryLoad);

  form?.addEventListener('input', (event) => {
    const target = event.target;
    if (target?.id) clearFieldError(target.id);
  });

  form?.addEventListener('change', (event) => {
    const target = event.target;
    if (target?.id) clearFieldError(target.id);
  });

  manageBrandsBtn?.addEventListener('click', handleOpenBrandModal);
  closeBrandModalBtn?.addEventListener('click', handleCloseBrandModal);
  brandForm?.addEventListener('submit', handleBrandFormSubmit);
  brandCancelBtn?.addEventListener('click', handleCancelBrandEdit);

  brandForm?.addEventListener('input', (event) => {
    const target = event.target;
    if (target?.id) clearBrandFieldError(target.id);
  });

  brandModal?.addEventListener('click', (event) => {
    if (event.target === brandModal) {
      handleCloseBrandModal();
    }
  });
};

const init = async () => {
  renderBrandOptions(brandSelect, [], '-- Pilih Merek --', '');
  renderBrandOptions(filterBrandSelect, [], 'Semua Merek', 'all');
  renderSelectOptions(panelTypeSelect, PANEL_TYPES, '-- Pilih Panel --');
  renderSelectOptions(resolutionSelect, RESOLUTIONS, '-- Pilih Resolusi --');

  if (dateInput) {
    dateInput.value = getTodayDateString();
  }

  bindEvents();
  updateValuePreview('Rp 0');

  try {
    setLoading(true, 'Memuat data inventaris TV dari server…');
    await loadAllFromServer();
  } catch (error) {
    const message = error?.message || 'Gagal memuat data awal dari server';
    showApiErrorBanner(message);
    showToast(message, 'error');
  } finally {
    setLoading(false);
  }
};

init();
