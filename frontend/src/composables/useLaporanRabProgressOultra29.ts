// File: frontend/src/composables/useLaporanRabProgressOultra29.ts
// Developer ID: Oultra29 | Logika State, Kalkulasi & API LaporanRabProgressSection
import { computed, ref, type Ref } from "vue";
import {
  bulatkan2DesimalOultra29,
  bulatkanRupiahOultra29,
  hitungRekapBobotOultra29,
  type BarisKalkulasiRabOultra29,
  type ItemRabInputOultra29,
  type MetadataKontrakOultra29,
} from "../components/laporan/laporanSharedOultra29";

export interface RiwayatMingguSelesaiOultra29 {
  mingguKe: number;
  bulanKe: number;
  tanggalMulai: string;
  tanggalSelesai: string;
  bobotMingguIni: number;
  totalBobotKumulatif: number;
  snapshotItems: ItemRabInputOultra29[];
}

export interface LaporanRabProgressPropsOultra29 {
  apiBaseUrl: string;
  accessToken: string;
  paketId: string;
  kodeBidang: string;
  namaPaketDefault?: string;
}

const tambahHariIsoOultra29 = (isoDate: string, jumlahHari: number): string => {
  const base = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return isoDate;
  base.setDate(base.getDate() + jumlahHari);
  return base.toISOString().slice(0, 10);
};

