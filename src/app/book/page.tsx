"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { motion, AnimatePresence } from "framer-motion";
import QRCode from "qrcode";
import { useI18n } from "@/lib/i18n";
import { SITE_CONFIG } from "@/lib/site";
import {
  Booking,
  SlotStatus,
  formatSlotDate,
  formatTime,
  next14Days,
  slotTimes,
} from "@/lib/bookings";
import {
  PublicPaymentConfig,
  buildUpiUri,
  isValidUtr,
  normalizeUtr,
} from "@/lib/upi";

type Step = 1 | 2 | 3;

const SLOT_STYLE: Record<SlotStatus, string> = {
  available: "border-line bg-card text-mocha-deep hover:border-mocha/60",
  held: "border-champagne bg-champagne/50 text-mocha-deep/60 cursor-not-allowed",
  booked: "border-line bg-champagne/50 text-mocha-deep/65 cursor-not-allowed line-through",
  blocked: "border-line bg-champagne/50 text-mocha-deep/65 cursor-not-allowed line-through",
  past: "border-line/30 bg-transparent text-mocha-deep/65 cursor-not-allowed",
};

const SLOT_SELECTED = "border-mocha bg-mocha text-champagne";

function BookPageInner() {
  const { t, lang } = useI18n();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isSignedIn, isLoaded: authLoaded } = useUser();

  const [step, setStep] = useState<Step>(1);
  const [days] = useState(() => next14Days());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [statuses, setStatuses] = useState<Record<string, SlotStatus>>({});
  const [loadingSlots, setLoadingSlots] = useState(true);

  const [paymentConfig, setPaymentConfig] = useState<PublicPaymentConfig>({
    paymentMode: "manual",
    upiConfigured: true,
    upiId: "",
    upiName: "Hasta Rekha",
  });
  const [configLoaded, setConfigLoaded] = useState(false);

  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [openPending, setOpenPending] = useState<Booking | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [utr, setUtr] = useState("");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    dob: "",
    tob: "",
    tobUnknown: false,
    pob: "",
    question: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadStatuses = useCallback(async () => {
    try {
      const res = await fetch("/api/slots", { cache: "no-store" });
      const data = await res.json();
      setStatuses(data.statuses ?? {});
    } catch {
      // keep previous statuses
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  const loadPaymentConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/payment-config", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as PublicPaymentConfig;
        setPaymentConfig(data);
      }
    } catch {
      // ignore
    } finally {
      setConfigLoaded(true);
    }
  }, []);

  const loadOpenPending = useCallback(async () => {
    if (!isSignedIn) {
      setOpenPending(null);
      return;
    }
    try {
      const res = await fetch("/api/bookings", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const list: Booking[] = data.bookings ?? [];
      const pending = list.find((b) => b.status === "pending") ?? null;
      setOpenPending(pending);

      const resumeId = searchParams.get("booking");
      if (resumeId) {
        const match = list.find((b) => b.id === resumeId && b.status === "pending");
        if (match) {
          setActiveBooking(match);
          setSelectedDate(match.slotDate);
          setSelectedTime(match.slotTime);
          setStep(3);
        }
      }
    } catch {
      // ignore
    }
  }, [isSignedIn, searchParams]);

  useEffect(() => {
    loadStatuses();
    loadPaymentConfig();
    const iv = setInterval(loadStatuses, 30000);
    return () => clearInterval(iv);
  }, [loadStatuses, loadPaymentConfig]);

  useEffect(() => {
    if (authLoaded) {
      loadOpenPending();
    }
  }, [authLoaded, loadOpenPending]);

  // Preselect slot when returning from sign-in (?date=YYYY-MM-DD&time=HH:mm)
  useEffect(() => {
    const d = searchParams.get("date");
    const tm = searchParams.get("time");
    if (d && days.some((x) => x.date === d)) {
      setSelectedDate(d);
      if (tm && slotTimes().includes(tm)) setSelectedTime(tm);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const upiUri = useMemo(() => {
    if (
      paymentConfig.paymentMode !== "manual" ||
      !paymentConfig.upiConfigured ||
      !paymentConfig.upiId ||
      !activeBooking
    ) {
      return "";
    }
    return buildUpiUri(paymentConfig.upiId, paymentConfig.upiName, activeBooking.publicId, 9);
  }, [paymentConfig, activeBooking]);

  useEffect(() => {
    let cancelled = false;
    if (!upiUri) {
      setQrDataUrl("");
      return;
    }
    QRCode.toDataURL(upiUri, {
      width: 220,
      margin: 2,
      color: { dark: "#3B2C1F", light: "#FFFFFF" },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [upiUri]);

  const goSignIn = () => {
    const params = new URLSearchParams();
    if (selectedDate) params.set("date", selectedDate);
    if (selectedTime) params.set("time", selectedTime);
    const back = `/book${params.size ? `?${params.toString()}` : ""}`;
    window.location.href = `/sign-in?redirect_url=${encodeURIComponent(back)}`;
  };

  const times = useMemo(() => slotTimes(), []);

  const statusOf = (date: string, time: string): SlotStatus =>
    statuses[`${date}|${time}`] ?? "past";

  const canContinueDetails =
    form.name.trim().length >= 2 &&
    /^[6-9]\d{9}$/.test(form.phone) &&
    form.dob !== "" &&
    form.pob.trim().length >= 2 &&
    (form.tobUnknown || form.tob !== "");

  const manualDisabled =
    configLoaded &&
    paymentConfig.paymentMode === "manual" &&
    !paymentConfig.upiConfigured;

  const cancelPendingBooking = async (bookingId: string) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, { method: "DELETE" });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Could not cancel booking");
      }
      if (activeBooking?.id === bookingId) setActiveBooking(null);
      setOpenPending(null);
      setStep(1);
      await loadStatuses();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not cancel booking");
    } finally {
      setBusy(false);
    }
  };

  // Step 2 -> Step 3: in manual mode, hold slot immediately so we have a publicId for QR tn=
  const handleContinueFromDetails = async () => {
    if (!selectedDate || !selectedTime) return;
    if (authLoaded && !isSignedIn) {
      goSignIn();
      return;
    }
    if (paymentConfig.paymentMode === "razorpay") {
      setStep(3);
      return;
    }
    if (manualDisabled) {
      setError(t.book.upiNotConfigured);
      return;
    }

    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotDate: selectedDate,
          slotTime: selectedTime,
          customerName: form.name.trim(),
          phone: form.phone,
          birthDate: form.dob,
          birthTime: form.tobUnknown ? "Unknown" : form.tob,
          birthPlace: form.pob.trim(),
          question: form.question.trim().slice(0, 300),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409 && data.existingBooking) {
          setOpenPending(data.existingBooking);
        }
        throw new Error(data.error || "Booking failed");
      }
      const created: Booking = data.booking;
      setActiveBooking(created);
      setOpenPending(created);
      setStep(3);
      loadStatuses();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  // Step 3 submit in manual mode: submit 12-digit UTR -> awaiting_verification
  const handleSubmitUtr = async () => {
    if (!activeBooking) return;
    if (manualDisabled) {
      setError(t.book.upiNotConfigured);
      return;
    }
    const cleanUtr = normalizeUtr(utr);
    if (!isValidUtr(cleanUtr)) {
      setError(t.book.utrInvalid);
      return;
    }

    setError("");
    setBusy(true);
    try {
      const res = await fetch(`/api/bookings/${activeBooking.id}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ utr: cleanUtr }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit UTR");

      router.push(`/booking/${activeBooking.id}?submitted=1`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not submit UTR.");
      setBusy(false);
    }
  };

  // Step 3 submit in razorpay mode (when PAYMENT_MODE=razorpay)
  const handleRazorpayPay = async () => {
    if (!selectedDate || !selectedTime) return;
    if (authLoaded && !isSignedIn) {
      goSignIn();
      return;
    }
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slotDate: selectedDate,
          slotTime: selectedTime,
          customerName: form.name.trim(),
          phone: form.phone,
          birthDate: form.dob,
          birthTime: form.tobUnknown ? "Unknown" : form.tob,
          birthPlace: form.pob.trim(),
          question: form.question.trim().slice(0, 300),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");
      const booking: Booking = data.booking;

      const payRes = await fetch(`/api/bookings/${booking.id}/pay`, { method: "POST" });
      const payData = await payRes.json();
      if (!payRes.ok) throw new Error(payData.error || "Payment failed");

      router.push(`/booking/${booking.id}?paid=1`);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(false);
      setStep(1);
      loadStatuses();
    }
  };

  const copyUpiId = async () => {
    if (!paymentConfig.upiId) return;
    try {
      await navigator.clipboard.writeText(paymentConfig.upiId);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    } catch {
      // ignore
    }
  };

  const inputCls =
    "w-full rounded-xl border border-line bg-card px-4 py-3 text-mocha-deep placeholder:text-mocha-deep/65 focus:border-amber focus:outline-none";
  const labelCls = "mb-1.5 block text-sm text-mocha-deep/80";

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 pb-28 md:pb-12">
      <h1 className="font-display text-4xl text-mocha">{t.book.title}</h1>

      {manualDisabled && (
        <div className="mt-6 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          {t.book.upiNotConfigured}
        </div>
      )}

      {openPending && step < 3 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C8792C] bg-[#FFFBF0] p-4">
          <div className="text-sm text-[#3B2C1F]">
            <p className="font-semibold">
              {t.book.openUnpaidBanner}: <span className="font-mono">{openPending.publicId}</span>
            </p>
            <p className="text-xs text-mocha-deep/75">
              {formatSlotDate(openPending.slotDate, lang)} · {formatTime(openPending.slotTime)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={manualDisabled || busy}
              onClick={() => {
                setActiveBooking(openPending);
                setSelectedDate(openPending.slotDate);
                setSelectedTime(openPending.slotTime);
                setError("");
                setStep(3);
              }}
              className="rounded-full bg-mocha px-4 py-2 text-xs font-semibold text-champagne hover:bg-mocha-deep disabled:opacity-40"
            >
              {t.book.resumePayment}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => cancelPendingBooking(openPending.id)}
              className="rounded-full border border-line px-4 py-2 text-xs font-semibold text-mocha-deep hover:border-mocha/60 disabled:opacity-40"
            >
              {t.book.cancelPending}
            </button>
          </div>
        </div>
      )}

      {/* step indicator */}
      <div className="mt-6 flex gap-2 text-xs">
        {([t.book.stepSlot, t.book.stepDetails, t.book.stepPay] as const).map((s, i) => (
          <div
            key={s}
            className={`flex-1 rounded-full px-3 py-2 text-center ${
              step === i + 1 ? "bg-mocha font-semibold text-champagne" : "bg-card text-mocha-deep/65"
            }`}
          >
            {i + 1}. {s}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* STEP 1 — slot picker */}
        {step === 1 && (
          <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <p className="mt-8 mb-1 text-sm text-mocha-deep/75">{t.book.stepSlot}</p>
            <p className="mb-3 text-xs text-mocha-deep/65">{t.book.minAdvanceNote}</p>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {days.map((d) => (
                <button
                  key={d.date}
                  onClick={() => {
                    setSelectedDate(d.date);
                    setSelectedTime(null);
                  }}
                  className={`flex min-w-[64px] flex-col items-center rounded-xl border px-3 py-2.5 transition-colors ${
                    selectedDate === d.date
                      ? "border-mocha bg-champagne text-mocha"
                      : "border-line bg-card text-mocha-deep/70 hover:border-mocha/50"
                  }`}
                >
                  <span className="text-[10px] uppercase">{d.weekday}</span>
                  <span className="font-display text-xl">{d.label}</span>
                </button>
              ))}
            </div>

            {selectedDate && (
              <div className="mt-6">
                <p className="mb-3 text-sm text-mocha-deep/60">
                  {formatSlotDate(selectedDate, lang)}
                </p>
                {loadingSlots ? (
                  <p className="text-sm text-mocha-deep/60">Loading slots…</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                    {times.map((tm) => {
                      const st = statusOf(selectedDate, tm);
                      const selected = selectedTime === tm;
                      return (
                        <button
                          key={tm}
                          disabled={st !== "available"}
                          onClick={() => setSelectedTime(tm)}
                          title={t.book[st]}
                          className={`rounded-lg border px-2 py-2.5 text-sm transition-colors ${
                            selected ? SLOT_SELECTED : SLOT_STYLE[st]
                          }`}
                        >
                          {formatTime(tm)}
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-3 text-xs text-mocha-deep/65">
                  <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full border border-line bg-card" /> {t.book.available}</span>
                  <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-champagne" /> {t.book.held}</span>
                  <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-champagne" /> {t.book.booked} / {t.book.blocked}</span>
                  <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-transparent opacity-40" /> {t.book.past}</span>
                </div>
              </div>
            )}

            <button
              disabled={!selectedTime || manualDisabled}
              onClick={() => {
                if (authLoaded && !isSignedIn) {
                  goSignIn();
                  return;
                }
                setStep(2);
              }}
              className="mt-8 w-full rounded-full bg-mocha py-3.5 font-semibold text-champagne transition-colors hover:bg-mocha-deep disabled:opacity-40"
            >
              {t.book.continue}
            </button>
          </motion.div>
        )}

        {/* STEP 2 — details */}
        {step === 2 && (
          <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <div className="mt-8 rounded-2xl border border-line/20 bg-card/60 p-5">
              <p className="text-sm text-mocha-deep/60">{t.book.stepSlot}</p>
              <p className="font-display text-xl text-mocha">
                {selectedDate && formatSlotDate(selectedDate, lang)} · {selectedTime && formatTime(selectedTime)}
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelCls}>{t.book.name}</label>
                <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>{t.book.phone}</label>
                <input className={inputCls} inputMode="numeric" maxLength={10} placeholder={SITE_CONFIG.phonePlaceholder} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })} />
              </div>
              <div>
                <label className={labelCls}>{t.book.dob}</label>
                <input type="date" className={inputCls} value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
              </div>
              <div>
                <label className={labelCls}>{t.book.tob}</label>
                <input type="time" className={inputCls} disabled={form.tobUnknown} value={form.tob} onChange={(e) => setForm({ ...form, tob: e.target.value })} />
                <label className="mt-2 flex items-center gap-2 text-sm text-mocha-deep/70">
                  <input type="checkbox" checked={form.tobUnknown} onChange={(e) => setForm({ ...form, tobUnknown: e.target.checked })} className="accent-mocha" />
                  {t.book.tobUnknown}
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>{t.book.pob}</label>
                <input className={inputCls} value={form.pob} onChange={(e) => setForm({ ...form, pob: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>{t.book.question}</label>
                <textarea
                  className={`${inputCls} min-h-[90px]`}
                  maxLength={300}
                  placeholder={t.book.questionPh}
                  value={form.question}
                  onChange={(e) => setForm({ ...form, question: e.target.value })}
                />
                <p className="mt-1 text-right text-xs text-mocha-deep/60">{form.question.length}/300</p>
              </div>
            </div>

            {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

            <div className="mt-6 flex gap-3">
              <button onClick={() => setStep(1)} disabled={busy} className="rounded-full border border-line/40 px-6 py-3 text-mocha-deep/80 disabled:opacity-40">
                ←
              </button>
              <button
                disabled={!canContinueDetails || busy || manualDisabled}
                onClick={handleContinueFromDetails}
                className="flex-1 rounded-full bg-mocha py-3 font-semibold text-champagne transition-colors hover:bg-mocha-deep disabled:opacity-40"
              >
                {busy ? t.book.creatingHold : t.book.continue}
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3 — manual UPI or Razorpay */}
        {step === 3 && (
          <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            {paymentConfig.paymentMode === "razorpay" ? (
              <>
                <div className="mt-8 rounded-2xl border border-line/20 bg-card/60 p-6">
                  <p className="text-sm text-mocha-deep/60">{t.book.stepPay}</p>
                  <div className="mt-4 space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-mocha-deep/60">{t.book.name}</span><span>{form.name}</span></div>
                    <div className="flex justify-between"><span className="text-mocha-deep/60">{t.book.phone}</span><span>{form.phone}</span></div>
                    <div className="flex justify-between"><span className="text-mocha-deep/60">{t.book.dob}</span><span>{form.dob}</span></div>
                    <div className="flex justify-between border-t border-line/15 pt-3">
                      <span className="text-mocha-deep/60">{t.book.stepSlot}</span>
                      <span className="text-mocha">{selectedDate && formatSlotDate(selectedDate, lang)} · {selectedTime && formatTime(selectedTime)}</span>
                    </div>
                    <div className="flex justify-between text-lg">
                      <span className="text-mocha-deep/60">Total</span>
                      <span className="font-display text-2xl text-mocha">₹9</span>
                    </div>
                  </div>
                </div>

                {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

                <div className="mt-6 flex gap-3">
                  <button onClick={() => setStep(2)} disabled={busy} className="rounded-full border border-line/40 px-6 py-3 text-mocha-deep/80 disabled:opacity-40">
                    ←
                  </button>
                  <button
                    onClick={handleRazorpayPay}
                    disabled={busy}
                    className="flex-1 rounded-full bg-mocha py-3.5 font-semibold text-champagne transition-colors hover:bg-mocha-deep disabled:opacity-60"
                  >
                    {busy ? t.book.processing : t.book.payNow}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="mt-8 rounded-2xl border border-[#DDC48A] bg-[#FFFBF0] p-6">
                  {activeBooking && (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-mocha-deep/65">{t.book.bookingIdLabel}</p>
                        <p className="font-mono text-xl font-bold text-mocha">{activeBooking.publicId}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-mocha-deep/65">{t.book.stepSlot}</p>
                        <p className="text-sm font-medium text-mocha-deep">
                          {formatSlotDate(activeBooking.slotDate, lang)} · {formatTime(activeBooking.slotTime)}
                        </p>
                      </div>
                    </div>
                  )}

                  {manualDisabled ? (
                    <p className="mt-4 text-sm text-red-700">{t.book.upiNotConfigured}</p>
                  ) : (
                    <div className="mt-6 flex flex-col items-center text-center">
                      <p className="font-display text-2xl font-semibold text-[#3B2C1F]">{t.book.scanQr}</p>
                      <p className="mt-1 text-sm text-mocha-deep/75">₹9 INR</p>

                      {qrDataUrl && (
                        <div className="mt-4 rounded-2xl border border-[#DDC48A] bg-white p-3">
                          <img
                            src={qrDataUrl}
                            alt="UPI Payment QR Code"
                            width={220}
                            height={220}
                            className="h-[220px] w-[220px]"
                          />
                        </div>
                      )}

                      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5">
                        <span className="text-xs text-mocha-deep/70">{t.book.upiIdLabel}:</span>
                        <span className="font-mono text-sm font-semibold text-mocha-deep">
                          {paymentConfig.upiId}
                        </span>
                        <button
                          type="button"
                          onClick={copyUpiId}
                          className="rounded-full border border-mocha/40 px-3 py-1 text-xs font-semibold text-mocha hover:bg-champagne/40"
                        >
                          {copiedUpi ? t.book.copied : t.book.copyUpi}
                        </button>
                      </div>

                      {upiUri && (
                        <a
                          href={upiUri}
                          className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#C8792C] px-6 py-3 text-sm font-semibold text-[#FFFBF0] transition-opacity hover:opacity-95 md:hidden"
                        >
                          {t.book.payWithUpiApp}
                        </a>
                      )}
                    </div>
                  )}

                  <div className="mt-6 border-t border-line pt-5">
                    <label className={labelCls} htmlFor="utr-input">
                      {t.book.utrLabel}
                    </label>
                    <input
                      id="utr-input"
                      type="text"
                      inputMode="numeric"
                      maxLength={12}
                      disabled={manualDisabled || busy}
                      placeholder={t.book.utrPlaceholder}
                      value={utr}
                      onChange={(e) => setUtr(normalizeUtr(e.target.value))}
                      className={`${inputCls} font-mono tracking-wider`}
                    />
                    <p className="mt-2 text-xs leading-relaxed text-mocha-deep/70">{t.book.utrHint}</p>
                  </div>
                </div>

                <p className="mt-4 text-xs text-mocha-deep/65">{t.book.holdNote}</p>

                {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

                <div className="mt-6 flex flex-wrap gap-3">
                  {activeBooking && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => cancelPendingBooking(activeBooking.id)}
                      className="rounded-full border border-line px-5 py-3 text-sm text-mocha-deep/80 hover:border-mocha/50 disabled:opacity-40"
                    >
                      {t.book.cancelPending}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSubmitUtr}
                    disabled={manualDisabled || busy || !isValidUtr(utr)}
                    className="flex-1 rounded-full bg-mocha py-3.5 font-semibold text-champagne transition-colors hover:bg-mocha-deep disabled:opacity-40"
                  >
                    {busy ? t.book.submittingUtr : t.book.utrSubmit}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={null}>
      <BookPageInner />
    </Suspense>
  );
}
