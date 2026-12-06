import { router } from 'expo-router';
import { Check } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';

import { GroupHeader, NoGroupHeader, useTabBarSpace } from '@/components/AppChrome';
import { Avatar } from '@/components/Avatar';
import { AnimatedAmount, BalanceBar, formatSigned } from '@/components/Motion';
import { Screen } from '@/components/Screen';
import { EmptyState, ErrorState, SkeletonList } from '@/components/StateViews';
import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';
import { formatCents } from '@/lib/money';
import { lisbon as g, lisbonBalances, people } from '@/mocks/seed';
import { useColors } from '@/theme/colors';

type Status = 'loading' | 'error' | 'noGroups' | 'ready';

// Markup only. Replace `status`, the mocks and `sumCents` (all balances incl. former members) with your data
const status: Status = 'ready';
const sumCents = 0;

export default function Balances() {
  const bottom = useTabBarSpace(false);
  const colors = useColors();
  const maxAbs = Math.max(...lisbonBalances.map((b) => Math.abs(b.netCents)), 0);

  if (status === 'noGroups') {
    return (
      <Screen edges={['top']} padded={false}>
        <NoGroupHeader me={people.you} connection="live" />
        <EmptyState
          title="You are not in a group yet"
          body="Add friends first, then create a group, invite them and pick a currency."
          actionLabel="Go to Groups"
          onAction={() => router.navigate('/groups')}
        />
      </Screen>
    );
  }

  return (
    <Screen edges={['top']} padded={false}>
      <GroupHeader
        name={g.name}
        currency={g.currency}
        members={g.members}
        spent={formatCents(g.spentCents, g.currency)}
        me={people.you}
        connection="live"
      />

      {status === 'error' ? (
        <ErrorState title="Could not load balances" body="Check your connection and try again." />
      ) : (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerClassName="px-4"
          contentContainerStyle={{ paddingBottom: bottom }}
        >
          <Text variant="sheet" accessibilityRole="header" className="mt-1">
            Balances
          </Text>
          <Text variant="caption" tone="ink2" className="leading-5">
            Net position after recorded payments. Bars share one scale.
          </Text>

          {status === 'loading' ? (
            <View className="mt-4">
              <SkeletonList rows={4} />
            </View>
          ) : (
            <View className="mt-2">
              {lisbonBalances.map((b, i) => {
                const isYou = b.person === people.you;
                const settled = b.settledCents > 0 ? 'got' : 'paid';
                return (
                  <View
                    key={b.person.username}
                    className={cx('py-4', i < lisbonBalances.length - 1 && 'border-b border-line')}
                    accessibilityLabel={`${isYou ? 'You' : b.person.short}: ${formatSigned(b.netCents, g.currency)}`}
                  >
                    <View className="flex-row items-center gap-3">
                      <Avatar {...b.person} size="sm" />
                      <Text variant="strong" numberOfLines={1} className="min-w-0 flex-1">
                        {isYou ? 'You' : b.person.short}
                      </Text>
                      <AnimatedAmount
                        cents={b.netCents}
                        currency={g.currency}
                        signed
                        tone={b.netCents > 0 ? 'pos' : b.netCents < 0 ? 'neg' : 'ink'}
                      />
                    </View>
                    <BalanceBar netCents={b.netCents} maxAbsCents={maxAbs} />
                    <View className="flex-row flex-wrap gap-x-3 gap-y-1">
                      <Text variant="num" tone="muted" className="text-xs leading-4">
                        Paid {formatCents(b.paidCents, g.currency)}
                      </Text>
                      <Text variant="num" tone="muted" className="text-xs leading-4">
                        Share {formatCents(b.shareCents, g.currency)}
                      </Text>
                      {b.settledCents !== 0 ? (
                        <Text variant="num" tone="muted" className="text-xs leading-4">
                          Settled {settled} {formatCents(Math.abs(b.settledCents), g.currency)}
                        </Text>
                      ) : null}
                      {b.openingCents !== 0 ? (
                        <Text variant="num" tone="muted" className="text-xs leading-4">
                          Opening {formatSigned(b.openingCents, g.currency)}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                );
              })}

              <View className="mt-2 flex-row items-center gap-1.5">
                <Check size={16} strokeWidth={1.5} color={sumCents === 0 ? colors.muted : colors.neg} />
                <Text variant="caption" tone={sumCents === 0 ? 'muted' : 'neg'}>
                  Check: balances sum to <Text variant="num" tone={sumCents === 0 ? 'muted' : 'neg'}>{formatCents(sumCents, g.currency)}</Text>
                </Text>
              </View>
            </View>
          )}
        </ScrollView>
      )}
    </Screen>
  );
}
