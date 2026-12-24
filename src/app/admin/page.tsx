"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import {
  Booking,
  BlockedSlot,
  SlotStatus,
  computeSlotStatus,
  formatSlotDate,
  formatTime,
  istDateStr,
  istNow,
  next14Days,
  slotTimes,
} from "@/lib/bookings";
import { buildCustomerWhatsAppLink } from "@/lib/whatsapp";

const STATUS_COLOR: Record<string, string> = {
  pending: "text-mocha",
  confirmed: "text-mocha",
  completed: "text-emerald-700",
  missed: "text-red-700",
  cancelled: "text-mocha-deep/65",
  expired: "text-mocha-deep/60",
};

export default function AdminPage() {
  const { t, lang } = useI18n();
  const [tab, setTab] = useState<"bookings" | "calendar">("bookings");
  const [view, setView] = useState<"upcoming" | "today" | "all">("upcoming");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blocked, setBlocked] = useState<BlockedSlot[]>([]);
  const days = useMemo(() => next14Days(), []);
  const todayStr = istDateStr(istNow());
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [blockReason, setBlockReason] = useState("");
  const [query, setQuery] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const [bRes, blRes] = await Promise.all([
        fetch("/api/bookings", { cache: "no-store" }),
        fetch("/api/blocked", { cache: "no-store" }),
      ]);
      const bData = await bRes.json();
      const blData = await blRes.json();
      if (!bRes.ok) throw new Error(bData.error || "Failed to load bookings");
      if (!blRes.ok) throw new Error(blData.error || "Failed to load blocked slots");
      setBookings(bData.bookings ?? []);
      setBlocked(blData.blocked ?? []);
      setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to refresh dashboard data");
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refresh();
    const iv = setInterval(refresh, 30000);
    return () => clearInterval(iv);
  }, [refresh]);

  const q = query.trim().toLowerCase();
  const matchesQuery = useCallback(
    (b: Booking) =>
      !q ||
      b.publicId.toLowerCase().includes(q) ||
      b.customerName.toLowerCase().includes(q) ||
      b.phone.includes(q),
    [q]
  );

  const activeStatuses = useMemo(
    () => new Set(["pending", "confirmed", "completed", "missed"]),
    []
  );

  const todayCount = useMemo(
    () => bookings.filter((b) => b.slotDate === todayStr && activeStatuses.has(b.status)).length,
    [bookings, todayStr, activeStatuses]
  );

  const upcomingCount = useMemo(
    () => bookings.filter((b) => b.slotDate >= todayStr && activeStatuses.has(b.status)).length,
    [bookings, todayStr, activeStatuses]
  );

  const visibleBookings = useMemo(() => {
    const filtered = bookings.filter((b) => {
      if (!matchesQuery(b)) return false;
      if (view === "today") return b.slotDate === todayStr && activeStatuses.has(b.status);
      if (view === "upcoming") return b.slotDate >= todayStr && activeStatuses.has(b.status);
      return true;
    });

    if (view === "all") {
      return [...filtered].sort((a, b) =>
        (b.slotDate + b.slotTime).localeCompare(a.slotDate + a.slotTime)
      );
    }
    return [...filtered].sort((a, b) =>
      (a.slotDate + a.slotTime).localeCompare(b.slotDate + b.slotTime)
    );
  }, [bookings, matchesQuery, view, todayStr, activeStatuses]);

  const earnings = bookings.filter((b) => b.status === "confirmed" || b.status === "completed");
  const todayEarnings = earnings.filter((b) => b.slotDate === todayStr).length * 9;
  const windowEarnings = earnings.filter((b) => b.slotDate >= todayStr).length * 9;

  const isDayBlocked = blocked.some((b) => b.slotDate === selectedDate && b.slotTime === "all");

  const toggleBlock = async (date: string, time: string) => {
    const key = `${date}|${time}`;
    setBusyId(key);
    setError("");
    try {
      const exists = blocked.some((b) => b.slotDate === date && b.slotTime === time);
      const res = exists
        ? await fetch(`/api/blocked?slotDate=${date}&slotTime=${encodeURIComponent(time)}`, {
            method: "DELETE",
          })
        : await fetch("/api/blocked", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              slotDate: date,
              slotTime: time,
              reason: blockReason.trim() || "Blocked by astrologer",
            }),
          });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Could not update blocked slot");
      }
      await refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not update blocked slot");
    } finally {
      setBusyId(null);
    }
  };

  const setStatus = async (id: string, status: "completed" | "missed" | "cancelled") => {
    if (status === "cancelled" && !window.confirm(t.admin.confirmCancel)) return;
    setBusyId(id);
    setError("");
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to update booking");
      }
      await refresh();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to update booking");
    } finally {
      setBusyId(null);
    }
  };

  const cellStatus = (date: string, time: string): SlotStatus =>
    computeSlotStatus(
      date,
      time,
      bookings.map((b) => ({
        slotDate: b.slotDate,
        slotTime: b.slotTime,
        status: b.status,
        expiresAt: b.expiresAt,
      })),
      blocked.map((b) => ({ slotDate: b.slotDate, slotTime: b.slotTime }))
    );

  const cellColor: Record<SlotStatus, string> = {
    available: "bg-card text-mocha-deep border-line hover:border-mocha/60",
    held: "bg-champagne/70 text-mocha-deep border-champagne",
    booked: "bg-mocha/15 text-mocha border-mocha/40",
    blocked: "bg-champagne/50 text-mocha-deep/75 border-amber/60 hover:border-mocha",
    past: "bg-transparent text-mocha-deep/45 border-line/20",
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl text-mocha">{t.admin.title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={refresh}
            className="rounded-full border border-line/50 bg-card px-4 py-2 text-xs font-semibold text-mocha-deep hover:border-mocha/60"
          >
            {t.admin.refresh}
          </button>
          <div className="flex gap-6 rounded-2xl border border-line/20 bg-card/60 px-6 py-4">
            <div>
              <p className="text-xs text-mocha-deep/65">
                {t.admin.earnings} · {t.admin.today}
              </p>
              <p className="font-display text-2xl text-mocha">₹{todayEarnings}</p>
            </div>
            <div>
              <p className="text-xs text-mocha-deep/65">{t.admin.earnings} · 14d</p>
              <p className="font-display text-2xl text-mocha">₹{windowEarnings}</p>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* main tabs */}
      <div className="mt-8 flex gap-2">
        {(["bookings", "calendar"] as const).map((tb) => (
          <button
            key={tb}
            onClick={() => setTab(tb)}
            className={`rounded-full px-5 py-2 text-sm ${
              tab === tb
                ? "bg-mocha font-semibold text-champagne"
                : "border border-line/30 text-mocha-deep/70 hover:border-mocha/40"
            }`}
          >
            {tb === "bookings" ? `${t.admin.bookings} (${upcomingCount})` : t.admin.calendar}
          </button>
        ))}
      </div>

      {!loaded ? (
        <p className="mt-10 text-mocha-deep/65">Loading…</p>
      ) : tab === "bookings" ? (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "upcoming", label: `${t.admin.upcoming} (${upcomingCount})` },
                  { id: "today", label: `${t.admin.today} (${todayCount})` },
                  { id: "all", label: `${t.admin.all} (${bookings.length})` },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                    view === item.id
                      ? "border-mocha bg-champagne/60 text-mocha"
                      : "border-line/40 bg-card text-mocha-deep/70 hover:border-mocha/40"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by booking ID, name or phone…"
              className="w-full max-w-sm rounded-xl border border-line/30 bg-card px-4 py-2 text-sm text-mocha-deep placeholder:text-mocha-deep/65 focus:border-amber focus:outline-none"
            />
          </div>

          {visibleBookings.length === 0 && (
            <p className="rounded-2xl border border-line/15 bg-card/60 p-8 text-center text-mocha-deep/65">
              {t.admin.noBookings}
            </p>
          )}

          {visibleBookings.map((b) => (
            <div key={b.id} className="rounded-2xl border border-line/15 bg-card/60 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display text-xl text-mocha">
                    {b.slotDate !== todayStr ? `${formatSlotDate(b.slotDate, lang)} · ` : ""}
                    {formatTime(b.slotTime)} · {b.customerName}
                  </p>
                  <p className="mt-0.5 font-mono text-xs font-semibold tracking-wide text-mocha">
                    {b.publicId}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-3">
                    <a
                      href={`tel:${b.phone}`}
                      className="text-sm text-mocha-deep/80 underline decoration-mocha/40"
                    >
                      {b.phone}
                    </a>
                    <a
                      href={buildCustomerWhatsAppLink(b.phone, b.publicId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-mocha underline decoration-mocha/40 hover:text-mocha"
                    >
                      {t.admin.chatWhatsApp}
                    </a>
                  </div>
                  {b.status === "confirmed" && !b.ownerNotifiedAt && (
                    <span className="mt-2 inline-block rounded-full bg-red-700/15 px-3 py-1 text-xs font-semibold text-red-700">
                      {t.admin.notifyFailed}
                    </span>
                  )}
                  <p className="mt-1 text-xs text-mocha-deep/65">
                    {t.admin.birth}: {b.birthDate}{" "}
                    {b.birthTime !== "Unknown" ? `· ${b.birthTime}` : ""} · {b.birthPlace}
                  </p>
                  {b.question && <p className="mt-1 text-sm text-mocha-deep/60">Q: {b.question}</p>}
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className={`text-sm font-semibold ${STATUS_COLOR[b.status]}`}>
                    {t.myBookings.status[b.status]}
                  </span>
                  <div className="flex flex-wrap justify-end gap-2">
                    {b.status === "confirmed" && (
                      <>
                        <button
                          disabled={busyId === b.id}
                          onClick={() => setStatus(b.id, "completed")}
                          className="rounded-full bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-500/30 disabled:opacity-50"
                        >
                          {t.admin.markCompleted}
                        </button>
                        <button
                          disabled={busyId === b.id}
                          onClick={() => setStatus(b.id, "missed")}
                          className="rounded-full bg-red-700/15 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-700/25 disabled:opacity-50"
                        >
                          {t.admin.markMissed}
                        </button>
                        <button
                          disabled={busyId === b.id}
                          onClick={() => setStatus(b.id, "cancelled")}
                          className="rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-medium text-mocha-deep/80 hover:border-red-400 hover:text-red-700 disabled:opacity-50"
                        >
                          {t.admin.cancelBooking}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6">
          {/* 14-day quick selector showing per-day booking count */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((d) => {
              const count = bookings.filter(
                (b) => b.slotDate === d.date && activeStatuses.has(b.status)
              ).length;
              const dayBlocked = blocked.some(
                (b) => b.slotDate === d.date && b.slotTime === "all"
              );
              return (
                <button
                  key={d.date}
                  type="button"
                  onClick={() => setSelectedDate(d.date)}
                  className={`flex min-w-[70px] flex-col items-center rounded-xl border px-3 py-2 transition-colors ${
                    selectedDate === d.date
                      ? "border-mocha bg-champagne text-mocha"
                      : "border-line bg-card text-mocha-deep/75 hover:border-mocha/50"
                  }`}
                >
                  <span className="text-[10px] uppercase">{d.weekday}</span>
                  <span className="font-display text-xl">{d.label}</span>
                  <span className="mt-0.5 text-[10px] font-medium">
                    {dayBlocked ? "✕" : count > 0 ? `${count} bk` : "—"}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <input
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
              placeholder={t.admin.blockSlot}
              className="rounded-lg border border-line/40 bg-card px-3 py-2 text-sm text-mocha-deep placeholder:text-mocha-deep/65 focus:border-amber focus:outline-none"
            />
            <button
              type="button"
              disabled={busyId === `${selectedDate}|all`}
              onClick={() => toggleBlock(selectedDate, "all")}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                isDayBlocked
                  ? "border-mocha bg-mocha text-champagne hover:bg-mocha-deep"
                  : "border-amber/60 bg-card text-mocha-deep hover:border-mocha"
              }`}
            >
              {isDayBlocked ? t.admin.unblockDay : t.admin.blockDay}
            </button>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] border-separate border-spacing-1 text-xs">
              <thead>
                <tr>
                  <th className="p-2 text-left text-mocha-deep/65"></th>
                  {slotTimes().map((tm) => (
                    <th key={tm} className="p-1 font-normal text-mocha-deep/65">
                      {formatTime(tm)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="whitespace-nowrap p-2 font-medium text-mocha-deep/70">
                    {formatSlotDate(selectedDate, lang)}
                  </td>
                  {slotTimes().map((tm) => {
                    const st = cellStatus(selectedDate, tm);
                    const bk = bookings.find(
                      (b) =>
                        b.slotDate === selectedDate &&
                        b.slotTime === tm &&
                        ["pending", "confirmed", "completed", "missed"].includes(b.status)
                    );
                    const isSlotBusy = busyId === `${selectedDate}|${tm}`;
                    return (
                      <td key={tm}>
                        <button
                          onClick={() =>
                            !isDayBlocked &&
                            (st === "available" || st === "blocked") &&
                            toggleBlock(selectedDate, tm)
                          }
                          disabled={
                            isSlotBusy || isDayBlocked || (st !== "available" && st !== "blocked")
                          }
                          title={bk ? `${bk.customerName} · ${bk.phone}` : t.book[st]}
                          className={`h-9 w-full rounded border ${cellColor[st]} ${
                            !isDayBlocked && (st === "available" || st === "blocked")
                              ? "cursor-pointer"
                              : "cursor-default"
                          }`}
                        >
                          {st === "booked"
                            ? "●"
                            : st === "held"
                              ? "◐"
                              : st === "blocked"
                                ? "✕"
                                : ""}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-mocha-deep/65">
            ● booked · ◐ held · ✕ blocked · blank available · click available or blocked cells to toggle
          </p>
        </div>
      )}
    </main>
  );
}
