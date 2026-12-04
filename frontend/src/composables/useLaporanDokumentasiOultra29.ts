// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Sub-Composable Unggah Dokumentasi & Chain ID SHA-256
// ============================================================================

import { computed, reactive, ref, type Ref } from "vue";
import {
  DEVELOPER_ID_OULTRA29,
  type FormLaporanPropsOultra29,
  type ItemDokumentasiOultra29,
  type KodeBidangDPUPR,
} from "../types/laporanTypesOultra29";
import {
  hitungSha256BrowserOultra29,
  resolveUrlGambarLaporanOultra29,
} from "../utils/laporanGeoCryptoUtilsOultra29";

export function useLaporanDokumentasiOultra29(
  props: FormLaporanPropsOultra29,
  formRef: {
    kodeBidang: KodeBidangDPUPR;
    paketId: string;
    nomorLaporan: string;
    lokasiKegiatan: string;
    latitude: number | null;
    longitude: number | null;
  },
  statusPesan: Ref<string>,
  errorPesan: Ref<string>,
) {
  const draftFoto = reactive({
    judulFoto: "Dokumentasi Pekerjaan Segmen STA 0+250",
    tahapProgres: "75%" as ItemDokumentasiOultra29["tahapProgres"],
    persentaseSaatFoto: 75,
    lokasiDeskripsi: "Segmen STA 0+250 Saluran Primer Karimun",
    keteranganTeknis:
      "Kondisi terpasang sesuai spesifikasi teknis & koordinat GPS.",
  });

  const dokumentasiList = ref<ItemDokumentasiOultra29[]>([]);
  const isUploadingFoto = ref<boolean>(false);

  const rantaiTerbaruOultra29 = computed(() => {
    if (dokumentasiList.value.length === 0) {
      return "";
    }
    return dokumentasiList.value[dokumentasiList.value.length - 1].chainId;
  });

  async function unggahFotoDokumentasi(file: File) {
    statusPesan.value = "";
    errorPesan.value = "";
    isUploadingFoto.value = true;

    try {
      const baseUrl = props.apiBaseUrl.replace(/\/+$/, "");
      const prevItem =
        dokumentasiList.value.length > 0
          ? dokumentasiList.value[dokumentasiList.value.length - 1]
          : null;

      const formData = new FormData();
      formData.append("file", file, file.name);
      formData.append("kodeBidang", formRef.kodeBidang);
      formData.append("paketId", formRef.paketId);
      formData.append("nomorLaporan", formRef.nomorLaporan);
      formData.append("judulFoto", draftFoto.judulFoto.trim() || file.name);
      formData.append("tahapProgres", draftFoto.tahapProgres);
      formData.append(
        "persentaseSaatFoto",
        String(draftFoto.persentaseSaatFoto),
      );
      if (formRef.latitude !== null) {
        formData.append("latitude", String(formRef.latitude));
      }
      if (formRef.longitude !== null) {
        formData.append("longitude", String(formRef.longitude));
      }
      if (draftFoto.lokasiDeskripsi.trim()) {
        formData.append("lokasiDeskripsi", draftFoto.lokasiDeskripsi.trim());
      }
      if (draftFoto.keteranganTeknis.trim()) {
        formData.append("keteranganTeknis", draftFoto.keteranganTeknis.trim());
      }
      if (prevItem?.chainHash) {
        formData.append("prevChainHash", prevItem.chainHash);
      }

      const headers: Record<string, string> = {
        "x-developer-id": DEVELOPER_ID_OULTRA29,
        "x-kode-bidang": formRef.kodeBidang,
      };
      if (props.accessToken && props.accessToken.trim().length > 0) {
        headers.Authorization = `Bearer ${props.accessToken.trim()}`;
      }

      const res = await fetch(`${baseUrl}/api/v1/dokumentasi/upload`, {
        method: "POST",
        headers,
        body: formData,
      });

      const json = (await res.json()) as {
        success?: boolean;
        message?: string;
        data?: {
          urlFile?: string;
          sha256?: string;
          chainId?: string;
          chainHash?: string;
          metadata?: {
            judulFoto?: string;
            tahapProgres?: ItemDokumentasiOultra29["tahapProgres"];
            persentaseSaatFoto?: number;
            latitude?: number | null;
            longitude?: number | null;
            lokasiDeskripsi?: string | null;
            keteranganTeknis?: string | null;
          };
        };
      };

      if (!res.ok || !json.success || !json.data) {
        throw new Error(
          json.message ??
            `Gagal mengunggah foto ke server (HTTP ${res.status}).`,
        );
      }

      const d = json.data;
      const sha256Final =
        d.sha256 ?? (await hitungSha256BrowserOultra29(file));
      const urlFileFinal =
        d.urlFile ?? `/uploads/${encodeURIComponent(file.name)}`;
      const chainIdFinal =
        d.chainId ??
        `OULTRA29-${formRef.kodeBidang}-${sha256Final.slice(0, 12).toUpperCase()}`;
      const chainHashFinal = d.chainHash ?? sha256Final;

      dokumentasiList.value.push({
        idLokal: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        judulFoto:
          d.metadata?.judulFoto ?? (draftFoto.judulFoto.trim() || file.name),
        tahapProgres: d.metadata?.tahapProgres ?? draftFoto.tahapProgres,
        persentaseSaatFoto:
          d.metadata?.persentaseSaatFoto ?? draftFoto.persentaseSaatFoto,
        urlFile: urlFileFinal,
        sha256: sha256Final,
        chainId: chainIdFinal,
        chainHash: chainHashFinal,
        latitude:
          d.metadata?.latitude !== undefined
            ? d.metadata.latitude
            : formRef.latitude,
        longitude:
          d.metadata?.longitude !== undefined
            ? d.metadata.longitude
            : formRef.longitude,
        lokasiDeskripsi:
          d.metadata?.lokasiDeskripsi ??
          (draftFoto.lokasiDeskripsi.trim() || formRef.lokasiKegiatan),
        keteranganTeknis:
          d.metadata?.keteranganTeknis ?? draftFoto.keteranganTeknis.trim(),
        statusUpload: "TERUNGGAH",
      });

      statusPesan.value = `Foto terunggah ke server (${urlFileFinal}) • Chain ID: ${chainIdFinal}`;
    } catch (err) {
      errorPesan.value =
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengunggah foto dokumentasi.";
    } finally {
      isUploadingFoto.value = false;
    }
  }

  function hapusDokumentasi(idLokal: string) {
    dokumentasiList.value = dokumentasiList.value.filter(
      (item) => item.idLokal !== idLokal,
    );
  }

  function resolveUrlGambar(urlFile: string): string {
    return resolveUrlGambarLaporanOultra29(props.apiBaseUrl, urlFile);
  }

  return {
    draftFoto,
    dokumentasiList,
    isUploadingFoto,
    rantaiTerbaruOultra29,
    unggahFotoDokumentasi,
    hapusDokumentasi,
    resolveUrlGambar,
  };
}
