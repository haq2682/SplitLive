import { View, type ViewProps } from 'react-native';

import { cx, overrides, sets } from '@/lib/cx';

const kinds = {
  card: 'rounded-[22px] bg-card shadow-soft',
  money: 'rounded-3xl bg-card shadow-soft',
  draft: 'rounded-[22px] border border-dashed border-line-strong',
  selected: 'rounded-[22px] bg-card shadow-soft border-2 border-accent',
  mine: 'rounded-[22px] bg-card shadow-soft border-2 border-ink',
} as const;

type Props = ViewProps & {
  kind?: keyof typeof kinds;
  className?: string;
};

// Lifted surface. "draft" is the dashed card for claims that are not facts yet
export function Card({ kind = 'card', className, style, ...props }: Props) {
  return (
    <View className={cx(kinds[kind], !overrides(className, sets.padding) && 'p-4', className)} style={[{ borderCurve: 'continuous' }, style]} {...props} />
  );
}
