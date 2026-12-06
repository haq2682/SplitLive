import type { ReactNode } from 'react';
import { ActivityIndicator, type PressableProps } from 'react-native';

import { PressScale } from '@/components/PressScale';
import { Text, type TextTone } from '@/components/Text';
import { cx, overrides, sets } from '@/lib/cx';
import { useColors } from '@/theme/colors';

const kinds = {
  primary: { box: 'bg-ink', tone: 'onPrimary' },
  secondary: { box: 'bg-sel', tone: 'ink' },
  destructive: { box: 'bg-neg-soft', tone: 'neg' },
} as const;

type Props = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  kind?: keyof typeof kinds;
  size?: 'md' | 'sm';
  icon?: ReactNode;
  loading?: boolean;
  // Layout classes (margins, flex, width). Use boxClassName for padding or height on the capsule itself
  className?: string;
  boxClassName?: string;
};

// Capsule button with press feedback; loading keeps it disabled with a small spinner
export function Button({
  label,
  kind = 'primary',
  size = 'md',
  icon,
  loading = false,
  disabled,
  className,
  boxClassName,
  ...props
}: Props) {
  const colors = useColors();
  const k = kinds[kind];
  const isDisabled = disabled || loading;

  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!isDisabled, busy: loading }}
      disabled={isDisabled}
      className={cx(size === 'md' ? 'w-full' : !overrides(className, sets.alignSelf) && 'self-start', className)}
      boxClassName={cx(
        'flex-row items-center justify-center rounded-full',
        size === 'md' ? 'min-h-[50px] gap-2 px-5' : 'min-h-9 gap-1.5 px-3',
        k.box,
        isDisabled && 'opacity-45',
        boxClassName,
      )}
      {...props}
    >
      {loading ? (
        <ActivityIndicator size="small" color={kind === 'primary' ? colors.onPrimary : colors.ink} />
      ) : (
        icon
      )}
      <Text variant="strong" tone={k.tone as TextTone} className={size === 'sm' ? 'text-sm' : ''} numberOfLines={1}>
        {label}
      </Text>
    </PressScale>
  );
}
