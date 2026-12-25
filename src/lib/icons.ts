/** One place that maps content concepts to icons, so map, list and drawer stay consistent. */
import {
  GraduationCap,
  ClipboardCheck,
  FileText,
  Briefcase,
  TrendingUp,
  Signpost,
  School,
  Hourglass,
  Ruler,
  Users,
  BadgePercent,
  Landmark,
  Route,
  BriefcaseBusiness,
  Building2,
  CirclePlay,
  Newspaper,
  PenLine,
  BookOpen,
  FileText as FileTextIcon,
  Wrench,
  Smartphone,
  Cpu,
  Stethoscope,
  DraftingCompass,
  Scale,
  Calculator,
  Train,
  Banknote,
  Shield,
  Presentation,
  type LucideIcon,
} from 'lucide-react';
import type { GraphNode, RoadmapGraph, ResourceType, CategoryId } from './schema.ts';

export const RESOURCE_ICON: Record<ResourceType, LucideIcon> = {
  official: Landmark,
  video: CirclePlay,
  article: Newspaper,
  blog: PenLine,
  course: GraduationCap,
  book: BookOpen,
  pdf: FileTextIcon,
  tool: Wrench,
  app: Smartphone,
};

export const TYPE_ICON: Record<GraphNode['type'], LucideIcon> = {
  start: GraduationCap,
  eligibility: ClipboardCheck,
  stage: FileText,
  post: Briefcase,
  promotion: TrendingUp,
  info: Signpost,
};

/** Tailwind classes for the small icon tile on each node. */
export const TYPE_TINT: Record<GraphNode['type'], string> = {
  start: 'bg-orange-50 text-orange-600',
  eligibility: 'bg-sky-50 text-sky-600',
  stage: 'bg-zinc-100 text-zinc-700',
  post: 'bg-emerald-50 text-emerald-600',
  promotion: 'bg-violet-50 text-violet-600',
  info: 'bg-zinc-100 text-zinc-500',
};

export const BADGE_ICON: Record<GraphNode['badges'][number], LucideIcon> = {
  '12th-pass': School,
  'graduate-only': GraduationCap,
  'age-capped': Hourglass,
  'physical-standards': Ruler,
  'women-specific': Users,
  'category-relaxation': BadgePercent,
};

export const KIND_ICON: Record<RoadmapGraph['kind'], LucideIcon> = {
  exam: Landmark,
  stream: Route,
  'job-role': BriefcaseBusiness,
  sector: Building2,
};

export const CATEGORY_ICON: Record<CategoryId, LucideIcon> = {
  'after-12th': School,
  engineering: Cpu,
  medical: Stethoscope,
  'architecture-design': DraftingCompass,
  law: Scale,
  'commerce-management': Calculator,
  'government-jobs': Train,
  banking: Banknote,
  'civil-services': Landmark,
  'defence-police': Shield,
  teaching: Presentation,
};
