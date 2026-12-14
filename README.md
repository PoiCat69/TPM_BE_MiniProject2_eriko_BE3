# TeleStock – Sistem Inventaris Gudang TV (Mini Project 2 - Back End)

Aplikasi Client-Server **TeleStock** untuk **Mini Project 2 - Back End (`TPM_BE_MiniProject2_eriko_BE3`)** yang meng-upgrade prototipe frontend Week 1 menjadi sistem inventaris gudang televisi persistent menggunakan **Express.js**, **MySQL**, dan **Prisma ORM**.

## Fitur Utama
- **Database MySQL + Prisma ORM (Relasi 1-to-Many)**: Model `Brand` (`1`) berelasi dengan `Television` (`N`) menggunakan foreign key `brandId` (`onDelete: Restrict`, `onUpdate: Cascade`).
- **Database Seeder (`prisma/seed.js`)**: Mengisi **8 merek TV** dan **24 model TV** secara idempotent (`>= 20` data dummy sesuai ketentuan).
- **REST API CRUD Lengkap (MVC / Router)**:
  - Pemisahan `routes/`, `controllers/`, `middlewares/`, `utils/`, dan `config/`.
  - Endpoint `GET`, `POST`, `PUT`, `PATCH`, `DELETE` untuk `/api/brands` dan `/api/televisions`, serta `GET /api/health`.
  - Validasi input terstruktur per field (`400 Bad Request`), pengecekan parameter ID, penanganan error Prisma (`P2002`, `P2003`, `P2025`), dan middleware error global.
- **Integrasi Frontend Week 1 → REST API**:
  - Konfigurasi middleware `cors` agar frontend dapat diakses baik dari server Express (`http://localhost:3000`) maupun static server terpisah (mis. Live Server `:5500`).
  - Pengambilan, penambahan, pembaruan, pencarian, filter merek, dan penghapusan TV terhubung langsung ke REST API dengan `fetch()` dan `async/await`.
  - Modal **Kelola Merek** untuk CRUD merek langsung dari UI sekaligus memperbarui dropdown merek secara dinamis.
  - Status loading overlay, notifikasi toast, serta banner error koneksi API dengan tombol muat ulang.
- **Koleksi Pengujian API (`postman_collection.json`)**: Pengujian endpoint positif dan negatif siap impor di Postman maupun Thunder Client.

## Skema Database (1-to-Many)

| Model | Tabel | Kolom Utama | Relasi |
| --- | --- | --- | --- |
| `Brand` | `brands` | `id`, `slug` (unique), `name` (unique), `country`, `createdAt`, `updatedAt` | Memiliki banyak `Television` (`1:N`) |
| `Television` | `televisions` | `id`, `model`, `brandId` (FK), `screenSize`, `panelType`, `resolution`, `stock`, `price`, `rackLocation`, `dateIn`, `notes`, `createdAt`, `updatedAt` | Merujuk ke satu `Brand` |

> `totalValue` (`stock × price`) dihitung secara dinamis pada lapisan serializer API agar akurat dan aman tanpa menyimpan nilai turunan redundant di database.

## Struktur Folder

```text
TPM_BE_MiniProject2_eriko_BE3/
├── prisma/
│   ├── migrations/
│   │   └── 20261214022302_init/
│   │       └── migration.sql
│   ├── schema.prisma
│   └── seed.js
├── public/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── data/
│   │   │   └── state.js
│   │   ├── ui/
│   │   │   └── render.js
│   │   ├── utils/
│   │   │   └── helpers.js
│   │   └── app.js
│   └── index.html
├── src/
│   ├── config/
│   │   └── app.config.js
│   ├── controllers/
│   │   ├── brandController.js
│   │   └── televisionController.js
│   ├── middlewares/
│   │   ├── errorHandler.js
│   │   └── validator.js
│   ├── routes/
│   │   ├── brandRoutes.js
│   │   ├── index.js
│   │   └── televisionRoutes.js
│   └── utils/
│       ├── prismaClient.js
│       └── response.js
├── .env
├── .env.example
├── .gitignore
├── app.js
├── package.json
├── package-lock.json
├── postman_collection.json
├── README.md
└── server.js
```

