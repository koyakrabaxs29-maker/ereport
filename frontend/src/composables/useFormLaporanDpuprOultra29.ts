// File: frontend/src/composables/useFormLaporanDpuprOultra29.ts
// Developer ID: Oultra29 | Helper & Agregasi Data FormLaporanDPUPR DPUPR Kabupaten Karimun
import { computed, type Ref } from "vue";
import { kelompokkanDivisiOultra29 } from "../components/laporan/laporanSharedOultra29";

const NAMA_HARI_OULTRA29 = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jum'at",
  "Sabtu",
];

const NAMA_BULAN_OULTRA29 = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const ROMAWI_BULAN_SINGKAT_OULTRA29 = ["I", "II", "III", "IV", "V", "VI"];

export const tambahSatuHariKalenderOultra29 = (tglStr: string): string => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(tglStr || "").trim());
  if (!match) return tglStr;
  const dt = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
  );
  dt.setUTCDate(dt.getUTCDate() + 1);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const naikkanNomorLaporanOultra29 = (nomorSaatIni: string): string => {
  const raw = String(nomorSaatIni || "").trim();
  if (!raw) return "";
  const match = /^(.*?)(\d+)(\D*)$/.exec(raw);
  if (!match) return raw;
  const [, prefix, angkaStr, suffix] = match;
  const berikutnya = String(Number(angkaStr) + 1).padStart(
    angkaStr.length,
    "0",
  );
  return `${prefix}${berikutnya}${suffix}`;
};

export const formatCatatanOtomatisOultra29 = (
  isoDate?: string | null,
): string => {
  const nilai = (isoDate || "").trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(nilai);
  if (!match) return "";
  const tahun = Number(match[1]);
  const bulanIdx = Number(match[2]) - 1;
  const tanggal = Number(match[3]);
  const dt = new Date(Date.UTC(tahun, bulanIdx, tanggal));
  if (
    Number.isNaN(dt.getTime()) ||
    dt.getUTCFullYear() !== tahun ||
    dt.getUTCMonth() !== bulanIdx ||
    dt.getUTCDate() !== tanggal
  ) {
    return "";
  }
  const hari = NAMA_HARI_OULTRA29[dt.getUTCDay()];
  const tglPad = String(tanggal).padStart(2, "0");
  const bulan = NAMA_BULAN_OULTRA29[bulanIdx] || match[2];
  return `${hari}, ${tglPad} ${bulan} ${tahun}`;
};

