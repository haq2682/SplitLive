import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';

import { AppHeader, SectionLabel, useTabBarSpace } from '@/components/AppChrome';
import { Button } from '@/components/Button';
import { FriendRequestCard, FriendRow, SentRequestRow } from '@/components/FriendRows';
import { Chip } from '@/components/GroupCards';
import { Screen } from '@/components/Screen';
import { SwipeToDelete } from '@/components/SwipeToDelete';
import { EmptyState, ErrorState, SkeletonList } from '@/components/StateViews';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { friendSuggestions, friends, incomingRequests, people, sentRequests } from '@/mocks/seed';

type Status = 'loading' | 'error' | 'ready';

// Markup only. Replace `status`, `addError` and the mocks with your form/query state and data.
// Add-friend errors: CLAUDE.md section 10 "Friends tab"
const status: Status = 'ready';
const addError: string | null = null;

export default function Friends() {
  const bottom = useTabBarSpace(false);

  return (
    <Screen edges={['top']} padded={false}>
      <AppHeader
        eyebrow="Your network"
        title="Friends"
        sub={`@${people.you.username} · ${friends.length} friends`}
        me={people.you}
        connection="live"
      />

      {status === 'error' ? (
        <ErrorState title="Could not load your friends" body="Check your connection and try again." />
      ) : (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerClassName="px-4"
          contentContainerStyle={{ paddingBottom: bottom }}
          keyboardShouldPersistTaps="handled"
        >
          <Text variant="caption" tone="ink2">
            Add the people you share costs with. Tap a friend to chat. Only your friends can be invited to your groups.
            Members of a group do not have to be friends with each other.
          </Text>

          <TextField
            className="mt-4"
            label="Add a friend"
            prefix="@"
            placeholder="username"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="send"
            error={addError}
            right={<Button label="Add friend" size="sm" className="-mr-1.5 ml-2" />}
          />

          {friendSuggestions.length > 0 ? (
            <View className="mt-3 flex-row flex-wrap gap-2">
              {friendSuggestions.map((p) => (
                <Chip key={p.username} label={`@${p.username}`} />
              ))}
            </View>
          ) : null}

          {status === 'loading' ? (
            <View className="mt-6">
              <SkeletonList rows={5} />
            </View>
          ) : (
            <>
              {incomingRequests.length > 0 ? (
                <>
                  <SectionLabel>Friend requests</SectionLabel>
                  {incomingRequests.map((r) => (
                    <FriendRequestCard key={r.id} person={r.from} />
                  ))}
                </>
              ) : null}

              {sentRequests.length > 0 ? (
                <>
                  <SectionLabel>Sent requests</SectionLabel>
                  {sentRequests.map((r, i) => (
                    <SentRequestRow key={r.id} person={r.to} first={i === 0} />
                  ))}
                </>
              ) : null}

              <SectionLabel>{`Your friends (${friends.length})`}</SectionLabel>
              {friends.length === 0 ? (
                <EmptyState
                  title="No friends yet"
                  body="Search for a username above. Once they accept, you can invite them to a group."
                />
              ) : (
                friends.map((f, i) => (
                  <SwipeToDelete key={f.person.username} label="Remove">
                    <FriendRow
                      first={i === 0}
                      person={f.person}
                      preview={f.preview}
                      mine={f.mine}
                      unread={f.unread}
                      onPress={() => router.push(`/chat/friend/${f.person.username}`)}
                    />
                  </SwipeToDelete>
                ))
              )}
            </>
          )}
        </ScrollView>
      )}
    </Screen>
  );
}
