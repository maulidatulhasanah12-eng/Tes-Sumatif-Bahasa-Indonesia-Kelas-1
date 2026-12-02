import { Question, QuestionBlueprint, CognitiveLevel, Difficulty } from '../types';

/**
 * Data Acuan Matriks Kisi-Kisi Penulisan Soal Tes Sumatif
 * Kurikulum Merdeka - Fase A (Kelas 1) Mata Pelajaran Bahasa Indonesia
 * Lingkup Materi: Bunyi Apa
 */

export interface BlueprintDefinition {
  elemen: string;
  tujuanPembelajaran: string;
  indikatorSoal: string;
  levelKognitif: CognitiveLevel;
  bobotSkor: number;
}

// Peta acuan default 27 butir soal Kurikulum Merdeka Fase A (Bahasa Indonesia - Bunyi Apa)
export const DEFAULT_BLUEPRINT_MAP: Record<number, BlueprintDefinition> = {
  1: {
    elemen: 'Menyimak',
    tujuanPembelajaran:
      'Peserta didik dapat mengenali dan mengidentifikasi bunyi benda di sekitar melalui pengamatan gambar.',
    indikatorSoal:
      'Disajikan gambar bola memantul di lantai, peserta didik dapat menentukan bunyi yang dihasilkan bola memantul dengan tepat.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  2: {
    elemen: 'Menyimak',
    tujuanPembelajaran:
      'Peserta didik dapat mengenali berbagai bunyi binatang yang ada di lingkungan sekitar.',
    indikatorSoal:
      'Disajikan deskripsi pertemuan dengan anak kucing, peserta didik dapat menentukan bunyi suara kucing dengan tepat.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  3: {
    elemen: 'Membaca dan Memirsa',
    tujuanPembelajaran:
      'Peserta didik dapat mengidentifikasi bunyi binatang berdasarkan gambar yang diamati.',
    indikatorSoal:
      'Disajikan gambar seekor bebek di kolam, peserta didik dapat menentukan bunyi suara binatang tersebut dengan tepat.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  4: {
    elemen: 'Menyimak',
    tujuanPembelajaran:
      'Peserta didik dapat membedakan bunyi keras dan bunyi pelan di lingkungan sekitar.',
    indikatorSoal:
      'Disajikan konteks bunyi petir saat hujan deras, peserta didik dapat mengidentifikasi sifat bunyi tersebut (keras/pelan).',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  5: {
    elemen: 'Menyimak',
    tujuanPembelajaran:
      'Peserta didik dapat mengenali bunyi yang dihasilkan dari anggota tubuh atau aktivitas manusia.',
    indikatorSoal:
      'Disajikan situasi siswa bertepuk tangan di kelas, peserta didik dapat menentukan tiruan bunyi tepuk tangan.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  6: {
    elemen: 'Membaca dan Memirsa',
    tujuanPembelajaran:
      'Peserta didik dapat mengidentifikasi bunyi benda yang terjadi pada kegiatan sehari-hari.',
    indikatorSoal:
      'Disajikan gambar aktivitas mengetuk pintu rumah, peserta didik dapat menentukan bunyi ketukan pintu dengan tepat.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  7: {
    elemen: 'Membaca dan Memirsa',
    tujuanPembelajaran:
      'Peserta didik dapat mengenali huruf awal "b" pada kata-kata benda di sekitarnya.',
    indikatorSoal:
      'Disajikan tiga kata berawalan b ("bola", "batu", "buku"), peserta didik dapat mengidentifikasi huruf awal kata-kata tersebut.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  8: {
    elemen: 'Menulis',
    tujuanPembelajaran:
      'Peserta didik dapat membedakan bentuk huruf kapital dan huruf kecil (B dan b).',
    indikatorSoal:
      'Disajikan kata "bebek", peserta didik dapat memilih pasangan huruf kapital dan huruf kecil yang tepat untuk huruf awalnya.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  9: {
    elemen: 'Membaca dan Memirsa',
    tujuanPembelajaran:
      'Peserta didik dapat membandingkan bunyi dua benda sehari-hari yang sering dijumpai.',
    indikatorSoal:
      'Disajikan gambar jam dinding dan bel sepeda, peserta didik dapat menentukan bunyi yang dihasilkan oleh bel sepeda.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  10: {
    elemen: 'Membaca dan Memirsa',
    tujuanPembelajaran:
      'Peserta didik dapat mengenali suku kata awal berawalan huruf b (ba-, bi-, bu-, be-, bo-).',
    indikatorSoal:
      'Disajikan kata "biru" dalam kalimat sederhana, peserta didik dapat menentukan suku kata awal kata tersebut.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  11: {
    elemen: 'Membaca dan Memirsa',
    tujuanPembelajaran:
      'Peserta didik dapat melengkapi suku kata awal untuk membentuk nama benda sesuai gambar.',
    indikatorSoal:
      'Disajikan gambar buku dengan suku kata rumpang "... - ku", peserta didik dapat memilih suku kata awal yang tepat.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  12: {
    elemen: 'Menyimak',
    tujuanPembelajaran:
      'Peserta didik dapat membedakan sumber bunyi alam dan sumber bunyi buatan manusia.',
    indikatorSoal:
      'Disajikan empat pilihan sumber bunyi, peserta didik dapat memilih contoh bunyi yang berasal dari alam.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  13: {
    elemen: 'Berbicara dan Mempresentasikan',
    tujuanPembelajaran:
      'Peserta didik dapat menggunakan volume suara yang sesuai dengan situasi di lingkungan sekitar.',
    indikatorSoal:
      'Disajikan situasi adik sedang tidur siang, peserta didik dapat menentukan cara berbicara yang santun (pelan dan lembut).',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  14: {
    elemen: 'Membaca dan Memirsa',
    tujuanPembelajaran:
      'Peserta didik dapat menerapkan sikap duduk dan jarak pandang mata yang baik saat membaca buku.',
    indikatorSoal:
      'Disajikan dua gambar perbandingan posisi duduk membaca (A tegak vs B membungkuk), peserta didik dapat memilih posisi membaca yang benar.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  15: {
    elemen: 'Menyimak',
    tujuanPembelajaran:
      'Peserta didik dapat menyimpulkan sumber bunyi berdasarkan informasi dari cerita pendek.',
    indikatorSoal:
      'Disajikan teks cerita pendek pagi hari di desa, peserta didik dapat menentukan sumber bunyi "kukuruyuk!" berdasarkan konteks cerita.',
    levelKognitif: 'L3',
    bobotSkor: 1,
  },
  16: {
    elemen: 'Menyimak',
    tujuanPembelajaran:
      'Peserta didik dapat mengelompokkan benda-benda yang menghasilkan bunyi keras dan bunyi pelan.',
    indikatorSoal:
      'Disajikan gambar drum, peluit, dan daun gugur beserta 3 pilihan, peserta didik dapat memilih semua sumber bunyi keras.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  17: {
    elemen: 'Membaca dan Memirsa',
    tujuanPembelajaran:
      'Peserta didik dapat mengidentifikasi beberapa kata yang berawalan huruf "b".',
    indikatorSoal:
      'Disajikan kata "bola", "baju", dan "mata", peserta didik dapat memilih semua kata yang diawali huruf "b".',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  18: {
    elemen: 'Menulis',
    tujuanPembelajaran:
      'Peserta didik dapat menganalisis kesesuaian gambar benda dengan suku kata dan huruf awalnya.',
    indikatorSoal:
      'Disajikan gambar bola, buku, dan apel beserta 3 pernyataan, peserta didik dapat memilih semua pernyataan yang benar tentang huruf/suku kata awalnya.',
    levelKognitif: 'L3',
    bobotSkor: 1,
  },
  19: {
    elemen: 'Menyimak',
    tujuanPembelajaran:
      'Peserta didik dapat mencocokkan gambar hewan dan benda dengan bunyi khasnya.',
    indikatorSoal:
      'Disajikan gambar kucing, ayam jantan, dan jam dinding, peserta didik dapat menentukan Benar/Salah pada 3 pernyataan bunyinya.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  20: {
    elemen: 'Membaca dan Memirsa',
    tujuanPembelajaran:
      'Peserta didik dapat mengidentifikasi huruf awal, huruf vokal, dan huruf akhir pada kata sederhana.',
    indikatorSoal:
      'Disajikan kata "BUNYI" dan 3 pernyataan tentang huruf penyusunnya, peserta didik dapat menentukan Benar/Salah setiap pernyataan.',
    levelKognitif: 'L1',
    bobotSkor: 1,
  },
  21: {
    elemen: 'Menyimak',
    tujuanPembelajaran:
      'Peserta didik dapat mengevaluasi jenis bunyi keras dan bunyi pelan dalam kehidupan sehari-hari.',
    indikatorSoal:
      'Disajikan konteks bunyi petir, bisikan, dan bedug, peserta didik dapat menentukan Benar/Salah pada 3 pernyataan kekuatan bunyi.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  22: {
    elemen: 'Membaca dan Memirsa',
    tujuanPembelajaran:
      'Peserta didik dapat menilai kesesuaian benda dengan suku kata awal (ba-, bi-, bu-).',
    indikatorSoal:
      'Disajikan gambar baju, bintang, dan buku, peserta didik dapat menilai Benar/Salah 3 pernyataan pasangan suku kata awalnya.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  23: {
    elemen: 'Berbicara dan Mempresentasikan',
    tujuanPembelajaran:
      'Peserta didik dapat menunjukkan sikap menyimak yang santun dan tertib saat mendengarkan cerita.',
    indikatorSoal:
      'Disajikan konteks guru membacakan cerita di kelas, peserta didik dapat menentukan Benar/Salah pada 3 pernyataan sikap menyimak.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  24: {
    elemen: 'Menulis',
    tujuanPembelajaran:
      'Peserta didik dapat memahami penggunaan huruf kapital B dan huruf kecil b dalam penulisan kata dan nama.',
    indikatorSoal:
      'Disajikan konteks latihan menulis huruf B/b, peserta didik dapat menilai Benar/Salah 3 pernyataan penulisan huruf kapital dan kecil.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  25: {
    elemen: 'Menulis',
    tujuanPembelajaran:
      'Peserta didik dapat memenggal kata sederhana menjadi suku kata dan menghitung jumlah suku katanya.',
    indikatorSoal:
      'Disajikan pemenggalan kata "bo-la", "be-bek", "bu-ku", peserta didik dapat menilai Benar/Salah 3 pernyataan jumlah dan awal suku kata.',
    levelKognitif: 'L2',
    bobotSkor: 1,
  },
  26: {
    elemen: 'Menyimak',
    tujuanPembelajaran:
      'Peserta didik dapat mengklasifikasikan sumber bunyi menjadi bunyi alam dan bunyi buatan berdasarkan gambar.',
    indikatorSoal:
      'Disajikan gambar hujan, kucing, dan bel sepeda, peserta didik dapat menentukan Benar/Salah pada 3 pernyataan jenis sumber bunyi.',
    levelKognitif: 'L3',
    bobotSkor: 1,
  },
  27: {
    elemen: 'Membaca dan Memirsa',
    tujuanPembelajaran:
      'Peserta didik dapat memahami informasi tersurat dan sikap tokoh dalam cerita sederhana tentang bunyi.',
    indikatorSoal:
      'Disajikan cerita singkat "Bola Boni", peserta didik dapat menilai Benar/Salah 3 pernyataan mengenai warna benda, bunyi pantulan, dan sikap tokoh.',
    levelKognitif: 'L3',
    bobotSkor: 1,
  },
};

/**
 * Format label bentuk soal
 */
export function getBentukSoalLabel(type: string): string {
  switch (type) {
    case 'pg':
      return 'Pilihan Ganda (PG)';
    case 'pgk':
      return 'Pilihan Ganda Kompleks (PGK)';
    case 'pgk_kategori':
      return 'Benar / Salah (PGK Kategori)';
    default:
      return 'Pilihan Ganda';
  }
}

/**
 * Format label level kognitif
 */
export function getCognitiveLevelLabel(level: CognitiveLevel): string {
  switch (level) {
    case 'L1':
      return 'L1 (Pemahaman / Mengingat)';
    case 'L2':
      return 'L2 (Aplikasi / Penerapan)';
    case 'L3':
      return 'L3 (Penalaran / Analisis HOTS)';
    default:
      return 'L2 (Aplikasi)';
  }
}

/**
 * Mendapatkan format string ringkas kunci jawaban
 */
export function formatCorrectAnswer(q: Question): string {
  if (q.type === 'pg') {
    return typeof q.correctAnswer === 'string' ? q.correctAnswer : 'A';
  }
  if (q.type === 'pgk') {
    if (Array.isArray(q.correctAnswer)) {
      return q.correctAnswer.join(', ');
    }
    return String(q.correctAnswer || 'A');
  }
  if (q.type === 'pgk_kategori') {
    if (q.statements && q.statements.length > 0) {
      return q.statements
        .map((st, i) => `${i + 1}:${st.correctAnswer ? 'B' : 'S'}`)
        .join(', ');
    }
    return 'B/S';
  }
  return '-';
}

/**
 * Menghasilkan metadata blueprint lengkap untuk butir soal tertentu
 */
export function getQuestionBlueprint(q: Question, index: number): QuestionBlueprint {
  const def = DEFAULT_BLUEPRINT_MAP[q.id];

  const elemen =
    q.elemen ||
    (def ? def.elemen : inferElemenFromTopic(q.topic));

  const levelKognitif: CognitiveLevel =
    q.levelKognitif ||
    (def ? def.levelKognitif : inferLevelFromDifficulty(q.difficulty));

  const tujuanPembelajaran =
    q.tujuanPembelajaran ||
    (def
      ? def.tujuanPembelajaran
      : `Peserta didik mampu memahami materi ${q.topic} pada lingkup materi Bunyi Apa.`);

  const indikatorSoal =
    q.indikatorSoal ||
    (def
      ? def.indikatorSoal
      : `Disajikan stimulus soal tentang ${q.topic}, peserta didik dapat menentukan jawaban yang tepat.`);

  const bobotSkor = q.bobot || (def ? def.bobotSkor : 1);

  return {
    questionId: q.id,
    noSoal: index + 1,
    elemen,
    tujuanPembelajaran,
    materiPokok: q.topic,
    indikatorSoal,
    levelKognitif,
    levelKognitifLabel: getCognitiveLevelLabel(levelKognitif),
    bentukSoal: getBentukSoalLabel(q.type),
    kunciJawaban: formatCorrectAnswer(q),
    bobotSkor,
    difficulty: q.difficulty,
  };
}

function inferElemenFromTopic(topic: string): string {
  const t = topic.toLowerCase();
  if (t.includes('bunyi') || t.includes('menyimak') || t.includes('cerita')) {
    return 'Menyimak';
  }
  if (t.includes('tulis') || t.includes('kapital') || t.includes('suku kata')) {
    return 'Menulis';
  }
  if (t.includes('bicara') || t.includes('sikap') || t.includes('sopan')) {
    return 'Berbicara dan Mempresentasikan';
  }
  return 'Membaca dan Memirsa';
}

function inferLevelFromDifficulty(diff: Difficulty): CognitiveLevel {
  if (diff === 'Mudah') return 'L1';
  if (diff === 'Sukar') return 'L3';
  return 'L2';
}

/**
 * Menghitung rekapitulasi distribusi kisi-kisi soal
 */
export function getBlueprintStatistics(questions: Question[]) {
  const total = questions.length;
  const blueprints = questions.map((q, idx) => getQuestionBlueprint(q, idx));

  const elemenCountMap: Record<string, number> = {};
  const levelCountMap: Record<CognitiveLevel, number> = { L1: 0, L2: 0, L3: 0 };
  const diffCountMap: Record<Difficulty, number> = { Mudah: 0, Sedang: 0, Sukar: 0 };
  const typeCountMap: Record<string, number> = { pg: 0, pgk: 0, pgk_kategori: 0 };

  blueprints.forEach((bp, idx) => {
    elemenCountMap[bp.elemen] = (elemenCountMap[bp.elemen] || 0) + 1;
    levelCountMap[bp.levelKognitif] = (levelCountMap[bp.levelKognitif] || 0) + 1;
    const q = questions[idx];
    if (q) {
      diffCountMap[q.difficulty] = (diffCountMap[q.difficulty] || 0) + 1;
      typeCountMap[q.type] = (typeCountMap[q.type] || 0) + 1;
    }
  });

  const elemenDistribution = Object.entries(elemenCountMap).map(([elemen, count]) => ({
    elemen,
    count,
    percentage: total > 0 ? Math.round((count / total) * 100) : 0,
  }));

  const levelDistribution = [
    {
      level: 'L1' as const,
      label: 'L1 (Pemahaman / C1-C2)',
      desc: 'Mengingat & Memahami konsep dasar',
      count: levelCountMap.L1,
      percentage: total > 0 ? Math.round((levelCountMap.L1 / total) * 100) : 0,
      color: 'blue',
    },
    {
      level: 'L2' as const,
      label: 'L2 (Aplikasi / C3)',
      desc: 'Menerapkan konsep pada konteks nyata',
      count: levelCountMap.L2,
      percentage: total > 0 ? Math.round((levelCountMap.L2 / total) * 100) : 0,
      color: 'emerald',
    },
    {
      level: 'L3' as const,
      label: 'L3 (Penalaran / C4-C6 HOTS)',
      desc: 'Menganalisis & memecahkan masalah kompleks',
      count: levelCountMap.L3,
      percentage: total > 0 ? Math.round((levelCountMap.L3 / total) * 100) : 0,
      color: 'amber',
    },
  ];

  const difficultyDistribution = [
    {
      difficulty: 'Mudah' as const,
      count: diffCountMap.Mudah,
      percentage: total > 0 ? Math.round((diffCountMap.Mudah / total) * 100) : 0,
      color: 'emerald',
    },
    {
      difficulty: 'Sedang' as const,
      count: diffCountMap.Sedang,
      percentage: total > 0 ? Math.round((diffCountMap.Sedang / total) * 100) : 0,
      color: 'blue',
    },
    {
      difficulty: 'Sukar' as const,
      count: diffCountMap.Sukar,
      percentage: total > 0 ? Math.round((diffCountMap.Sukar / total) * 100) : 0,
      color: 'rose',
    },
  ];

  const typeDistribution = [
    {
      type: 'pg',
      label: 'Pilihan Ganda (PG)',
      count: typeCountMap.pg,
      percentage: total > 0 ? Math.round((typeCountMap.pg / total) * 100) : 0,
    },
    {
      type: 'pgk',
      label: 'Pilihan Ganda Kompleks (PGK)',
      count: typeCountMap.pgk,
      percentage: total > 0 ? Math.round((typeCountMap.pgk / total) * 100) : 0,
    },
    {
      type: 'pgk_kategori',
      label: 'Benar / Salah (PGK Kategori)',
      count: typeCountMap.pgk_kategori,
      percentage: total > 0 ? Math.round((typeCountMap.pgk_kategori / total) * 100) : 0,
    },
  ];

  return {
    total,
    blueprints,
    elemenDistribution,
    levelDistribution,
    difficultyDistribution,
    typeDistribution,
  };
}
