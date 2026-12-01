import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  Mail,
  Send,
  X,
} from 'lucide-react';
import { BOOKING_TIME_ZONE, PROFILE_INFO } from '../data/portfolioData';

interface BookCallModalProps {
  onClose: () => void;
}

const TOPICS = [
  { id: 'intro', label: 'Intro Chat', duration: '15 min' },
  { id: 'role', label: 'Engineering Role', duration: '30 min' },
  { id: 'freelance', label: 'Project / Freelance', duration: '30 min' },
  { id: 'collab', label: 'Tech Collaboration', duration: '20 min' },
];

const TIME_SLOTS = [
  { hour: 11, minute: 0 },
  { hour: 14, minute: 30 },
  { hour: 17, minute: 30 },
  { hour: 20, minute: 0 },
  { hour: 21, minute: 30 },
].map((slot) => {
  const id = `${pad2(slot.hour)}:${pad2(slot.minute)}`;
  return { ...slot, id, label: `${id} ${BOOKING_TIME_ZONE.label}` };
});

interface DayOption {
  iso: string;
  dayName: string;
  dateLabel: string;
  year: number;
  month: number;
  day: number;
}

const BOOKING_OFFSET_MS = BOOKING_TIME_ZONE.utcOffsetMinutes * 60_000;

function getUpcomingDays(): DayOption[] {
  const days: DayOption[] = [];
  const cursor = new Date(Date.now() + BOOKING_OFFSET_MS);
  cursor.setUTCHours(0, 0, 0, 0);
  cursor.setUTCDate(cursor.getUTCDate() + 1);

  while (days.length < 5) {
    if (cursor.getUTCDay() !== 0) {
      days.push({
        iso: cursor.toISOString().slice(0, 10),
        dayName: cursor.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }),
        dateLabel: cursor.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
        year: cursor.getUTCFullYear(),
        month: cursor.getUTCMonth() + 1,
        day: cursor.getUTCDate(),
      });
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function escapeCalendarText(value: string) {
  return value.replaceAll('\\', '\\\\').replace(/\r?\n/g, '\\n').replaceAll(',', '\\,').replaceAll(';', '\\;');
}

export const BookCallModal: React.FC<BookCallModalProps> = ({ onClose }) => {
  const [upcomingDays] = useState(getUpcomingDays);

  const [selectedTopic, setSelectedTopic] = useState(TOPICS[1].id);
  const [selectedDayIso, setSelectedDayIso] = useState(
    () => upcomingDays[0]?.iso || ''
  );
  const [selectedSlotId, setSelectedSlotId] = useState(TIME_SLOTS[2].id);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [isPrepared, setIsPrepared] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const activeTopic =
    TOPICS.find((t) => t.id === selectedTopic) ?? TOPICS[0];
  const activeDay =
    upcomingDays.find((d) => d.iso === selectedDayIso) ?? upcomingDays[0];
  const activeSlot =
    TIME_SLOTS.find((s) => s.id === selectedSlotId) ?? TIME_SLOTS[0];

  const prepareRequest = (event: React.FormEvent) => {
    event.preventDefault();
    setCopyStatus('');
    setIsPrepared(true);
  };

  const handleDownloadIcs = () => {
    const durationMin = parseInt(activeTopic.duration, 10) || 30;
    const utcDate = new Date(
      Date.UTC(
        activeDay.year,
        activeDay.month - 1,
        activeDay.day,
        activeSlot.hour,
        activeSlot.minute
      ) -
        BOOKING_OFFSET_MS
    );
    const utcEnd = new Date(utcDate.getTime() + durationMin * 60 * 1000);

    const fmtUtc = (d: Date) =>
      `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(
        d.getUTCDate()
      )}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}00Z`;

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Developer Portfolio//Call Request//EN',
      'BEGIN:VEVENT',
      `UID:call-${Date.now()}@${PROFILE_INFO.email.split('@')[1]}`,
      `DTSTAMP:${fmtUtc(new Date())}`,
      `DTSTART:${fmtUtc(utcDate)}`,
      `DTEND:${fmtUtc(utcEnd)}`,
      `SUMMARY:${escapeCalendarText('Proposed call: ' + activeTopic.label + ' with ' + PROFILE_INFO.name)}`,
      `DESCRIPTION:${escapeCalendarText(requestBody)}`,
      'STATUS:TENTATIVE',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n') + '\r\n';

    const blob = new Blob([icsContent], {
      type: 'text/calendar;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `call-request-${activeDay.iso}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const subject = `[Call request] ${activeTopic.label} — ${activeDay.iso} at ${activeSlot.label}`;
  const requestBody = [
    `Hi ${PROFILE_INFO.name},`,
    `I’d like to request a ${activeTopic.duration} ${activeTopic.label} call.`,
    `Preferred time: ${activeDay.dayName}, ${activeDay.iso} at ${activeSlot.label} (${BOOKING_TIME_ZONE.name})`,
    `Name: ${name.trim()}\nReply to: ${email.trim()}`,
    notes.trim() && `Notes:\n${notes.trim()}`,
  ].filter(Boolean).join('\n\n');
  const mailtoHref = `mailto:${PROFILE_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(requestBody)}`;
  const copyText = `To: ${PROFILE_INFO.email}\nSubject: ${subject}\n\n${requestBody}`;

  const copyRequest = async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      setCopyStatus('Email request copied.');
    } catch {
      setCopyStatus('Select and copy the request text below.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Book a Call"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl bg-[#2A2A2F] border border-[#3A3A42] shadow-[0_24px_80px_rgba(0,0,0,0.65)] max-h-[90dvh] overflow-y-auto"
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
            onClick={onClose}
            aria-label="Close booking dialog"
            className="w-7 h-7 rounded-lg hover:bg-[#3A3A42] text-[#8C8C96] hover:text-[#F4F4F6] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isPrepared ? (
          <div className="p-5 space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-lg bg-[#222226] border border-[#3A3A42]">
              <span className="w-6 h-6 rounded-full bg-[rgba(var(--accent-rgb),0.16)] text-[var(--accent)] flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-3.5 h-3.5" />
              </span>
              <div className="space-y-1">
                <div className="text-[14px] font-medium text-[#F4F4F6]">
                  Call request ready
                </div>
                <p className="font-mono text-[12px] text-[#B4B4BE]">
                  {activeTopic.label} ({activeTopic.duration}) ·{' '}
                  {activeDay.dayName}, {activeDay.dateLabel} · {activeSlot.label}
                </p>
              </div>
            </div>

            <p className="text-[13px] leading-relaxed text-[#B4B4BE]">
              Open the draft in your email app and send it. The proposed time is confirmed by reply.
            </p>

            <div className="flex flex-col gap-2">
              <a
                href={mailtoHref}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#F4F4F6] hover:bg-white text-[#1A1A1E] text-[13px] font-medium transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Open email draft</span>
              </a>

              <button
                type="button"
                onClick={copyRequest}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#222226] hover:bg-[#323238] border border-[#3A3A42] text-[13px] font-medium transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy email request
              </button>
              {copyStatus && <p role="status" className="text-[12px] text-[#B4B4BE]">{copyStatus}</p>}
              <details open={copyStatus.startsWith("Select") || undefined} className="text-[12px] text-[#B4B4BE]">
                <summary className="cursor-pointer">View request text</summary>
                <textarea
                  readOnly
                  aria-label="Email request text"
                  value={copyText}
                  rows={5}
                  className="mt-2 w-full rounded-md bg-[#222226] border border-[#3A3A42] p-2 text-[#F4F4F6]"
                />
              </details>

              <button
                type="button"
                onClick={handleDownloadIcs}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#222226] hover:bg-[#323238] border border-[#3A3A42] text-[#F4F4F6] text-[13px] font-medium transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Save proposed time (.ics)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsPrepared(false)}
              className="w-full text-center font-mono text-[11.5px] text-[#8C8C96] hover:text-[#F4F4F6] transition-colors cursor-pointer pt-1"
            >
              Change time or details
            </button>
          </div>
        ) : (
          <form onSubmit={prepareRequest} className="p-5 space-y-4">
            <p className="text-[13px] text-[#B4B4BE]">Choose a preferred time and prepare a request to send by email.</p>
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
                  Time ({BOOKING_TIME_ZONE.label})
                </label>
                <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[#8C8C96]">
                  <Clock className="w-3 h-3" />
                  {BOOKING_TIME_ZONE.name}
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
                aria-label="Your name"
                pattern={String.raw`.*\S.*`}
                placeholder="Your name"
                className="w-full px-3 py-2 rounded-lg bg-[#222226] border border-[#3A3A42] focus:border-[var(--accent)] text-[13px] text-[#F4F4F6] placeholder:text-[#8C8C96] focus:outline-none"
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Your email"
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
              <span>Prepare email request</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
