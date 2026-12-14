export const PANEL_TYPES = [
  { id: 'led', label: 'LED' },
  { id: 'qled', label: 'QLED' },
  { id: 'oled', label: 'OLED' },
  { id: 'miniled', label: 'Mini-LED' },
];

export const RESOLUTIONS = [
  { id: 'hd', label: 'HD' },
  { id: 'fhd', label: 'Full HD' },
  { id: '4k', label: '4K UHD' },
  { id: '8k', label: '8K' },
];

export const LOW_STOCK_THRESHOLD = 5;
export const RACK_CAPACITY = 200;

let brands = [];
let items = [];
let warehouseSummary = {
  modelCount: 0,
  totalUnits: 0,
  totalValue: 0,
  lowStockCount: 0,
};

export const getBrands = () => [...brands];

export const setBrands = (list = []) => {
  brands = Array.isArray(list) ? list.map((brand) => ({ ...brand })) : [];
  return getBrands();
};

export const findBrand = (id) =>
  brands.find((brand) => Number(brand.id) === Number(id)) ?? null;

export const getItems = () => [...items];

export const setItems = (list = []) => {
  items = Array.isArray(list) ? list.map((item) => ({ ...item })) : [];
  return getItems();
};

export const findItem = (id) =>
  items.find((item) => Number(item.id) === Number(id)) ?? null;

export const getWarehouseSummary = () => ({ ...warehouseSummary });

export const setWarehouseSummary = (summary = {}) => {
  warehouseSummary = {
    modelCount: Number(summary.modelCount) || 0,
    totalUnits: Number(summary.totalUnits) || 0,
    totalValue: Number(summary.totalValue) || 0,
    lowStockCount: Number(summary.lowStockCount) || 0,
  };
  return getWarehouseSummary();
};

export const findOption = (list, id) =>
  list.find((option) => option.id === id) ?? null;
