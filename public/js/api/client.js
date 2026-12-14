const resolveApiBaseUrl = () => {
  if (typeof window.TELESTOCK_API_URL === 'string' && window.TELESTOCK_API_URL.trim()) {
    return window.TELESTOCK_API_URL.trim().replace(/\/+$/, '');
  }

  const { protocol, port } = window.location;
  if (protocol === 'file:' || ['5500', '5501', '5173', '8080'].includes(port)) {
    return 'http://localhost:3000/api';
  }

  return '/api';
};

export const API_BASE_URL = resolveApiBaseUrl();

export class ApiError extends Error {
  constructor(message, { status = 0, errors = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

const apiRequest = async (path, options = {}) => {
  const headers = {
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  let body = options.body;
  if (body !== undefined && typeof body !== 'string') {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      body,
    });
  } catch {
    throw new ApiError(
      'Tidak dapat terhubung ke server backend. Pastikan Express server dan MySQL berjalan.',
      { status: 0 }
    );
  }

  if (response.status === 204) {
    return null;
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Permintaan API gagal dengan status ${response.status}`,
      {
        status: response.status,
        errors: payload?.errors ?? null,
      }
    );
  }

  return payload;
};

export const fetchBrands = async ({ includeTelevisions = false } = {}) => {
  const query = includeTelevisions ? '?includeTelevisions=true' : '';
  return apiRequest(`/brands${query}`);
};

export const createBrand = async (data) =>
  apiRequest('/brands', {
    method: 'POST',
    body: data,
  });

export const updateBrand = async (id, data) =>
  apiRequest(`/brands/${id}`, {
    method: 'PATCH',
    body: data,
  });

export const deleteBrand = async (id) =>
  apiRequest(`/brands/${id}`, {
    method: 'DELETE',
  });

export const fetchTelevisions = async ({ search = '', brandId = 'all' } = {}) => {
  const params = new URLSearchParams();
  const trimmedSearch = String(search ?? '').trim();

  if (trimmedSearch) {
    params.set('search', trimmedSearch);
  }
  if (brandId && brandId !== 'all') {
    params.set('brandId', String(brandId));
  }

  const queryString = params.toString();
  const suffix = queryString ? `?${queryString}` : '';
  return apiRequest(`/televisions${suffix}`);
};

export const createTelevision = async (data) =>
  apiRequest('/televisions', {
    method: 'POST',
    body: data,
  });

export const updateTelevision = async (id, data) =>
  apiRequest(`/televisions/${id}`, {
    method: 'PUT',
    body: data,
  });

export const deleteTelevision = async (id) =>
  apiRequest(`/televisions/${id}`, {
    method: 'DELETE',
  });
