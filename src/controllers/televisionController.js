import { appConfig } from '../config/app.config.js';
import prisma from '../utils/prismaClient.js';
import { AppError, sendSuccess } from '../utils/response.js';

const BRAND_SELECT = {
  id: true,
  slug: true,
  name: true,
  country: true,
};

const formatTelevision = (tv) => ({
  id: tv.id,
  model: tv.model,
  brandId: tv.brandId,
  brand: tv.brand
    ? {
        id: tv.brand.id,
        slug: tv.brand.slug,
        name: tv.brand.name,
        country: tv.brand.country ?? null,
      }
    : undefined,
  screenSize: tv.screenSize,
  panelType: tv.panelType,
  resolution: tv.resolution,
  stock: tv.stock,
  price: tv.price,
  totalValue: Number(tv.stock) * Number(tv.price),
  rackLocation: tv.rackLocation,
  dateIn: tv.dateIn instanceof Date ? tv.dateIn.toISOString().slice(0, 10) : tv.dateIn,
  notes: tv.notes ?? '',
  createdAt: tv.createdAt,
  updatedAt: tv.updatedAt,
});

const computeSummary = (rows) => {
  let modelCount = 0;
  let totalUnits = 0;
  let totalValue = 0;
  let lowStockCount = 0;

  for (const row of rows) {
    const stock = Number(row.stock) || 0;
    const price = Number(row.price) || 0;
    modelCount += 1;
    totalUnits += stock;
    totalValue += stock * price;
    if (stock <= appConfig.lowStockThreshold) {
      lowStockCount += 1;
    }
  }

  return {
    modelCount,
    totalUnits,
    totalValue,
    lowStockCount,
  };
};

export const getAllTelevisions = async (req, res, next) => {
  try {
    const {
      search,
      brandId,
      brand,
      panelType,
      resolution,
      lowStock,
    } = req.query ?? {};

    const where = {};

    if (brandId !== undefined && String(brandId).trim() !== '') {
      const rawBrandId = String(brandId).trim();
      const parsedBrandId = Number(rawBrandId);
      if (!/^\d+$/.test(rawBrandId) || !Number.isSafeInteger(parsedBrandId) || parsedBrandId <= 0) {
        throw new AppError(400, 'Query parameter "brandId" harus berupa bilangan bulat positif');
      }
      where.brandId = parsedBrandId;
    }

    if (typeof brand === 'string' && brand.trim() && brand.trim().toLowerCase() !== 'all') {
      where.brand = { slug: brand.trim().toLowerCase() };
    }

    if (typeof panelType === 'string' && panelType.trim()) {
      where.panelType = panelType.trim().toLowerCase();
    }

    if (typeof resolution === 'string' && resolution.trim()) {
      where.resolution = resolution.trim().toLowerCase();
    }

    if (String(lowStock ?? '').toLowerCase() === 'true') {
      where.stock = { lte: appConfig.lowStockThreshold };
    }

    const searchTerm = typeof search === 'string' ? search.trim() : '';
    if (searchTerm) {
      where.OR = [
        { model: { contains: searchTerm } },
        { rackLocation: { contains: searchTerm } },
        { brand: { name: { contains: searchTerm } } },
      ];
    }

    const [televisions, allWarehouseRows] = await Promise.all([
      prisma.television.findMany({
        where,
        include: { brand: { select: BRAND_SELECT } },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      }),
      prisma.television.findMany({
        select: { stock: true, price: true },
      }),
    ]);

    const formatted = televisions.map(formatTelevision);

    return sendSuccess(res, {
      message: 'Daftar televisi berhasil diambil',
      data: formatted,
      meta: {
        count: formatted.length,
        summary: computeSummary(formatted),
        warehouseSummary: computeSummary(allWarehouseRows),
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const getTelevisionById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const television = await prisma.television.findUnique({
      where: { id },
      include: { brand: { select: BRAND_SELECT } },
    });

    if (!television) {
      throw new AppError(404, `Televisi dengan ID ${id} tidak ditemukan`);
    }

    return sendSuccess(res, {
      message: 'Detail televisi berhasil diambil',
      data: formatTelevision(television),
    });
  } catch (error) {
    return next(error);
  }
};

export const createTelevision = async (req, res, next) => {
  try {
    const payload = req.validatedBody;

    const brandExists = await prisma.brand.findUnique({
      where: { id: payload.brandId },
      select: { id: true },
    });

    if (!brandExists) {
      throw new AppError(404, `Merek dengan ID ${payload.brandId} tidak ditemukan`);
    }

    const created = await prisma.television.create({
      data: payload,
      include: { brand: { select: BRAND_SELECT } },
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'TV baru berhasil disimpan ke gudang',
      data: formatTelevision(created),
    });
  } catch (error) {
    return next(error);
  }
};

export const updateTelevision = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const payload = req.validatedBody;

    const existing = await prisma.television.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      throw new AppError(404, `Televisi dengan ID ${id} tidak ditemukan`);
    }

    if (payload.brandId !== undefined) {
      const brandExists = await prisma.brand.findUnique({
        where: { id: payload.brandId },
        select: { id: true },
      });

      if (!brandExists) {
        throw new AppError(404, `Merek dengan ID ${payload.brandId} tidak ditemukan`);
      }
    }

    const updated = await prisma.television.update({
      where: { id },
      data: payload,
      include: { brand: { select: BRAND_SELECT } },
    });

    return sendSuccess(res, {
      message: 'Data televisi berhasil diperbarui',
      data: formatTelevision(updated),
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteTelevision = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const existing = await prisma.television.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      throw new AppError(404, `Televisi dengan ID ${id} tidak ditemukan`);
    }

    await prisma.television.delete({ where: { id } });

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};
