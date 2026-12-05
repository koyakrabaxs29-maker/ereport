// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Utilitas Geolocation GPS, SHA-256 & Resolver Gambar
// ============================================================================

export async function hitungSha256BrowserOultra29(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function resolveUrlGambarLaporanOultra29(
  apiBaseUrl: string,
  urlFile: string,
): string {
  if (/^https?:\/\//i.test(urlFile)) return urlFile;
  const baseUrl = apiBaseUrl.replace(/\/+$/, "");
  const path = urlFile.startsWith("/") ? urlFile : `/${urlFile}`;
  return `${baseUrl}${path}`;
}

export function ambilKoordinatPerangkatOultra29(
  onSuccess: (lat: number, lng: number) => void,
  onError: (msg: string) => void,
) {
  if (!navigator.geolocation) {
    onError("Peramban tidak mendukung Geolocation API.");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      onSuccess(
        Number(pos.coords.latitude.toFixed(6)),
        Number(pos.coords.longitude.toFixed(6)),
      );
    },
    (err) => {
      onError(`Gagal mengambil koordinat GPS: ${err.message}`);
    },
    { enableHighAccuracy: true, timeout: 10000 },
  );
}
