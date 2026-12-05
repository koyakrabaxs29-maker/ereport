// ============================================================================
// Sistem e-Report DPUPR Kabupaten Karimun
// Developer Identifier : Oultra29
// Modul                : Composable Utama Form Laporan DPUPR (Koordinator)
// ============================================================================

import { computed, reactive, ref, watch } from "vue";
import {
  DEVELOPER_ID_OULTRA29,
  DAFTAR_BIDANG_LAPORAN,
  DAFTAR_TEMPLATE_LAPORAN,
  type KodeBidangDPUPR,
  type JenisTemplateLaporanDPUPR,
  type ItemDokumentasiOultra29,
  type FormLaporanPropsOultra29,
} from "../types/laporanTypes";
import { ambilKoordinatPerangkatOultra29 } from "../utils/laporanGeoCryptoUtils";
import type { MetadataKontrakOultra29 } from "../components/laporan/laporanShared";
import { useLaporanDokumentasi } from "./useLaporanDokumentasi";

export {
  DEVELOPER_ID_OULTRA29,
  DAFTAR_BIDANG_LAPORAN,
  DAFTAR_TEMPLATE_LAPORAN,
  type KodeBidangDPUPR,
  type JenisTemplateLaporanDPUPR,
  type ItemDokumentasiOultra29,
  type FormLaporanPropsOultra29,
};

