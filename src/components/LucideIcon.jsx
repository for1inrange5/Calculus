import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChartArea,
  ChartLine,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleDot,
  Cog,
  Compass,
  ExternalLink,
  FlaskConical,
  Gauge,
  Info,
  Layers,
  Lightbulb,
  ListChecks,
  Rocket,
  RotateCcw,
  SlidersHorizontal,
  Target,
  TriangleAlert,
  Wrench,
  XCircle,
} from 'lucide-react';

const ICONS = {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChartArea,
  ChartLine,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleDot,
  Cog,
  Compass,
  ExternalLink,
  FlaskConical,
  Gauge,
  Info,
  Layers,
  Lightbulb,
  ListChecks,
  Rocket,
  RotateCcw,
  SlidersHorizontal,
  Target,
  TriangleAlert,
  Wrench,
  XCircle,
};

/**
 * Pembungkus ikon Lucide dengan peta nama eksplisit (membantu tree-shaking).
 * @param {{ name: string, size?: number, strokeWidth?: number, className?: string } & Record<string, any>} props
 */
export default function LucideIcon({ name, size = 18, strokeWidth = 1.8, className = '', ...rest }) {
  const Icon = ICONS[name] || Circle;
  const hasLabel = Boolean(rest['aria-label']);
  return (
    <Icon
      size={size}
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden={hasLabel ? undefined : true}
      focusable="false"
      {...rest}
    />
  );
}