## Prasyarat
- **Node.js** v18+ (diuji pada Node v24.19.0)
- **MySQL / MariaDB** (misalnya XAMPP MySQL di `localhost:3306`)

## Cara Instalasi & Menjalankan Proyek

1. **Jalankan layanan MySQL** (mis. Start **MySQL** di XAMPP Control Panel).
2. **Salin konfigurasi environment**:
   ```bash
   cp .env.example .env
   ```
   Sesuaikan `DATABASE_URL` di `.env` bila memakai username/password/port MySQL khusus. Default XAMPP:
   ```env
   PORT=3000
   NODE_ENV=development
   CORS_ORIGIN=*
   DATABASE_URL="mysql://root:@localhost:3306/telestock_db"
   ```
3. **Install dependensi**:
   ```bash
   npm install
   ```
4. **Jalankan migrasi Prisma & generate client**:
   ```bash
   npx prisma migrate dev
   ```
5. **Jalankan database seeder (8 merek, 24 data TV)**:
   ```bash
   npx prisma db seed
   ```
6. **Jalankan server**:
   ```bash
   npm start
   # atau mode pengembangan dengan auto-reload:
   npm run dev
   ```
7. Buka aplikasi di browser:
   - Frontend terintegrasi: `http://localhost:3000`
   - Base REST API: `http://localhost:3000/api`
   - *(Opsional)* Jika membuka frontend melalui Live Server (`:5500`), frontend otomatis mengarahkan request ke `http://localhost:3000/api` berkat middleware `cors`.

## Daftar Endpoint REST API

### Health
| Method | Endpoint | Deskripsi |
| --- | --- | --- |
| `GET` | `/api/health` | Mengecek status server dan koneksi database MySQL |

### Brands (`/api/brands`)
| Method | Endpoint | Deskripsi | Status |
| --- | --- | --- | --- |
| `GET` | `/api/brands` | Ambil semua merek (`?includeTelevisions=true` untuk menyertakan relasi TV) | `200` |
| `GET` | `/api/brands/:id` | Ambil detail merek beserta daftar TV terkait | `200`, `400`, `404` |
| `POST` | `/api/brands` | Tambah merek TV baru (`slug` otomatis dibuat jika kosong) | `201`, `400`, `409` |
| `PUT` | `/api/brands/:id` | Perbarui seluruh data merek | `200`, `400`, `404`, `409` |
| `PATCH` | `/api/brands/:id` | Perbarui sebagian field merek | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/brands/:id` | Hapus merek (ditolak `409` jika masih memiliki model TV) | `204`, `400`, `404`, `409` |

### Televisions (`/api/televisions`)
| Method | Endpoint | Deskripsi | Status |
| --- | --- | --- | --- |
| `GET` | `/api/televisions` | Ambil seluruh daftar TV dengan relasi `brand` dan `warehouseSummary`. Mendukung query `?search=`, `?brandId=`, `?brand=`, `?panelType=`, `?resolution=`, `?lowStock=true` | `200`, `400` |
| `GET` | `/api/televisions/:id` | Ambil detail satu TV beserta data relasi mereknya | `200`, `400`, `404` |
| `POST` | `/api/televisions` | Simpan model TV baru ke database (validasi stok maks `200` unit/rak) | `201`, `400`, `404` |
| `PUT` | `/api/televisions/:id` | Perbarui seluruh data TV | `200`, `400`, `404` |
| `PATCH` | `/api/televisions/:id` | Perbarui sebagian field TV (mis. update stok/catatan) | `200`, `400`, `404` |
| `DELETE` | `/api/televisions/:id` | Hapus data TV dari database | `204`, `400`, `404` |

## Pengujian API (Postman / Thunder Client)
1. Pastikan server berjalan (`npm start`).
2. Impor file [`postman_collection.json`](./postman_collection.json) ke **Postman** atau **Thunder Client**.
3. Jalankan folder **Health**, **Brands (Positive)**, **Brands (Negative)**, **Televisions (Positive)**, dan **Televisions & System (Negative)** untuk memverifikasi seluruh kasus positif maupun negatif beserta assertion status code (`200`, `201`, `204`, `400`, `404`, `409`).
