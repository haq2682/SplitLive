import { X } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { CountBadge } from '@/components/AppChrome';
import { Avatar, type AvatarPerson } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';

type Person = AvatarPerson & { username: string };

type FriendRowProps = {
  person: Person;
  preview: string | null;
  mine: boolean;
  unread: number;
  first?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
};

// Avatar, name, @username, last message ("You: …" / "Say hello"), bold + cobalt badge when unread, Remove
export function FriendRow({ person, preview, mine, unread, first, onPress, onRemove }: FriendRowProps) {
  const text = preview === null ? 'Say hello' : mine ? `You: ${preview}` : preview;
  const isUnread = unread > 0;

  return (
    <View className="min-h-16 flex-row items-center gap-3">
      <Avatar {...person} />
      <View className={cx('min-w-0 flex-1 flex-row items-center gap-2 self-stretch py-2', !first && 'border-t border-line')}>
        {/* The name area opens the chat; Remove sits beside it, not inside it */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Chat with ${person.name}`}
          onPress={onPress}
          className="min-w-0 flex-1 active:opacity-70"
        >
          <View className="flex-row items-baseline gap-1.5">
            <Text variant="strong" numberOfLines={1} className="shrink">
              {person.name}
            </Text>
            {/* Shrinks before the name does */}
            <Text variant="caption" tone="muted" numberOfLines={1} style={{ flexShrink: 100 }}>
              @{person.username}
            </Text>
          </View>
          <Text
            variant="caption"
            tone={isUnread ? 'ink' : 'ink2'}
            numberOfLines={1}
            className={isUnread ? 'font-title' : ''}
          >
            {text}
          </Text>
        </Pressable>
        <CountBadge count={unread} />
        <Button label="Remove" kind="secondary" size="sm" onPress={onRemove} />
      </View>
    </View>
  );
}

type RequestCardProps = { person: Person; onAccept?: () => void; onDecline?: () => void };

export function FriendRequestCard({ person, onAccept, onDecline }: RequestCardProps) {
  return (
    <Card className="mb-3">
      <View className="flex-row items-start gap-3">
        <Avatar {...person} />
        <View className="min-w-0 flex-1">
          <Text variant="strong" numberOfLines={1}>
            {person.name}
          </Text>
          <Text variant="caption" tone="ink2">
            @{person.username} wants to be your friend. Accepting lets you invite each other to groups.
          </Text>
        </View>
      </View>
      <View className="mt-3 flex-row gap-2">
        <Button label="Accept" size="sm" className="flex-1 self-auto" onPress={onAccept} />
        <Button label="Decline" kind="secondary" size="sm" className="flex-1 self-auto" onPress={onDecline} />
      </View>
    </Card>
  );
}

// Sent request: "Waiting to accept" + cancel x
export function SentRequestRow({ person, first, onCancel }: { person: Person; first?: boolean; onCancel?: () => void }) {
  return (
    <View className="min-h-16 flex-row items-center gap-3">
      <Avatar {...person} />
      <View className={cx('min-w-0 flex-1 flex-row items-center gap-2 self-stretch py-2', !first && 'border-t border-line')}>
        <View className="min-w-0 flex-1">
          <Text variant="strong" numberOfLines={1}>
            {person.name}
          </Text>
          <Text variant="caption" tone="warn" numberOfLines={1}>
            Waiting to accept
          </Text>
        </View>
        <IconButton icon={X} label={`Cancel request to ${person.name}`} onPress={onCancel} />
      </View>
    </View>
  );
}