export function useRingkasanBulananDpuprOultra29(params: {
  form: Record<string, any>;
  barisRabCetak: Ref<any[]>;
  metadataKontrak: Ref<Record<string, any> | null | undefined>;
  namaPelapor?: string;
}) {
  const { form, barisRabCetak, metadataKontrak, namaPelapor } = params;

  return computed(() => {
    const rows = Array.isArray(barisRabCetak.value) ? barisRabCetak.value : [];
    const meta: Record<string, any> = metadataKontrak.value || {};
    const blnNum = Number(meta.bulanKe || 1);
    const grouped = kelompokkanDivisiOultra29(rows as any);

    const items = grouped.flatMap((grup: any) =>
      (Array.isArray(grup?.items) ? grup.items : []).map(
        (row: any, idx: number) => {
          const uraian = String(
            row?.uraianPekerjaan || row?.uraian || "",
          ).trim();
          const volKontrak = Number(row?.volumeKontrak ?? 0);
          const satuan = String(row?.satuan || "").trim();
          const volumeStr =
            volKontrak > 0
              ? `${volKontrak.toFixed(2)} ${satuan}`.trim()
              : satuan || "-";
          const bobotKontrak = Number(
            row?.bobotKontrakPersen ?? row?.nilaiBobotPersen ?? 0,
          );
          const bobotKumulatif = Number(
            row?.totalBobotKumulatifPersen ??
              Number(row?.bobotMingguLaluPersen ?? 0) +
                Number(row?.bobotMingguIniPersen ?? 0),
          );
          const tahapPersen =
            bobotKontrak > 0
              ? Math.min(
                  100,
                  Math.max(
                    0,
                    Number(((bobotKumulatif / bobotKontrak) * 100).toFixed(2)),
                  ),
                )
              : Math.min(
                  100,
                  Math.max(0, Number(row?.tahapPenyelesaianPersen ?? 0)),
                );
          return {
            kategoriDivisi: String(
              grup?.divisi || row?.kategoriDivisi || "I. PEKERJAAN UTAMA",
            ).trim(),
            nomorUrut: row?.nomorUrut ?? idx + 1,
            uraianPekerjaan: uraian || "Uraian Pekerjaan Mingguan",
            volumeJenisPekerjaan: volumeStr,
            nilaiBobotPersen: Number(bobotKontrak.toFixed(2)),
            tahapPenyelesaianPersen: tahapPersen,
          };
        },
      ),
    );

    const totalBobot = Number(
      items
        .reduce((acc: number, it: any) => acc + Number(it.nilaiBobotPersen || 0), 0)
        .toFixed(2),
    );
    const totalTingkatPenyelesaian = Number(
      items
        .reduce(
          (acc: number, it: any) =>
            acc +
            (Number(it.nilaiBobotPersen || 0) *
              Number(it.tahapPenyelesaianPersen || 0)) /
              100,
          0,
        )
        .toFixed(2),
    );

    return {
      kegiatan: meta.namaKegiatan || form.lokasiKegiatan || "-",
      pekerjaan: meta.namaPekerjaan || form.namaPaket || "-",
      instansi: "DPUPR Kabupaten Karimun",
      kontraktor: meta.namaPenyediaJasa || namaPelapor || "-",
      suratPerjanjianKerja: meta.nomorSpkKontrak || form.nomorLaporan || "-",
      tanggalSpk: meta.tanggalSpkKontrak || "-",
      waktuPelaksanaan: "180 Hari Kalender",
      pekerjaanDimulaiTgl: meta.tanggalMulai || form.tanggalLaporan || "-",
      pekerjaanSelesaiTgl: meta.tanggalSelesai || "-",
      bulanKe: ROMAWI_BULAN_SINGKAT_OULTRA29[blnNum - 1] || String(blnNum),
      tanggalPeriodeMulai: meta.tanggalMulai || form.tanggalLaporan || "-",
      tanggalPeriodeSelesai: meta.tanggalSelesai || "-",
      items,
      totalBobot,
      totalTingkatPenyelesaian,
    };
  });
}

