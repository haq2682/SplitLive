import { View } from 'react-native';

import { Text } from '@/components/Text';
import { cx, overrides, sets } from '@/lib/cx';

const kinds = {
  pending: { box: 'bg-warn-soft', tone: 'warn' },
  failed: { box: 'bg-neg-soft', tone: 'neg' },
  neutral: { box: 'bg-sel', tone: 'ink2' },
} as const;

type Props = { label: string; kind?: keyof typeof kinds; className?: string };

// Small radius-8 tag: "Pending sync", "Couldn't sync", "Creator"
export function Tag({ label, kind = 'neutral', className }: Props) {
  const k = kinds[kind];

  return (
    <View className={cx(!overrides(className, sets.alignSelf) && 'self-start', 'rounded-lg px-2 py-0.5', k.box, className)}>
      <Text variant="meta" tone={k.tone} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}
