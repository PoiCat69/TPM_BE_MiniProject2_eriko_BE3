import prisma from '../utils/prismaClient.js';
import { AppError, sendSuccess } from '../utils/response.js';

const formatBrand = (brand, { includeTelevisions = false } = {}) => {
  const formatted = {
    id: brand.id,
    slug: brand.slug,
    name: brand.name,
    country: brand.country ?? null,
    televisionCount:
      brand._count?.televisions ??
      (Array.isArray(brand.televisions) ? brand.televisions.length : 0),
    createdAt: brand.createdAt,
    updatedAt: brand.updatedAt,
  };

  if (includeTelevisions && Array.isArray(brand.televisions)) {
    formatted.televisions = brand.televisions.map((tv) => ({
      id: tv.id,
      model: tv.model,
      brandId: tv.brandId,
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
    }));
  }

  return formatted;
};

export const getAllBrands = async (req, res, next) => {
  try {
    const includeTelevisions =
      String(req.query?.includeTelevisions ?? '').toLowerCase() === 'true';

    const brands = await prisma.brand.findMany({
      include: {
        _count: { select: { televisions: true } },
        ...(includeTelevisions
          ? { televisions: { orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] } }
          : {}),
      },
      orderBy: { name: 'asc' },
    });

    const data = brands.map((brand) => formatBrand(brand, { includeTelevisions }));

    return sendSuccess(res, {
      message: 'Daftar merek berhasil diambil',
      data,
      meta: { count: data.length },
    });
  } catch (error) {
    return next(error);
  }
};

export const getBrandById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const brand = await prisma.brand.findUnique({
      where: { id },
      include: {
        televisions: {
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        },
        _count: { select: { televisions: true } },
      },
    });

    if (!brand) {
      throw new AppError(404, `Merek dengan ID ${id} tidak ditemukan`);
    }

    return sendSuccess(res, {
      message: 'Detail merek berhasil diambil',
      data: formatBrand(brand, { includeTelevisions: true }),
    });
  } catch (error) {
    return next(error);
  }
};

export const createBrand = async (req, res, next) => {
  try {
    const brand = await prisma.brand.create({
      data: req.validatedBody,
      include: {
        _count: { select: { televisions: true } },
      },
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Merek TV baru berhasil ditambahkan',
      data: formatBrand(brand),
    });
  } catch (error) {
    return next(error);
  }
};

export const updateBrand = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const existing = await prisma.brand.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError(404, `Merek dengan ID ${id} tidak ditemukan`);
    }

    const updated = await prisma.brand.update({
      where: { id },
      data: req.validatedBody,
      include: {
        _count: { select: { televisions: true } },
      },
    });

    return sendSuccess(res, {
      message: 'Data merek berhasil diperbarui',
      data: formatBrand(updated),
    });
  } catch (error) {
    return next(error);
  }
};

export const deleteBrand = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    const existing = await prisma.brand.findUnique({
      where: { id },
      include: {
        _count: { select: { televisions: true } },
      },
    });

    if (!existing) {
      throw new AppError(404, `Merek dengan ID ${id} tidak ditemukan`);
    }

    if (existing._count.televisions > 0) {
      throw new AppError(
        409,
        `Merek "${existing.name}" masih memiliki ${existing._count.televisions} model TV dan tidak dapat dihapus`
      );
    }

    await prisma.brand.delete({ where: { id } });

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};
