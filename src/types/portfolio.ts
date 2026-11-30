export type AccentTheme = 'emerald' | 'cobalt' | 'amber' | 'rose' | 'mono';

export type TechCategory = 'all' | 'languages' | 'systems' | 'frontend';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  stack: string[];
  role: string;
  githubUrl: string;
  liveUrl?: string;
  metrics: ProjectMetric[];
  architecture: string[];
  challenges: string[];
  highlights: string;
}

export interface TechStackItem {
  id: string;
  name: string;
  category: Exclude<TechCategory, 'all'>;
  categoryLabel: string;
  detail: string;
}

export interface MilestoneItem {
  id: string;
  period: string;
  title: string;
  organization: string;
  location: string;
  description: string;
  tags: string[];
}

export interface GuestbookStroke {
  d: string;
  color: string;
  width: number;
}

export interface GuestbookEntry {
  id: string;
  name: string;
  message: string;
  quoteColor: string;
  strokes: GuestbookStroke[];
  viewBoxWidth: number;
  viewBoxHeight: number;
  createdAt: string;
}

export interface EssaySection {
  heading: string;
  body: string;
  code?: string;
}

export interface EssayItem {
  id: string;
  title: string;
  date: string;
  readTime: string;
  topic: string;
  excerpt: string;
  sections: EssaySection[];
}
