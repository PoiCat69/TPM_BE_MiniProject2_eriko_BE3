import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const getOffsetDate = (daysAgo) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return new Date(`${year}-${month}-${day}T00:00:00.000Z`);
};

const BRANDS_SEED = [
  { slug: 'samsung', name: 'Samsung', country: 'Korea Selatan' },
  { slug: 'lg', name: 'LG', country: 'Korea Selatan' },
  { slug: 'sony', name: 'Sony', country: 'Jepang' },
  { slug: 'tcl', name: 'TCL', country: 'Tiongkok' },
  { slug: 'xiaomi', name: 'Xiaomi', country: 'Tiongkok' },
  { slug: 'polytron', name: 'Polytron', country: 'Indonesia' },
  { slug: 'sharp', name: 'Sharp', country: 'Jepang' },
  { slug: 'panasonic', name: 'Panasonic', country: 'Jepang' },
];

const TELEVISIONS_SEED = [
  // Original 4 Week 1 models
  {
    brandSlug: 'samsung',
    model: 'Crystal UHD CU8000',
    screenSize: 55,
    panelType: 'led',
    resolution: '4k',
    stock: 12,
    price: 6499000,
    rackLocation: 'A-01',
    daysAgo: 4,
    notes: 'Kardus tersegel pabrik, siap kirim',
  },
  {
    brandSlug: 'lg',
    model: 'OLED evo C3',
    screenSize: 65,
    panelType: 'oled',
    resolution: '4k',
    stock: 3,
    price: 24999000,
    rackLocation: 'B-02',
    daysAgo: 3,
    notes: 'Simpan posisi tegak, rak khusus panel OLED',
  },
  {
    brandSlug: 'sony',
    model: 'Bravia X75K',
    screenSize: 43,
    panelType: 'led',
    resolution: '4k',
    stock: 8,
    price: 5799000,
    rackLocation: 'A-03',
    daysAgo: 2,
    notes: 'Batch pengiriman distributor Jakarta',
  },
  {
    brandSlug: 'tcl',
    model: 'Mini-LED C845',
    screenSize: 75,
    panelType: 'miniled',
    resolution: '4k',
    stock: 4,
    price: 17999000,
    rackLocation: 'C-01',
    daysAgo: 1,
    notes: 'Unit ukuran besar, butuh pallet forklift',
  },
  // 20 additional realistic TV models across all 8 brands
  {
    brandSlug: 'samsung',
    model: 'QLED Q60D',
    screenSize: 50,
    panelType: 'qled',
    resolution: '4k',
    stock: 18,
    price: 8999000,
    rackLocation: 'A-02',
    daysAgo: 6,
    notes: 'Stok reguler area lorong utama',
  },
  {
    brandSlug: 'samsung',
    model: 'Neo QLED QN900D',
    screenSize: 85,
    panelType: 'miniled',
    resolution: '8k',
    stock: 2,
    price: 89999000,
    rackLocation: 'C-02',
    daysAgo: 5,
    notes: 'Flagship 8K, pengamanan ekstra kayu palet',
  },
  {
    brandSlug: 'lg',
    model: 'QNED80 Smart TV',
    screenSize: 55,
    panelType: 'qled',
    resolution: '4k',
    stock: 14,
    price: 9499000,
    rackLocation: 'B-01',
    daysAgo: 7,
    notes: 'Sudah dicek QC fisik gudang',
  },
  {
    brandSlug: 'lg',
    model: 'LQ5700 Full HD',
    screenSize: 32,
    panelType: 'led',
    resolution: 'fhd',
    stock: 35,
    price: 2599000,
    rackLocation: 'B-03',
    daysAgo: 10,
    notes: 'Permintaan tinggi untuk kamar dan kos',
  },
  {
    brandSlug: 'sony',
    model: 'Bravia XR A80L',
    screenSize: 55,
    panelType: 'oled',
    resolution: '4k',
    stock: 5,
    price: 23499000,
    rackLocation: 'B-04',
    daysAgo: 8,
    notes: 'Stok tersisa tipis, jadwalkan restock',
  },
  {
    brandSlug: 'sony',
    model: 'Bravia 9 Mini-LED',
    screenSize: 75,
    panelType: 'miniled',
    resolution: '4k',
    stock: 6,
    price: 42999000,
    rackLocation: 'C-03',
    daysAgo: 9,
    notes: 'Serial number tercatat di manifest B2B',
  },
  {
    brandSlug: 'tcl',
    model: 'QLED C645',
    screenSize: 55,
    panelType: 'qled',
    resolution: '4k',
    stock: 22,
    price: 6899000,
    rackLocation: 'A-04',
    daysAgo: 11,
    notes: 'Promo bundling bracket dinding',
  },
  {
    brandSlug: 'tcl',
    model: 'S5400A Google TV',
    screenSize: 32,
    panelType: 'led',
    resolution: 'hd',
    stock: 48,
    price: 1899000,
    rackLocation: 'D-01',
    daysAgo: 12,
    notes: 'Tumpuk maksimal 4 dus per palet',
  },
  {
    brandSlug: 'xiaomi',
    model: 'TV A Pro 43',
    screenSize: 43,
    panelType: 'led',
    resolution: '4k',
    stock: 27,
    price: 3699000,
    rackLocation: 'A-05',
    daysAgo: 13,
    notes: 'Karton baru tiba dari hub Cikarang',
  },
  {
    brandSlug: 'xiaomi',
    model: 'TV Q2 QLED',
    screenSize: 65,
    panelType: 'qled',
    resolution: '4k',
    stock: 9,
    price: 10999000,
    rackLocation: 'B-05',
    daysAgo: 14,
    notes: 'Remote Bluetooth terpasang di dalam boks',
  },
  {
    brandSlug: 'xiaomi',
    model: 'TV Max 86 Mini-LED',
    screenSize: 86,
    panelType: 'miniled',
    resolution: '4k',
    stock: 1,
    price: 21999000,
    rackLocation: 'C-04',
    daysAgo: 15,
    notes: 'Unit display cadangan, cek kondisi segel',
  },
  {
    brandSlug: 'polytron',
    model: 'Cinemax Soundbar PLD 43',
    screenSize: 43,
    panelType: 'led',
    resolution: 'fhd',
    stock: 30,
    price: 3299000,
    rackLocation: 'D-02',
    daysAgo: 16,
    notes: 'Termasuk unit speaker soundbar & subwoofer',
  },
  {
    brandSlug: 'polytron',
    model: 'EQLED Smart 55',
    screenSize: 55,
    panelType: 'qled',
    resolution: '4k',
    stock: 16,
    price: 5999000,
    rackLocation: 'A-06',
    daysAgo: 17,
    notes: 'Garansi resmi 5 tahun panel',
  },
  {
    brandSlug: 'polytron',
    model: 'Digital TV PLD 24',
    screenSize: 24,
    panelType: 'led',
    resolution: 'hd',
    stock: 64,
    price: 1299000,
    rackLocation: 'D-03',
    daysAgo: 18,
    notes: 'Stok cepat keluar untuk pasar ritel',
  },
  {
    brandSlug: 'sharp',
    model: 'Aquos XLED FV1',
    screenSize: 65,
    panelType: 'miniled',
    resolution: '4k',
    stock: 4,
    price: 26500000,
    rackLocation: 'C-05',
    daysAgo: 19,
    notes: 'Menunggu pesanan proyek ruang rapat',
  },
  {
    brandSlug: 'sharp',
    model: 'Aquos 2T-C42EG1I',
    screenSize: 42,
    panelType: 'led',
    resolution: 'fhd',
    stock: 25,
    price: 3499000,
    rackLocation: 'D-04',
    daysAgo: 20,
    notes: 'Batch produksi lokal Karawang',
  },
  {
    brandSlug: 'sharp',
    model: 'Aquos 8M-B80AX',
    screenSize: 80,
    panelType: 'qled',
    resolution: '8k',
    stock: 0,
    price: 115000000,
    rackLocation: 'C-06',
    daysAgo: 21,
    notes: 'Stok kosong, menunggu pre-order klien',
  },
  {
    brandSlug: 'panasonic',
    model: 'VIERA MZ1500 OLED',
    screenSize: 55,
    panelType: 'oled',
    resolution: '4k',
    stock: 7,
    price: 27999000,
    rackLocation: 'B-06',
    daysAgo: 22,
    notes: 'Kalibrasi warna studio, simpan ruangan kering',
  },
  {
    brandSlug: 'panasonic',
    model: 'MX700 Google TV',
    screenSize: 50,
    panelType: 'led',
    resolution: '4k',
    stock: 19,
    price: 6299000,
    rackLocation: 'D-05',
    daysAgo: 24,
    notes: 'Karton aman, posisi rak bawah',
  },
  {
    brandSlug: 'panasonic',
    model: 'LS500 Android TV',
    screenSize: 32,
    panelType: 'led',
    resolution: 'hd',
    stock: 42,
    price: 2299000,
    rackLocation: 'D-06',
    daysAgo: 25,
    notes: 'Stok reguler untuk pengadaan hotel',
  },
];

