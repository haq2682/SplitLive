import { Link } from 'expo-router';
import { View } from 'react-native';

import { AuthTopBar } from '@/components/AuthTopBar';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { SplitBar } from '@/components/SplitBar';
import { Text } from '@/components/Text';
import { formatCents } from '@/lib/money';
import { landingReceipt as r } from '@/mocks/seed';

export default function Landing() {
  return (
    <Screen scroll padded={false} className="px-6 pt-4">
      <AuthTopBar />

      <Text variant="hero" accessibilityRole="header" className="mt-10">
        Keep a running tab with your friends
      </Text>
      <Text variant="body" tone="ink2" className="mt-3">
        Trips, flats and team lunches. Everyone sees each expense the moment it is added, and nobody has to chase
        anybody.
      </Text>

      <Card kind="money" className="mt-7 px-[18px] pb-4 pt-[18px]" accessibilityLabel="Example: dinner split between four friends">
        <View className="flex-row justify-between gap-3">
          <Text variant="caption" tone="ink2" numberOfLines={1} className="shrink">
            {r.merchant}
          </Text>
          <Text variant="num" tone="ink2">
            {r.day}
          </Text>
        </View>

        <View className="mt-2 gap-1">
          {r.lines.map((line) => (
            <View key={line.name} className="flex-row justify-between gap-3">
              <Text variant="caption" tone="ink" numberOfLines={1} className="shrink">
                {line.name}
              </Text>
              <Text variant="num" tone="ink">
                {formatCents(line.cents)}
              </Text>
            </View>
          ))}
          <View className="flex-row justify-between gap-3">
            <Text variant="caption" tone="muted">
              {r.moreLabel}
            </Text>
            <Text variant="num" tone="muted">
              {formatCents(r.moreCents)}
            </Text>
          </View>
        </View>

        <View className="mt-2 flex-row justify-between border-t border-line pt-2">
          <Text variant="strong">{r.label}</Text>
          <Text variant="amount">{formatCents(r.totalCents, 'EUR')}</Text>
        </View>

        <SplitBar
          className="mt-4"
          segments={r.shares.map((s) => ({ cents: s.cents, color: s.person.color }))}
        />

        <View className="mt-3 flex-row">
          {r.shares.map((s) => (
            <View key={s.person.name} className="flex-1 items-center gap-1">
              <Avatar name={s.person.name} color={s.person.color} size="sm" />
              <Text variant="numSmall">{formatCents(s.cents)}</Text>
            </View>
          ))}
        </View>
      </Card>

      <View className="mt-auto gap-2 pb-8 pt-8">
        <Link href="/signup" asChild>
          <Button label="Sign up" />
        </Link>
        <Link href="/login" asChild>
          <Button label="Log in" kind="secondary" />
        </Link>
      </View>
    </Screen>
  );
}
