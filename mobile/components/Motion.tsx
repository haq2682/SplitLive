import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, TextInput, View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';
import { selectionHaptic } from '@/lib/haptics';
import { easeOut, spring } from '@/lib/motion';
import { currencyParts, formatCents } from '@/lib/money';
import { useColors, type ColorName } from '@/theme/colors';

// ---------- Balance bar: pos grows right, neg grows left, springing out from the centre line

export function BalanceBar({ netCents, maxAbsCents }: { netCents: number; maxAbsCents: number }) {
  const target = maxAbsCents > 0 ? (Math.abs(netCents) / maxAbsCents) * 50 : 0;
  const width = useSharedValue(0);

  useEffect(() => {
    width.set(withSpring(target, spring));
  }, [target, width]);

  const fill = useAnimatedStyle(() => ({ width: `${width.get()}%` }));

  return (
    <View aria-hidden className="my-3 h-2.5 w-full rounded-full bg-raised">
      <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0 }, netCents >= 0 ? { left: '50%' } : { right: '50%' }, fill]}>
        <View className={cx('flex-1 rounded-full', netCents >= 0 ? 'bg-pos' : 'bg-neg')} />
      </Animated.View>
      <View className="absolute -bottom-1 -top-1 left-1/2 w-px bg-line-strong" />
    </View>
  );
}

// ---------- Amount that counts to its new value when it changes (mono, tabular)

const AnimatedInput = Animated.createAnimatedComponent(TextInput);

function plain(cents: number) {
  'worklet';
  const abs = Math.abs(Math.round(cents));
  const whole = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const frac = (abs % 100).toString().padStart(2, '0');
  return `${whole}.${frac}`;
}

type AmountProps = {
  cents: number;
  currency: string;
  signed?: boolean;
  size?: 'big' | 'amount';
  tone?: ColorName;
  className?: string;
};

// The input is a Reanimated component (no className on native), so its type is set with a style
const amountFont = {
  big: { fontFamily: 'JetBrainsMono_500Medium', fontSize: 34, lineHeight: 40, letterSpacing: -0.7 },
  amount: { fontFamily: 'JetBrainsMono_500Medium', fontSize: 15, lineHeight: 20 },
} as const;

// Signed amounts use a true minus (−€46.65) and a plus for positives (+€170.05)
export function formatSigned(cents: number, currency: string) {
  const sign = cents > 0 ? '+' : cents < 0 ? '−' : '';
  return sign + formatCents(Math.abs(cents), currency);
}

export function AnimatedAmount({ cents, currency, signed = false, size = 'amount', tone = 'ink', className }: AmountProps) {
  const colors = useColors();
  const { prefix, suffix } = currencyParts(currency);
  const value = useSharedValue(cents);
  const mounted = useRef(false);
  const final = signed ? formatSigned(cents, currency) : formatCents(Math.abs(cents), currency);

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    value.set(withSpring(cents, spring));
  }, [cents, value]);

  const animatedProps = useAnimatedProps(() => {
    const v = value.get();
    const sign = !signed ? '' : v > 0.5 ? '+' : v < -0.5 ? '−' : '';
    return { text: `${sign}${prefix}${plain(v)}${suffix}`, defaultValue: undefined } as object;
  });

  // Web cannot drive a text input from the UI thread, so it shows the final value
  if (Platform.OS === 'web') {
    return (
      <Text className={className} style={[amountFont[size], { color: colors[tone] }]}>
        {final}
      </Text>
    );
  }

  return (
    <AnimatedInput
      editable={false}
      pointerEvents="none"
      accessibilityLabel={final}
      underlineColorAndroid="transparent"
      defaultValue={final}
      animatedProps={animatedProps}
      style={[amountFont[size], { color: colors[tone], margin: 0, padding: 0 }]}
    />
  );
}

// ---------- Live-update flash: accent-soft behind a new row, fading out over ~2.4s

export function FlashLayer({ active, className }: { active: boolean; className?: string }) {
  const opacity = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    if (active) {
      opacity.set(1);
      opacity.set(withDelay(400, withTiming(0, { duration: 2000, easing: easeOut })));
    }
  }, [active, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, left: -8, right: -8 }, style]}>
      <View className={cx('flex-1 rounded-2xl bg-accent-soft', className)} />
    </Animated.View>
  );
}

// ---------- Segmented control: sel track, the selected card capsule slides with a spring

type SegOption<T extends string> = { value: T; label: string };

type SegProps<T extends string> = {
  options: SegOption<T>[];
  value: T;
  onChange?: (value: T) => void;
  label?: string;
  className?: string;
};

export function SegmentedControl<T extends string>({ options, value, onChange, label, className }: SegProps<T>) {
  const [width, setWidth] = useState(0);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const segment = width > 0 ? (width - 6) / options.length : 0;
  const x = useSharedValue(index * segment);
  const placed = useRef(false);

  useEffect(() => {
    if (segment === 0) return;
    // Lands in place on first layout, slides afterwards
    if (!placed.current) {
      placed.current = true;
      x.set(index * segment);
      return;
    }
    x.set(withSpring(index * segment, spring));
  }, [index, segment, x]);

  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      className={cx('flex-row rounded-[20px] bg-sel p-[3px]', className)}
    >
      {segment > 0 ? (
        <Animated.View style={[{ position: 'absolute', top: 3, bottom: 3, left: 3, width: segment }, pill]}>
          <View className="flex-1 rounded-full bg-card shadow-soft" />
        </Animated.View>
      ) : null}
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => {
              if (!selected) selectionHaptic();
              onChange?.(o.value);
            }}
            className="min-h-[34px] min-w-0 flex-1 items-center justify-center rounded-full px-1"
          >
            <Text variant="caption" tone={selected ? 'ink' : 'ink2'} className={selected ? 'font-title' : ''} numberOfLines={1}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