async function main() {
  console.log('Memulai seeding database TeleStock...');

  const brandMap = new Map();

  for (const brandData of BRANDS_SEED) {
    const brand = await prisma.brand.upsert({
      where: { slug: brandData.slug },
      update: {
        name: brandData.name,
        country: brandData.country,
      },
      create: brandData,
    });
    brandMap.set(brand.slug, brand);
  }

  let createdCount = 0;
  let skippedCount = 0;

  for (const tv of TELEVISIONS_SEED) {
    const brand = brandMap.get(tv.brandSlug);
    if (!brand) {
      throw new Error(`Brand slug "${tv.brandSlug}" tidak ditemukan`);
    }

    const existing = await prisma.television.findFirst({
      where: {
        brandId: brand.id,
        model: tv.model,
        rackLocation: tv.rackLocation,
      },
    });

    if (existing) {
      skippedCount += 1;
      continue;
    }

    await prisma.television.create({
      data: {
        model: tv.model,
        brandId: brand.id,
        screenSize: tv.screenSize,
        panelType: tv.panelType,
        resolution: tv.resolution,
        stock: tv.stock,
        price: tv.price,
        rackLocation: tv.rackLocation,
        dateIn: getOffsetDate(tv.daysAgo),
        notes: tv.notes,
      },
    });
    createdCount += 1;
  }

  const totalBrands = await prisma.brand.count();
  const totalTelevisions = await prisma.television.count();

  console.log(
    `Seeding selesai: ${totalBrands} merek, ${totalTelevisions} TV (${createdCount} baru, ${skippedCount} sudah ada).`
  );
}

main()
  .catch((error) => {
    console.error('Gagal melakukan seeding:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
