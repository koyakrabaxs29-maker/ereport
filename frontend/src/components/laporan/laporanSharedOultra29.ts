// File: frontend/src/components/laporan/laporanSharedOultra29.ts | Developer ID: Oultra29

export const DEVELOPER_ID_OULTRA29 = "Oultra29";

export interface MetadataKontrakOultra29 {
  nomorSpkKontrak: string;
  tanggalSpkKontrak: string;
  namaKegiatan: string;
  namaPekerjaan: string;
  mingguKe: number;
  bulanKe: number;
  tanggalMulai: string;
  tanggalSelesai: string;
  namaPenyediaJasa: string;
  namaPelaksanaTeknis: string;
  namaKonsultanPengawas: string;
  namaSupervisiEngineering: string;
  namaPptk: string;
  nipPptk: string;
  namaPembantuPptk?: string;
  nipPembantuPptk?: string;
  nilaiKontrakRab: number;
}

export interface ItemRabInputOultra29 {
  id?: string;
  nomorUrut: string;
  kategoriDivisi: string;
  uraianPekerjaan: string;
  satuan: string;
  volumeKontrak: number;
  hargaSatuanKontrak: number;
  volumeMingguIni: number;
  volumeMingguLalu: number;
  rumusMingguIni?: string;
  rumusMingguLalu?: string;
}

export interface BarisKalkulasiRabOultra29 extends ItemRabInputOultra29 {
  volumeKontrakBulat: number;
  jumlahHargaKontrak: number;
  bobotKontrakPersen: number;
  bobotMingguIniPersen: number;
  bobotMingguLaluPersen: number;
  totalVolumeKumulatif: number;
  totalBobotKumulatifPersen: number;
}

export const bulatkan2DesimalOultra29 = (n: number): number =>
  Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;

export const bulatkanRupiahOultra29 = (n: number): number =>
  Math.round(Number(n || 0) + Number.EPSILON);

/**
 * Mengevaluasi input angka langsung (mis. "12.5" atau "12,5") maupun rumus Excel
 * (mis. "=15*2.5*0.8" atau "=(10+12)/2*1,5") secara aman tanpa eval().
 */
