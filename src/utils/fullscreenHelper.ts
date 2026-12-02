/**
 * Helper Utilitas Fullscreen, Kapabilitas Browser, & Screen Wake Lock API
 * Mendukung perangkat HP (Android/iOS) maupun Laptop/Desktop secara adaptif
 */

/**
 * Mengecek apakah browser dan perangkat mendukung Fullscreen API secara teknis.
 * Mengembalikan false pada browser yang tidak mendukung (misal iOS Safari).
 */
export const isFullscreenSupported = (element?: HTMLElement): boolean => {
  if (typeof document === 'undefined') return false;
  const doc = document as any;
  const target = (element || document.documentElement) as any;

  const hasMethod = Boolean(
    target?.requestFullscreen ||
      target?.webkitRequestFullscreen ||
      target?.mozRequestFullScreen ||
      target?.msRequestFullscreen
  );

  // Jika browser secara eksplisit menandai fullscreenEnabled === false, berarti tidak didukung/diblokir kebijakan browser
  const enabledFlag =
    doc.fullscreenEnabled ??
    doc.webkitFullscreenEnabled ??
    doc.mozFullScreenEnabled ??
    doc.msFullscreenEnabled;

  if (enabledFlag === false) {
    return false;
  }

  return hasMethod;
};

export const enterFullscreen = async (element?: HTMLElement): Promise<boolean> => {
  if (!isFullscreenSupported(element)) return false;

  const target = element || document.documentElement;
  try {
    const el = target as any;
    if (el.requestFullscreen) {
      await el.requestFullscreen();
      return true;
    } else if (el.webkitRequestFullscreen) {
      await el.webkitRequestFullscreen();
      return true;
    } else if (el.mozRequestFullScreen) {
      await el.mozRequestFullScreen();
      return true;
    } else if (el.msRequestFullscreen) {
      await el.msRequestFullscreen();
      return true;
    }
  } catch (err) {
    console.warn(
      'Mode layar penuh diblokir oleh browser atau membutuhkan interaksi pengguna langsung:',
      err
    );
  }
  return false;
};

export const exitFullscreen = async (): Promise<void> => {
  try {
    const doc = document as any;
    if (
      doc.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
      doc.msFullscreenElement
    ) {
      if (doc.exitFullscreen) {
        await doc.exitFullscreen();
      } else if (doc.webkitExitFullscreen) {
        await doc.webkitExitFullscreen();
      } else if (doc.mozCancelFullScreen) {
        await doc.mozCancelFullScreen();
      } else if (doc.msExitFullscreen) {
        await doc.msExitFullscreen();
      }
    }
  } catch {
    // Abaikan jika tidak sedang fullscreen
  }
};

export const isFullscreenActive = (): boolean => {
  if (typeof document === 'undefined') return false;
  const doc = document as any;
  return Boolean(
    doc.fullscreenElement ||
      doc.webkitFullscreenElement ||
      doc.mozFullScreenElement ||
      doc.msFullscreenElement
  );
};

/**
 * Mengaktifkan Screen Wake Lock API agar layar HP tidak mudah padam otomatis
 * saat siswa menghitung di kertas buram.
 */
export const requestScreenWakeLock = async (): Promise<WakeLockSentinel | null> => {
  if (typeof navigator === 'undefined' || !('wakeLock' in navigator)) {
    return null;
  }
  if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
    return null;
  }

  try {
    const sentinel = await navigator.wakeLock.request('screen');
    return sentinel;
  } catch {
    // Browser/perangkat menolak wake lock (misal mode hemat daya ekstrem)
    return null;
  }
};

/**
 * Melepaskan Screen Wake Lock saat ujian selesai atau komponen ditutup
 */
export const releaseScreenWakeLock = async (
  sentinel: WakeLockSentinel | null
): Promise<void> => {
  if (!sentinel) return;
  try {
    if (!sentinel.released) {
      await sentinel.release();
    }
  } catch {
    // Abaikan error pelepasan
  }
};
