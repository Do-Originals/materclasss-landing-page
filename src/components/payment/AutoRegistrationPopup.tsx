"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  RegistrationModal,
  REGISTRATION_MODAL_CLOSE_EVENT,
  REGISTRATION_MODAL_OPEN_EVENT,
  REGISTRATION_MODAL_SUCCESS_EVENT,
} from "./RegistrationModal";

interface AutoRegistrationPopupProps {
  course: { name: string; price: number };
  /**
   * Delays in ms for each auto-popup attempt (total popups = delaysMs.length).
   * Defaults to 10s on first visit, 20s after first close, 30s after second close.
   */
  delaysMs?: number[];
  badgeText?: string;
}

const DEFAULT_DELAYS_MS = [10000, 20000, 30000];
const POPUP_COUNT_KEY_PREFIX = "webinar_popup_count:";
const COMPLETED_KEY_PREFIX = "webinar_popup_completed:";

/**
 * Automatically opens the RegistrationModal up to `delaysMs.length` times
 * (default: 10s -> 20s -> 30s, max 3 popups) and stops permanently once the
 * limit is reached or registration/payment succeeds.
 */
export function AutoRegistrationPopup({
  course,
  delaysMs = DEFAULT_DELAYS_MS,
  badgeText = "Live Webinar · Limited Seats",
}: AutoRegistrationPopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const timerRef = useRef<number | null>(null);
  const popupCountRef = useRef(0);
  const hasCompletedRef = useRef(false);

  const countKey = `${POPUP_COUNT_KEY_PREFIX}${course.name}`;
  const completedKey = `${COMPLETED_KEY_PREFIX}${course.name}`;

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const scheduleNextPopup = useCallback(() => {
    clearPendingTimer();
    if (hasCompletedRef.current) return;

    const nextIndex = popupCountRef.current;
    if (nextIndex >= delaysMs.length) return;

    const delay = delaysMs[nextIndex];
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      if (hasCompletedRef.current) return;
      if (popupCountRef.current >= delaysMs.length) return;
      if (document.querySelector('[data-registration-modal="true"]')) return;

      popupCountRef.current += 1;
      try {
        sessionStorage.setItem(countKey, String(popupCountRef.current));
      } catch {
        // Ignore storage errors in restricted browser contexts.
      }
      setIsOpen(true);
    }, delay);
  }, [clearPendingTimer, countKey, delaysMs]);

  useEffect(() => {
    try {
      if (localStorage.getItem(completedKey) === "true") {
        hasCompletedRef.current = true;
        return;
      }

      const savedCount = Number.parseInt(
        sessionStorage.getItem(countKey) ?? "0",
        10
      );
      if (Number.isFinite(savedCount) && savedCount > 0) {
        popupCountRef.current = savedCount;
      }
    } catch {
      // Ignore storage access errors in restricted browser contexts.
    }

    if (popupCountRef.current >= delaysMs.length) return;

    const handleModalOpen = () => {
      clearPendingTimer();
    };

    const handleModalClose = () => {
      if (!hasCompletedRef.current && popupCountRef.current < delaysMs.length) {
        scheduleNextPopup();
      }
    };

    const handleSuccess = () => {
      hasCompletedRef.current = true;
      clearPendingTimer();
      try {
        localStorage.setItem(completedKey, "true");
      } catch {
        // Ignore storage errors.
      }
    };

    window.addEventListener(REGISTRATION_MODAL_OPEN_EVENT, handleModalOpen);
    window.addEventListener(REGISTRATION_MODAL_CLOSE_EVENT, handleModalClose);
    window.addEventListener(REGISTRATION_MODAL_SUCCESS_EVENT, handleSuccess);

    scheduleNextPopup();

    return () => {
      clearPendingTimer();
      window.removeEventListener(REGISTRATION_MODAL_OPEN_EVENT, handleModalOpen);
      window.removeEventListener(REGISTRATION_MODAL_CLOSE_EVENT, handleModalClose);
      window.removeEventListener(REGISTRATION_MODAL_SUCCESS_EVENT, handleSuccess);
    };
  }, [clearPendingTimer, completedKey, countKey, delaysMs, scheduleNextPopup]);

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <RegistrationModal
      course={isOpen ? course : null}
      onClose={handleClose}
      badgeText={badgeText}
    />
  );
}
