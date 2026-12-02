import React, { useState, useMemo, useEffect, useRef } from 'react';
import { CONFIG } from '../config';
import {
  Question,
  ShuffledQuestion,
  StudentIdentity,
  AnswerValue,
  ExamResult,
  OptionItem,
  StudentItemResponse,
  ViolationLog,
} from '../types';
import { gasService } from '../services/gasService';
import { downloadExamQuestionsPDF } from '../utils/pdfGenerator';
import {
  enterFullscreen,
  exitFullscreen,
  isFullscreenActive,
  isFullscreenSupported,
  requestScreenWakeLock,
  releaseScreenWakeLock,
} from '../utils/fullscreenHelper';
import {
  ChevronLeft,
  ChevronRight,
  Send,
  Download,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  User,
  Check,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Maximize2,
  AlertTriangle,
  Lock,
  EyeOff,
  Sun,
} from 'lucide-react';

interface Stage2ExamProps {
  student: StudentIdentity;
  questions: Question[];
  onFinishExam: (result: ExamResult) => void;
  strictSecurityMode?: boolean;
}

// Fisher-Yates shuffle helper
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const Stage2Exam: React.FC<Stage2ExamProps> = ({
  student,
  questions,
  onFinishExam,
  strictSecurityMode = true,
}) => {
  // 1. Acak urutan soal dan opsi jawaban saat tes dimulai
  const shuffledQuestions = useMemo<ShuffledQuestion[]>(() => {
    // Acak urutan soal
    const shuffledQ: Question[] = shuffleArray<Question>(questions);

    return shuffledQ.map((q: Question) => {
      if (q.type === 'pg' || q.type === 'pgk') {
        if (q.options && q.options.length > 0) {
          // Acak opsi jawaban tetapi beri label baru A, B, C, D yang rapi
          const shuffledOpts: OptionItem[] = shuffleArray<OptionItem>(q.options);
          const standardLabels = ['A', 'B', 'C', 'D'];
          const remappedOptions: OptionItem[] = shuffledOpts.map((opt, idx) => ({
            id: standardLabels[idx] || opt.id,
            text: opt.text,
          }));

          return {
            ...q,
            originalQuestionId: q.id,
            shuffledOptions: remappedOptions,
          };
        }
      }
      return {
        ...q,
        originalQuestionId: q.id,
      };
    });
  }, [questions]);

  // State pengerjaan
  const [currentIndex, setCurrentIndex] = useState(0);
  // Answers state keyed by question index (0 to totalQuestions - 1)
  const [answers, setAnswers] = useState<Record<number, AnswerValue>>({});
  // Konfirmasi kirim modal
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  // Status pengiriman
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Konstanta Pengawasan Adaptif (Ramah HP & Ketat terhadap Kecurangan)
  const SLEEP_IDLE_THRESHOLD_MS = 12000; // >= 12 detik diam tanpa sentuhan -> pola screen sleep
  const BLUR_VERIFICATION_DELAY_MS = 1200; // ~1,2 detik jeda verifikasi window blur sesaat (notifikasi HP)
  const VIOLATION_DEBOUNCE_MS = 1500; // 1,5 detik debounce anti-hitung ganda

  // Anti-Cheat, Fullscreen & Wake Lock States
  const [fullscreenSupported] = useState<boolean>(() => isFullscreenSupported());
  const fullscreenSupportedRef = useRef<boolean>(fullscreenSupported);
  fullscreenSupportedRef.current = fullscreenSupported;

  const [isFullscreenBlocked, setIsFullscreenBlocked] = useState(false);
  const [sleepRecoveryModal, setSleepRecoveryModal] = useState(false);
  const [violationCount, setViolationCount] = useState(0);
  const [violationLogs, setViolationLogs] = useState<ViolationLog[]>([]);
  const [warningModal, setWarningModal] = useState<{
    level: 1 | 2;
    count: number;
    time: string;
    reason?: string;
  } | null>(null);
  const [isAutoSubmitting, setIsAutoSubmitting] = useState(false);
  const [autoSubmitNotice, setAutoSubmitNotice] = useState<string | null>(null);

  // Refs untuk sinkronisasi event listener, timer interaksi & Wake Lock
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const isFinishedRef = useRef(false);
  const isSubmittingRef = useRef(false);
  isSubmittingRef.current = isSubmitting || isAutoSubmitting;
  const lastViolationTimeRef = useRef<number>(0);
  const strictModeRef = useRef(strictSecurityMode);
  strictModeRef.current = strictSecurityMode;
  const violationCountRef = useRef(0);
  violationCountRef.current = violationCount;
  const violationLogsRef = useRef<ViolationLog[]>([]);
  violationLogsRef.current = violationLogs;
  const hasEnteredFullscreenRef = useRef<boolean>(isFullscreenActive());

  // Refs deteksi cerdas Screen Sleep vs Kecurangan Aktif
  const lastUserInteractionRef = useRef<number>(Date.now());
  const lastTouchTimeRef = useRef<number>(0);
  const sleepDetectedRef = useRef<boolean>(false);
  const escPressedRecentlyRef = useRef<number>(0);
  const blurVerificationTimerRef = useRef<number | null>(null);
  const wakeLockSentinelRef = useRef<WakeLockSentinel | null>(null);

  const ensureWakeLock = async () => {
    if (isFinishedRef.current) return;
    if (wakeLockSentinelRef.current && !wakeLockSentinelRef.current.released) return;
    const sentinel = await requestScreenWakeLock();
    if (sentinel) {
      wakeLockSentinelRef.current = sentinel;
      sentinel.addEventListener('release', () => {
        if (wakeLockSentinelRef.current === sentinel) {
          wakeLockSentinelRef.current = null;
        }
      });
    }
  };

  const releaseWakeLockNow = async () => {
    if (wakeLockSentinelRef.current) {
      await releaseScreenWakeLock(wakeLockSentinelRef.current);
      wakeLockSentinelRef.current = null;
    }
  };

  const currentQ = shuffledQuestions[currentIndex];
  const totalQuestions = shuffledQuestions.length;

  // Cek apakah soal nomor tertentu sudah dijawab
  const isQuestionAnswered = (idx: number): boolean => {
    const ans = answers[idx];
    if (!ans) return false;

    const q = shuffledQuestions[idx];
    if (q.type === 'pg') {
      return typeof ans === 'string' && ans.length > 0;
    }
    if (q.type === 'pgk') {
      return Array.isArray(ans) && ans.length > 0;
    }
    if (q.type === 'pgk_kategori') {
      if (typeof ans === 'object' && !Array.isArray(ans)) {
        const statements = q.statements || [];
        return statements.every((st) => ans[st.id] !== undefined);
      }
      return false;
    }
    return false;
  };

  // Hitung jumlah soal yang telah dijawab
  const answeredCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < totalQuestions; i++) {
      if (isQuestionAnswered(i)) count++;
    }
    return count;
  }, [answers, totalQuestions, shuffledQuestions]);

  const allAnswered = answeredCount === totalQuestions;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);

  // Handler jawaban Pilihan Ganda (PG)
  const handleSelectPG = (optionText: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionText,
    }));
  };

  // Handler jawaban Pilihan Ganda Kompleks (PGK)
  const handleTogglePGK = (optionText: string) => {
    setAnswers((prev) => {
      const currentList = Array.isArray(prev[currentIndex]) ? (prev[currentIndex] as string[]) : [];
      if (currentList.includes(optionText)) {
        return {
          ...prev,
          [currentIndex]: currentList.filter((item) => item !== optionText),
        };
      } else {
        return {
          ...prev,
          [currentIndex]: [...currentList, optionText],
        };
      }
    });
  };

  // Handler jawaban PGK Kategori (Benar / Salah)
  const handleSetCategoryStatement = (statementId: string, value: boolean) => {
    setAnswers((prev) => {
      const currentMap =
        typeof prev[currentIndex] === 'object' && !Array.isArray(prev[currentIndex])
          ? { ...(prev[currentIndex] as Record<string, boolean>) }
          : {};
      currentMap[statementId] = value;
      return {
        ...prev,
        [currentIndex]: currentMap,
      };
    });
  };

  // Navigasi soal
  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) setCurrentIndex(currentIndex + 1);
  };

  // Hitung Nilai & Validasi
  const calculateResult = (): ExamResult => {
    let totalScore = 0;
    let benarCount = 0;
    const itemResponses: Record<number, StudentItemResponse> = {};

    shuffledQuestions.forEach((sq, idx) => {
      const userAns = answers[idx];
      // Cari soal original untuk periksa kunci jawaban
      const origQ = questions.find((q) => q.id === sq.originalQuestionId) || sq;

      if (sq.type === 'pg') {
        // Cocokkan teks opsi yang dipilih dengan teks opsi dari kunci jawaban original
        const correctOpt = origQ.options?.find((o) => o.id === origQ.correctAnswer);
        const isCorrect = Boolean(correctOpt && userAns === correctOpt.text);
        if (isCorrect) {
          totalScore += 1;
          benarCount += 1;
        }
        itemResponses[origQ.id] = {
          questionId: origQ.id,
          isCorrect,
          score: isCorrect ? 1 : 0,
          maxScore: 1,
          status: isCorrect ? 'benar' : 'salah',
          userAnswerText: typeof userAns === 'string' ? userAns : '-',
        };
      } else if (sq.type === 'pgk') {
        // Jawaban benar bisa lebih dari satu
        const correctKeys = Array.isArray(origQ.correctAnswer) ? origQ.correctAnswer : [];
        const correctTexts = (origQ.options || [])
          .filter((o) => correctKeys.includes(o.id))
          .map((o) => o.text);

        const userSelected = Array.isArray(userAns) ? userAns : [];
        const isMatch =
          correctTexts.length === userSelected.length &&
          correctTexts.every((txt) => userSelected.includes(txt));

        const matchCount = userSelected.filter((u) => correctTexts.includes(u)).length;

        if (isMatch) {
          totalScore += 1;
          benarCount += 1;
          itemResponses[origQ.id] = {
            questionId: origQ.id,
            isCorrect: true,
            score: 1,
            maxScore: 1,
            status: 'benar',
            userAnswerText: userSelected.join(', '),
          };
        } else if (matchCount > 0) {
          const partialScore = Math.round((matchCount / Math.max(1, correctTexts.length)) * 100) / 100;
          totalScore += partialScore;
          itemResponses[origQ.id] = {
            questionId: origQ.id,
            isCorrect: false,
            score: partialScore,
            maxScore: 1,
            status: 'sebagian',
            userAnswerText: userSelected.join(', '),
          };
        } else {
          itemResponses[origQ.id] = {
            questionId: origQ.id,
            isCorrect: false,
            score: 0,
            maxScore: 1,
            status: 'salah',
            userAnswerText: userSelected.length > 0 ? userSelected.join(', ') : 'Kosong',
          };
        }
      } else if (sq.type === 'pgk_kategori') {
        // 3 pernyataan Benar/Salah
        const statements = origQ.statements || [];
        const userMap = (typeof userAns === 'object' && !Array.isArray(userAns) ? userAns : {}) as Record<string, boolean>;

        let statementsCorrect = 0;
        statements.forEach((st) => {
          if (userMap[st.id] === st.correctAnswer) {
            statementsCorrect += 1;
          }
        });

        if (statementsCorrect === statements.length) {
          totalScore += 1;
          benarCount += 1;
          itemResponses[origQ.id] = {
            questionId: origQ.id,
            isCorrect: true,
            score: 1,
            maxScore: 1,
            status: 'benar',
            userAnswerText: 'Semua Benar',
          };
        } else if (statementsCorrect > 0) {
          // Memberi bobot proporsional untuk nilai akhir
          const partial = Math.round((statementsCorrect / statements.length) * 100) / 100;
          totalScore += partial;
          itemResponses[origQ.id] = {
            questionId: origQ.id,
            isCorrect: false,
            score: partial,
            maxScore: 1,
            status: 'sebagian',
            userAnswerText: `${statementsCorrect}/${statements.length} Pernyataan Benar`,
          };
        } else {
          itemResponses[origQ.id] = {
            questionId: origQ.id,
            isCorrect: false,
            score: 0,
            maxScore: 1,
            status: 'salah',
            userAnswerText: 'Salah Semua',
          };
        }
      }
    });

    // Skala 0 - 100
    const finalScore = Math.round((totalScore / totalQuestions) * 100);
    const salahCount = totalQuestions - benarCount;
    const status: 'Lulus' | 'Belum Lulus' = finalScore >= CONFIG.KKTP ? 'Lulus' : 'Belum Lulus';

    const tglLahirStr = student.tglLahir
      ? `${student.tglLahir.hari} ${student.tglLahir.bulan} ${student.tglLahir.tahun}`
      : '-';

    return {
      id: `res-${Date.now()}`,
      timestamp: new Date().toLocaleString('id-ID'),
      nama: student.nama,
      noAbsen: student.noAbsen,
      kelas: CONFIG.KELAS,
      tglLahir: tglLahirStr,
      benar: benarCount,
      salah: salahCount,
      nilai: finalScore,
      status,
      detailJawaban: answersRef.current,
      itemResponses,
      violationsCount: violationCountRef.current,
      violationLogs: violationLogsRef.current,
      submissionReason: 'normal',
    };
  };

  // Fungsi Auto-Submit paksa jika pelanggaran mencapai batas 3x
  const triggerAutoSubmit = async (
    reason: string,
    finalCount: number,
    finalLogs: ViolationLog[]
  ) => {
    if (isFinishedRef.current) return;
    isFinishedRef.current = true;
    if (blurVerificationTimerRef.current !== null) {
      window.clearTimeout(blurVerificationTimerRef.current);
      blurVerificationTimerRef.current = null;
    }
    setIsAutoSubmitting(true);
    setAutoSubmitNotice(
      'Ujian dihentikan otomatis karena terdeteksi pelanggaran sebanyak 3 kali. Jawaban yang telah diisi sedang dikirim ke server...'
    );

    const baseResult = calculateResult();
    const finalResult: ExamResult = {
      ...baseResult,
      violationsCount: finalCount,
      violationLogs: finalLogs,
      submissionReason: 'violation_limit',
      terminationNote:
        reason || 'Dihentikan oleh Sistem karena Pelanggaran (Mencapai batas 3x)',
    };

    try {
      await gasService.submitExamResult(finalResult);
    } catch (e) {
      console.warn('Gagal submit exam result ke remote saat auto submit:', e);
    } finally {
      await releaseWakeLockNow();
      await exitFullscreen();
      onFinishExam(finalResult);
    }
  };

  // Fungsi pencatat pelanggaran integritas ujian (Esc, keluar fullscreen, pindah tab, buka aplikasi lain)
  const recordViolation = (reason: string) => {
    if (!strictModeRef.current || isFinishedRef.current || isSubmittingRef.current) return;

    const now = Date.now();
    // Debounce 1.5 detik agar kombinasi Esc + fullscreenchange + blur tidak terhitung berulang kali untuk 1 tindakan
    if (now - lastViolationTimeRef.current < VIOLATION_DEBOUNCE_MS) return;
    lastViolationTimeRef.current = now;

    // Jika sedang ada pelanggaran aktif, tutup overlay sleep non-penalti agar modal peringatan tampil jelas
    sleepDetectedRef.current = false;
    setSleepRecoveryModal(false);

    const prevCount = violationCountRef.current;
    const newCount = prevCount + 1;
    violationCountRef.current = newCount;
    setViolationCount(newCount);

    const timeStr = new Date().toLocaleTimeString('id-ID');
    const newLog: ViolationLog = {
      timestamp: timeStr,
      reason,
    };
    const updatedLogs = [...violationLogsRef.current, newLog];
    violationLogsRef.current = updatedLogs;
    setViolationLogs(updatedLogs);

    if (newCount === 1) {
      setWarningModal({
        level: 1,
        count: 1,
        time: timeStr,
        reason,
      });
    } else if (newCount === 2) {
      setWarningModal({
        level: 2,
        count: 2,
        time: timeStr,
        reason,
      });
    } else if (newCount >= 3) {
      setWarningModal(null);
      setIsFullscreenBlocked(false);
      triggerAutoSubmit(
        'Dihentikan oleh Sistem karena Pelanggaran (Mencapai batas 3x)',
        3,
        updatedLogs
      );
    }
  };

  // 0. Effect: Screen Wake Lock API & Pelacakan Interaksi Terakhir Siswa
  useEffect(() => {
    lastUserInteractionRef.current = Date.now();
    ensureWakeLock();

    const isFinePointerDesktop = () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: fine)').matches;

    const handleActiveTouchOrClick = () => {
      const now = Date.now();
      lastUserInteractionRef.current = now;
      ensureWakeLock();
    };

    const handleTouchActivity = () => {
      const now = Date.now();
      lastTouchTimeRef.current = now;
      lastUserInteractionRef.current = now;
      ensureWakeLock();
    };

    const handleMouseMoveDesktop = () => {
      // Khusus laptop/desktop (fine pointer), abaikan mousemove sintetis sesaat setelah sentuhan HP
      if (!isFinePointerDesktop()) return;
      if (Date.now() - lastTouchTimeRef.current < 800) return;
      lastUserInteractionRef.current = Date.now();
    };

    window.addEventListener('touchstart', handleTouchActivity, { passive: true });
    window.addEventListener('touchmove', handleTouchActivity, { passive: true });
    window.addEventListener('pointerdown', handleActiveTouchOrClick, { passive: true });
    window.addEventListener('click', handleActiveTouchOrClick, { passive: true });
    window.addEventListener('scroll', handleActiveTouchOrClick, { passive: true });
    window.addEventListener('keydown', handleActiveTouchOrClick);
    window.addEventListener('mousemove', handleMouseMoveDesktop, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchActivity);
      window.removeEventListener('touchmove', handleTouchActivity);
      window.removeEventListener('pointerdown', handleActiveTouchOrClick);
      window.removeEventListener('click', handleActiveTouchOrClick);
      window.removeEventListener('scroll', handleActiveTouchOrClick);
      window.removeEventListener('keydown', handleActiveTouchOrClick);
      window.removeEventListener('mousemove', handleMouseMoveDesktop);
      releaseWakeLockNow();
    };
  }, []);

  // 1. Effect: Fullscreen Mandatory Adaptif (Hanya mengunci layar jika browser mendukung Fullscreen API)
  useEffect(() => {
    if (!strictSecurityMode || !fullscreenSupported) {
      setIsFullscreenBlocked(false);
      return;
    }

    // Coba minta masuk fullscreen di awal
    enterFullscreen().then((success) => {
      if (success || isFullscreenActive()) {
        hasEnteredFullscreenRef.current = true;
        setIsFullscreenBlocked(false);
      } else {
        setIsFullscreenBlocked(true);
      }
    });

    const handleFullscreenChange = () => {
      if (
        !strictModeRef.current ||
        isFinishedRef.current ||
        isSubmittingRef.current ||
        !fullscreenSupportedRef.current
      ) {
        return;
      }

      const active = isFullscreenActive();
      if (!active) {
        const isEscTriggered = Date.now() - escPressedRecentlyRef.current < VIOLATION_DEBOUNCE_MS;
        const idleDuration = Date.now() - lastUserInteractionRef.current;

        if (isEscTriggered) {
          setIsFullscreenBlocked(true);
          recordViolation('Menekan tombol Esc (keluar dari mode layar penuh)');
          return;
        }

        if (hasEnteredFullscreenRef.current) {
          // Jika diam >= 12 detik tanpa menyentuh perangkat, anggap pola layar padam otomatis (sleep)
          if (idleDuration >= SLEEP_IDLE_THRESHOLD_MS) {
            sleepDetectedRef.current = true;
            setSleepRecoveryModal(true);
            setIsFullscreenBlocked(false);
          } else {
            setIsFullscreenBlocked(true);
            recordViolation('Keluar dari mode layar penuh secara sengaja');
          }
        } else {
          setIsFullscreenBlocked(true);
        }
      } else {
        hasEnteredFullscreenRef.current = true;
        setIsFullscreenBlocked(false);
        sleepDetectedRef.current = false;
        setSleepRecoveryModal(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, [strictSecurityMode, fullscreenSupported]);

  // 2. Effect: Deteksi Cerdas Pindah Tab & Blur Aplikasi (Pembeda Screen Sleep >= 12s vs Kecurangan + Delay Blur 1,2s)
  useEffect(() => {
    if (!strictSecurityMode) return;

    const clearPendingBlurTimer = () => {
      if (blurVerificationTimerRef.current !== null) {
        window.clearTimeout(blurVerificationTimerRef.current);
        blurVerificationTimerRef.current = null;
      }
    };

    const handleVisibilityChange = () => {
      clearPendingBlurTimer();

      if (document.visibilityState === 'hidden') {
        if (!strictModeRef.current || isFinishedRef.current || isSubmittingRef.current) return;

        const isEscTriggered = Date.now() - escPressedRecentlyRef.current < VIOLATION_DEBOUNCE_MS;
        const idleDuration = Date.now() - lastUserInteractionRef.current;

        if (!isEscTriggered && idleDuration >= SLEEP_IDLE_THRESHOLD_MS) {
          // Pola layar HP padam otomatis saat siswa menghitung di kertas buram -> BUKAN pelanggaran
          sleepDetectedRef.current = true;
          return;
        }

        recordViolation('Meninggalkan tab / browser diminimalkan / beralih aplikasi');
      } else if (document.visibilityState === 'visible') {
        ensureWakeLock();

        if (
          sleepDetectedRef.current &&
          !isFinishedRef.current &&
          !isSubmittingRef.current
        ) {
          setSleepRecoveryModal(true);
          setIsFullscreenBlocked(false);
        }
      }
    };

    const handleWindowBlur = () => {
      if (!strictModeRef.current || isFinishedRef.current || isSubmittingRef.current) return;
      if (document.visibilityState === 'hidden') return;

      const idleAtBlur = Date.now() - lastUserInteractionRef.current;
      clearPendingBlurTimer();

      // Jeda verifikasi ~1,2 detik agar notifikasi HP sesaat tidak memicu pelanggaran palsu
      blurVerificationTimerRef.current = window.setTimeout(() => {
        blurVerificationTimerRef.current = null;
        if (!strictModeRef.current || isFinishedRef.current || isSubmittingRef.current) return;
        if (document.visibilityState === 'hidden') return;
        if (document.hasFocus()) return;

        const isEscTriggered = Date.now() - escPressedRecentlyRef.current < VIOLATION_DEBOUNCE_MS;
        if (isEscTriggered) {
          recordViolation('Menekan tombol Esc (keluar dari mode layar penuh)');
          return;
        }

        if (idleAtBlur >= SLEEP_IDLE_THRESHOLD_MS) {
          sleepDetectedRef.current = true;
          setSleepRecoveryModal(true);
          return;
        }

        recordViolation('Beralih jendela, membuka aplikasi lain, atau mode split-screen');
      }, BLUR_VERIFICATION_DELAY_MS);
    };

    const handleWindowFocus = () => {
      clearPendingBlurTimer();
      ensureWakeLock();

      if (
        sleepDetectedRef.current &&
        !isFinishedRef.current &&
        !isSubmittingRef.current
      ) {
        setSleepRecoveryModal(true);
        setIsFullscreenBlocked(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      clearPendingBlurTimer();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [strictSecurityMode]);

  // 3. Effect: Pencegahan Keluar / Refresh / Shortcut Salin-Tempel / Esc (Selalu Pelanggaran) & Context Menu
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isFinishedRef.current) {
        e.preventDefault();
        e.returnValue =
          'Ujian sedang berlangsung! Jika Anda keluar atau memuat ulang, data Anda dapat terganggu.';
        return e.returnValue;
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (strictModeRef.current) {
        e.preventDefault();
        return false;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!strictModeRef.current) return;
      const key = e.key.toLowerCase();

      // Penekanan tombol Esc SELALU dianggap pelanggaran tanpa melihat waktu diam
      if (e.key === 'Escape' || e.key === 'Esc' || e.code === 'Escape') {
        escPressedRecentlyRef.current = Date.now();
        recordViolation('Menekan tombol Esc (keluar dari mode layar penuh)');
        if (fullscreenSupportedRef.current) {
          setIsFullscreenBlocked(true);
        }
        return;
      }

      // Blokir shortcut salin-tempel dan print/save/refresh: Ctrl+C, V, X, U, P, S, R
      if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'u', 'p', 's', 'r'].includes(key)) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Blokir F12, F5, F11
      if (e.key === 'F12' || e.key === 'F5' || e.key === 'F11') {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Blokir Ctrl+Shift+I / J / C (DevTools)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(key)) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Proses Kirim Jawaban ke Google Apps Script (Normal)
  const handleConfirmSubmit = async () => {
    // Validasi ulang semua soal terjawab
    if (!allAnswered) {
      alert('Masih ada butir soal yang belum dijawab. Harap jawab seluruh soal terlebih dahulu!');
      setShowConfirmModal(false);
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    isFinishedRef.current = true;
    if (blurVerificationTimerRef.current !== null) {
      window.clearTimeout(blurVerificationTimerRef.current);
      blurVerificationTimerRef.current = null;
    }

    const calculatedResult = calculateResult();

    try {
      // Kirim data ke Google Apps Script
      await gasService.submitExamResult(calculatedResult);
      await releaseWakeLockNow();
      await exitFullscreen();
      setIsSubmitting(false);
      setShowConfirmModal(false);
      onFinishExam(calculatedResult);
    } catch (err: any) {
      isFinishedRef.current = false;
      ensureWakeLock();
      setIsSubmitting(false);
      setSubmitError(
        err.message ||
          'Gagal mengirim data ke server. Periksa koneksi internet atau konfigurasi Google Apps Script.'
      );
    }
  };

  // Opsi aktif untuk soal saat ini
  const currentOptions = currentQ.shuffledOptions || currentQ.options || [];

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 sm:px-6 select-none" onContextMenu={(e) => strictSecurityMode && e.preventDefault()}>
      {/* Header Info Siswa & Progres */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-slate-200 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-900">{student.nama}</span>
                <span className="text-xs bg-slate-100 text-slate-700 font-semibold px-2 py-0.5 rounded">
                  Absen: {student.noAbsen}
                </span>
                <span className="text-xs bg-blue-50 text-blue-700 font-semibold px-2 py-0.5 rounded">
                  Kelas {CONFIG.KELAS}
                </span>

                {strictSecurityMode ? (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold px-2 py-0.5 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Anti-Pindah Tab Aktif</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-slate-100 text-slate-600 font-medium px-2 py-0.5 rounded-full">
                    Mode Fleksibel
                  </span>
                )}

                {strictSecurityMode && violationCount > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] bg-amber-100 text-amber-900 border border-amber-300 font-extrabold px-2 py-0.5 rounded-full animate-pulse">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Pelanggaran: {violationCount}/3</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {CONFIG.SEKOLAH} • {CONFIG.MATA_PELAJARAN} ({CONFIG.MATERI})
              </p>
            </div>
          </div>

          {!strictSecurityMode && (
            <div className="flex items-center gap-2">
              {/* Tombol Unduh Naskah Soal PDF (Hanya tampil saat Mode Keamanan Ketat nonaktif) */}
              <button
                id="btn-download-questions-pdf"
                onClick={() => downloadExamQuestionsPDF(questions)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors border border-slate-300 cursor-pointer"
                title="Unduh Lembar Naskah Soal dalam bentuk PDF"
              >
                <Download className="w-3.5 h-3.5 text-slate-600" />
                <span>Unduh Soal (PDF)</span>
              </button>
            </div>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
            <span className="text-slate-600">
              Progres Pengerjaan: <span className="text-blue-700 font-bold">{answeredCount}</span> dari {totalQuestions} Soal Terjawab
            </span>
            <span className="text-blue-700 font-bold">{progressPercent}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Layout: Konten Soal + Navigasi Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Kolom Kiri: Lembar Soal Aktif */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-200 min-h-[420px] flex flex-col justify-between">
            <div>
              {/* Header Nomor & Tipe Soal */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <span className="text-sm sm:text-base font-extrabold px-3 py-1 bg-blue-700 text-white rounded-xl shadow-2xs">
                    Soal No. {currentIndex + 1}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                    {currentQ.type === 'pg' && 'Pilihan Ganda'}
                    {currentQ.type === 'pgk' && 'Pilihan Ganda Kompleks'}
                    {currentQ.type === 'pgk_kategori' && 'PGK Kategori (Benar / Salah)'}
                  </span>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {currentQ.topic}
                </span>
              </div>

              {/* Petunjuk Pengisian Berdasarkan Tipe */}
              <div className="mb-4 text-xs font-semibold px-3 py-1.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-100 inline-block">
                {currentQ.type === 'pg' && 'Pilihlah salah satu jawaban yang paling tepat.'}
                {currentQ.type === 'pgk' && 'Pilihlah seluruh pernyataan yang bernilai benar (bisa lebih dari satu).'}
                {currentQ.type === 'pgk_kategori' && 'Tentukan pilihan Benar atau Salah untuk setiap pernyataan di bawah ini.'}
              </div>

              {/* Gambar Ilustrasi Soal (jika ada) */}
              {currentQ.imageUrl && (
                <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4 flex flex-col items-center">
                  <img
                    src={currentQ.imageUrl}
                    alt={currentQ.imageAlt || `Ilustrasi Soal No. ${currentIndex + 1}`}
                    referrerPolicy="no-referrer"
                    className="max-w-full h-auto max-h-64 rounded-xl object-contain shadow-2xs"
                  />
                  {currentQ.imageCaption && (
                    <span className="mt-2 text-[11px] font-medium text-slate-500 text-center">
                      {currentQ.imageCaption}
                    </span>
                  )}
                </div>
              )}

              {/* Teks Soal */}
              <div className="text-sm sm:text-base text-slate-900 leading-relaxed font-medium whitespace-pre-line mb-6">
                {currentQ.text}
              </div>

              {/* Tampilan Opsi Jawaban: Pilihan Ganda (PG) */}
              {currentQ.type === 'pg' && (
                <div className="space-y-2.5">
                  {currentOptions.map((opt) => {
                    const isSelected = answers[currentIndex] === opt.text;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectPG(opt.text)}
                        className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/70 text-blue-950 font-semibold ring-1 ring-blue-500'
                            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {opt.id}
                        </div>
                        <span className="text-xs sm:text-sm mt-0.5 leading-normal flex-1">
                          {opt.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Tampilan Opsi Jawaban: Pilihan Ganda Kompleks (PGK) */}
              {currentQ.type === 'pgk' && (
                <div className="space-y-2.5">
                  {currentOptions.map((opt) => {
                    const currentList = Array.isArray(answers[currentIndex])
                      ? (answers[currentIndex] as string[])
                      : [];
                    const isChecked = currentList.includes(opt.text);

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleTogglePGK(opt.text)}
                        className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition-all flex items-start gap-3.5 cursor-pointer ${
                          isChecked
                            ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 font-semibold ring-1 ring-emerald-500'
                            : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                            isChecked
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {isChecked ? <Check className="w-4 h-4" /> : opt.id}
                        </div>
                        <span className="text-xs sm:text-sm mt-0.5 leading-normal flex-1">
                          {opt.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Tampilan Opsi Jawaban: PGK Kategori (Benar / Salah) */}
              {currentQ.type === 'pgk_kategori' && (
                <div className="space-y-3">
                  {(currentQ.statements || []).map((st, sIdx) => {
                    const ansMap =
                      typeof answers[currentIndex] === 'object' && !Array.isArray(answers[currentIndex])
                        ? (answers[currentIndex] as Record<string, boolean>)
                        : {};
                    const currentVal = ansMap[st.id];

                    return (
                      <div
                        key={st.id}
                        className="p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-slate-50/60"
                      >
                        <p className="text-xs sm:text-sm text-slate-800 font-medium mb-3">
                          <span className="font-bold text-blue-700 mr-1.5">
                            {sIdx + 1}.
                          </span>
                          {st.text}
                        </p>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleSetCategoryStatement(st.id, true)}
                            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 border cursor-pointer ${
                              currentVal === true
                                ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>BENAR</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSetCategoryStatement(st.id, false)}
                            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 border cursor-pointer ${
                              currentVal === false
                                ? 'bg-rose-600 border-rose-600 text-white shadow-xs'
                                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>SALAH</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Tombol Aksi Bawah: Sebelumnya & Berikutnya */}
            <div className="flex items-center justify-between pt-6 mt-6 border-t border-slate-100 gap-3">
              <button
                id="btn-prev-question"
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Sebelumnya</span>
              </button>

              {currentIndex < totalQuestions - 1 ? (
                <button
                  id="btn-next-question"
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-xs cursor-pointer"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  id="btn-finish-test-prompt"
                  type="button"
                  onClick={() => setShowConfirmModal(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-all shadow-md cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Jawaban</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Grid Navigasi Nomor Soal & Ringkasan */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center justify-between">
              <span>Nomor Soal Ujian</span>
              <span className="text-[11px] font-normal text-slate-500">{totalQuestions} Butir</span>
            </h4>

            {/* Grid 22 Soal */}
            <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2 mb-4">
              {shuffledQuestions.map((_, i) => {
                const isCurrent = currentIndex === i;
                const isAnswered = isQuestionAnswered(i);

                let btnClass = 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200';
                if (isAnswered) {
                  btnClass = 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700';
                }
                if (isCurrent) {
                  btnClass = 'bg-blue-600 text-white border-blue-600 ring-2 ring-blue-300 font-extrabold';
                }

                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCurrentIndex(i)}
                    className={`h-9 rounded-lg font-bold text-xs flex items-center justify-center border transition-all cursor-pointer ${btnClass}`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>

            {/* Keterangan Warna */}
            <div className="space-y-1.5 pt-3 border-t border-slate-100 text-[11px] text-slate-600">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-600" />
                <span>Soal Sedang Dikerjakan</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-600" />
                <span>Sudah Dijawab ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-slate-200" />
                <span>Belum Dijawab ({totalQuestions - answeredCount})</span>
              </div>
            </div>

            {/* Tombol Kirim Utama */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <button
                id="btn-sidebar-submit"
                type="button"
                onClick={() => setShowConfirmModal(true)}
                className={`w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  allAnswered
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-md'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
                }`}
              >
                <Send className="w-4 h-4" />
                <span>
                  {allAnswered ? 'Selesai & Kirim Jawaban' : 'Kirim Jawaban'}
                </span>
              </button>

              {!allAnswered && (
                <p className="mt-2 text-[11px] text-amber-700 text-center font-medium">
                  Harap jawab seluruh {totalQuestions} soal sebelum mengirim.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Konfirmasi Kirim Jawaban */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  Konfirmasi Pengiriman Jawaban
                </h3>
                <p className="text-xs text-slate-500">
                  Periksa kembali kepastian jawaban Anda
                </p>
              </div>
            </div>

            {!allAnswered ? (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs mb-5">
                <p className="font-bold mb-1">Peringatan: Belum Semua Soal Dijawab!</p>
                <p>
                  Anda baru menjawab <span className="font-bold">{answeredCount}</span> dari {totalQuestions} butir soal. Sesuai ketentuan, Anda tidak dapat mengirim tes sebelum seluruh soal terjawab.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs mb-5 space-y-1">
                <p className="font-bold">Apakah Anda yakin ingin mengirim jawaban?</p>
                <p>
                  Setelah dikirim, nilai akan dihitung dan tersimpan secara permanen ke rekap Google Spreadsheet sekolah.
                </p>
              </div>
            )}

            {submitError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs mb-4">
                <p className="font-bold mb-1 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Gagal Mengirim Data
                </p>
                <p>{submitError}</p>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                id="btn-cancel-submit"
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setShowConfirmModal(false);
                  setSubmitError(null);
                }}
                className="px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
              >
                Batal / Kembali ke Soal
              </button>

              {allAnswered && (
                <button
                  id="btn-confirm-submit-answers"
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleConfirmSubmit}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Mengirim ke Server...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Ya, Kirim Jawaban</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 0. LAYAR PEMULIHAN RAMAH NON-PENALTI: LAYAR HP PADAM OTOMATIS (SCREEN SLEEP >= 12 DETIK) */}
      {strictSecurityMode &&
        sleepRecoveryModal &&
        !warningModal &&
        !isFinishedRef.current &&
        !isAutoSubmitting && (
          <div className="fixed inset-0 z-[92] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border-2 border-emerald-500 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                <Sun className="w-8 h-8" />
              </div>

              <div>
                <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200 mb-2">
                  Aman · Pelanggaran Tidak Bertambah
                </span>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                  Layar Perangkat Anda Sempat Padam
                </h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Sistem mendeteksi layar padam otomatis setelah perangkat tidak disentuh minimal 12 detik (misalnya saat Anda menghitung di kertas buram). Aktivitas ini <strong>aman dan tidak dihitung sebagai pelanggaran</strong>.
                </p>
              </div>

              <div className="p-3.5 bg-blue-50 rounded-xl border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
                <span className="font-semibold">Status Pelanggaran Anda:</span>
                <span className="font-mono font-bold tabular-nums text-blue-800">
                  {violationCount} / 3 (Tetap)
                </span>
              </div>

              <button
                id="btn-recover-from-sleep"
                type="button"
                onClick={async () => {
                  lastUserInteractionRef.current = Date.now();
                  sleepDetectedRef.current = false;
                  setSleepRecoveryModal(false);
                  await ensureWakeLock();
                  if (fullscreenSupportedRef.current) {
                    const success = await enterFullscreen();
                    if (success || isFullscreenActive()) {
                      hasEnteredFullscreenRef.current = true;
                      setIsFullscreenBlocked(false);
                    }
                  } else {
                    setIsFullscreenBlocked(false);
                  }
                }}
                className="w-full min-h-[48px] py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 transition-all cursor-pointer"
              >
                <Maximize2 className="w-5 h-5" />
                <span>
                  {fullscreenSupported
                    ? 'Aktifkan Layar Penuh & Lanjutkan Ujian'
                    : 'Aktifkan Penjaga Layar & Lanjutkan Ujian'}
                </span>
              </button>
            </div>
          </div>
        )}

      {/* 1. OVERLAY PEMBLOKIR: MODE LAYAR PENUH (HANYA JIKA BROWSER MENDUKUNG FULLSCREEN API) */}
      {strictSecurityMode &&
        fullscreenSupported &&
        isFullscreenBlocked &&
        !sleepRecoveryModal &&
        !warningModal &&
        !isFinishedRef.current &&
        !isAutoSubmitting && (
          <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border-2 border-red-500 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto shadow-inner">
                <ShieldAlert className="w-9 h-9" />
              </div>

              <div>
                <span className="inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-red-50 text-red-700 border border-red-200 mb-2">
                  Peringatan Integritas Ujian
                </span>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                  Ujian Harus Dikerjakan dalam Mode Layar Penuh!
                </h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Untuk menjaga integritas dan ketertiban evaluasi, tes hanya dapat dikerjakan dalam tampilan layar penuh tanpa gangguan aplikasi lain.
                </p>
              </div>

              <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900 text-left flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Menekan tombol <strong>Esc</strong> atau berpindah layar terekam oleh sistem pengawasan guru.
                </span>
              </div>

              <button
                id="btn-resume-fullscreen"
                type="button"
                onClick={async () => {
                  lastUserInteractionRef.current = Date.now();
                  await ensureWakeLock();
                  const success = await enterFullscreen();
                  if (success || isFullscreenActive()) {
                    hasEnteredFullscreenRef.current = true;
                    setIsFullscreenBlocked(false);
                  }
                }}
                className="w-full min-h-[48px] py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 transition-all cursor-pointer"
              >
                <Maximize2 className="w-5 h-5" />
                <span>Aktifkan Layar Penuh &amp; Lanjutkan</span>
              </button>
            </div>
          </div>
        )}

      {/* 2. MODAL PERINGATAN DETEKSI PINDAH TAB / ESC KELUAR FULLSCREEN (PELANGGARAN 1 DAN 2) */}
      {warningModal && !isAutoSubmitting && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in duration-150">
          <div
            className={`bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border-2 text-center space-y-4 ${
              warningModal.level === 2 ? 'border-red-600' : 'border-amber-500'
            }`}
          >
            <div
              className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto ${
                warningModal.level === 2 ? 'bg-red-100 text-red-600' : 'bg-amber-100 text-amber-600'
              }`}
            >
              <AlertTriangle className="w-9 h-9" />
            </div>

            <div>
              <span
                className={`inline-block px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2 ${
                  warningModal.level === 2
                    ? 'bg-red-100 text-red-800 border border-red-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}
              >
                {warningModal.level === 1 ? 'Peringatan 1 dari 3' : 'Peringatan Darurat 2 dari 3'}
              </span>

              <h3 className="text-base sm:text-lg font-black text-slate-900">
                {warningModal.level === 1
                  ? 'Anda Terdeteksi Melakukan Pelanggaran!'
                  : 'Segera Kembali ke Soal Ujian!'}
              </h3>

              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {warningModal.level === 1
                  ? 'Aktivitas keluar layar penuh (menekan Esc) atau meninggalkan halaman ujian saat aktif terekam oleh sistem pengawas (1 dari batas 3 kali). Harap tetap fokus pada lembar soal.'
                  : 'PERINGATAN DARURAT: Anda telah melakukan 2 pelanggaran! Satu kali lagi keluar layar penuh atau meninggalkan ujian, maka lembar soal langsung DIKUNCI dan jawaban dikirim otomatis (Auto-Submit)!'}
              </p>

              {warningModal.reason && (
                <div className="mt-2.5 py-1.5 px-3 bg-red-50 text-red-700 rounded-lg text-xs font-semibold text-center border border-red-200">
                  {warningModal.reason}
                </div>
              )}

              <div className="mt-2 py-1 px-3 bg-slate-100 rounded-lg text-[11px] text-slate-600 font-mono tabular-nums inline-block">
                Waktu Pelanggaran: {warningModal.time}
              </div>
            </div>

            <button
              id="btn-dismiss-warning"
              type="button"
              onClick={async () => {
                lastUserInteractionRef.current = Date.now();
                sleepDetectedRef.current = false;
                setSleepRecoveryModal(false);
                setWarningModal(null);
                await ensureWakeLock();
                if (strictSecurityMode && fullscreenSupportedRef.current) {
                  const success = await enterFullscreen();
                  if (success || isFullscreenActive()) {
                    hasEnteredFullscreenRef.current = true;
                    setIsFullscreenBlocked(false);
                  }
                }
              }}
              className={`w-full min-h-[48px] py-3.5 px-5 rounded-2xl font-black text-xs sm:text-sm text-white shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 ${
                warningModal.level === 2
                  ? 'bg-red-600 hover:bg-red-700 shadow-red-600/30'
                  : 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/30'
              }`}
            >
              <Maximize2 className="w-4 h-4" />
              <span>
                {fullscreenSupported
                  ? warningModal.level === 1
                    ? 'Aktifkan Layar Penuh & Lanjutkan Ujian'
                    : 'Aktifkan Layar Penuh & Kembali ke Soal Sekarang'
                  : 'Lanjutkan Ujian Sekarang'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* 3. OVERLAY AUTO-SUBMIT: PELANGGARAN MAKSIMUM (3 DARI 3) */}
      {isAutoSubmitting && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/95 backdrop-blur-md">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border-2 border-red-600 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto shadow-inner">
              <Lock className="w-8 h-8" />
            </div>

            <div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-red-100 text-red-800 border border-red-300 mb-2">
                Batas Pelanggaran Tercapai (3/3)
              </span>
              <h3 className="text-lg font-black text-slate-900">
                Ujian Dihentikan Otomatis oleh Sistem!
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Anda telah terdeteksi melakukan pelanggaran aktif sebanyak <strong>3 kali</strong>. Sesuai ketentuan pengawasan, ujian dikunci dan jawaban yang telah Anda isi otomatis dikirim ke server.
              </p>
            </div>

            <div className="p-3 bg-red-50 rounded-xl border border-red-200 text-xs text-red-800 font-medium">
              Status: <strong>Dihentikan oleh Sistem karena Pelanggaran (Mencapai batas 3x)</strong>
            </div>

            <div className="flex items-center justify-center gap-2.5 text-xs font-bold text-slate-600 pt-2">
              <Loader2 className="w-5 h-5 animate-spin text-red-600" />
              <span>Menyimpan hasil ke Google Spreadsheet...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