export const evaluasiRumusVolumeOultra29 = (
  rawInput: string | number | undefined | null,
): { nilai: number; rumus: string; valid: boolean } => {
  if (rawInput === null || rawInput === undefined) {
    return { nilai: 0, rumus: "", valid: true };
  }
  const teksAsli = String(rawInput).trim();
  if (!teksAsli) return { nilai: 0, rumus: "", valid: true };

  // Ganti koma desimal Indonesia menjadi titik desimal standar
  let ekspresi = teksAsli.replace(/,/g, ".");
  const apakahRumus =
    ekspresi.startsWith("=") || /[+\-*/()]/.test(ekspresi.replace(/^-/, ""));

  if (ekspresi.startsWith("=")) {
    ekspresi = ekspresi.slice(1).trim();
  }

  // Whitelist karakter matematika murni: digit, titik, spasi, dan operator + - * / ( )
  if (!/^[0-9+\-*/().\s]+$/.test(ekspresi) || !ekspresi) {
    return { nilai: 0, rumus: teksAsli, valid: false };
  }

  try {
    // Shunting-yard evaluator aritmatika aman
    const tokens = ekspresi.match(/(\d+\.?\d*|\.\d+|[+\-*/()])/g);
    if (!tokens || tokens.length === 0) {
      return { nilai: 0, rumus: teksAsli, valid: false };
    }

    const output: number[] = [];
    const ops: string[] = [];
    const prec: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2 };

    const applyOp = () => {
      const op = ops.pop();
      const b = output.pop();
      const a = output.pop();
      if (op === undefined || a === undefined || b === undefined) {
        throw new Error("Sintaks rumus tidak lengkap");
      }
      if (op === "+") output.push(a + b);
      else if (op === "-") output.push(a - b);
      else if (op === "*") output.push(a * b);
      else if (op === "/") {
        if (b === 0) throw new Error("Pembagian dengan nol");
        output.push(a / b);
      }
    };

    for (let i = 0; i < tokens.length; i++) {
      const tok = tokens[i];
      const prev = i > 0 ? tokens[i - 1] : null;

      // Tangani angka negatif unary di awal atau setelah '(' / operator
      if (
        tok === "-" &&
        (prev === null || prev === "(" || ["+", "-", "*", "/"].includes(prev)) &&
        i + 1 < tokens.length &&
        /^\d*\.?\d+$/.test(tokens[i + 1])
      ) {
        output.push(-parseFloat(tokens[i + 1]));
        i++;
        continue;
      }

      if (/^\d*\.?\d+$/.test(tok)) {
        output.push(parseFloat(tok));
      } else if (tok === "(") {
        ops.push(tok);
      } else if (tok === ")") {
        while (ops.length > 0 && ops[ops.length - 1] !== "(") {
          applyOp();
        }
        if (ops.pop() !== "(") throw new Error("Kurung tidak seimbang");
      } else if (tok in prec) {
        while (
          ops.length > 0 &&
          ops[ops.length - 1] in prec &&
          prec[ops[ops.length - 1]] >= prec[tok]
        ) {
          applyOp();
        }
        ops.push(tok);
      }
    }

    while (ops.length > 0) {
      if (ops[ops.length - 1] === "(") throw new Error("Kurung tidak seimbang");
      applyOp();
    }

    if (output.length !== 1 || !Number.isFinite(output[0])) {
      return { nilai: 0, rumus: teksAsli, valid: false };
    }

    const hasilBulat = bulatkan2DesimalOultra29(Math.max(0, output[0]));
    return {
      nilai: hasilBulat,
      rumus: apakahRumus ? (teksAsli.startsWith("=") ? teksAsli : `=${teksAsli}`) : "",
      valid: true,
    };
  } catch {
    return { nilai: 0, rumus: teksAsli, valid: false };
  }
};

export const butuhRumusDimensiOultra29 = (satuan?: string): boolean => {
  const s = (satuan || "").trim().toUpperCase();
  return ["M2", "M²", "M3", "M³", "M'", "M", "M1"].includes(s);
};

export const formatRupiahOultra29 = (n: number): string =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(n || 0));

export const formatAngkaOultra29 = (angka: number, dec = 2): string =>
  new Intl.NumberFormat("en-US", {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  }).format(Number(angka || 0));

export const formatTanggalIndoOultra29 = (isoDate?: string): string => {
  if (!isoDate) return "-";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export const hitungRekapBobotOultra29 = (rows: BarisKalkulasiRabOultra29[]) =>
  rows.reduce(
    (acc, r) => {
      acc.jumlahHarga += Number(r.jumlahHargaKontrak || 0);
      acc.bobotKontrak += Number(r.bobotKontrakPersen || 0);
      acc.bobotIni += Number(r.bobotMingguIniPersen || 0);
      acc.bobotLalu += Number(r.bobotMingguLaluPersen || 0);
      acc.totalBobot += Number(r.totalBobotKumulatifPersen || 0);
      return acc;
    },
    { jumlahHarga: 0, bobotKontrak: 0, bobotIni: 0, bobotLalu: 0, totalBobot: 0 },
  );

export const kelompokkanDivisiOultra29 = (rows: BarisKalkulasiRabOultra29[]) => {
  const map = new Map<string, BarisKalkulasiRabOultra29[]>();
  for (const r of rows) {
    const divisi = (r.kategoriDivisi || "I. PEKERJAAN UTAMA").trim();
    if (!map.has(divisi)) map.set(divisi, []);
    map.get(divisi)!.push(r);
  }
  return Array.from(map.entries()).map(([divisi, items]) => ({
    divisi,
    items,
  }));
};
