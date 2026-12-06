import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Sheet } from '@/components/Sheet';
import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';
import { groups, people } from '@/mocks/seed';

// Markup only. Friend drawer: picture, name, username, friends since, shared groups. Never the email
const friendsSince = '3 Oct 2026';

export default function FriendInfo() {
  const friend = people.hamza;
  const shared = groups.filter((g) => g.members.includes(friend));

  return (
    <Sheet>
      <View className="items-center">
        <Avatar {...friend} size="xl" />
        <Text variant="header" className="mt-3 text-center" numberOfLines={2}>
          {friend.name}
        </Text>
        <Text variant="caption" tone="muted">
          @{friend.username}
        </Text>
        <Text variant="caption" tone="ink2" className="mt-1">
          Friends since {friendsSince}
        </Text>
      </View>

      <Text variant="caption" tone="muted" className="mb-1 mt-6" accessibilityRole="header">
        Groups in common
      </Text>
      {shared.length === 0 ? (
        <Text variant="body" tone="ink2">
          None yet
        </Text>
      ) : (
        shared.map((g, i) => (
          <View key={g.slug} className={cx('min-h-12 flex-row items-center gap-2', i > 0 && 'border-t border-line')}>
            <Text variant="strong" numberOfLines={1} className="shrink">
              {g.name}
            </Text>
            <Text variant="numSmall" tone="muted">
              {g.currency}
            </Text>
          </View>
        ))
      )}
    </Sheet>
  );
}
