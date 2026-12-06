import { TextInput, View } from 'react-native';

import { Button } from '@/components/Button';
import {
  AddItemBar,
  EqualSplitRow,
  ExactSplitRow,
  ItemRow,
  PayerChip,
  PercentSplitRow,
  ScanCard,
  SharesSplitRow,
  type ScanPhase,
} from '@/components/ExpenseForm';
import { Chip } from '@/components/GroupCards';
import { SegmentedControl } from '@/components/Motion';
import { Sheet } from '@/components/Sheet';
import { SplitBar } from '@/components/SplitBar';
import { StatusLine } from '@/components/StateViews';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { cx } from '@/lib/cx';
import { currencySymbol, formatCents } from '@/lib/money';
import { dinnerDetail as d, lisbon as g, people, quickLabels } from '@/mocks/seed';
import { useColors } from '@/theme/colors';

type SplitType = 'equal' | 'exact' | 'percent' | 'shares';

// Markup only, shown in the "after a receipt scan" state from the design.
// Your react-hook-form + zod state replaces every constant below; messages come from CLAUDE.md section 8
const scanPhase: ScanPhase = 'done';
const splitType: SplitType = 'exact';
const payer = people.sara;
const isOffline = false;
const status = { text: 'Splits add up to €114.60', tone: 'pos' as const, valid: true };
const totalHint = 'Items add up to €108.80. The other €5.80 is not itemised (tax, tip).';

const splitOptions: { value: SplitType; label: string }[] = [
  { value: 'equal', label: 'Equal' },
  { value: 'exact', label: 'Exact' },
  { value: 'percent', label: 'Percent' },
  { value: 'shares', label: 'Shares' },
];

const exactValues = ['32.00', '28.60', '24.00', '30.00'];
const percentValues = ['25', '25', '25', '25'];
const shareCounts = [2, 1, 1, 2];

export default function AddExpense() {
  const colors = useColors();
  const itemsCents = d.items.reduce((sum, i) => sum + i.cents, 0);

  return (
    <Sheet
      title="Add expense"
      sub={`${g.name} · ${g.currency}. Any member can add expenses.`}
      footer={
        <>
          <StatusLine
            text={isOffline ? 'You are offline. This expense will sync when you reconnect.' : status.text}
            tone={isOffline ? 'warn' : status.tone}
          />
          <Button label="Add expense" className="mt-3" disabled={!status.valid} />
        </>
      }
    >
      <ScanCard phase={scanPhase} found={6} total={6} merchant="Time Out Market" disabled={isOffline} />

      {/* Total: auto (follows items) or manual (typed). Enter jumps to Description */}
      <Text variant="caption" tone="ink2" className="mb-1.5 mt-4">
        Total
      </Text>
      <View
        className="min-h-[52px] flex-row items-center gap-2 rounded-2xl border-2 border-transparent bg-card px-3 shadow-soft"
        style={{ borderCurve: 'continuous' }}
      >
        <Text variant="amount" tone="muted" className="text-2xl leading-8">
          {currencySymbol(g.currency)}
        </Text>
        <TextInput
          accessibilityLabel="Total"
          defaultValue="114.60"
          inputMode="decimal"
          returnKeyType="next"
          placeholder="0.00"
          placeholderTextColor={colors.muted}
          className="min-h-12 min-w-0 flex-1 font-mono-medium text-2xl text-ink"
        />
      </View>
      <View className="mt-1.5 flex-row flex-wrap items-center gap-x-1">
        <Text variant="meta" tone="muted">
          {totalHint}
        </Text>
        <Text variant="meta" tone="accent" className="font-title" accessibilityRole="button">
          Use items total
        </Text>
      </View>

      <TextField
        className="mt-4"
        label="What was it for"
        placeholder="Dinner, taxi, groceries"
        defaultValue={d.title}
        maxLength={60}
        returnKeyType="next"
      />
      <View className="mt-2 flex-row flex-wrap gap-2">
        {quickLabels.map((l) => (
          <Chip key={l} label={l} />
        ))}
      </View>

      <View className="mt-5 flex-row items-baseline justify-between">
        <Text variant="caption" tone="ink2">
          Items
        </Text>
        <Text variant="num" tone="muted">
          {d.items.length} items · {formatCents(itemsCents, g.currency)}
        </Text>
      </View>
      <View className="mt-1">
        {d.items.map((item, i) => (
          <ItemRow
            key={item.name}
            index={i}
            name={item.name}
            price={formatCents(item.cents)}
            isNew={i === d.items.length - 1}
          />
        ))}
        <AddItemBar />
      </View>

      <Text variant="caption" tone="ink2" className="mb-1.5 mt-5">
        Paid by
      </Text>
      <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup">
        {g.members.map((p) => (
          <PayerChip key={p.username} person={p} selected={p === payer} />
        ))}
      </View>

      <Text variant="caption" tone="ink2" className="mb-1.5 mt-5">
        Split
      </Text>
      <SegmentedControl label="Split type" options={splitOptions} value={splitType} />
      <SplitBar className="mt-3" segments={d.shares.map((s) => ({ cents: s.cents, color: s.person.color }))} />

      <View className={cx('mt-1')}>
        {g.members.map((p, i) => {
          const share = formatCents(d.shares[i].cents);
          if (splitType === 'equal') return <EqualSplitRow key={p.username} person={p} share={share} included />;
          if (splitType === 'percent')
            return <PercentSplitRow key={p.username} person={p} share={share} value={percentValues[i]} />;
          if (splitType === 'shares')
            return <SharesSplitRow key={p.username} person={p} share={share} count={shareCounts[i]} />;
          return <ExactSplitRow key={p.username} person={p} share={share} value={exactValues[i]} />;
        })}
      </View>
    </Sheet>
  );
}
