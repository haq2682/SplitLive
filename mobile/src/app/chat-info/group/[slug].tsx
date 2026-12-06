import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { AnimatedAmount } from '@/components/Motion';
import { Sheet } from '@/components/Sheet';
import { Tag } from '@/components/Tag';
import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';
import { lisbon as g, people } from '@/mocks/seed';

// Markup only. Members: owner first, then alphabetical by full name. Your balance updates live
export default function GroupInfo() {
  const owner = people.you;
  const others = g.members.filter((m) => m !== owner).sort((a, b) => a.name.localeCompare(b.name));
  const net = g.you.netCents;

  return (
    <Sheet title={g.name} sub={`${g.members.length} members · ${g.currency}`}>
      <Card kind="money" className="p-5">
        <Text variant="body" tone="ink2" className="text-sm">
          {net > 0 ? 'You are owed' : net < 0 ? 'You owe' : 'You are all square'}
        </Text>
        <AnimatedAmount cents={net} currency={g.currency} size="big" tone={net > 0 ? 'pos' : net < 0 ? 'neg' : 'ink'} />
        <Text variant="caption" tone="ink2" className="mt-1">
          Your balance in this group, after all expenses and payments.
        </Text>
      </Card>

      <Text variant="caption" tone="muted" className="mb-1 mt-6" accessibilityRole="header">
        Members
      </Text>
      {[owner, ...others].map((m, i) => (
        <View key={m.username} className={cx('min-h-14 flex-row items-center gap-2.5', i > 0 && 'border-t border-line')}>
          <Avatar {...m} />
          <View className="min-w-0 flex-1">
            <Text variant="strong" numberOfLines={1}>
              {m.name}
            </Text>
            <Text variant="caption" tone="muted" numberOfLines={1}>
              @{m.username}
            </Text>
          </View>
          {m === owner ? <Tag label="Owner" className="self-center" /> : null}
          {m === people.you ? <Tag label="You" className="self-center" /> : null}
        </View>
      ))}

      <Button label="Open group" kind="secondary" className="mt-6" />
    </Sheet>
  );
}
