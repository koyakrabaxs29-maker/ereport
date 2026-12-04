// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Vue Router Guard Isolasi Antar-Bidang
// ============================================================================

import type { RouteLocationNormalized, RouteLocationRaw } from 'vue-router';
import { useAuthStoreOultra29 } from '../stores/useAuthStore';

export type KodeBidang = 'BM' | 'BK' | 'CK' | 'SDA' | 'TR';

const VALID_BIDANG: KodeBidang[] = ['BM', 'BK', 'CK', 'SDA', 'TR'];

export function bidangNavigationGuard(
  to: RouteLocationNormalized
): boolean | RouteLocationRaw {
  const { isAuthenticated, isPA, bidangAktif } = useAuthStoreOultra29();

  // 1. Cek jika rute membutuhkan autentikasi
  if (to.meta.requiresAuth && !isAuthenticated.value) {
    return { path: '/', query: { redirect: to.fullPath } };
  }

  // 2. Cek jika rute memiliki parameter :kodeBidang (misal /bidang/ck/laporan)
  const rawParam = Array.isArray(to.params.kodeBidang)
    ? to.params.kodeBidang[0]
    : to.params.kodeBidang;
  const paramBidang = rawParam?.toUpperCase() as KodeBidang | undefined;

  if (paramBidang && VALID_BIDANG.includes(paramBidang)) {
    if (!isAuthenticated.value) {
      return { path: '/' };
    }

    // PA diizinkan masuk ke rute bidang mana pun
    if (isPA.value) {
      return true;
    }

    // User non-PA (misal BM) wajib dialihkan paksa jika mencoba membuka rute CK/SDA/BK/TR
    const userBidang = bidangAktif.value as KodeBidang;
    if (!userBidang) {
      return { path: '/' };
    }

    if (paramBidang !== userBidang) {
      const targetPath = to.path.replace(
        new RegExp(`/${paramBidang}`, 'i'),
        `/${userBidang.toLowerCase()}`
      );
      return {
        path: targetPath,
        query: to.query,
        hash: to.hash,
        replace: true,
      };
    }
  }

  return true;
}
