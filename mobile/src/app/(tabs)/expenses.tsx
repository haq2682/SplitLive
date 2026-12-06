import { router } from 'expo-router';
import { SectionList, View } from 'react-native';

import { Fab, GroupHeader, NoGroupHeader, SectionLabel, useTabBarSpace } from '@/components/AppChrome';
import { BalanceCard, ExpenseRow, SettlementRow } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { SwipeToDelete } from '@/components/SwipeToDelete';
import { EmptyState, ErrorState, SkeletonList } from '@/components/StateViews';
import { formatCents } from '@/lib/money';
import { lisbon, lisbonFeed, people, type FeedItem } from '@/mocks/seed';

type Status = 'loading' | 'error' | 'noGroups' | 'empty' | 'ready';

// Markup only. Replace `status` and the mocks with your query state and data
const status: Status = 'ready';

function paidLabel(item: Extract<FeedItem, { kind: 'expense' }>, currency: string) {
  const payer = item.payer === people.you ? 'You' : item.payer.short;
  const parts = [`${payer} paid ${formatCents(item.totalCents, currency)}`];
  if (item.items) parts.push(`${item.items} items`);
  parts.push(item.time);
  return parts.join(' · ');
}

export default function Expenses() {
  const bottom = useTabBarSpace(true);
  const g = lisbon;

  const header =
    status === 'noGroups' ? (
      <NoGroupHeader me={people.you} connection="live" />
    ) : (
      <GroupHeader
        name={g.name}
        currency={g.currency}
        members={g.members}
        spent={formatCents(g.spentCents, g.currency)}
        me={people.you}
        connection="live"
      />
    );

  return (
    <Screen edges={['top']} padded={false}>
      {header}

      {status === 'loading' ? (
        <View className="px-4">
          <View className="mb-6 h-36 rounded-3xl bg-raised" />
          <SkeletonList rows={5} />
        </View>
      ) : status === 'error' ? (
        <ErrorState title="Could not load expenses" body="Check your connection and try again." />
      ) : status === 'noGroups' ? (
        <EmptyState
          title="You are not in a group yet"
          body="Add friends first, then create a group, invite them and pick a currency."
          actionLabel="Go to Groups"
          onAction={() => router.navigate('/groups')}
        />
      ) : (
        <SectionList
          sections={status === 'empty' ? [] : lisbonFeed}
          keyExtractor={(item) => item.id}
          stickySectionHeadersEnabled={false}
          showsVerticalScrollIndicator={false}
          contentContainerClassName="px-4"
          contentContainerStyle={{ paddingBottom: bottom }}
          ListHeaderComponent={
            <BalanceCard
              netCents={g.you.netCents}
              currency={g.currency}
              paid={formatCents(g.you.paidCents, g.currency)}
              share={formatCents(g.you.shareCents, g.currency)}
              spent={formatCents(g.spentCents, g.currency)}
            />
          }
          ListEmptyComponent={<EmptyState title="No expenses yet" body="Tap Add expense to log the first one." />}
          renderSectionHeader={({ section }) => <SectionLabel>{section.title}</SectionLabel>}
          renderItem={({ item, index }) =>
            item.kind === 'expense' ? (
              // You own Lisbon Trip, so every row can be deleted. Disable for others' expenses in groups you don't own
              <SwipeToDelete label="Delete">
                <ExpenseRow
                  first={index === 0}
                  payer={item.payer}
                  title={item.title}
                  sub={paidLabel(item, g.currency)}
                  caption={item.caption}
                  amount={item.captionCents === null ? null : formatCents(item.captionCents, g.currency)}
                  pending={item.pending}
                  failed={item.failed}
                  flash={item.flash}
                  onPress={() => router.push(`/expense/${item.id}`)}
                />
              </SwipeToDelete>
            ) : (
              <SettlementRow
                first={index === 0}
                title={`${item.from.short} paid ${item.to.short}`}
                sub={`Settlement · ${item.time}`}
                caption={item.caption}
                amount={formatCents(item.cents, g.currency)}
              />
            )
          }
        />
      )}

      {status !== 'noGroups' ? <Fab label="Add expense" onPress={() => router.push('/expense/new')} /> : null}
    </Screen>
  );
}
