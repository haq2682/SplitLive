import { Camera, Check, Minus, Plus, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Avatar, type AvatarPerson } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { FlashLayer } from '@/components/Motion';
import { PressScale } from '@/components/PressScale';
import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';
import { spring } from '@/lib/motion';
import { useColors } from '@/theme/colors';

// ---------- Receipt scan card

export type ScanPhase = 'idle' | 'uploading' | 'reading' | 'found' | 'done' | 'failed';

type ScanProps = {
  phase: ScanPhase;
  found?: number;
  total?: number;
  merchant?: string;
  disabled?: boolean;
  onScan?: () => void;
  onScanAgain?: () => void;
  onRemovePhoto?: () => void;
};

// Progress: 10% uploading, 30% reading, 30–95% as items arrive, 100% done (CLAUDE.md section 10)
function scanProgress(phase: ScanPhase, found = 0, total = 1) {
  if (phase === 'uploading') return 10;
  if (phase === 'reading') return 30;
  if (phase === 'found') return 30 + (65 * found) / Math.max(1, total);
  return 100;
}

export function ScanCard({ phase, found = 0, total = 0, merchant, disabled, onScan, onScanAgain, onRemovePhoto }: ScanProps) {
  const colors = useColors();

  if (phase === 'idle') {
    return (
      <PressScale
        accessibilityRole="button"
        accessibilityState={{ disabled: !!disabled }}
        onPress={onScan}
        boxClassName={cx('flex-row items-center gap-3 rounded-[22px] bg-card p-3 shadow-soft', disabled && 'opacity-45')}
      >
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-sel">
          <Camera size={22} strokeWidth={1.5} color={colors.ink} />
        </View>
        <View className="min-w-0 flex-1">
          <Text variant="strong" className="text-sm">
            Scan a receipt
          </Text>
          <Text variant="meta" tone="ink2">
            Take a photo and the items fill in
          </Text>
        </View>
      </PressScale>
    );
  }

  const title =
    phase === 'uploading'
      ? 'Uploading the photo'
      : phase === 'reading'
        ? 'Reading the receipt'
        : phase === 'found'
          ? `Found ${found} of ${total} items`
          : phase === 'done'
            ? `Read ${total} items from ${merchant}`
            : 'Could not read this receipt';
  const sub =
    phase === 'done'
      ? 'Check the items below. You can edit any of them.'
      : phase === 'failed'
        ? 'Add the items by hand, or try another photo.'
        : 'Items fill in as they are read.';

  return (
    <Card className="flex-row gap-3 p-3">
      <ReceiptThumb />
      <View className="min-w-0 flex-1">
        <Text variant="strong" className="text-sm" numberOfLines={2} accessibilityLiveRegion="polite">
          {title}
        </Text>
        <Text variant="meta" tone={phase === 'failed' ? 'neg' : 'ink2'}>
          {sub}
        </Text>
        {phase !== 'failed' ? <ProgressBar percent={scanProgress(phase, found, total)} /> : null}
        {phase === 'done' || phase === 'failed' ? (
          <View className="mt-2.5 flex-row flex-wrap gap-2">
            <Button label="Scan again" kind="secondary" size="sm" onPress={onScanAgain} />
            <Button label="Remove photo" kind="secondary" size="sm" onPress={onRemovePhoto} />
          </View>
        ) : null}
      </View>
    </Card>
  );
}

// A tiny drawing of a receipt; stands in for the photo thumbnail
function ReceiptThumb() {
  const lines = ['w-3/5', 'w-full', 'w-4/5', 'w-full', 'w-4/5', 'w-3/5', 'w-full', 'w-4/5'];
  return (
    <View aria-hidden className="h-[72px] w-14 gap-[3px] rounded-[10px] border border-line-strong bg-white px-[5px] py-1.5">
      {lines.map((w, i) => (
        <View key={i} className={cx('h-0.5 rounded-full bg-[#CFCFCB]', w)} />
      ))}
    </View>
  );
}

// Fills as items arrive; the fill is absolute and childless-styled, so its width can spring
export function ProgressBar({ percent }: { percent: number }) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.set(withSpring(percent, spring));
  }, [percent, width]);

  const fill = useAnimatedStyle(() => ({ width: `${width.get()}%` }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}
      className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-raised"
    >
      <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, left: 0 }, fill]}>
        <View className="flex-1 rounded-full bg-ink" />
      </Animated.View>
    </View>
  );
}

// ---------- Small inputs used in rows

type SmallInputProps = TextInputProps & { suffix?: string; error?: boolean; className?: string };

// Compact card input for amounts in a row (mono, right aligned). Error = neg ring
export function SmallInput({ suffix, error, className, onFocus, onBlur, ...props }: SmallInputProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);

  return (
    <View
      className={cx(
        'min-h-11 flex-row items-center rounded-xl border-2 bg-card px-2.5 shadow-soft',
        error ? 'border-neg' : focused ? 'border-accent' : 'border-transparent',
        className,
      )}
      style={{ borderCurve: 'continuous' }}
    >
      <TextInput
        inputMode="decimal"
        placeholderTextColor={colors.muted}
        className="min-h-10 min-w-0 flex-1 text-right font-mono text-[15px] text-ink"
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
      {suffix ? (
        <Text variant="num" tone="muted" className="ml-0.5">
          {suffix}
        </Text>
      ) : null}
    </View>
  );
}

// ---------- Items

type ItemRowProps = {
  index: number;
  name: string;
  price: string;
  isNew?: boolean;
  priceError?: boolean;
  onRemove?: () => void;
};

