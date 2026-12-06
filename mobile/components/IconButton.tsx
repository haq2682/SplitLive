import type { LucideIcon } from 'lucide-react-native';
import type { PressableProps } from 'react-native';

import { PressScale } from '@/components/PressScale';
import { cx } from '@/lib/cx';
import { useColors, type ColorName } from '@/theme/colors';

type Props = Omit<PressableProps, 'children' | 'style'> & {
  icon: LucideIcon;
  label: string;
  color?: ColorName;
  className?: string;
};

// 36px round icon button; hitSlop brings the touch area to the 44px minimum
export function IconButton({ icon: Icon, label, color = 'ink2', className, ...props }: Props) {
  const colors = useColors();

  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      className={cx('h-9 w-9', className)}
      boxClassName="items-center justify-center rounded-full"
      {...props}
    >
      <Icon size={18} strokeWidth={1.5} color={colors[color]} />
    </PressScale>
  );
}
