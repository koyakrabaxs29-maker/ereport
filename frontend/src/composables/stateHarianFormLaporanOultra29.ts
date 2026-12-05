import { computed, reactive, ref, watch } from "vue";
import { formatCatatanOtomatisOultra29 } from "./useFormLaporanDpuprOultra29";

// Developer ID: Oultra29 | State, penyimpanan lokal & watcher laporan harian FormLaporanDPUPR
export function useStateHarianFormLaporanOultra29(form: Record<string, any>) {
  const isModeLaporanHarian = computed(() => form.jenisTemplate === "LAPORAN_HARIAN");
  const catatanHarianKhusus = ref("");
  const jamMulaiHarian = ref("08:00");
  const jamSelesaiHarian = ref("16:00");
  const cuacaHarian = ref("Cerah");
  const peralatanKerjaHarian = ref("- Peralatan Tukang Lengkap\n- Molen");
  
  // Daftar tenaga kerja dikosongkan di awal agar diisi sesuai bidang & jenis pekerjaan (Oultra29)
  interface ItemTenagaKerjaHarianOultra29 {
    keahlian: string;
    jumlah: number;
  }
  const tenagaKerjaHarian = reactive<ItemTenagaKerjaHarianOultra29[]>([]);
  const statusPekerjaHarianOultra29 = ref("");
  
  const getStorageKeyTenagaKerjaOultra29 = (): string => {
    const bidang = (form.kodeBidang || "UMUM").trim().toUpperCase();
    const paket = (form.paketId || form.namaPaket || "DEFAULT").trim().toUpperCase();
    return `ereport_oultra29_tenaga_kerja_${bidang}_${paket}`;
  };
  
  let sedangMemuatTenagaKerjaOultra29 = false;
  
  const simpanDraftTenagaKerjaOultra29 = (tandaiStatus = false) => {
    if (typeof window === "undefined" || sedangMemuatTenagaKerjaOultra29) return;
    try {
      const dataDraft = tenagaKerjaHarian
        .map((item) => ({
          keahlian: String(item.keahlian || "").trim(),
          jumlah: Number(item.jumlah ?? 0) || 0,
        }))
        .filter((item) => item.keahlian.length > 0 || item.jumlah > 0);
  
      if (dataDraft.length === 0) {
        window.localStorage.removeItem(getStorageKeyTenagaKerjaOultra29());
        if (tandaiStatus) statusPekerjaHarianOultra29.value = "";
        return;
      }
  
      window.localStorage.setItem(
        getStorageKeyTenagaKerjaOultra29(),
        JSON.stringify(dataDraft),
      );
      if (tandaiStatus) {
        statusPekerjaHarianOultra29.value = "Tersimpan otomatis";
      }
    } catch {
      // Abaikan error penyimpanan lokal tenaga kerja
    }
  };
  
  const muatTemplateTenagaKerjaOultra29 = () => {
    if (typeof window === "undefined") return;
    sedangMemuatTenagaKerjaOultra29 = true;
    try {
      const raw = window.localStorage.getItem(getStorageKeyTenagaKerjaOultra29());
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        tenagaKerjaHarian.splice(0, tenagaKerjaHarian.length);
        for (const item of parsed) {
          const keahlian = String(item?.keahlian || "").trim();
          const jumlah = Number(item?.jumlah ?? 0) || 0;
          if (keahlian || jumlah > 0) {
            tenagaKerjaHarian.push({
              keahlian: keahlian ? keahlian.toUpperCase() : "",
              jumlah,
            });
          }
        }
      }
    } catch {
      // Abaikan error parse template tenaga kerja
    } finally {
      sedangMemuatTenagaKerjaOultra29 = false;
    }
  };
  
  const simpanTemplateTenagaKerjaOultra29 = () => {
    if (typeof window === "undefined") return;
    const dataSimpan = tenagaKerjaHarian
      .map((item) => ({
        keahlian: (item.keahlian || "").trim().toUpperCase(),
        jumlah: Number(item.jumlah ?? 0) || 0,
      }))
      .filter((item) => item.keahlian.length > 0);
  
    tenagaKerjaHarian.splice(0, tenagaKerjaHarian.length, ...dataSimpan);
    window.localStorage.setItem(
      getStorageKeyTenagaKerjaOultra29(),
      JSON.stringify(dataSimpan),
    );
    statusPekerjaHarianOultra29.value = "Tersimpan untuk hari berikutnya";
  };
  
  const tambahBarisTenagaKerjaOultra29 = () => {
    tenagaKerjaHarian.push({ keahlian: "", jumlah: 0 });
    statusPekerjaHarianOultra29.value = "";
  };
  
  const hapusBarisTenagaKerjaOultra29 = (idx: number) => {
    tenagaKerjaHarian.splice(idx, 1);
    statusPekerjaHarianOultra29.value = "";
  };
  
  const resetTenagaKerjaOultra29 = () => {
    tenagaKerjaHarian.splice(0, tenagaKerjaHarian.length);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(getStorageKeyTenagaKerjaOultra29());
    }
    statusPekerjaHarianOultra29.value = "Direset";
  };
  const bahanBangunanHarian = reactive(
    Array.from({ length: 8 }, () => ({ uraian: "", masuk: "", diterima: "", ditolak: "" })),
  );
  const tambahBarisBahanHarianOultra29 = () => {
    bahanBangunanHarian.push({ uraian: "", masuk: "", diterima: "", ditolak: "" });
  };
  const namaInspektorHarian = ref("");
  const namaPelaksanaHarian = ref("");
  const tanggalPickerHarian = ref<string>(form.tanggalLaporan || "");
  
  watch(
    tanggalPickerHarian,
    (tglBaru: string) => {
      if (!tglBaru) return;
      form.tanggalLaporan = tglBaru;
      catatanHarianKhusus.value = formatCatatanOtomatisOultra29(tglBaru);
    },
    { immediate: true },
  );
  
  watch(
    () => form.tanggalLaporan,
    (tglForm: string) => {
      if (tglForm && tglForm !== tanggalPickerHarian.value) {
        tanggalPickerHarian.value = tglForm;
      }
    },
  );
  watch(
    tenagaKerjaHarian,
    () => {
      simpanDraftTenagaKerjaOultra29(false);
    },
    { deep: true },
  );
  
  watch(
    () => form.jenisTemplate,
    (_baru, lama) => {
      if (lama === "LAPORAN_HARIAN") {
        simpanDraftTenagaKerjaOultra29(false);
      }
    },
  );
  watch(
    () => [form.kodeBidang, form.paketId, form.namaPaket, isModeLaporanHarian.value],
    ([, , , aktifHarian]) => {
      if (aktifHarian) {
        muatTemplateTenagaKerjaOultra29();
      }
    },
    { immediate: true },
  );

  return {
    isModeLaporanHarian,
    catatanHarianKhusus,
    jamMulaiHarian,
    jamSelesaiHarian,
    cuacaHarian,
    peralatanKerjaHarian,
    tenagaKerjaHarian,
    statusPekerjaHarianOultra29,
    simpanDraftTenagaKerjaOultra29,
    muatTemplateTenagaKerjaOultra29,
    simpanTemplateTenagaKerjaOultra29,
    tambahBarisTenagaKerjaOultra29,
    hapusBarisTenagaKerjaOultra29,
    resetTenagaKerjaOultra29,
    bahanBangunanHarian,
    tambahBarisBahanHarianOultra29,
    namaInspektorHarian,
    namaPelaksanaHarian,
    tanggalPickerHarian,
  };
}
