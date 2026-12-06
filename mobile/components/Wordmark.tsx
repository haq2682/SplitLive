import { View } from 'react-native';

import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';

const markSizes = {
  xs: { box: 'h-3.5 w-3.5 rounded', bar: 'left-[3px] right-[3px] top-[6px] h-0.5' },
  md: { box: 'h-[22px] w-[22px] rounded-md', bar: 'left-[5px] right-[5px] top-[10px] h-0.5' },
  bot: { box: 'h-6 w-6 rounded-[7px]', bar: 'left-1.5 right-1.5 top-[11px] h-0.5' },
} as const;

// The app mark: an ink rounded square with a bg-coloured bar. Also the AI's avatar in Phase 2
export function Mark({ size = 'md' }: { size?: keyof typeof markSizes }) {
  const s = markSizes[size];

  return (
    <View className={cx('bg-ink', s.box)} style={{ borderCurve: 'continuous' }}>
      <View className={cx('absolute bg-bg', s.bar)} />
    </View>
  );
}

export function Wordmark() {
  return (
    <View className="flex-row items-center gap-2" accessibilityRole="header" accessibilityLabel="SplitLive">
      <Mark />
      <Text className="font-brand text-lg leading-6 tracking-[-0.18px]">SplitLive</Text>
    </View>
  );
}