export function useFormLaporan(
  props: FormLaporanPropsOultra29,
  onSubmitted: (payload: Record<string, unknown>) => void,
) {
  const form = reactive({
    kodeBidang: props.defaultKodeBidang as KodeBidangDPUPR,
    jenisTemplate: ((): JenisTemplateLaporanDPUPR => {
      if (typeof window !== "undefined") {
        try {
          const tersimpan = window.localStorage.getItem("ereport_oultra29_jenis_template");
          if (tersimpan && DAFTAR_TEMPLATE_LAPORAN.some((t) => t.kode === tersimpan)) {
            return tersimpan as JenisTemplateLaporanDPUPR;
          }
        } catch {
          // Abaikan error akses localStorage
        }
      }
      return "LAPORAN_MINGGUAN" as JenisTemplateLaporanDPUPR;
    })(),
    nomorLaporan: "LAP-SDA-KRM-2026-042",
    tanggalLaporan: new Date().toISOString().slice(0, 10),
    paketId: "PKT-SDA-2026-009",
    namaPaket: "Pekerjaan Normalisasi & Penguatan Tebing Saluran Primer Karimun",
    sipekakRefId: "SIPEKAK-SDA-2026-8841",
    lokasiKegiatan: "Kecamatan Karimun, Kabupaten Karimun, Kepulauan Riau",
    latitude: 0.9854 as number | null,
    longitude: 104.3891 as number | null,
    nomorSpkKontrak: "00/000/000",
    tanggalSpkKontrak: "00 xx 0000",
    namaPenyediaJasa: "",
    namaDirekturPenyedia: "",
    namaPelaksanaTeknis: "",
    namaPengawasLapangan: "",
    namaKonsultanPengawas: "",
    namaDirekturKonsultan: "",
    namaSupervisiEngineering: "",
    namaInspector: "",
    progresFisik: 75,
    realisasiKeuanganPersen: 68.5,
    tenagaKerjaPria: 14,
    tenagaKerjaWanita: 2,
    uraianPekerjaan:
      "Pelaksanaan penggalian sedimen saluran primer, pemasangan geotekstil, dan penyusunan bronjong kawat pada segmen STA 0+150 s.d. STA 0+420.",
    kendalaDanMitigasi:
      "Pasang surut air laut pada siang hari; mitigasi dilakukan dengan penyesuaian jadwal kerja dan pompa dewatering.",
    catatanEvaluasiPptk:
      "Progres fisik selaras dengan kurva-S mingguan; kelengkapan dokumentasi georeferensi dan rantai Chain ID terpenuhi.",
  });

  // Simpan perubahan kategori/jenis template agar tidak berubah tak terduga saat refresh
  // Penyimpanan draft per kategori laporan agar isian tidak hilang saat berpindah kategori
  const draftPerKategoriOultra29 = new Map<string, Record<string, any>>();
  let sedangMemulihkanDraftOultra29 = false;

  function buatKunciDraftKategoriOultra29(templateKode: JenisTemplateLaporanDPUPR | string = form.jenisTemplate): string {
    const paketKey = String(form.paketId || form.kodeBidang || "DEFAULT");
    return `OULTRA29_DRAFT_LAPORAN_V1:${paketKey}:${String(templateKode || "DEFAULT")}`;
  }

  function simpanDraftKategoriOultra29(templateKode = form.jenisTemplate) {
    if (!templateKode || sedangMemulihkanDraftOultra29) return;
    const key = buatKunciDraftKategoriOultra29(templateKode);
    const snapshot = {
      nomorLaporan: form.nomorLaporan,
      tanggalLaporan: form.tanggalLaporan,
      lokasiKegiatan: form.lokasiKegiatan,
      latitude: form.latitude,
      longitude: form.longitude,
      progresFisik: form.progresFisik,
      realisasiKeuanganPersen: form.realisasiKeuanganPersen,
      tenagaKerjaPria: form.tenagaKerjaPria,
      tenagaKerjaWanita: form.tenagaKerjaWanita,
      uraianPekerjaan: form.uraianPekerjaan,
      kendalaDanMitigasi: form.kendalaDanMitigasi,
      catatanEvaluasiPptk: form.catatanEvaluasiPptk,
      nomorSpkKontrak: form.nomorSpkKontrak,
      tanggalSpkKontrak: form.tanggalSpkKontrak,
      namaPenyediaJasa: form.namaPenyediaJasa,
      namaDirekturPenyedia: form.namaDirekturPenyedia,
      namaPelaksanaTeknis: form.namaPelaksanaTeknis,
      namaPengawasLapangan: form.namaPengawasLapangan,
      namaKonsultanPengawas: form.namaKonsultanPengawas,
      namaDirekturKonsultan: form.namaDirekturKonsultan,
      namaSupervisiEngineering: form.namaSupervisiEngineering,
      namaInspector: form.namaInspector,
    };
    draftPerKategoriOultra29.set(key, snapshot);
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.setItem(key, JSON.stringify(snapshot));
      } catch {
        // Abaikan jika penyimpanan sesi penuh/diblokir
      }
    }
  }

  function pulihkanDraftKategoriOultra29(templateKode: string) {
    if (!templateKode) return;
    const key = buatKunciDraftKategoriOultra29(templateKode);
    let snapshot = draftPerKategoriOultra29.get(key);
    if (!snapshot && typeof window !== "undefined") {
      try {
        const raw = window.sessionStorage.getItem(key);
        if (raw) snapshot = JSON.parse(raw);
      } catch {
        snapshot = undefined;
      }
    }
    if (!snapshot) return;

    sedangMemulihkanDraftOultra29 = true;
    try {
      Object.assign(form, snapshot);
    } finally {
      sedangMemulihkanDraftOultra29 = false;
    }
  }

  function hapusDraftKategoriOultra29(templateKode = form.jenisTemplate) {
    if (!templateKode) return;
    const key = buatKunciDraftKategoriOultra29(templateKode);
    draftPerKategoriOultra29.delete(key);
    if (typeof window !== "undefined") {
      try {
        window.sessionStorage.removeItem(key);
      } catch {
        // Abaikan error penyimpanan sesi
      }
    }
  }

  watch(
    () => form.jenisTemplate,
    (tplBaru, tplLama) => {
      if (tplLama && tplLama !== tplBaru) {
        simpanDraftKategoriOultra29(tplLama);
      }
      if (tplBaru) {
        pulihkanDraftKategoriOultra29(tplBaru);
      }
      if (typeof window !== "undefined" && tplBaru) {
        try {
          window.localStorage.setItem("ereport_oultra29_jenis_template", String(tplBaru));
        } catch {
          // Abaikan error akses localStorage
        }
      }
    },
  );

  watch(
    () => props.defaultKodeBidang,
    (val) => {
      if (val) {
        form.kodeBidang = val;
      }
    },
  );

  watch(
    () => props.paketAktif,
    (pkt) => {
      if (!pkt) return;
      const kodeBidangPkt = String(
        pkt.kodeBidang || pkt.bidang?.kodeBidang || pkt.bidang?.kode || "",
      ).toUpperCase();
      if (["BM", "BK", "CK", "SDA", "TR"].includes(kodeBidangPkt)) {
        form.kodeBidang = kodeBidangPkt as KodeBidangDPUPR;
      }
      if (pkt.id) {
        form.paketId = String(pkt.id);
      }
      if (pkt.namaPaket) {
        form.namaPaket = String(pkt.namaPaket);
      }
      if (pkt.lokasiPekerjaan) {
        form.lokasiKegiatan = String(pkt.lokasiPekerjaan);
      }
      if (pkt.sipekakRefId || pkt.kodePaket) {
        form.sipekakRefId = String(pkt.sipekakRefId || pkt.kodePaket);
      }
    },
    { immediate: true },
  );

  const isSubmitting = ref<boolean>(false);
  const statusPesan = ref<string>("");
  const errorPesan = ref<string>("");
  const hasilTerakhir = ref<Record<string, unknown> | null>(null);
  const detailRealisasiItem = ref<any[]>([]);
  const barisRabCetak = ref<any[]>([]);
  const metadataKontrak = ref<MetadataKontrakOultra29 | null>(null);
  const detailTenagaBahanAlat = ref<{ daftarTenaga: any[]; daftarBahanAlat: any[] } | null>(null);

  const {
    draftFoto,
    dokumentasiList,
    isUploadingFoto,
    rantaiTerbaruOultra29,
    unggahFotoDokumentasi,
    hapusDokumentasi,
    resolveUrlGambar,
  } = useLaporanDokumentasi(props, form, statusPesan, errorPesan);

  watch(
    () => [
      form.nomorLaporan,
      form.tanggalLaporan,
      form.lokasiKegiatan,
      form.latitude,
      form.longitude,
      form.progresFisik,
      form.realisasiKeuanganPersen,
      form.tenagaKerjaPria,
      form.tenagaKerjaWanita,
      form.uraianPekerjaan,
      form.kendalaDanMitigasi,
      form.catatanEvaluasiPptk,
    ],
    () => {
      simpanDraftKategoriOultra29(form.jenisTemplate);
    },
    { deep: true },
  );

  const infoBidangAktif = computed(() => DAFTAR_BIDANG_LAPORAN[form.kodeBidang]);
  const infoTemplateAktif = computed(
    () =>
      DAFTAR_TEMPLATE_LAPORAN.find((t) => t.kode === form.jenisTemplate) ??
      DAFTAR_TEMPLATE_LAPORAN[1],
  );

  function ambilKoordinatGps() {
    statusPesan.value = "";
    errorPesan.value = "";
    ambilKoordinatPerangkatOultra29(
      (lat, lng) => {
        form.latitude = lat;
        form.longitude = lng;
        statusPesan.value = `Koordinat GPS diperbarui: ${lat}, ${lng}`;
      },
      (msg) => {
        errorPesan.value = msg;
      },
    );
  }

  async function kirimLaporanKeServer() {
    statusPesan.value = "";
    errorPesan.value = "";
    isSubmitting.value = true;

    try {
      const baseUrl = props.apiBaseUrl.replace(/\/+$/, "");
      const payload = {
        kodeBidang: form.kodeBidang,
        jenisTemplate: form.jenisTemplate,
        nomorLaporan: form.nomorLaporan,
        tanggalLaporan: form.tanggalLaporan,
        paketId: form.paketId,
        namaPaket: form.namaPaket,
        sipekakRefId: form.sipekakRefId,
        lokasiKegiatan: form.lokasiKegiatan,
        latitude: form.latitude,
        longitude: form.longitude,
        progresFisik: Number(form.progresFisik),
        realisasiKeuanganPersen: Number(form.realisasiKeuanganPersen),
        tenagaKerjaPria: Number(form.tenagaKerjaPria),
        tenagaKerjaWanita: Number(form.tenagaKerjaWanita),
        uraianPekerjaan: form.uraianPekerjaan,
        kendalaDanMitigasi: form.kendalaDanMitigasi,
        catatanEvaluasiPptk: form.catatanEvaluasiPptk,
        pelapor: {
          nama: props.namaPelapor,
          nip: props.nipPelapor,
          jabatan: props.jabatanPelapor,
        },
        dokumentasi: dokumentasiList.value,
        detailRealisasiItem: detailRealisasiItem.value,
        dataTemplateSpesifik: { metadataKontrak: metadataKontrak.value, detailTenagaBahanAlat: detailTenagaBahanAlat.value, dataBulanan: ((form as unknown as Record<string, any>).dataBulanan ?? null), dataTimeSchedule: ((form as unknown as Record<string, any>).dataTimeSchedule ?? null) },
        rantaiIdLaporan: {
          chainId: rantaiTerbaruOultra29.value,
          prevChainHash:
            dokumentasiList.value.length > 0
              ? dokumentasiList.value[dokumentasiList.value.length - 1].chainHash
              : "GENESIS",
        },
        developerId: DEVELOPER_ID_OULTRA29,
      };

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "x-developer-id": DEVELOPER_ID_OULTRA29,
        "x-kode-bidang": form.kodeBidang,
      };
      if (props.accessToken && props.accessToken.trim().length > 0) {
        headers.Authorization = `Bearer ${props.accessToken.trim()}`;
      }

      const res = await fetch(`${baseUrl}/api/v1/laporan`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const dataJson = (await res.json()) as Record<string, unknown>;
      if (!res.ok) {
        throw new Error(
          String(
            dataJson.message ?? `Gagal menyimpan laporan (HTTP ${res.status}).`,
          ),
        );
      }

      hapusDraftKategoriOultra29(form.jenisTemplate);
      hasilTerakhir.value = dataJson;
      statusPesan.value = `Laporan ${form.nomorLaporan} berhasil dikirim & disinkronkan.`;
      onSubmitted(dataJson);
    } catch (err) {
      errorPesan.value =
        err instanceof Error ? err.message : "Gagal mengirim laporan ke server.";
    } finally {
      isSubmitting.value = false;
    }
  }

  function cetakDokumenResmi() {
    window.print();
  }

  return {
    form,
    draftFoto,
    dokumentasiList,
    isUploadingFoto,
    isSubmitting,
    statusPesan,
    errorPesan,
    hasilTerakhir,
    detailRealisasiItem,
    barisRabCetak,
    metadataKontrak,
    detailTenagaBahanAlat,
    infoBidangAktif,
    infoTemplateAktif,
    rantaiTerbaruOultra29,
    ambilKoordinatGps,
    unggahFotoDokumentasi,
    hapusDokumentasi,
    resolveUrlGambar,
    kirimLaporanKeServer,
    cetakDokumenResmi,
  };
}





