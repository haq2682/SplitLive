import { useState, type ReactNode } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';
import { useColors } from '@/theme/colors';

type Props = TextInputProps & {
  label: string;
  error?: string | null;
  hint?: string | null;
  hintTone?: 'muted' | 'pos' | 'neg';
  prefix?: string;
  right?: ReactNode;
  mono?: boolean;
  className?: string;
};

// Card-filled input, 50 tall. Focus = 2px cobalt ring, error = 2px neg ring + message under it
export function TextField({
  label,
  error,
  hint,
  hintTone = 'muted',
  prefix,
  right,
  mono = false,
  className,
  onFocus,
  onBlur,
  ...props
}: Props) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);

  return (
    <View className={cx('w-full', className)}>
      <Text variant="caption" tone="ink2" className="mb-1.5">
        {label}
      </Text>
      <View
        className={cx(
          'min-h-[50px] w-full flex-row items-center rounded-2xl bg-card px-3 shadow-soft',
          error ? 'border-2 border-neg' : focused ? 'border-2 border-accent' : 'border-2 border-transparent',
        )}
        style={{ borderCurve: 'continuous' }}
      >
        {prefix ? (
          <Text variant="body" tone="muted" className="mr-0.5">
            {prefix}
          </Text>
        ) : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.muted}
          className={cx(
            'min-h-[46px] min-w-0 flex-1 py-2 text-[15px] text-ink',
            mono ? 'font-mono' : 'font-body',
          )}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...props}
        />
        {right}
      </View>
      {error ? (
        <Text variant="caption" tone="neg" className="mt-1.5" accessibilityRole="alert">
          {error}
        </Text>
      ) : hint ? (
        <Text variant="caption" tone={hintTone} className="mt-1.5">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
