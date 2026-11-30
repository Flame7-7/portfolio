import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Download,
  Mail,
  Send,
  X,
} from 'lucide-react';
import { PROFILE_INFO } from '../data/portfolioData';

interface BookCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBooked?: (summary: string) => void;
}

const TOPICS = [
  { id: 'intro', label: 'Intro Chat', duration: '15 min' },
  { id: 'role', label: 'Engineering Role', duration: '30 min' },
  { id: 'freelance', label: 'Project / Freelance', duration: '30 min' },
  { id: 'collab', label: 'Tech Collaboration', duration: '20 min' },
];

const TIME_SLOTS = [
  { id: '11:00', label: '11:00 IST', hour: 11, minute: 0 },
  { id: '14:30', label: '14:30 IST', hour: 14, minute: 30 },
  { id: '17:30', label: '17:30 IST', hour: 17, minute: 30 },
  { id: '20:00', label: '20:00 IST', hour: 20, minute: 0 },
  { id: '21:30', label: '21:30 IST', hour: 21, minute: 30 },
];

interface DayOption {
  iso: string;
  dayName: string;
  dateLabel: string;
  year: number;
  month: number;
  day: number;
}

function getUpcomingDays(): DayOption[] {
  const days: DayOption[] = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() + 1);

  while (days.length < 5) {
    const dow = cursor.getDay();
    if (dow !== 0) {
      days.push({
        iso: cursor.toISOString().slice(0, 10),
        dayName: cursor.toLocaleDateString('en-US', { weekday: 'short' }),
        dateLabel: cursor.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        }),
        year: cursor.getFullYear(),
        month: cursor.getMonth() + 1,
        day: cursor.getDate(),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export const BookCallModal: React.FC<BookCallModalProps> = ({
  isOpen,
  onClose,
  onBooked,
}) => {
  const upcomingDays = useMemo(() => getUpcomingDays(), []);

  const [selectedTopic, setSelectedTopic] = useState(TOPICS[1].id);
  const [selectedDayIso, setSelectedDayIso] = useState(
    () => upcomingDays[0]?.iso || ''
  );
  const [selectedSlotId, setSelectedSlotId] = useState(TIME_SLOTS[2].id);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeTopic =
    TOPICS.find((t) => t.id === selectedTopic) ?? TOPICS[0];
  const activeDay =
    upcomingDays.find((d) => d.iso === selectedDayIso) ?? upcomingDays[0];
  const activeSlot =
    TIME_SLOTS.find((s) => s.id === selectedSlotId) ?? TIME_SLOTS[0];

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setIsConfirmed(true);
    onBooked?.(
      `Call scheduled for ${activeDay.dateLabel} at ${activeSlot.label}`
    );
  };

  const handleDownloadIcs = () => {
    const durationMin = parseInt(activeTopic.duration, 10) || 30;
    // Convert IST (UTC+05:30) to UTC for clean universal .ics
    const utcDate = new Date(
      Date.UTC(
        activeDay.year,
        activeDay.month - 1,
        activeDay.day,
        activeSlot.hour,
        activeSlot.minute
      ) -
        330 * 60 * 1000
    );
    const utcEnd = new Date(utcDate.getTime() + durationMin * 60 * 1000);

    const fmtUtc = (d: Date) =>
      `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(
        d.getUTCDate()
      )}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}00Z`;

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Ayush Kashyap//Portfolio Call//EN',
      'BEGIN:VEVENT',
      `UID:call-${Date.now()}@ayushkashyap.dev`,
      `DTSTAMP:${fmtUtc(new Date())}`,
      `DTSTART:${fmtUtc(utcDate)}`,
      `DTEND:${fmtUtc(utcEnd)}`,
      `SUMMARY:${activeTopic.label} — Ayush Kashyap & ${name.trim()}`,
      `DESCRIPTION:Topic: ${activeTopic.label}\\nGuest: ${name.trim()} (${email.trim()})\\nNotes: ${notes.trim() || 'N/A'}`,
      `ORGANIZER;CN=Ayush Kashyap:mailto:${PROFILE_INFO.email}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ayush-call-${activeDay.iso}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const mailtoHref = `mailto:${PROFILE_INFO.email}?subject=${encodeURIComponent(
    `[Call Request] ${activeTopic.label} — ${activeDay.dateLabel} at ${activeSlot.label}`
  )}&body=${encodeURIComponent(
    `Hi Ayush,\n\nI'd like to book a ${activeTopic.duration} ${activeTopic.label} call.\n\nPreferred Slot: ${activeDay.dayName}, ${activeDay.dateLabel} at ${activeSlot.label}\nName: ${name.trim()}\nEmail: ${email.trim()}\n\nNotes:\n${notes.trim() || 'Looking forward to connecting!'}`
  )}`;

  const handleResetAndClose = () => {
    setIsConfirmed(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Book a Call"
      onClick={handleResetAndClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-[#2A2A2F] border border-[#3A3A42] shadow-[0_24px_80px_rgba(0,0,0,0.65)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#3A3A42] bg-[#222226]/70">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[var(--accent)]" />
            <h2 className="text-[14px] font-medium text-[#F4F4F6]">
              Book a Call
            </h2>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close booking dialog"
            className="w-7 h-7 rounded-lg hover:bg-[#3A3A42] text-[#8C8C96] hover:text-[#F4F4F6] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isConfirmed ? (
          <div className="p-5 space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-lg bg-[#222226] border border-[#3A3A42]">
              <span className="w-6 h-6 rounded-full bg-[rgba(var(--accent-rgb),0.16)] text-[var(--accent)] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-3.5 h-3.5" />
              </span>
              <div className="space-y-1">
                <div className="text-[14px] font-medium text-[#F4F4F6]">
                  Slot reserved locally
                </div>
                <p className="font-mono text-[12px] text-[#B4B4BE]">
                  {activeTopic.label} ({activeTopic.duration}) ·{' '}
                  {activeDay.dayName}, {activeDay.dateLabel} · {activeSlot.label}
                </p>
              </div>
            </div>

            <p className="text-[13px] leading-relaxed text-[#B4B4BE]">
              Send the email confirmation so it hits my inbox directly, or save the calendar invite below.
            </p>

            <div className="flex flex-col gap-2">
              <a
                href={mailtoHref}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#F4F4F6] hover:bg-white text-[#1A1A1E] text-[13px] font-medium transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Send Invite via Email</span>
              </a>

              <button
                type="button"
                onClick={handleDownloadIcs}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#222226] hover:bg-[#323238] border border-[#3A3A42] text-[#F4F4F6] text-[13px] font-medium transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Download .ics Calendar File</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsConfirmed(false)}
              className="w-full text-center font-mono text-[11.5px] text-[#8C8C96] hover:text-[#F4F4F6] transition-colors cursor-pointer pt-1"
            >
              Change time or details
            </button>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="p-5 space-y-4">
            {/* Topic */}
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#8C8C96] mb-2">
                Topic
              </label>
              <div className="grid grid-cols-2 gap-2">
                {TOPICS.map((topic) => {
                  const active = selectedTopic === topic.id;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => setSelectedTopic(topic.id)}
                      className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#323238] border-[var(--accent)] text-[#F4F4F6]'
                          : 'bg-[#222226] border-[#3A3A42] text-[#B4B4BE] hover:border-[#4C4C56]'
                      }`}
                    >
                      <div className="text-[12.5px] font-medium truncate">
                        {topic.label}
                      </div>
                      <div className="font-mono text-[10.5px] text-[#8C8C96]">
                        {topic.duration}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Day */}
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-[#8C8C96] mb-2">
                Date
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {upcomingDays.map((day) => {
                  const active = selectedDayIso === day.iso;
                  return (
                    <button
                      key={day.iso}
                      type="button"
                      onClick={() => setSelectedDayIso(day.iso)}
                      className={`py-2 px-1 rounded-lg border text-center transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#323238] border-[var(--accent)] text-[#F4F4F6]'
                          : 'bg-[#222226] border-[#3A3A42] text-[#B4B4BE] hover:border-[#4C4C56]'
                      }`}
                    >
                      <div className="font-mono text-[10px] text-[#8C8C96]">
                        {day.dayName}
                      </div>
                      <div className="text-[11.5px] font-medium mt-0.5 tabular-nums">
                        {day.dateLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slot */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-mono text-[11px] uppercase tracking-wider text-[#8C8C96]">
                  Time (IST)
                </label>
                <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#8C8C96]">
                  <Clock className="w-3 h-3" />
                  Asia/Kolkata
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {TIME_SLOTS.map((slot) => {
                  const active = selectedSlotId === slot.id;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlotId(slot.id)}
                      className={`px-2.5 py-1.5 rounded-md border font-mono text-[11.5px] transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'bg-[#323238] border-[var(--accent)] text-[#F4F4F6]'
                          : 'bg-[#222226] border-[#3A3A42] text-[#B4B4BE] hover:border-[#4C4C56]'
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full px-3 py-2 rounded-lg bg-[#222226] border border-[#3A3A42] focus:border-[var(--accent)] text-[13px] text-[#F4F4F6] placeholder:text-[#8C8C96] focus:outline-none"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full px-3 py-2 rounded-lg bg-[#222226] border border-[#3A3A42] focus:border-[var(--accent)] text-[13px] text-[#F4F4F6] placeholder:text-[#8C8C96] focus:outline-none"
              />
            </div>

            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What would you like to discuss? (optional)"
              className="w-full px-3 py-2 rounded-lg bg-[#222226] border border-[#3A3A42] focus:border-[var(--accent)] text-[13px] text-[#F4F4F6] placeholder:text-[#8C8C96] focus:outline-none resize-none"
            />

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#F4F4F6] hover:bg-white text-[#1A1A1E] text-[13px] font-medium transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Confirm Time Slot</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
