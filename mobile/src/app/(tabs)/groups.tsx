import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { AppHeader, Fab, SectionLabel, useTabBarSpace } from '@/components/AppChrome';
import { GroupCard, InvitationCard } from '@/components/GroupCards';
import { Screen } from '@/components/Screen';
import { EmptyState, ErrorState } from '@/components/StateViews';
import { Text } from '@/components/Text';
import { formatCents } from '@/lib/money';
import { groups, invitations, people } from '@/mocks/seed';

type Status = 'loading' | 'error' | 'ready';

// Markup only. Replace `status`, `isOffline` and the mocks with your query state and data
const status: Status = 'ready';
const isOffline = false;

function memberLine(members: number, invited: number) {
  return invited > 0 ? `${members} members · ${invited} invited` : `${members} members`;
}

export default function Groups() {
  const bottom = useTabBarSpace(true);

  return (
    <Screen edges={['top']} padded={false}>
      <AppHeader
        eyebrow="Your groups"
        title="Groups"
        sub={`@${people.you.username} · ${groups.length} groups`}
        me={people.you}
        connection="live"
      />

      {status === 'error' ? (
        <ErrorState title="Could not load your groups" body="Check your connection and try again." />
      ) : (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerClassName="px-4" contentContainerStyle={{ paddingBottom: bottom }}>
          <Text variant="caption" tone="ink2">
            Each group has its own members and currency. Tap a group to open it.
          </Text>

          {status === 'loading' ? (
            <View className="mt-6 gap-3">
              <View className="h-40 rounded-[22px] bg-raised" />
              <View className="h-40 rounded-[22px] bg-raised" />
            </View>
          ) : (
            <>
              {invitations.length > 0 ? (
                <>
                  <SectionLabel>Invitations</SectionLabel>
                  {invitations.map((inv) => (
                    <InvitationCard
                      key={inv.id}
                      from={inv.from}
                      group={inv.group}
                      currency={inv.currency}
                      openingText={inv.openingText}
                    />
                  ))}
                </>
              ) : null}

              <SectionLabel>Your groups</SectionLabel>
              {groups.length === 0 ? (
                <EmptyState
                  title="No groups yet"
                  body="Add some friends, then tap Add group to create your first one."
                />
              ) : (
                groups.map((g) => (
                  <GroupCard
                    key={g.slug}
                    name={g.name}
                    currency={g.currency}
                    open={g.open}
                    netCents={g.netCents}
                    amount={g.netCents === null ? null : formatCents(Math.abs(g.netCents), g.currency)}
                    members={g.members}
                    memberLine={memberLine(g.members.length, g.invitedCount)}
                    createdBy={g.createdBy}
                    isOwner={g.isOwner}
                    unread={g.unread}
                    onChat={() => router.push(`/chat/group/${g.slug}`)}
                    onEdit={() => router.push(`/group/${g.slug}`)}
                  />
                ))
              )}
            </>
          )}
        </ScrollView>
      )}

      <Fab label="Add group" disabled={isOffline} onPress={() => router.push('/group/new')} />
    </Screen>
  );
}
