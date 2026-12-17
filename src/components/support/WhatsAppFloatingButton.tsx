"use client";

import {
  type FormEvent,
  type MouseEvent as ReactMouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FaWhatsapp } from "react-icons/fa";
import { ArrowUpRight, MessageCircle, SendHorizontal, X } from "lucide-react";
import { trackMetaEvent } from "@/lib/metaPixel";
import {
  REGISTRATION_MODAL_CLOSE_EVENT,
  REGISTRATION_MODAL_OPEN_EVENT,
} from "@/components/payment/RegistrationModal";

interface WhatsAppQuestion {
  id: string;
  label: string;
  whatsappText: string;
}

interface WhatsAppFloatingButtonProps {
  phoneNumber: string;
  course: { name: string; price: number };
  questions?: WhatsAppQuestion[];
}

const DEFAULT_QUESTIONS = (course: { name: string; price: number }): WhatsAppQuestion[] => [
  {
    id: "timings",
    label: "What are the timings & joining details for 26th Dec?",
    whatsappText: `Hi! I want to know the webinar timings and joining details for the 1.30 hrs ${course.name} (₹${course.price}) on 26th December 2026.`,
  },
  {
    id: "payment",
    label: "I'm facing an issue with payment or registration",
    whatsappText: `Hi! I need help with payment or registration for the ${course.name} (₹${course.price}) webinar.`,
  },
  {
    id: "details",
    label: "Is it beginner-friendly & will I get a certificate?",
    whatsappText: `Hi! I have a question about the ${course.name} (₹${course.price}) — is it beginner-friendly and does it include a Do Originals certificate?`,
  },
];

/**
 * Floating bottom-right WhatsApp launcher with a mini support chat window.
 * Clicking the icon opens 3 quick support questions; selecting any question
 * fires Meta Pixel `Contact` and redirects to pre-filled WhatsApp chat.
 */