// One item: name (≤40) + price + remove. Newly scanned rows flash accent-soft
export function ItemRow({ index, name, price, isNew, priceError, onRemove }: ItemRowProps) {
  const colors = useColors();

  return (
    <View className="flex-row items-center gap-2 py-1">
      <FlashLayer active={!!isNew} />
      <View className="min-h-11 min-w-0 flex-1 justify-center rounded-xl bg-card px-3 shadow-soft" style={{ borderCurve: 'continuous' }}>
        <TextInput
          accessibilityLabel={`Item ${index + 1} name`}
          defaultValue={name}
          placeholder={`Item ${index + 1}`}
          placeholderTextColor={colors.muted}
          maxLength={40}
          className="min-h-10 font-body text-[15px] text-ink"
        />
      </View>
      <SmallInput
        accessibilityLabel={`Item ${index + 1} price`}
        defaultValue={price}
        placeholder="0.00"
        error={priceError}
        className="w-24"
      />
      <IconButton icon={X} label={`Remove item ${index + 1}`} onPress={onRemove} />
    </View>
  );
}

// Dashed "Add item" bar
export function AddItemBar({ onPress }: { onPress?: () => void }) {
  const colors = useColors();
  return (
    <PressScale
      accessibilityRole="button"
      onPress={onPress}
      className="mt-1"
      boxClassName="min-h-11 flex-row items-center justify-center gap-1.5 rounded-xl border border-dashed border-line-strong"
    >
      <Plus size={18} strokeWidth={1.5} color={colors.ink2} />
      <Text variant="caption" tone="ink2" className="font-title">
        Add item
      </Text>
    </PressScale>
  );
}

// ---------- Paid by

type PayerChipProps = { person: AvatarPerson & { short: string }; selected: boolean; onPress?: () => void };

export function PayerChip({ person, selected, onPress }: PayerChipProps) {
  return (
    <PressScale
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`Paid by ${person.short}`}
      onPress={onPress}
      boxClassName={cx('min-h-9 flex-row items-center gap-1.5 rounded-full pl-1 pr-3', selected ? 'bg-ink' : 'bg-sel')}
    >
      <Avatar {...person} size="sm" />
      <Text variant="caption" tone={selected ? 'bg' : 'ink'}>
        {person.short}
      </Text>
    </PressScale>
  );
}

// ---------- Split rows (one per type)

type RowBase = { person: AvatarPerson & { short: string }; share: string | null };

function RowName({ person }: { person: RowBase['person'] }) {
  return (
    <>
      <Avatar {...person} size="sm" />
      <Text variant="body" numberOfLines={1} className="min-w-0 flex-1 text-sm">
        {person.short}
      </Text>
    </>
  );
}

// Equal: tick who is included; excluded people show a dash
export function EqualSplitRow({ person, share, included, onToggle }: RowBase & { included: boolean; onToggle?: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: included }}
      accessibilityLabel={person.short}
      onPress={onToggle}
      className="min-h-11 flex-row items-center gap-2.5"
    >
      <View
        className={cx(
          'h-[22px] w-[22px] items-center justify-center rounded-full',
          included ? 'bg-ink' : 'border-[1.5px] border-line-strong',
        )}
      >
        {included ? <Check size={14} strokeWidth={2} color={colors.onPrimary} /> : null}
      </View>
      <RowName person={person} />
      <Text variant="num" tone={included ? 'ink' : 'muted'}>
        {included && share ? share : '—'}
      </Text>
    </Pressable>
  );
}

// Exact: type each person's amount
export function ExactSplitRow({ person, value, error }: RowBase & { value: string; error?: boolean }) {
  return (
    <View className="min-h-11 flex-row items-center gap-2.5 py-0.5">
      <RowName person={person} />
      <SmallInput accessibilityLabel={`${person.short}'s amount`} defaultValue={value} placeholder="0.00" error={error} className="w-28" />
    </View>
  );
}

// Percent: % per person (2 decimals) with the computed share previewed beside it
export function PercentSplitRow({ person, share, value, error }: RowBase & { value: string; error?: boolean }) {
  return (
    <View className="min-h-11 flex-row items-center gap-2.5 py-0.5">
      <RowName person={person} />
      <Text variant="num" tone="muted">
        {share ?? '—'}
      </Text>
      <SmallInput
        accessibilityLabel={`${person.short}'s percentage`}
        defaultValue={value}
        placeholder="0"
        suffix="%"
        error={error}
        className="w-24"
      />
    </View>
  );
}

// Shares: − count + (0 to 9), share previewed
export function SharesSplitRow({ person, share, count }: RowBase & { count: number }) {
  const colors = useColors();
  return (
    <View className="min-h-11 flex-row items-center gap-2.5">
      <RowName person={person} />
      <Text variant="num" tone={count > 0 ? 'ink' : 'muted'}>
        {count > 0 && share ? share : '—'}
      </Text>
      <View className="flex-row items-center rounded-full bg-sel">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Fewer shares for ${person.short}`}
          disabled={count <= 0}
          className={cx('h-9 w-9 items-center justify-center', count <= 0 && 'opacity-45')}
        >
          <Minus size={16} strokeWidth={1.5} color={colors.ink} />
        </Pressable>
        <Text variant="amount" className="w-5 text-center" accessibilityLabel={`${count} shares`}>
          {count}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`More shares for ${person.short}`}
          disabled={count >= 9}
          className={cx('h-9 w-9 items-center justify-center', count >= 9 && 'opacity-45')}
        >
          <Plus size={16} strokeWidth={1.5} color={colors.ink} />
        </Pressable>
      </View>
    </View>
  );
}