export function useLaporanRabProgressOultra29(
  propsRef: Ref<LaporanRabProgressPropsOultra29>,
) {
  const isSavingRab = ref(false);
  const pesanRab = ref("");
  const errorRab = ref("");
  const riwayatMingguan = ref<RiwayatMingguSelesaiOultra29[]>([]);

  const metadata = ref<MetadataKontrakOultra29>({
    nomorSpkKontrak: "027/SPK-SDA/DPUPR-KRM/2026",
    tanggalSpkKontrak: "2026-10-15",
    namaKegiatan:
      "Pengelolaan SDA dan Bangunan Pengaman Pantai pada Wilayah Sungai dalam 1 (Satu) Daerah Kabupaten/Kota",
    namaPekerjaan:
      propsRef.value.namaPaketDefault ||
      "Pekerjaan Normalisasi & Penguatan Tebing Saluran Primer Karimun",
    mingguKe: 1,
    bulanKe: 1,
    tanggalMulai: "2026-11-25",
    tanggalSelesai: "2026-12-01",
    namaPenyediaJasa: "PT/CV (Penyedia Jasa)",
    namaPelaksanaTeknis: "Nama Lengkap",
    namaKonsultanPengawas: "PT/CV",
    namaSupervisiEngineering: "Nama Lengkap",
    namaPptk: "Zulkifli Rahman, ST",
    nipPptk: "198004192005011009",
    nilaiKontrakRab: 0,
  });

  const items = ref<ItemRabInputOultra29[]>([
    {
      nomorUrut: "1",
      kategoriDivisi: "I. PEKERJAAN PERSIAPAN",
      uraianPekerjaan: "Mobilisasi & Demobilisasi / Papan Nama Proyek",
      satuan: "Bh",
      volumeKontrak: 1.0,
      hargaSatuanKontrak: 15000000,
      volumeMingguIni: 1.0,
      volumeMingguLalu: 0,
    },
    {
      nomorUrut: "2",
      kategoriDivisi: "I. PEKERJAAN PERSIAPAN",
      uraianPekerjaan: "Pengukuran dan Pemasangan Bouwplank",
      satuan: "M'",
      volumeKontrak: 120.5,
      hargaSatuanKontrak: 75000,
      volumeMingguIni: 60.25,
      volumeMingguLalu: 60.25,
      rumusMingguIni: "=120.5/2",
    },
    {
      nomorUrut: "1",
      kategoriDivisi: "II. PEKERJAAN TANAH & KONSTRUKSI",
      uraianPekerjaan: "Galian Tanah Saluran & Pemasangan Bronjong Kawat",
      satuan: "M3",
      volumeKontrak: 250.75,
      hargaSatuanKontrak: 950000,
      volumeMingguIni: 45.0,
      volumeMingguLalu: 80.0,
      rumusMingguIni: "=30*1.5*1",
    },
  ]);

  const totalNilaiKontrak = computed(() =>
    items.value.reduce((acc, it) => {
      const volBulat = bulatkan2DesimalOultra29(it.volumeKontrak);
      const hargaBulat = bulatkanRupiahOultra29(it.hargaSatuanKontrak);
      return acc + bulatkanRupiahOultra29(volBulat * hargaBulat);
    }, 0),
  );

  const barisKalkulasi = computed<BarisKalkulasiRabOultra29[]>(() => {
    const totalNilai = totalNilaiKontrak.value;
    return items.value.map((it) => {
      const volKontrakBulat = bulatkan2DesimalOultra29(it.volumeKontrak);
      const hargaSatBulat = bulatkanRupiahOultra29(it.hargaSatuanKontrak);
      const jumlahHarga = bulatkanRupiahOultra29(volKontrakBulat * hargaSatBulat);
      const bobotKontrak = totalNilai > 0 ? (jumlahHarga / totalNilai) * 100 : 0;

      const volIni = bulatkan2DesimalOultra29(it.volumeMingguIni);
      const volLalu = bulatkan2DesimalOultra29(it.volumeMingguLalu);
      const bobotIni =
        volKontrakBulat > 0 ? (volIni / volKontrakBulat) * bobotKontrak : 0;
      const bobotLalu =
        volKontrakBulat > 0 ? (volLalu / volKontrakBulat) * bobotKontrak : 0;

      return {
        ...it,
        volumeKontrakBulat: volKontrakBulat,
        volumeKontrak: volKontrakBulat,
        hargaSatuanKontrak: hargaSatBulat,
        jumlahHargaKontrak: jumlahHarga,
        bobotKontrakPersen: bulatkan2DesimalOultra29(bobotKontrak),
        volumeMingguIni: volIni,
        volumeMingguLalu: volLalu,
        bobotMingguIniPersen: bulatkan2DesimalOultra29(bobotIni),
        bobotMingguLaluPersen: bulatkan2DesimalOultra29(bobotLalu),
        totalVolumeKumulatif: bulatkan2DesimalOultra29(volLalu + volIni),
        totalBobotKumulatifPersen: bulatkan2DesimalOultra29(bobotLalu + bobotIni),
      };
    });
  });

  const rekapTotal = computed(() =>
    hitungRekapBobotOultra29(barisKalkulasi.value),
  );

  const muatRabDariServer = async () => {
    const { paketId, apiBaseUrl, accessToken } = propsRef.value;
    if (!paketId) return;
    errorRab.value = "";
    try {
      const headers: Record<string, string> = {};
      if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
      const res = await fetch(
        `${apiBaseUrl}/api/v1/rab/paket/${encodeURIComponent(paketId)}`,
        { headers },
      );
      if (!res.ok) return;
      const json = await res.json();
      const data = json?.data ?? json;
      if (data?.rab) {
        if (data.rab.nomorKontrak)
          metadata.value.nomorSpkKontrak = data.rab.nomorKontrak;
        if (data.rab.tanggalKontrak)
          metadata.value.tanggalSpkKontrak = String(
            data.rab.tanggalKontrak,
          ).slice(0, 10);
      }
      if (Array.isArray(data?.items) && data.items.length > 0) {
        items.value = data.items.map((it: any, i: number) => ({
          id: it.id,
          nomorUrut: it.nomorMataPembayaran || String(i + 1),
          kategoriDivisi: it.kategoriDivisi || "I. PEKERJAAN UTAMA",
          uraianPekerjaan: it.uraianPekerjaan || "",
          satuan: it.satuan || "Unit",
          volumeKontrak: bulatkan2DesimalOultra29(it.volumeKontrak),
          hargaSatuanKontrak: bulatkanRupiahOultra29(it.hargaSatuanKontrak),
          volumeMingguIni: 0,
          volumeMingguLalu: bulatkan2DesimalOultra29(
            it.volumeKumulatifSebelumnya,
          ),
        }));
      }
    } catch {
      // Gunakan draft lokal bila paket belum memiliki RAB di database
    }
  };

  const simpanRabKontrakKeServer = async () => {
    const { paketId, apiBaseUrl, accessToken, kodeBidang } = propsRef.value;
    if (!paketId) return;
    isSavingRab.value = true;
    pesanRab.value = "";
    errorRab.value = "";
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
      const res = await fetch(`${apiBaseUrl}/api/v1/rab/paket`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          paketId,
          kodeBidang,
          nomorKontrak: metadata.value.nomorSpkKontrak,
          tanggalKontrak: metadata.value.tanggalSpkKontrak,
          items: items.value.map((it, idx) => ({
            urutan: idx + 1,
            nomorMataPembayaran: it.nomorUrut,
            kategoriDivisi: it.kategoriDivisi,
            uraianPekerjaan: it.uraianPekerjaan,
            satuan: it.satuan,
            volumeKontrak: bulatkan2DesimalOultra29(it.volumeKontrak),
            hargaSatuanKontrak: bulatkanRupiahOultra29(it.hargaSatuanKontrak),
          })),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(json?.message || `Gagal menyimpan RAB (${res.status})`);
      pesanRab.value =
        "Data RAB Kontrak & SPK (hasil koreksi aritmatik) berhasil disimpan ke server.";
      await muatRabDariServer();
    } catch (err: any) {
      errorRab.value =
        err?.message || "Gagal menyimpan data RAB Kontrak ke server.";
    } finally {
      isSavingRab.value = false;
    }
  };

  const submitDanLanjutMingguBerikutnya = () => {
    errorRab.value = "";
    const mingguSelesai = Number(metadata.value.mingguKe || 1);
    const totalKumulatif = bulatkan2DesimalOultra29(
      rekapTotal.value.totalBobot,
    );

    const idxArsip = riwayatMingguan.value.findIndex(
      (r) => r.mingguKe === mingguSelesai,
    );
    const dataArsip: RiwayatMingguSelesaiOultra29 = {
      mingguKe: mingguSelesai,
      bulanKe: Number(metadata.value.bulanKe || 1),
      tanggalMulai: metadata.value.tanggalMulai,
      tanggalSelesai: metadata.value.tanggalSelesai,
      bobotMingguIni: bulatkan2DesimalOultra29(rekapTotal.value.bobotIni),
      totalBobotKumulatif: totalKumulatif,
      snapshotItems: items.value.map((it) => ({ ...it })),
    };
    if (idxArsip >= 0) riwayatMingguan.value[idxArsip] = dataArsip;
    else riwayatMingguan.value.push(dataArsip);

    if (totalKumulatif >= 100) {
      pesanRab.value = `Laporan Mingguan Ke-${mingguSelesai} selesai dengan progres fisik kumulatif 100.00% (Pekerjaan Selesai).`;
      return;
    }

    items.value = items.value.map((it) => {
      const kumulatifBaru = bulatkan2DesimalOultra29(
        Number(it.volumeMingguIni || 0) + Number(it.volumeMingguLalu || 0),
      );
      return {
        ...it,
        volumeMingguLalu: kumulatifBaru,
        rumusMingguLalu: "",
        volumeMingguIni: 0,
        rumusMingguIni: "",
      };
    });

    const mingguBaru = mingguSelesai + 1;
    metadata.value.mingguKe = mingguBaru;
    metadata.value.bulanKe = Math.max(1, Math.ceil(mingguBaru / 4));
    metadata.value.tanggalMulai = tambahHariIsoOultra29(
      metadata.value.tanggalSelesai,
      1,
    );
    metadata.value.tanggalSelesai = tambahHariIsoOultra29(
      metadata.value.tanggalSelesai,
      7,
    );

    pesanRab.value = `Laporan Minggu Ke-${mingguSelesai} (${totalKumulatif.toFixed(2)}%) telah disubmit. Lembar baru Minggu Ke-${mingguBaru} otomatis dibuka dengan akumulasi volume sebelumnya pada kolom MINGGU LALU.`;
  };

  const bukaArsipMinggu = (arsip: RiwayatMingguSelesaiOultra29) => {
    metadata.value.mingguKe = arsip.mingguKe;
    metadata.value.bulanKe = arsip.bulanKe;
    metadata.value.tanggalMulai = arsip.tanggalMulai;
    metadata.value.tanggalSelesai = arsip.tanggalSelesai;
    items.value = arsip.snapshotItems.map((it) => ({ ...it }));
    pesanRab.value = `Menampilkan arsip Laporan Mingguan Ke-${arsip.mingguKe} (Progres kumulatif ${arsip.totalBobotKumulatif.toFixed(2)}%).`;
  };

  const tambahBaris = () => {
    items.value.push({
      nomorUrut: String(items.value.length + 1),
      kategoriDivisi: "II. PEKERJAAN TANAH & KONSTRUKSI",
      uraianPekerjaan: "",
      satuan: "M3",
      volumeKontrak: 1.0,
      hargaSatuanKontrak: 0,
      volumeMingguIni: 0,
      volumeMingguLalu: 0,
    });
  };

  const hapusBaris = (idx: number) => {
    if (items.value.length > 1) items.value.splice(idx, 1);
  };

  return {
    isSavingRab,
    pesanRab,
    errorRab,
    riwayatMingguan,
    metadata,
    items,
    totalNilaiKontrak,
    barisKalkulasi,
    rekapTotal,
    muatRabDariServer,
    simpanRabKontrakKeServer,
    submitDanLanjutMingguBerikutnya,
    bukaArsipMinggu,
    tambahBaris,
    hapusBaris,
  };
}
