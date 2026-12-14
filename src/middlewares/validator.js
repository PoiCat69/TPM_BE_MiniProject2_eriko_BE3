import { appConfig } from '../config/app.config.js';
import { AppError } from '../utils/response.js';

const RACK_PATTERN = /^[A-Z]-\d{2}$/;
const SLUG_PATTERN = /^[a-z0-9-]+$/;

const slugify = (text) =>
  String(text ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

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

const parseStrictInteger = (val) => {
  if (typeof val === 'boolean' || val === null || val === undefined) return NaN;
  if (typeof val === 'string' && val.trim() === '') return NaN;
  const num = Number(val);
  return Number.isInteger(num) ? num : NaN;
};

const isPlainObject = (val) =>
  Boolean(val) && typeof val === 'object' && !Array.isArray(val);

export const validateIdParam = (paramName = 'id') => (req, _res, next) => {
  const raw = req.params[paramName];
  const parsed = Number(raw);

  if (!/^\d+$/.test(String(raw ?? '')) || !Number.isSafeInteger(parsed) || parsed <= 0) {
    return next(
      new AppError(400, `Parameter "${paramName}" harus berupa bilangan bulat positif`)
    );
  }

  return next();
};

export const validateBrandPayload = ({ partial = false } = {}) => (req, _res, next) => {
  if (!isPlainObject(req.body)) {
    return next(new AppError(400, 'Request body harus berupa objek JSON yang valid'));
  }

  const body = req.body;
  const allowedKeys = ['name', 'slug', 'country'];
  const hasAnyKey = allowedKeys.some((key) => Object.hasOwn(body, key));

  if (partial && !hasAnyKey) {
    return next(
      new AppError(400, 'Minimal satu field merek (name, slug, atau country) harus dikirim')
    );
  }

  const errors = {};
  const validated = {};

  if (!partial || Object.hasOwn(body, 'name')) {
    if (body.name === undefined || body.name === null || body.name === '') {
      errors.name = 'Nama merek wajib diisi';
    } else if (typeof body.name !== 'string') {
      errors.name = 'Nama merek harus berupa teks';
    } else {
      const trimmedName = body.name.trim();
      if (!trimmedName) {
        errors.name = 'Nama merek wajib diisi';
      } else if (trimmedName.length < 2 || trimmedName.length > 60) {
        errors.name = 'Nama merek harus antara 2 hingga 60 karakter';
      } else {
        validated.name = trimmedName;
      }
    }
  }

  const hasSlugKey = Object.hasOwn(body, 'slug');
  const isCreate = req.method === 'POST';

  if (hasSlugKey) {
    if (body.slug === undefined || body.slug === null) {
      if (isCreate && validated.name) {
        const autoSlug = slugify(validated.name);
        if (!autoSlug || autoSlug.length < 2 || autoSlug.length > 50 || !SLUG_PATTERN.test(autoSlug)) {
          errors.slug = 'Slug merek tidak dapat dibuat otomatis dari nama tersebut';
        } else {
          validated.slug = autoSlug;
        }
      } else if (partial) {
        errors.slug = 'Slug merek tidak boleh kosong';
      }
    } else if (typeof body.slug !== 'string') {
      errors.slug = 'Slug merek harus berupa teks';
    } else {
      const trimmedSlug = body.slug.trim().toLowerCase();
      if (!trimmedSlug) {
        if (isCreate && validated.name) {
          const autoSlug = slugify(validated.name);
          if (!autoSlug || autoSlug.length < 2 || autoSlug.length > 50 || !SLUG_PATTERN.test(autoSlug)) {
            errors.slug = 'Slug merek tidak dapat dibuat otomatis dari nama tersebut';
          } else {
            validated.slug = autoSlug;
          }
        } else if (partial || !isCreate) {
          errors.slug = 'Slug merek tidak boleh kosong';
        }
      } else if (trimmedSlug.length < 2 || trimmedSlug.length > 50 || !SLUG_PATTERN.test(trimmedSlug)) {
        errors.slug = 'Slug merek harus 2-50 karakter huruf kecil, angka, atau tanda hubung (-)';
      } else {
        validated.slug = trimmedSlug;
      }
    }
  } else if (isCreate && validated.name) {
    const autoSlug = slugify(validated.name);
    if (!autoSlug || autoSlug.length < 2 || autoSlug.length > 50 || !SLUG_PATTERN.test(autoSlug)) {
      errors.slug = 'Slug merek harus 2-50 karakter huruf kecil, angka, atau tanda hubung (-)';
    } else {
      validated.slug = autoSlug;
    }
  }

  if (Object.hasOwn(body, 'country')) {
    if (body.country === undefined || body.country === null) {
      validated.country = null;
    } else if (typeof body.country !== 'string') {
      errors.country = 'Negara asal harus berupa teks';
    } else {
      const trimmedCountry = body.country.trim();
      if (!trimmedCountry) {
        validated.country = null;
      } else if (trimmedCountry.length > 60) {
        errors.country = 'Negara asal maksimal 60 karakter';
      } else {
        validated.country = trimmedCountry;
      }
    }
  } else if (!partial) {
    validated.country = null;
  }

  if (Object.keys(errors).length > 0) {
    return next(new AppError(400, 'Validasi data merek gagal', errors));
  }

  req.validatedBody = validated;
  return next();
};

export const validateTelevisionPayload = ({ partial = false } = {}) => (req, _res, next) => {
  if (!isPlainObject(req.body)) {
    return next(new AppError(400, 'Request body harus berupa objek JSON yang valid'));
  }

  const body = req.body;
  const allowedKeys = [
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
  const hasAnyKey = allowedKeys.some((key) => Object.hasOwn(body, key));

  if (partial && !hasAnyKey) {
    return next(
      new AppError(400, 'Minimal satu field televisi harus dikirim untuk pembaruan')
    );
  }

  const errors = {};
  const validated = {};

  if (!partial || Object.hasOwn(body, 'model')) {
    if (body.model === undefined || body.model === null || body.model === '') {
      errors.model = 'Nama model TV wajib diisi';
    } else if (typeof body.model !== 'string') {
      errors.model = 'Nama model TV harus berupa teks';
    } else {
      const trimmedModel = body.model.trim();
      if (!trimmedModel) {
        errors.model = 'Nama model TV wajib diisi';
      } else if (trimmedModel.length < 2 || trimmedModel.length > 60) {
        errors.model = 'Nama model TV harus antara 2 hingga 60 karakter';
      } else {
        validated.model = trimmedModel;
      }
    }
  }

  if (!partial || Object.hasOwn(body, 'brandId')) {
    const parsedBrandId = parseStrictInteger(body.brandId);
    if (!Number.isSafeInteger(parsedBrandId) || parsedBrandId <= 0) {
      errors.brandId = 'Merek TV wajib dipilih dengan ID yang valid';
    } else {
      validated.brandId = parsedBrandId;
    }
  }

  if (!partial || Object.hasOwn(body, 'screenSize')) {
    const parsedScreen = parseStrictInteger(body.screenSize);
    if (Number.isNaN(parsedScreen)) {
      errors.screenSize = 'Ukuran layar wajib diisi dengan bilangan bulat';
    } else if (parsedScreen < 19 || parsedScreen > 100) {
      errors.screenSize = 'Ukuran layar harus antara 19 hingga 100 inci';
    } else {
      validated.screenSize = parsedScreen;
    }
  }

  if (!partial || Object.hasOwn(body, 'panelType')) {
    if (typeof body.panelType !== 'string' || !body.panelType.trim()) {
      errors.panelType = 'Pilih jenis panel yang valid';
    } else {
      const normalizedPanel = body.panelType.trim().toLowerCase();
      if (!appConfig.allowedPanelTypes.includes(normalizedPanel)) {
        errors.panelType = `Jenis panel harus salah satu dari: ${appConfig.allowedPanelTypes.join(', ')}`;
      } else {
        validated.panelType = normalizedPanel;
      }
    }
  }

  if (!partial || Object.hasOwn(body, 'resolution')) {
    if (typeof body.resolution !== 'string' || !body.resolution.trim()) {
      errors.resolution = 'Pilih resolusi yang valid';
    } else {
      const normalizedResolution = body.resolution.trim().toLowerCase();
      if (!appConfig.allowedResolutions.includes(normalizedResolution)) {
        errors.resolution = `Resolusi harus salah satu dari: ${appConfig.allowedResolutions.join(', ')}`;
      } else {
        validated.resolution = normalizedResolution;
      }
    }
  }

  if (!partial || Object.hasOwn(body, 'stock')) {
    const parsedStock = parseStrictInteger(body.stock);
    if (Number.isNaN(parsedStock)) {
      errors.stock = 'Jumlah stok wajib diisi dengan bilangan bulat';
    } else if (parsedStock < 0) {
      errors.stock = 'Jumlah stok minimal 0 unit';
    } else if (parsedStock > appConfig.rackCapacity) {
      errors.stock = `Kapasitas rak gudang terlampaui (maks ${appConfig.rackCapacity} unit per lokasi rak)`;
    } else {
      validated.stock = parsedStock;
    }
  }

  if (!partial || Object.hasOwn(body, 'price')) {
    const parsedPrice = parseStrictInteger(body.price);
    if (Number.isNaN(parsedPrice)) {
      errors.price = 'Harga per unit wajib diisi dengan bilangan bulat';
    } else if (parsedPrice < 500000 || parsedPrice > 200000000) {
      errors.price = 'Harga per unit harus antara Rp 500.000 hingga Rp 200.000.000';
    } else {
      validated.price = parsedPrice;
    }
  }

  if (!partial || Object.hasOwn(body, 'rackLocation')) {
    if (typeof body.rackLocation !== 'string' || !body.rackLocation.trim()) {
      errors.rackLocation = 'Lokasi rak wajib diisi';
    } else {
      const normalizedRack = body.rackLocation.trim().toUpperCase();
      if (!RACK_PATTERN.test(normalizedRack)) {
        errors.rackLocation = 'Format rak harus seperti A-01';
      } else {
        validated.rackLocation = normalizedRack;
      }
    }
  }

  if (!partial || Object.hasOwn(body, 'dateIn')) {
    if (typeof body.dateIn !== 'string' || !body.dateIn.trim()) {
      errors.dateIn = 'Tanggal masuk wajib diisi';
    } else {
      const trimmedDate = body.dateIn.trim();
      if (!isValidCalendarDate(trimmedDate)) {
        errors.dateIn = 'Format tanggal tidak valid (gunakan YYYY-MM-DD)';
      } else if (trimmedDate > getTodayDateString()) {
        errors.dateIn = 'Tanggal masuk tidak boleh di masa depan';
      } else {
        validated.dateIn = new Date(`${trimmedDate}T00:00:00.000Z`);
      }
    }
  }

  if (Object.hasOwn(body, 'notes')) {
    if (body.notes === undefined || body.notes === null) {
      validated.notes = null;
    } else if (typeof body.notes !== 'string') {
      errors.notes = 'Catatan harus berupa teks';
    } else {
      const trimmedNotes = body.notes.trim();
      if (!trimmedNotes) {
        validated.notes = null;
      } else if (trimmedNotes.length > 120) {
        errors.notes = 'Catatan maksimal 120 karakter';
      } else {
        validated.notes = trimmedNotes;
      }
    }
  } else if (!partial) {
    validated.notes = null;
  }

  if (Object.keys(errors).length > 0) {
    return next(new AppError(400, 'Validasi data televisi gagal', errors));
  }

  req.validatedBody = validated;
  return next();
};
