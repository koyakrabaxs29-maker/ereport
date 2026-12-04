# e-Report DPUPR Kabupaten Karimun

Sistem pelaporan perkembangan pekerjaan, kendala lapangan, dan pemantauan berjenjang **DPUPR Kabupaten Karimun** (`PA`, `KPA`, `PPK`, `PPTK`, dan `Pembantu PPTK / Pengawas Lapangan`) yang mencakup **5 bidang** (`BM` Bina Marga, `BK` Bina Konstruksi, `CK` Cipta Karya, `SDA` Sumber Daya Air, dan `TR` Tata Ruang) serta terintegrasi dua arah dengan **Web App SIPeKaK**.

- **Developer ID:** `Oultra29`
- **Stack Utama:** Vue 3 + Vite + Tailwind CSS (`frontend`), Fastify + TypeScript + Prisma ORM (`backend`), PostgreSQL, dan Redis.

---

## 1. Prasyarat & Instalasi

Pastikan perangkat atau server memiliki **Node.js 22+**, **Docker**, dan **Docker Compose**.

```bash
# 1. Masuk ke direktori proyek
cd ereport-karimun

# 2. Instal dependensi backend dan frontend (untuk pengembangan lokal)
npm --prefix backend ci
npm --prefix frontend ci

# 3. Generate Prisma Client
npx --prefix backend prisma generate