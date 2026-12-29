import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Lock,
  PauseCircle,
  ShieldCheck,
  Award,
  FileEdit,
} from 'lucide-react';

export type BadgeTone = 'navy' | 'teal' | 'amber' | 'success' | 'error' | 'neutral';

export type BadgeIconKind =
  | 'check'
  | 'clock'
  | 'alert'
  | 'lock'
  | 'eye'
  | 'shield'
  | 'award'
  | 'edit'
  | 'pause'
  | 'none';

interface StatusBadgeProps {
  tone?: BadgeTone;
  icon?: BadgeIconKind;
  label: string;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  navy: 'bg-[#EBF1F8] text-[#173B70] border-[#C9D8EC]',
  teal: 'bg-[#E6F4F5] text-[#06636D] border-[#B6DFE3]',
  // High WCAG contrast: dark ink #734A00 on soft amber background
  amber: 'bg-[#FEF6E1] text-[#734A00] border-[#F0D38C]',
  success: 'bg-[#E7F4ED] text-[#115E38] border-[#B9DFCA]',
  error: 'bg-[#FDECEB] text-[#9A1D13] border-[#F3C5C1]',
  neutral: 'bg-[#F1F4F8] text-[#475870] border-[#DFE5EE]',
};

const IconMap: Record<Exclude<BadgeIconKind, 'none'>, React.FC<{ className?: string }>> = {
  check: CheckCircle2,
  clock: Clock,
  alert: AlertCircle,
  lock: Lock,
  eye: Eye,
  shield: ShieldCheck,
  award: Award,
  edit: FileEdit,
  pause: PauseCircle,
};

/**
 * Accessible status indicator — always pairs icon + clear label + color
 * so status is never communicated by color alone.
 */
export const StatusBadge: React.FC<StatusBadgeProps> = ({
  tone = 'neutral',
  icon = 'none',
  label,
  className = '',
}) => {
  const Icon = icon !== 'none' ? IconMap[icon] : null;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-semibold leading-5 whitespace-nowrap ${toneClasses[tone]} ${className}`}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
};
