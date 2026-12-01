import { Frown, Meh, Smile, Sparkles } from 'lucide-react';
import type { SleepQuality } from '../types';
import { qualityLabels } from '../utils/date';

const icons = {
  poor: Frown,
  okay: Meh,
  good: Smile,
  great: Sparkles,
};

interface QualityIndicatorProps {
  quality: SleepQuality;
  showLabel?: boolean;
  size?: number;
  className?: string;
}

export function QualityIndicator({ quality, showLabel = false, size = 16, className = '' }: QualityIndicatorProps) {
  const Icon = icons[quality];
  return (
    <span
      className={`quality-indicator quality-indicator-${quality} ${showLabel ? 'with-label' : ''} ${className}`}
      title={`Самочувствие: ${qualityLabels[quality]}`}
      aria-label={qualityLabels[quality]}
    >
      <Icon size={size} strokeWidth={quality === 'great' ? 2.1 : 1.9} />
      {showLabel && <span>{qualityLabels[quality]}</span>}
    </span>
  );
}
