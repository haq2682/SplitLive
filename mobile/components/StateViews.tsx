import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';

type EmptyProps = {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
};

// "No groups yet" style empty state: title, one line, optional next-step button
export function EmptyState({ title, body, actionLabel, onAction }: EmptyProps) {
  return (
    <View className="items-center px-6 py-12">
      <Text variant="title" className="text-center">
        {title}
      </Text>
      <Text variant="body" tone="ink2" className="mt-1.5 max-w-[320px] text-center">
        {body}
      </Text>
      {actionLabel ? (
        <Button label={actionLabel} kind="secondary" size="sm" className="mt-4 self-center" onPress={onAction} />
      ) : null}
    </View>
  );
}

type ErrorProps = {
  title: string;
  body: string;
  onRetry?: () => void;
};

// Screen-level failure (403, 404, server down, no network on first load). Never raw errors
export function ErrorState({ title, body, onRetry }: ErrorProps) {
  return (
    <View className="flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-[400px] items-center p-6">
        <Text variant="title" className="text-center">
          {title}
        </Text>
        <Text variant="body" tone="ink2" className="mt-1.5 text-center">
          {body}
        </Text>
        <Button label="Try again" kind="secondary" size="sm" className="mt-4 self-center" onPress={onRetry} />
      </Card>
    </View>
  );
}

// Loading placeholder shaped like a list row (avatar + two lines + amount). No shimmer
export function SkeletonRow({ last = false }: { last?: boolean }) {
  return (
    <View className={cx('min-h-16 flex-row items-center gap-3 py-3', !last && 'border-b border-line')}>
      <View className="h-9 w-9 rounded-full bg-raised" />
      <View className="flex-1 gap-2">
        <View className="h-3.5 w-1/2 rounded-full bg-raised" />
        <View className="h-3 w-1/3 rounded-full bg-raised" />
      </View>
      <View className="h-3.5 w-14 rounded-full bg-raised" />
    </View>
  );
}

export function SkeletonList({ rows = 4 }: { rows?: number }) {
  return (
    <View accessibilityLabel="Loading" accessibilityRole="progressbar">
      {Array.from({ length: rows }, (_, i) => (
        <SkeletonRow key={i} last={i === rows - 1} />
      ))}
    </View>
  );
}

// One-line status under a form: neutral, invalid (neg) or ready (pos)
export function StatusLine({ text, tone = 'muted' }: { text: string; tone?: 'muted' | 'neg' | 'pos' | 'warn' }) {
  return (
    <Text variant="caption" tone={tone} className="text-center" accessibilityLiveRegion="polite">
      {text}
    </Text>
  );
}
