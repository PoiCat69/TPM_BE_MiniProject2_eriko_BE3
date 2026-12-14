const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export const formatRupiah = (amount) => {
  const numericAmount = Number(amount);
  return rupiahFormatter.format(Number.isFinite(numericAmount) ? numericAmount : 0);
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const calculateStockValue = (stock, price) => {
  const s = Number(stock);
  const p = Number(price);
  if (!Number.isFinite(s) || !Number.isFinite(p) || s < 0 || p < 0) {
    return 0;
  }
  return Math.round(s * p);
};

const RACK_PATTERN = /^[A-Z]-\d{2}$/;

const isValidCalendarDate = (dateStr) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

export const validateItem = (
  {
    model = '',
    brandId = '',
    screenSize,
    panelType = '',
    resolution = '',
    stock,
    price,
    rackLocation = '',
    dateIn = '',
    notes = '',
  } = {},
  { brands = [], panelTypes = [], resolutions = [], rackCapacity = 200 } = {}
) => {
  const errors = {};
  const trimmedModel = String(model).trim();
  const trimmedRack = String(rackLocation).trim().toUpperCase();
  const trimmedNotes = String(notes).trim();

  if (!trimmedModel) {
    errors.model = 'Nama model TV wajib diisi';
  } else if (trimmedModel.length < 2 || trimmedModel.length > 60) {
    errors.model = 'Nama model TV harus antara 2 hingga 60 karakter';
  }

  const parsedBrandId = Number(brandId);
  if (
    !brandId ||
    !Number.isInteger(parsedBrandId) ||
    !brands.some((item) => Number(item.id) === parsedBrandId)
  ) {
    errors.brandId = 'Pilih merek TV yang valid';
  }

  const parsedScreen = Number(screenSize);
  if (
    screenSize === '' ||
    screenSize === null ||
    screenSize === undefined ||
    !Number.isInteger(parsedScreen)
  ) {
    errors.screenSize = 'Ukuran layar wajib diisi dengan bilangan bulat';
  } else if (parsedScreen < 19 || parsedScreen > 100) {
    errors.screenSize = 'Ukuran layar harus antara 19 hingga 100 inci';
  }

  if (!panelType || !panelTypes.some((item) => item.id === panelType)) {
    errors.panelType = 'Pilih jenis panel yang valid';
  }

  if (!resolution || !resolutions.some((item) => item.id === resolution)) {
    errors.resolution = 'Pilih resolusi yang valid';
  }

  const parsedStock = Number(stock);
  if (stock === '' || stock === null || stock === undefined || !Number.isInteger(parsedStock)) {
    errors.stock = 'Jumlah stok wajib diisi dengan bilangan bulat';
  } else if (parsedStock < 0) {
    errors.stock = 'Jumlah stok minimal 0 unit';
  } else if (parsedStock > rackCapacity) {
    errors.stock = `Kapasitas rak gudang terlampaui (maks ${rackCapacity} unit per lokasi rak)`;
  }

  const parsedPrice = Number(price);
  if (price === '' || price === null || price === undefined || !Number.isInteger(parsedPrice)) {
    errors.price = 'Harga per unit wajib diisi dengan bilangan bulat';
  } else if (parsedPrice < 500000 || parsedPrice > 200000000) {
    errors.price = 'Harga per unit harus antara Rp 500.000 hingga Rp 200.000.000';
  }

  if (!trimmedRack) {
    errors.rackLocation = 'Lokasi rak wajib diisi';
  } else if (!RACK_PATTERN.test(trimmedRack)) {
    errors.rackLocation = 'Format rak harus seperti A-01';
  }

  if (!dateIn) {
    errors.dateIn = 'Tanggal masuk wajib diisi';
  } else if (!isValidCalendarDate(dateIn)) {
    errors.dateIn = 'Format tanggal tidak valid';
  } else if (dateIn > getTodayDateString()) {
    errors.dateIn = 'Tanggal masuk tidak boleh di masa depan';
  }

  if (trimmedNotes.length > 120) {
    errors.notes = 'Catatan maksimal 120 karakter';
  }

  return errors;
};

export const validateBrand = ({ name = '', country = '' } = {}) => {
  const errors = {};
  const trimmedName = String(name).trim();
  const trimmedCountry = String(country).trim();

  if (!trimmedName) {
    errors.name = 'Nama merek wajib diisi';
  } else if (trimmedName.length < 2 || trimmedName.length > 60) {
    errors.name = 'Nama merek harus antara 2 hingga 60 karakter';
  }

  if (trimmedCountry.length > 60) {
    errors.country = 'Negara asal maksimal 60 karakter';
  }

  return errors;
};
