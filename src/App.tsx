import React, { useCallback, useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroCard } from './components/HeroCard';
import { NowPlayingCard } from './components/NowPlayingCard';
import { ProjectsGrid } from './components/ProjectsGrid';
import { ContributionHeatmap } from './components/ContributionHeatmap';
import { LabSection } from './components/LabSection';
import { SkillsSection } from './components/SkillsSection';
import { WritingSection } from './components/WritingSection';
import { GuestbookSection } from './components/GuestbookSection';
import { FooterCtaCard } from './components/FooterCtaCard';
import { ProjectDrawer } from './components/ProjectDrawer';
import { CommandPalette } from './components/CommandPalette';
import { RoamingCat } from './components/RoamingCat';
import { FriendlyCat } from './components/FriendlyCat';
import { MeteorBackground } from './components/MeteorBackground';
import { CursorSpotlight } from './components/CursorSpotlight';
import { BookCallModal } from './components/BookCallModal';
import { ReadingProgressBar } from './components/ReadingProgressBar';
import {
  ESSAYS,
  GOOGLE_CALENDAR_BOOKING_URL,
  PROFILE_INFO,
  PROJECTS,
} from './data/portfolioData';
import {
  AccentTheme,
  EssayItem,
  GuestbookEntry,
  ProjectItem,
} from './types/portfolio';

const GUESTBOOK_STORAGE_KEY = 'ayush_hand_guestbook_v1';

export default function App() {
  const [activeSection, setActiveSection] = useState<string>('work');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [selectedEssay, setSelectedEssay] = useState<EssayItem | null>(null);
  const [isPaletteOpen, setIsPaletteOpen] = useState<boolean>(false);
  const [accentTheme, setAccentTheme] = useState<AccentTheme>('emerald');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [catSpawnSignal, setCatSpawnSignal] = useState<number>(0);
  const [isBookCallOpen, setIsBookCallOpen] = useState<boolean>(false);

  const [guestbookEntries, setGuestbookEntries] = useState<GuestbookEntry[]>(
    () => {
      try {
        const raw = localStorage.getItem(GUESTBOOK_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) {
          return parsed.filter((entry) => typeof entry?.id === 'string' && !entry.id.startsWith('gb-seed-'));
        }
      } catch {
        // Storage can be blocked or contain invalid data.
      }
      return [];
    }
  );

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accentTheme);
  }, [accentTheme]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
        return;
      }

      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        const isTyping =
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          Boolean(target?.isContentEditable);

        if (!isTyping) {
          e.preventDefault();
          setIsPaletteOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    const sectionIds = ['work', 'activity', 'lab', 'writing', 'guestbook', 'contact'];
    const handleScroll = () => {
      const offset = window.scrollY + 220;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (offset >= top && offset < top + height) {
            setActiveSection(id);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleBookCall = useCallback(() => {
    if (GOOGLE_CALENDAR_BOOKING_URL) {
      window.open(GOOGLE_CALENDAR_BOOKING_URL, '_blank', 'noopener,noreferrer');
      return;
    }
    setIsBookCallOpen(true);
  }, []);

  const handleCopyEmail = useCallback(() => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(PROFILE_INFO.email).catch(() => {});
    }
    showToast(`Copied ${PROFILE_INFO.email}`);
  }, [showToast]);

  const handleChangeAccent = useCallback(
    (theme: AccentTheme) => {
      setAccentTheme(theme);
      showToast(`Accent switched to ${theme}`);
    },
    [showToast]
  );

  const handleSelectProjectById = useCallback((projectId: string) => {
    const found = PROJECTS.find((p) => p.id === projectId);
    if (found) setSelectedProject(found);
  }, []);

  const handleSelectEssayById = useCallback((essayId: string) => {
    const found = ESSAYS.find((e) => e.id === essayId);
    if (found) setSelectedEssay(found);
  }, []);

  const handleAddGuestbookEntry = useCallback(
    (newEntry: GuestbookEntry) => {
      setGuestbookEntries((prev) => {
        const updated = [newEntry, ...prev];
        try {
          localStorage.setItem(GUESTBOOK_STORAGE_KEY, JSON.stringify(updated));
        } catch {
          // ignore storage quota issues
        }
        return updated;
      });
      showToast('Signature pinned to guestbook');
    },
    [showToast]
  );

  return (
    <div
      id="top"
      className="relative min-h-screen bg-[var(--bg-canvas)] text-[#F4F4F6] selection:bg-[var(--accent)] selection:text-[#18181B]"
    >
      <ReadingProgressBar activeEssayId={selectedEssay?.id ?? null} />
      <CursorSpotlight />
      <MeteorBackground />

      <div className="relative z-10">
        <Navbar
          activeSection={activeSection}
          onNavigate={scrollToSection}
          onOpenCommandPalette={() => setIsPaletteOpen(true)}
        />


        <main className="max-w-[1040px] mx-auto px-5 sm:px-8 pt-10 sm:pt-16 pb-20 space-y-14 sm:space-y-18">
          <div className="space-y-8 sm:space-y-10">
            <HeroCard
            onCopyEmail={handleCopyEmail}
            onContactClick={() => scrollToSection('contact')}
            onBookCall={handleBookCall}
          />

            <NowPlayingCard />
          </div>

        <ProjectsGrid onSelectProject={setSelectedProject} />

        <ContributionHeatmap />

        <LabSection />

        <SkillsSection />

        <WritingSection
          selectedEssay={selectedEssay}
          onSelectEssay={setSelectedEssay}
        />

        <GuestbookSection
          entries={guestbookEntries}
          onAddEntry={handleAddGuestbookEntry}
        />

        <FooterCtaCard
          onCopyEmail={handleCopyEmail}
          onBookCall={handleBookCall}
        />
      </main>
      </div>

      <ProjectDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      {isBookCallOpen && <BookCallModal onClose={() => setIsBookCallOpen(false)} />}

      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        onNavigate={scrollToSection}
        onCopyEmail={handleCopyEmail}
        onBookCall={handleBookCall}
        accentTheme={accentTheme}
        onChangeAccent={handleChangeAccent}
        onSelectProjectById={handleSelectProjectById}
        onSelectEssayById={handleSelectEssayById}
        onSpawnCat={() => {
          setCatSpawnSignal((c) => c + 1);
          showToast('Cat hopped to a new spot');
        }}
      />

      <RoamingCat spawnSignal={catSpawnSignal} />
      <FriendlyCat />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#2A2A2F] border border-[#3A3A42] shadow-2xl text-[12.5px] font-mono text-[#F4F4F6]"
        >
          <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
