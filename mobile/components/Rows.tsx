import { ArrowLeftRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Avatar, type AvatarPerson } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { AnimatedAmount, FlashLayer } from '@/components/Motion';
import { Tag } from '@/components/Tag';
import { Text, type TextTone } from '@/components/Text';
import { cx } from '@/lib/cx';
import { useColors } from '@/theme/colors';

// Caption above the amount; the colour carries the meaning (CLAUDE.md section 8 "Expenses tab")
const captionTone: Record<string, TextTone> = {
  'you owe': 'neg',
  'you lent': 'pos',
  'only you': 'muted',
  'not involved': 'muted',
  settled: 'muted',
  'you paid': 'pos',
  'you got': 'pos',
};

function sentence(caption: string) {
  return caption.charAt(0).toUpperCase() + caption.slice(1);
}

type AmountProps = { caption: string; amount: string | null };

// Right side of a row: small caption + mono amount in the same colour ("—" when not involved)
export function RowAmount({ caption, amount }: AmountProps) {
  const tone = captionTone[caption] ?? 'ink';
  const amountTone = caption === 'settled' ? 'ink' : tone;

  return (
    <View className="items-end">
      <Text variant="meta" tone={tone}>
        {sentence(caption)}
      </Text>
      <Text variant="amount" tone={amountTone}>
        {amount ?? '—'}
      </Text>
    </View>
  );
}

type ExpenseRowProps = {
  payer: AvatarPerson;
  title: string;
  sub: string;
  caption: string;
  amount: string | null;
  pending?: boolean;
  failed?: boolean;
  flash?: boolean;
  first?: boolean;
  onPress?: () => void;
};

// 64-tall row: payer avatar, title + "Hamza paid €380.00 · 7 items · 14:05", caption + amount
export function ExpenseRow({ payer, title, sub, caption, amount, pending, failed, flash, first, onPress }: ExpenseRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="min-h-16 flex-row items-center gap-3 py-2 active:opacity-70"
    >
      <FlashLayer active={!!flash} />
      <Avatar {...payer} />
      <View className={cx('min-w-0 flex-1 flex-row items-center gap-3 self-stretch', !first && 'border-t border-line')}>
        <View className="min-w-0 flex-1 py-1">
          <Text variant="strong" numberOfLines={1}>
            {title}
          </Text>
          <Text variant="caption" tone="ink2" numberOfLines={1}>
            {sub}
          </Text>
          {pending ? <Tag label="Pending sync" kind="pending" className="mt-1" /> : null}
          {failed ? <Tag label="Couldn't sync" kind="failed" className="mt-1" /> : null}
        </View>
        <RowAmount caption={caption} amount={amount} />
      </View>
    </Pressable>
  );
}

type SettlementRowProps = { title: string; sub: string; caption: string; amount: string; first?: boolean };

// Settlement rows are not tappable: swap icon on raised, "Bilal paid Hamza", "Settlement · 17:16"
export function SettlementRow({ title, sub, caption, amount, first }: SettlementRowProps) {
  const colors = useColors();

  return (
    <View className="min-h-16 flex-row items-center gap-3 py-2">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-raised">
        <ArrowLeftRight size={18} strokeWidth={1.5} color={colors.ink2} />
      </View>
      <View className={cx('min-w-0 flex-1 flex-row items-center gap-3 self-stretch', !first && 'border-t border-line')}>
        <View className="min-w-0 flex-1 py-1">
          <Text variant="strong" numberOfLines={1}>
            {title}
          </Text>
          <Text variant="caption" tone="ink2" numberOfLines={1}>
            {sub}
          </Text>
        </View>
        <RowAmount caption={caption} amount={amount} />
      </View>
    </View>
  );
}

type BalanceCardProps = {
  netCents: number;
  currency: string;
  paid: string;
  share: string;
  spent: string;
  opening?: string | null;
  unsynced?: number;
};

// "You owe €166.60" money card. Green when owed, red when owing, ink when square
export function BalanceCard({ netCents, currency, paid, share, spent, opening, unsynced = 0 }: BalanceCardProps) {
  const label = netCents > 0 ? 'You are owed' : netCents < 0 ? 'You owe' : 'You are all square';
  const tone: TextTone = netCents > 0 ? 'pos' : netCents < 0 ? 'neg' : 'ink';

  return (
    <Card kind="money" className="mt-1 p-5">
      <Text variant="body" tone="ink2" className="text-sm">
        {label}
      </Text>
      {/* Counts to the new value when a live update changes it */}
      <View className="mt-1">
        <AnimatedAmount cents={netCents} currency={currency} size="big" tone={tone === 'ink' ? 'ink' : tone} />
      </View>
      <Text variant="caption" tone="ink2" className="mt-2 leading-5">
        You paid <Text variant="num" tone="ink2">{paid}</Text> and your share is{' '}
        <Text variant="num" tone="ink2">{share}</Text>. The group spent <Text variant="num" tone="ink2">{spent}</Text>.
        {opening ? (
          <>
            {' '}Your opening balance is <Text variant="num" tone="ink2">{opening}</Text>.
          </>
        ) : null}
        {unsynced > 0 ? ` Includes ${unsynced} ${unsynced === 1 ? 'change' : 'changes'} not synced yet.` : null}
      </Text>
    </Card>
  );
}
