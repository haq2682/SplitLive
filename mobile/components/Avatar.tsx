import { Image } from 'expo-image';
import { View } from 'react-native';

import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';

// The ten friend colours, by index (User.avatar_color stores the index)
const friendBg = ['bg-f1', 'bg-f2', 'bg-f3', 'bg-f4', 'bg-f5', 'bg-f6', 'bg-f7', 'bg-f8', 'bg-f9', 'bg-f10'];

const sizes = {
  sm: { box: 'h-6 w-6', text: 'text-[11px] leading-[14px]', px: 24 },
  nav: { box: 'h-8 w-8', text: 'text-[13px] leading-4', px: 32 },
  md: { box: 'h-9 w-9', text: 'text-sm leading-[18px]', px: 36 },
  lg: { box: 'h-12 w-12', text: 'text-lg leading-6', px: 48 },
  xl: { box: 'h-[84px] w-[84px]', text: 'text-[32px] leading-[38px]', px: 84 },
} as const;

export type AvatarPerson = { name: string; color: number; uri?: string | null };

type Props = AvatarPerson & {
  size?: keyof typeof sizes;
  ring?: boolean;
  className?: string;
};

export function Avatar({ name, color, uri, size = 'md', ring = false, className }: Props) {
  const s = sizes[size];

  return (
    <View
      accessibilityLabel={name}
      className={cx(
        'items-center justify-center overflow-hidden rounded-full',
        s.box,
        friendBg[color % friendBg.length],
        ring && 'border-2 border-bg',
        className,
      )}
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: s.px, height: s.px }} contentFit="cover" />
      ) : (
        <Text variant="strong" tone="white" className={s.text}>
          {name.charAt(0).toUpperCase()}
        </Text>
      )}
    </View>
  );
}

type StackProps = {
  people: AvatarPerson[];
  max?: number;
  size?: keyof typeof sizes;
};

// Overlapping avatars with a bg-coloured ring; extra people collapse into "+N"
export function AvatarStack({ people, max = 4, size = 'sm' }: StackProps) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;

  return (
    <View className="flex-row items-center">
      {shown.map((p, i) => (
        <Avatar key={`${p.name}-${i}`} {...p} size={size} ring className={i > 0 ? '-ml-1.5' : ''} />
      ))}
      {extra > 0 && (
        <View
          className={cx('-ml-1.5 items-center justify-center rounded-full border-2 border-bg bg-raised', sizes[size].box)}
        >
          <Text variant="numSmall" tone="ink2" className="text-[10px]">
            +{extra}
          </Text>
        </View>
      )}
    </View>
  );
}
