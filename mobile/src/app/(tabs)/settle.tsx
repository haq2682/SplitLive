import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import { GroupHeader, NoGroupHeader, SectionLabel, useTabBarSpace } from '@/components/AppChrome';
import { Screen } from '@/components/Screen';
import { IncomingPaymentCard, OutgoingPaymentCard, SuggestedPaymentCard } from '@/components/SettleCards';
import { EmptyState, ErrorState, SkeletonList } from '@/components/StateViews';
import { Text } from '@/components/Text';
import { formatCents } from '@/lib/money';
import {
  incomingPaymentRequests,
  lisbon as g,
  lisbonMaths,
  lisbonPairwiseDebts,
  lisbonPayments,
  outgoingRequests,
  people,
} from '@/mocks/seed';

type Status = 'loading' | 'error' | 'noGroups' | 'ready';

// Markup only. Replace `status`, `showMaths` (a toggle) and the mocks with your state and data
const status: Status = 'ready';
const showMaths = true;

export default function Settle() {
  const bottom = useTabBarSpace(false);
  const me = people.you;
  const payments = lisbonPayments;
  const allSquare = payments.length === 0 && incomingPaymentRequests.length === 0 && outgoingRequests.length === 0;

  if (status === 'noGroups') {
    return (
      <Screen edges={['top']} padded={false}>
        <NoGroupHeader me={me} connection="live" />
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
        me={me}
        connection="live"
      />

      {status === 'error' ? (
        <ErrorState title="Could not load payments" body="Check your connection and try again." />
      ) : (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerClassName="px-4"
          contentContainerStyle={{ paddingBottom: bottom }}
        >
          <Text variant="sheet" accessibilityRole="header" className="mt-1">
            Settle up
          </Text>

          {status === 'loading' ? (
            <View className="mt-4">
              <SkeletonList rows={3} />
            </View>
          ) : allSquare ? (
            <EmptyState
              title="Everyone is settled up"
              body="New expenses will bring suggested payments back here."
            />
          ) : (
            <>
              <Text variant="caption" tone="ink2" className="leading-5">
                {lisbonPairwiseDebts} pairwise debts reduce to {payments.length} payments. A payment only counts once the
                person receiving it confirms.
              </Text>

              {incomingPaymentRequests.length > 0 ? (
                <>
                  <SectionLabel>Waiting for you</SectionLabel>
                  {incomingPaymentRequests.map((r) => (
                    <IncomingPaymentCard key={r.id} from={r.from} me={me} amount={formatCents(r.cents, g.currency)} />
                  ))}
                </>
              ) : null}

              {outgoingRequests.length > 0 ? (
                <>
                  <SectionLabel>Waiting for confirmation</SectionLabel>
                  {outgoingRequests.map((r) => (
                    <OutgoingPaymentCard key={r.id} me={me} to={r.to} amount={formatCents(r.cents, g.currency)} />
                  ))}
                </>
              ) : null}

              <SectionLabel>Suggested payments</SectionLabel>
              {payments.map((p) => {
                const role = p.from === me ? 'payer' : p.to === me ? 'recipient' : 'other';
                return (
                  <SuggestedPaymentCard
                    key={p.id}
                    from={p.from === me ? { ...me, short: 'You' } : p.from}
                    to={p.to}
                    amount={formatCents(p.cents, g.currency)}
                    role={role}
                    pending={outgoingRequests.some((r) => r.to === p.to)}
                    recipientHasRequest={incomingPaymentRequests.some((r) => r.from === p.from)}
                  />
                );
              })}

              <Pressable accessibilityRole="button" className="mt-1 min-h-11 justify-center self-start" hitSlop={8}>
                <Text variant="strong" tone="accent" className="text-sm">
                  {showMaths ? 'Hide the maths' : 'Show the maths'}
                </Text>
              </Pressable>
              {showMaths ? (
                <View className="gap-2">
                  {lisbonMaths.map((line) => (
                    <Text key={line} variant="caption" tone="ink2" className="leading-5">
                      {line}
                    </Text>
                  ))}
                </View>
              ) : null}
            </>
          )}
        </ScrollView>
      )}
    </Screen>
  );
}
