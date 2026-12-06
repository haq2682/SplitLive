import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Sheet } from '@/components/Sheet';
import { SplitBar } from '@/components/SplitBar';
import { ErrorState } from '@/components/StateViews';
import { Tag } from '@/components/Tag';
import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';
import { formatCents } from '@/lib/money';
import { dinnerDetail as d, lisbon as g, people } from '@/mocks/seed';

type Status = 'ready' | 'notFound' | 'error';

// Markup only. Replace `status`, `canDelete` and the mock with your query data.
// notFound covers a deleted expense or one in a group you left (404 / 403).
// You own Lisbon Trip, so you may delete; others see the note naming who can
const status: Status = 'ready';
const canDelete = true;
const ownerName = 'Abdur';

const splitLabel = { equal: 'Equal split', exact: 'Exact amounts', percent: 'By percent', shares: 'By shares' } as const;

function KeyValue({ k, v, mono, last }: { k: string; v: string; mono?: boolean; last?: boolean }) {
  return (
    <View className={cx('min-h-11 flex-row items-center gap-3 py-2', !last && 'border-b border-line')}>
      <Text variant="caption" tone="ink2" className="w-28">
        {k}
      </Text>
      <Text variant={mono ? 'num' : 'caption'} numberOfLines={mono ? 1 : 3} className="min-w-0 flex-1 text-right">
        {v}
      </Text>
    </View>
  );
}

export default function ExpenseDetail() {
  if (status !== 'ready') {
    return (
      <Sheet>
        <ErrorState
          title={status === 'notFound' ? 'Expense not found' : 'Could not load this expense'}
          body={
            status === 'notFound'
              ? 'It may have been deleted, or you are no longer in this group.'
              : 'Check your connection and try again.'
          }
        />
      </Sheet>
    );
  }

  const sharesSum = d.shares.reduce((s, x) => s + x.cents, 0);
  const statusText = d.status === 'synced' ? 'synced' : d.status === 'pending' ? 'pending sync' : `couldn't sync`;
  const deleteNote =
    d.addedBy.short === ownerName
      ? `Only ${ownerName}, who added it and owns the group, can delete this expense.`
      : `Only ${d.addedBy.short}, who added it, or ${ownerName}, the group owner, can delete this expense.`;

  return (
    <Sheet>
      <Card kind="money" className="p-5">
        <Text variant="body" tone="ink2" className="text-sm" numberOfLines={2}>
          {d.title}
        </Text>
        <Text variant="bigAmount" className="mt-1 text-[32px] leading-10">
          {formatCents(d.totalCents, g.currency)}
        </Text>
        <Text variant="caption" tone="ink2" className="mt-1">
          Paid by {d.payer.short} · {d.when} · {splitLabel[d.splitType]}
        </Text>
        <SplitBar large className="mt-4" segments={d.shares.map((s) => ({ cents: s.cents, color: s.person.color }))} />

        {d.items.length > 0 ? (
          <View className="mt-4 border-t border-line pt-2">
            {d.items.map((item) => (
              <View key={item.name} className="min-h-7 flex-row justify-between gap-3 border-b border-line py-1">
                <Text variant="caption" numberOfLines={1} className="shrink">
                  {item.name}
                </Text>
                <Text variant="num">{formatCents(item.cents)}</Text>
              </View>
            ))}
            {d.otherCents > 0 ? (
              <View className="min-h-7 flex-row justify-between gap-3 py-1">
                <Text variant="caption" tone="muted">
                  Tax, tip and other
                </Text>
                <Text variant="num" tone="muted">
                  {formatCents(d.otherCents)}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </Card>

      <Text variant="caption" tone="muted" className="mb-1 mt-6" accessibilityRole="header">
        Split
      </Text>
      {d.shares.map((s) => (
        <View key={s.person.username} className="min-h-10 flex-row items-center gap-2.5">
          <Avatar {...s.person} size="sm" />
          <Text variant="body" className="min-w-0 flex-1 text-sm" numberOfLines={1}>
            {s.person === people.you ? 'You' : s.person.short}
            {s.detail ? <Text variant="caption" tone="muted">{` · ${s.detail}`}</Text> : null}
          </Text>
          <Text variant="num">{formatCents(s.cents)}</Text>
        </View>
      ))}

      <View className="mt-4">
        <View className="min-h-11 flex-row items-center gap-3 border-b border-line py-2">
          <Text variant="caption" tone="ink2" className="w-28">
            Status
          </Text>
          <View className="min-w-0 flex-1 items-end">
            {d.status === 'synced' ? (
              <Text variant="caption">synced</Text>
            ) : (
              <Tag label={statusText} kind={d.status === 'pending' ? 'pending' : 'failed'} className="self-end" />
            )}
            {d.failReason ? (
              <Text variant="meta" tone="neg" className="mt-1 text-right">
                {d.failReason}
              </Text>
            ) : null}
          </View>
        </View>
        <KeyValue
          k="Check"
          v={`Shares add up to ${formatCents(sharesSum, g.currency)} of ${formatCents(d.totalCents, g.currency)}`}
        />
        {d.source === 'receipt_scan' ? <KeyValue k="Source" v="receipt scan" /> : null}
        <KeyValue k="Added by" v={d.addedBy.short} />
        <KeyValue k="Idempotency key" v={d.idempotencyKey} mono last />
      </View>

      {d.status === 'failed' ? (
        <View className="mt-4 flex-row gap-2">
          <Button label="Edit" size="sm" className="flex-1 self-auto" />
          <Button label="Discard" kind="destructive" size="sm" className="flex-1 self-auto" />
        </View>
      ) : canDelete ? (
        <Button label="Delete expense" kind="destructive" className="mt-6" />
      ) : (
        <Text variant="meta" tone="muted" className="mt-4">
          {deleteNote}
        </Text>
      )}
    </Sheet>
  );
}
