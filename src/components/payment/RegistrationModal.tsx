"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Script from "next/script";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackMetaEvent } from "@/lib/metaPixel";

type FormState = {
  name: string;
  email: string;
  phone: string;
  reference: string;
};

type FormErrors = Partial<Record<keyof FormState, string>>;

interface RegistrationModalProps {
  course: { name: string; price: number } | null;
  onClose: () => void;
  badgeText?: string;
}

export const REGISTRATION_MODAL_OPEN_EVENT = "registration-modal:open";
export const REGISTRATION_MODAL_CLOSE_EVENT = "registration-modal:close";
export const REGISTRATION_MODAL_SUCCESS_EVENT = "registration-modal:success";

export function RegistrationModal({ course, onClose, badgeText }: RegistrationModalProps) {
  const isModalOpen = !!course;

  const [formData, setFormData] = useState<FormState>({
    name: "",
    email: "",
    phone: "",
    reference: "",
  });
  
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof FormState, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [renderedCourse, setRenderedCourse] = useState(course);

  if (
    course &&
    (course.name !== renderedCourse?.name || course.price !== renderedCourse?.price)
  ) {
    setRenderedCourse(course);
  }

  const displayCourse = course ?? renderedCourse;

  const isSubmittingRef = useRef(isSubmitting);
  const onCloseRef = useRef(onClose);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    isSubmittingRef.current = isSubmitting;
  }, [isSubmitting]);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isModalOpen) {
      wasOpenRef.current = true;
      window.dispatchEvent(new CustomEvent(REGISTRATION_MODAL_OPEN_EVENT));

      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape" && !isSubmittingRef.current) {
          setIsSuccess(false);
          onCloseRef.current();
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = previousOverflow;
        window.removeEventListener("keydown", handleKeyDown);
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      window.dispatchEvent(new CustomEvent(REGISTRATION_MODAL_CLOSE_EVENT));
    }
  }, [isModalOpen]);

  if (!mounted) return null;

  const validateField = (name: keyof FormState, value: string): string => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Name is required";
        if (value.trim().length < 2) return "Name is too short";
        return "";
      case "email":
        if (!value.trim()) return "Email is required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter a valid email address";
        return "";
      case "phone":
        if (!value.trim()) return "Phone is required";
        if (!/^[0-9]{10}$/.test(value.replace(/[-+()\s]/g, ''))) return "Enter a valid 10-digit phone number";
        return "";
      default:
        return "";
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
    
    if (touched[id as keyof FormState]) {
      setErrors(prev => ({
        ...prev,
        [id]: validateField(id as keyof FormState, value)
      }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setTouched(prev => ({ ...prev, [id]: true }));
    setErrors(prev => ({
      ...prev,
      [id]: validateField(id as keyof FormState, value)
    }));
  };

  const validateAll = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;
    
    (Object.keys(formData) as Array<keyof FormState>).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });
    
    setErrors(newErrors);
    const allTouched = Object.keys(formData).reduce((acc, key) => {
      acc[key as keyof FormState] = true;
      return acc;
    }, {} as Partial<Record<keyof FormState, boolean>>);
    setTouched(allTouched);
    
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAll()) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const RazorpayConstructor = (window as any).Razorpay;
    if (!RazorpayConstructor) {
      alert("Payment gateway is still loading. Please wait a moment and try again.");
      return;
    }

    setIsSubmitting(true);

    try {
      const activeCourse =
        course ?? renderedCourse ?? { name: "Digital Marketing Master Class", price: 99 };

      const res = await fetch("/api/create-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: activeCourse.price * 100,
          course: activeCourse.name,
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.replace(/[-()\s]/g, ""),
          reference: formData.reference.trim(),
        }),
      });

      if (!res.ok) throw new Error("Failed to create order");

      const data = await res.json();

      trackMetaEvent(
        "Lead",
        {
          content_name: activeCourse.name,
          content_type: "product",
          value: activeCourse.price,
          currency: "INR",
          order_id: data.order_id,
        },
        { eventID: data.order_id ? `lead_${data.order_id}` : undefined }
      );

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || data.key_id,
        amount: data.amount,
        currency: data.currency,
        name: "DoCourseOnline",
        description: `${activeCourse.name} Registration`,
        order_id: data.order_id,
        prefill: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          contact: formData.phone.replace(/[-()\s]/g, ""),
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.ok && verifyData.success) {
              trackMetaEvent(
                "Purchase",
                {
                  content_name: activeCourse.name,
                  content_type: "product",
                  num_items: 1,
                  value: activeCourse.price,
                  currency: "INR",
                  order_id: response.razorpay_order_id,
                },
                { eventID: response.razorpay_payment_id }
              );
              setIsSuccess(true);
              window.dispatchEvent(
                new CustomEvent(REGISTRATION_MODAL_SUCCESS_EVENT, {
                  detail: { courseName: activeCourse.name },
                })
              );
            } else {
              alert("Payment verification failed.");
            }
          } catch {
            alert("Payment verification error.");
          } finally {
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsSubmitting(false);
          },
        },
        theme: { color: "#E6007A" },
      };

      const rzp = new RazorpayConstructor(options);
      
      rzp.on("payment.failed", function () {
        alert("Payment failed — no amount was deducted. Please try again.");
        setIsSubmitting(false);
      });

      rzp.open();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error(err);
      alert("An unexpected error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setIsSuccess(false);
    onClose();
  };

  const inputClass = (field: keyof FormState) => `w-full px-3 py-2 text-sm bg-transparent border rounded-lg text-white placeholder:text-white/50 focus:outline-none transition-colors ${
    errors[field] && touched[field] 
      ? "border-red-500 focus:ring-1 focus:ring-red-500 bg-red-500/5" 
      : "border-white/30 focus:border-brand-magenta focus:ring-1 focus:ring-brand-magenta"
  }`;

  const modalContent = (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            key="registration-modal-backdrop"
            data-registration-modal="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="registration-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              key="registration-modal-card"
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{
                type: "spring",
                stiffness: 320,
                damping: 28,
                mass: 0.85,
              }}
              className="bg-[#132341] border border-white/20 rounded-2xl w-full max-w-[500px] p-6 shadow-[0_30px_60px_rgba(0,0,0,0.6)] relative overflow-y-auto max-h-[90vh]"
            >
              {/* Subtle top ambient accent glow */}
              <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-40 rounded-full bg-brand-magenta/15 blur-3xl" />

              <button
                type="button"
                onClick={handleClose}
                aria-label="Close registration modal"
                className="absolute top-4 right-4 p-1.5 rounded-full text-white/50 hover:text-white hover:bg-white/10 hover:rotate-90 transition-all duration-200 z-10"
              >
                <X size={22} />
              </button>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="mb-6 flex flex-col items-center text-center relative z-10"
              >
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.06, type: "spring", stiffness: 280, damping: 22 }}
                  className="p-1 rounded-full bg-white/5 mb-3 inline-block"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo.jpg"
                    alt="Logo"
                    className="w-16 h-16 rounded-full object-cover shadow-[0_0_15px_rgba(230,0,122,0.3)] border border-brand-magenta/30"
                  />
                </motion.div>
                {badgeText && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 rounded-full bg-brand-magenta/15 border border-brand-magenta/40 text-brand-magenta text-xs font-semibold tracking-wide">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-magenta animate-pulse" />
                    {badgeText}
                  </span>
                )}
                <h2 id="registration-modal-title" className="text-2xl font-bold font-heading text-white">
                  Complete Registration
                </h2>
                <p className="text-white/70 text-sm mt-1">
                  {displayCourse ? (
                    <span className="font-semibold text-white">
                      {displayCourse.name} - ₹{displayCourse.price}
                    </span>
                  ) : (
                    "Fill out the details below to secure your seat."
                  )}
                </p>
              </motion.div>

              <AnimatePresence mode="wait">
                {isSuccess ? (
                  <motion.div
                    key="registration-success"
                    initial={{ opacity: 0, scale: 0.94, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94, y: -10 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col items-center justify-center py-10 text-center space-y-4 relative z-10"
                  >
                    <motion.div
                      initial={{ scale: 0.5, rotate: -15 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.08 }}
                      className="h-16 w-16 rounded-full bg-brand-magenta/20 flex items-center justify-center text-brand-magenta mb-2"
                    >
                      <CheckCircle2 className="h-10 w-10" />
                    </motion.div>
                    <h3 className="text-2xl font-bold text-white">You&apos;re Registered!</h3>
                    <p className="text-white/70">Our team will contact you shortly to confirm your session.</p>
                    <Button onClick={handleClose} className="mt-4 bg-brand-magenta text-white">
                      Close
                    </Button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="registration-form"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ delay: 0.12, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    onSubmit={handleSubmit}
                    className="space-y-4 relative z-10"
                    noValidate
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <input
                          type="text"
                          id="name"
                          value={formData.name}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={inputClass("name")}
                          placeholder="Full Name*"
                        />
                        {errors.name && touched.name && (
                          <p className="text-red-400 text-xs mt-1">{errors.name}</p>
                        )}
                      </div>
                      <div>
                        <input
                          type="email"
                          id="email"
                          value={formData.email}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={inputClass("email")}
                          placeholder="Email Address*"
                        />
                        {errors.email && touched.email && (
                          <p className="text-red-400 text-xs mt-1">{errors.email}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <input
                          type="tel"
                          id="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={inputClass("phone")}
                          placeholder="Phone Number*"
                        />
                        {errors.phone && touched.phone && (
                          <p className="text-red-400 text-xs mt-1">{errors.phone}</p>
                        )}
                      </div>
                      <div>
                        <input
                          type="text"
                          id="reference"
                          value={formData.reference}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={inputClass("reference")}
                          placeholder="Reference (Optional)"
                        />
                      </div>
                    </div>

                    <div className="pt-2">
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-4 sm:py-5 text-sm sm:text-base font-semibold bg-brand-magenta hover:bg-brand-magenta/90 text-white rounded-lg transition-all shadow-[0_0_20px_rgba(230,0,122,0.4)] hover:shadow-[0_0_30px_rgba(230,0,122,0.6)] border-0 disabled:opacity-70 disabled:hover:shadow-[0_0_20px_rgba(230,0,122,0.4)] relative overflow-hidden"
                      >
                        {isSubmitting ? (
                          <span className="flex items-center justify-center gap-2">
                            <svg
                              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              ></circle>
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              ></path>
                            </svg>
                            Processing...
                          </span>
                        ) : (
                          <div className="flex items-center justify-center gap-2">
                            <span>Pay Now</span>
                            <div className="flex items-center gap-1.5 ml-1">
                              <span className="text-lg font-bold">
                                ₹{displayCourse ? displayCourse.price : 99}
                              </span>
                            </div>
                          </div>
                        )}
                      </Button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );

  return createPortal(modalContent, document.body);
}
