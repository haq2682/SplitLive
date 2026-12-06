import { Text as RNText, type TextProps } from 'react-native';

import { cx, overrides, sets } from '@/lib/cx';

// Sizes from the design reference; amounts, times and counts use the mono variants
const variants = {
  hero: ['font-title', 'text-[34px]', 'leading-[38px]', 'tracking-[-0.85px]'],
  header: ['font-title', 'text-2xl', 'leading-[30px]', 'tracking-[-0.24px]'],
  sheet: ['font-title', 'text-xl', 'leading-[26px]', 'tracking-[-0.2px]'],
  title: ['font-title', 'text-[17px]', 'leading-[22px]', ''],
  body: ['font-body', 'text-[15px]', 'leading-[22px]', ''],
  strong: ['font-title', 'text-[15px]', 'leading-[22px]', ''],
  caption: ['font-body', 'text-[13px]', 'leading-[18px]', ''],
  meta: ['font-body', 'text-xs', 'leading-4', ''],
  tab: ['font-title', 'text-[10px]', 'leading-3', ''],
  bigAmount: ['font-mono-medium', 'text-[34px]', 'leading-[40px]', 'tracking-[-0.7px]'],
  amount: ['font-mono-medium', 'text-[15px]', 'leading-5', ''],
  num: ['font-mono', 'text-[13px]', 'leading-[18px]', ''],
  numSmall: ['font-mono-medium', 'text-xs', 'leading-4', ''],
} as const;

const tones = {
  ink: 'text-ink',
  ink2: 'text-ink-2',
  muted: 'text-muted',
  onPrimary: 'text-on-primary',
  accent: 'text-accent-text',
  pos: 'text-pos',
  neg: 'text-neg',
  warn: 'text-warn',
  white: 'text-white',
  bg: 'text-bg',
} as const;

export type TextVariant = keyof typeof variants;
export type TextTone = keyof typeof tones;

type Props = TextProps & {
  variant?: TextVariant;
  tone?: TextTone;
  className?: string;
};

// A size, leading or font class in className replaces the variant's own, instead of fighting it
export function Text({ variant = 'body', tone = 'ink', className, ...props }: Props) {
  const [font, size, leading, tracking] = variants[variant];
  const classes = cx(
    !overrides(className, sets.fontFamily) && font,
    !overrides(className, sets.fontSize) && size,
    !overrides(className, sets.lineHeight) && leading,
    tracking,
    tones[tone],
    className,
  );
  return <RNText className={classes} {...props} />;
}