export function WhatsAppFloatingButton({
  phoneNumber,
  course,
  questions,
}: WhatsAppFloatingButtonProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [customMessage, setCustomMessage] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const showTimer = window.setTimeout(() => {
      setIsVisible(true);
    }, 1000);

    const handleModalOpen = () => {
      setIsModalOpen(true);
      setIsChatOpen(false);
    };
    const handleModalClose = () => setIsModalOpen(false);

    window.addEventListener(REGISTRATION_MODAL_OPEN_EVENT, handleModalOpen);
    window.addEventListener(REGISTRATION_MODAL_CLOSE_EVENT, handleModalClose);

    return () => {
      window.clearTimeout(showTimer);
      window.removeEventListener(REGISTRATION_MODAL_OPEN_EVENT, handleModalOpen);
      window.removeEventListener(REGISTRATION_MODAL_CLOSE_EVENT, handleModalClose);
    };
  }, []);

  useEffect(() => {
    if (!isChatOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsChatOpen(false);
      }
    };

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsChatOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isChatOpen]);

  const digits = phoneNumber.replace(/\D/g, "");
  const supportQuestions = questions ?? DEFAULT_QUESTIONS(course);

  const buildWhatsAppUrl = (text: string) =>
    `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;

  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const launchWhatsApp = (category: string, text: string) => {
    const url = buildWhatsAppUrl(text);

    trackMetaEvent("Contact", {
      content_name: course.name,
      content_category: category,
      content_type: "product",
      value: course.price,
      currency: "INR",
    });

    const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
    const isInAppBrowser = /FBAN|FBAV|Instagram|Line|WhatsApp/i.test(ua);

    if (isInAppBrowser) {
      window.location.assign(url);
    } else {
      const opened = window.open(url, "_blank", "noopener,noreferrer");
      if (!opened) {
        window.location.assign(url);
      }
    }

    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setIsChatOpen(false);
    }, 150);
  };

  const openWhatsApp = (
    event: ReactMouseEvent<HTMLAnchorElement>,
    question: Pick<WhatsAppQuestion, "id" | "whatsappText">
  ) => {
    event.preventDefault();
    launchWhatsApp(question.id, question.whatsappText);
  };

  const handleCustomSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = customMessage.trim();
    const messageToSend =
      trimmed ||
      `Hi! I have a question about the ${course.name} (₹${course.price}) webinar on 26th December 2026.`;
    setCustomMessage("");
    launchWhatsApp("custom_message", messageToSend);
  };

  return (
    <AnimatePresence>
      {isVisible && !isModalOpen && (
        <motion.div
          ref={containerRef}
          key="whatsapp-floating-wrapper"
          initial={{ opacity: 0, scale: 0.7, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.75, y: 18 }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
          className="fixed bottom-5 right-5 z-40 flex flex-col items-end"
        >
          {/* Mini WhatsApp Support Chat Window */}
          <AnimatePresence>
            {isChatOpen && (
              <motion.div
                key="whatsapp-chat-popover"
                role="dialog"
                aria-label="WhatsApp support quick questions"
                initial={{ opacity: 0, y: 16, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.94 }}
                transition={{ type: "spring", stiffness: 340, damping: 26 }}
                className="mb-3 w-[calc(100vw-2.5rem)] max-w-[340px] overflow-hidden rounded-2xl border border-black/10 bg-[#EFEAE2] shadow-[0_24px_60px_rgba(0,0,0,0.32)]"
              >
                {/* WhatsApp-themed Header */}
                <div className="flex items-center justify-between bg-[#075E54] px-4 py-3 text-white">
                  <div className="flex items-center gap-2.5">
                    <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/15">
                      <FaWhatsapp className="h-5 w-5 text-white" aria-hidden="true" />
                      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#075E54] bg-[#25D366]" />
                    </div>
                    <div>
                      <p className="text-sm font-bold leading-tight">Webinar Support</p>
                      <p className="text-[11px] text-[#D9FDD3]">Online · Replies quickly</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsChatOpen(false)}
                    aria-label="Close WhatsApp support chat"
                    className="rounded-full p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Classic WhatsApp Wallpaper Chat Body */}
                <div
                  className="space-y-3 p-4"
                  style={{
                    backgroundColor: "#EFEAE2",
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23857B6E' fill-opacity='0.08'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                  }}
                >
                  {/* Incoming white WhatsApp message bubble */}
                  <div className="max-w-[92%] rounded-2xl rounded-tl-sm bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#111B21] shadow-[0_1px_2px_rgba(11,20,26,0.13)]">
                    <p>
                      Hi! Have a question about the{" "}
                      <span className="font-semibold text-[#075E54]">
                        {course.name} (₹{course.price})
                      </span>
                      ? Tap a question below to chat on WhatsApp:
                    </p>
                    <p className="mt-1 text-right text-[10px] text-[#667781]">Support</p>
                  </div>

                  {/* Clickable outgoing mint-green WhatsApp question bubbles */}
                  <div className="space-y-2 pt-1">
                    {supportQuestions.map((q) => (
                      <a
                        key={q.id}
                        href={buildWhatsAppUrl(q.whatsappText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => openWhatsApp(e, q)}
                        className="group ml-auto flex w-full items-center justify-between gap-2 rounded-2xl rounded-tr-sm border border-[#25D366]/35 bg-[#D9FDD3] px-3.5 py-2.5 text-left text-xs font-medium text-[#111B21] shadow-[0_1px_2px_rgba(11,20,26,0.12)] transition-all hover:border-[#128C7E]/50 hover:bg-[#C8F8C1]"
                      >
                        <span className="flex items-start gap-2">
                          <MessageCircle
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#075E54]"
                            aria-hidden="true"
                          />
                          <span>{q.label}</span>
                        </span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0 text-[#128C7E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          aria-hidden="true"
                        />
                      </a>
                    ))}
                  </div>
                </div>

                {/* WhatsApp-style composer bar */}
                <form
                  onSubmit={handleCustomSubmit}
                  className="flex items-center gap-2 border-t border-black/5 bg-[#F0F2F5] px-3 py-2.5"
                >
                  <input
                    type="text"
                    value={customMessage}
                    onChange={(e) => setCustomMessage(e.target.value)}
                    placeholder="Type a message..."
                    aria-label="Type your WhatsApp question"
                    className="flex-1 rounded-full border border-black/10 bg-white px-3.5 py-2 text-xs text-[#111B21] placeholder:text-[#667781] focus:border-[#128C7E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message on WhatsApp"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm transition-colors hover:bg-[#128C7E]"
                  >
                    <SendHorizontal className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Launcher Row */}
          <div className="flex items-center">
            {/* Desktop hover-only label */}
            <AnimatePresence>
              {isHovered && !isChatOpen && (
                <motion.span
                  initial={{ opacity: 0, x: 10, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 8, scale: 0.95 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="pointer-events-none mr-3 hidden md:inline-flex items-center rounded-full bg-[#0A1428]/95 border border-white/15 px-3.5 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur-md whitespace-nowrap"
                >
                  Need help? Chat with us
                </motion.span>
              )}
            </AnimatePresence>

            {/* Gentle continuous floating motion */}
            <motion.div
              animate={
                shouldReduceMotion || isChatOpen
                  ? { y: 0 }
                  : {
                      y: [0, -4, 0],
                    }
              }
              transition={
                shouldReduceMotion || isChatOpen
                  ? { duration: 0.2 }
                  : {
                      duration: 3.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
              className="relative flex items-center justify-center"
            >
              {/* Concentric ambient radar pulse rings */}
              {!shouldReduceMotion && !isChatOpen && (
                <>
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 1, opacity: 0.55 }}
                    animate={{ scale: 1.55, opacity: 0 }}
                    transition={{
                      duration: 2.6,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                    className="pointer-events-none absolute inset-0 rounded-full bg-[#25D366]/40"
                  />
                  <motion.span
                    aria-hidden="true"
                    initial={{ scale: 1, opacity: 0.45 }}
                    animate={{ scale: 1.75, opacity: 0 }}
                    transition={{
                      duration: 2.6,
                      delay: 1.3,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                    className="pointer-events-none absolute inset-0 rounded-full border border-[#25D366]/60"
                  />
                </>
              )}

              <motion.button
                type="button"
                onClick={() => setIsChatOpen((prev) => !prev)}
                onHoverStart={() => setIsHovered(true)}
                onHoverEnd={() => setIsHovered(false)}
                aria-expanded={isChatOpen}
                aria-label={
                  isChatOpen
                    ? "Close WhatsApp support menu"
                    : "Open WhatsApp support chat (+91 98679 04334)"
                }
                title="WhatsApp Support"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                transition={{ type: "spring", stiffness: 360, damping: 20 }}
                className="relative inline-flex items-center justify-center rounded-full bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white h-16 w-16 shadow-[0_12px_34px_rgba(37,211,102,0.5)] hover:shadow-[0_16px_42px_rgba(37,211,102,0.68)] border border-white/25 overflow-hidden"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isChatOpen ? (
                    <motion.span
                      key="close-icon"
                      initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                      transition={{ duration: 0.18 }}
                      className="flex items-center justify-center"
                    >
                      <X className="w-7 h-7" aria-hidden="true" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="wa-icon"
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={
                        shouldReduceMotion
                          ? { opacity: 1, scale: 1 }
                          : {
                              opacity: 1,
                              rotate: [0, -10, 10, -7, 7, 0],
                              scale: [1, 1.1, 1.1, 1.06, 1.06, 1],
                            }
                      }
                      exit={{ opacity: 0, scale: 0.7 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.18 }
                          : {
                              duration: 0.85,
                              repeat: Infinity,
                              repeatDelay: 3.5,
                              ease: "easeInOut",
                            }
                      }
                      className="relative z-10 flex items-center justify-center"
                    >
                      <FaWhatsapp className="w-8 h-8 shrink-0" aria-hidden="true" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
