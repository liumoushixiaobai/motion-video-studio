import React from 'react';
import { useSceneClock, useStyleTokens } from '@core/clock';
import { clamp, easeOutExpo, formatNumeric, lerp } from './math';

export interface CounterNumProps {
  from?: number;
  to: number;
  at?: number;
  dur?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  separator?: string;
  easing?: 'expo' | 'linear';
  className?: string;
  style?: React.CSSProperties;
  uiId?: string;
}

/**
 * Deterministic rolling numeric counter inspired by `animate-ui` CountingNumber.
 * Renders crisp tabular-nums text purely from `localT`.
 */
export const CounterNum: React.FC<CounterNumProps> = ({
  from = 0,
  to,
  at = 0.08,
  dur = 0.9,
  decimals = 0,
  prefix = '',
  suffix = '',
  separator = ',',
  easing = 'expo',
  className,
  style,
  uiId,
}) => {
  const { localT } = useSceneClock();
  const tokens = useStyleTokens();

  const raw = dur <= 0 ? (localT >= at ? 1 : 0) : clamp((localT - at) / dur, 0, 1);
  const eased = easing === 'linear' ? raw : easeOutExpo(raw);
  const current = lerp(from, to, eased);
  const display = formatNumeric(current, decimals, separator);

  return (
    <span
      data-ui-id={uiId}
      className={className}
      style={{
        fontVariantNumeric: 'tabular-nums',
        fontFamily: tokens.fontMono,
        ...style,
      }}
    >
      {prefix}
      {display}
      {suffix}
    </span>
  );
};