export function useJadwalTimeScheduleDpuprOultra29(params: {
  form: Record<string, any>;
  barisRabCetak: Ref<any[]>;
  metadataKontrak: Ref<Record<string, any> | null | undefined>;
  infoBidangAktif: Ref<Record<string, any>>;
  namaPelapor?: string;
}) {
  const {
    form,
    barisRabCetak,
    metadataKontrak,
    infoBidangAktif,
    namaPelapor,
  } = params;

  return computed(() => {
    const rows = Array.isArray(barisRabCetak.value) ? barisRabCetak.value : [];
    const meta: Record<string, any> = metadataKontrak.value || {};
    const bln = Math.min(5, Math.max(1, Number(meta.bulanKe || 1)));
    const mgg = Math.min(4, Math.max(1, Number(meta.mingguKe || 1)));
    const slotAktif = Math.min(19, Math.max(0, (bln - 1) * 4 + (mgg - 1)));

    const grouped = kelompokkanDivisiOultra29(rows as any);
    const mappedRows: any[] = [];
    const itemRowsOnly: any[] = [];

    for (const grup of grouped) {
      const divLabel = String(grup?.divisi || "I. PEKERJAAN UTAMA").trim();
      const items = Array.isArray(grup?.items) ? grup.items : [];

      mappedRows.push({
        isHeaderDivisi: true,
        kategoriDivisi: divLabel,
        uraianPekerjaan: divLabel,
        nilaiBobot: 0,
        mingguPersen: Array.from({ length: 20 }, () => 0),
        masaPemeliharaan: "",
        pelaksanaanPersen: 0,
        kumulatifPersen: 0,
        rencanaPersen: 0,
        statusCptLambat: "",
      });

      items.forEach((row: any, idxItem: number) => {
        const uraian = String(
          row?.uraianPekerjaan || row?.uraian || "",
        ).trim();
        const nilaiBobot = Number(
          Number(
            row?.bobotKontrakPersen ?? row?.nilaiBobotPersen ?? 0,
          ).toFixed(2),
        );
        const mingguArr = Array.isArray(row?.mingguPersen)
          ? Array.from({ length: 20 }, (_, i) =>
              Number(Number(row.mingguPersen[i] || 0).toFixed(2)),
            )
          : Array.from({ length: 20 }, () => 0);

        const bobotMingguIni = Number(
          Number(
            row?.bobotMingguIniPersen ?? mingguArr[slotAktif] ?? 0,
          ).toFixed(2),
        );
        const bobotMingguLalu = Number(
          Number(row?.bobotMingguLaluPersen ?? 0).toFixed(2),
        );
        const bobotKumulatif = Number(
          Number(
            row?.totalBobotKumulatifPersen ?? bobotMingguLalu + bobotMingguIni,
          ).toFixed(2),
        );
        const bobotRencana = Number(
          Number(row?.bobotRencanaPersen ?? 0).toFixed(2),
        );

        if (!Array.isArray(row?.mingguPersen) && bobotMingguIni > 0) {
          mingguArr[slotAktif] = bobotMingguIni;
        }

        const mappedItem = {
          isHeaderDivisi: false,
          nomorUrutDivisi: row?.nomorUrut || String(idxItem + 1),
          kategoriDivisi: divLabel,
          uraianPekerjaan: uraian || "Uraian Pekerjaan Mingguan",
          nilaiBobot,
          mingguPersen: mingguArr,
          masaPemeliharaan: String(
            meta.masaPemeliharaan || "180 Hari Kalender",
          ),
          pelaksanaanPersen: bobotMingguIni,
          kumulatifPersen: bobotKumulatif,
          rencanaPersen: bobotRencana,
          statusCptLambat: "Sesuai",
        };

        mappedRows.push(mappedItem);
        itemRowsOnly.push(mappedItem);
      });
    }

    const pelaksanaanPerMinggu = Array.from({ length: 20 }, (_, mIdx) =>
      Number(
        itemRowsOnly
          .reduce((acc, r) => acc + Number(r.mingguPersen?.[mIdx] || 0), 0)
          .toFixed(2),
      ),
    );

    let jalan = 0;
    const kumulatifPerMinggu = pelaksanaanPerMinggu.map((val, mIdx) => {
      jalan = Number((jalan + Number(val || 0)).toFixed(2));
      return mIdx <= slotAktif ? jalan : 0;
    });

    const rencanaPerMinggu = Array.from({ length: 20 }, (_, mIdx) =>
      mIdx <= slotAktif
        ? Number(
            itemRowsOnly
              .reduce((s, r) => s + Number(r.rencanaPersen || 0), 0)
              .toFixed(2),
          )
        : 0,
    );

    const deviasiPerMinggu = Array.from({ length: 20 }, (_, mIdx) =>
      mIdx <= slotAktif
        ? Number(
            (
              (kumulatifPerMinggu[mIdx] || 0) - (rencanaPerMinggu[mIdx] || 0)
            ).toFixed(2),
          )
        : 0,
    );

    const totalBobot = Number(
      itemRowsOnly
        .reduce((acc, r) => acc + Number(r.nilaiBobot || 0), 0)
        .toFixed(2),
    );
    const totalKumulatif = Number(
      Number(kumulatifPerMinggu[slotAktif] ?? 0).toFixed(2),
    );

    return {
      kegiatan: meta.namaKegiatan || form.lokasiKegiatan || "-",
      pekerjaan: meta.namaPekerjaan || form.namaPaket || "-",
      nomorSpk: meta.nomorSpkKontrak || form.nomorLaporan || "-",
      masaPemeliharaanDefault: String(
        meta.masaPemeliharaan || "180 Hari Kalender",
      ),
      namaPpk: infoBidangAktif.value.kepalaBidang || "Nama Lengkap",
      nipPpk: infoBidangAktif.value.nipKabid || "-",
      namaKonsultan: "Nama Lengkap",
      jabatanKonsultan: "Direktur",
      namaPenyedia: namaPelapor || "Nama Lengkap",
      jabatanPenyedia: "Direktur",
      rows: mappedRows,
      totalBobot,
      totalKumulatif,
      pelaksanaanPerMinggu,
      kumulatifPerMinggu,
      rencanaPerMinggu,
      deviasiPerMinggu,
      slotAktif,
    };
  });
}
