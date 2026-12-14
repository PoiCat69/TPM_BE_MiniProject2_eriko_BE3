import { Prisma } from '@prisma/client';
import { AppError, sendError } from '../utils/response.js';

export const notFoundHandler = (req, res) =>
  sendError(res, {
    statusCode: 404,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
  });

export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return sendError(res, {
      statusCode: 400,
      message: 'Format JSON request body tidak valid',
    });
  }

  if (err instanceof AppError) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const rawTarget = err.meta?.target;
      const targetDetail = Array.isArray(rawTarget)
        ? rawTarget.join(', ')
        : rawTarget
          ? String(rawTarget)
          : '';
      const message = targetDetail
        ? `Data dengan nilai unik (${targetDetail}) sudah terdaftar`
        : 'Data dengan nilai unik tersebut sudah terdaftar';

      return sendError(res, {
        statusCode: 409,
        message,
      });
    }

    if (err.code === 'P2003') {
      return sendError(res, {
        statusCode: 409,
        message: 'Operasi gagal karena relasi data masih digunakan atau referensi tidak valid',
      });
    }

    if (err.code === 'P2025') {
      return sendError(res, {
        statusCode: 404,
        message: 'Data yang diminta tidak ditemukan',
      });
    }
  }

  if (err instanceof Prisma.PrismaClientValidationError) {
    return sendError(res, {
      statusCode: 400,
      message: 'Input tidak sesuai dengan skema database',
    });
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    console.error('[PrismaInitError]', err);
    return sendError(res, {
      statusCode: 500,
      message: 'Gagal terhubung ke database MySQL',
    });
  }

  console.error('[UnhandledError]', err);
  return sendError(res, {
    statusCode: 500,
    message: 'Terjadi kesalahan internal pada server',
  });
};
