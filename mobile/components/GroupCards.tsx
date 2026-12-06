import { MessageCircle } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { CountBadge } from '@/components/AppChrome';
import { Avatar, AvatarStack, type AvatarPerson } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { PressScale } from '@/components/PressScale';
import { Text, type TextTone } from '@/components/Text';
import { cx } from '@/lib/cx';
import { useColors } from '@/theme/colors';

type GroupCardProps = {
  name: string;
  currency: string;
  open: boolean;
  netCents: number | null;
  amount: string | null;
  members: AvatarPerson[];
  memberLine: string;
  createdBy: string;
  isOwner: boolean;
  unread: number;
  onPress?: () => void;
  onChat?: () => void;
  onEdit?: () => void;
};

// Group card: name + currency, "Open" on the active group (cobalt outline), your position, members, footer
export function GroupCard({
  name,
  currency,
  open,
  netCents,
  amount,
  members,
  memberLine,
  createdBy,
  isOwner,
  unread,
  onPress,
  onChat,
  onEdit,
}: GroupCardProps) {
  const colors = useColors();
  const caption = netCents === null ? null : netCents > 0 ? 'You are owed' : netCents < 0 ? 'You owe' : 'Settled up';
  const tone: TextTone = !netCents ? 'muted' : netCents > 0 ? 'pos' : 'neg';

  return (
    <Card kind={open ? 'selected' : 'card'} className="mb-3">
      {/* Only the top part opens the group, so the footer buttons are not nested inside another button */}
      <Pressable accessibilityRole="button" accessibilityLabel={`Open ${name}`} onPress={onPress} className="active:opacity-70">
        <View className="flex-row items-start gap-2">
          <View className="min-w-0 flex-1">
            <View className="flex-row items-baseline gap-2">
              <Text variant="title" numberOfLines={1} className="shrink leading-6">
                {name}
              </Text>
              <Text variant="numSmall" tone="muted">
                {currency}
              </Text>
            </View>
            {open ? (
              <Text variant="meta" tone="accent" className="font-title">
                Open
              </Text>
            ) : null}
          </View>
          <View className="items-end">
            {caption ? (
              <Text variant="meta" tone={tone}>
                {caption}
              </Text>
            ) : null}
            <Text variant="amount" tone={tone}>
              {netCents ? amount : '—'}
            </Text>
          </View>
        </View>

        <View className="mt-2 flex-row items-center gap-2">
          <AvatarStack people={members} max={4} />
          <Text variant="caption" tone="ink2" numberOfLines={1} className="shrink">
            {memberLine}
          </Text>
        </View>
      </Pressable>

      <View className="mt-4 flex-row flex-wrap items-center gap-2 border-t border-line pt-3">
        {/* min width makes the buttons wrap below on small phones instead of cutting the text */}
        <Text variant="meta" tone="muted" numberOfLines={1} className="min-w-[110px] flex-1">
          Created by {createdBy}
        </Text>
        <View className="flex-row gap-2">
          <PressScale
            accessibilityRole="button"
            accessibilityLabel={unread > 0 ? `Chat, ${unread} unread` : 'Chat'}
            onPress={onChat}
            boxClassName="min-h-9 flex-row items-center gap-1.5 rounded-full bg-sel px-2.5"
          >
            <MessageCircle size={16} strokeWidth={1.5} color={colors.ink} />
            <Text variant="strong" className="text-sm">
              Chat
            </Text>
            <CountBadge count={unread} />
          </PressScale>
          <Button label={isOwner ? 'Edit group' : 'View details'} kind="secondary" size="sm" onPress={onEdit} boxClassName="px-2.5" />
        </View>
      </View>
    </Card>
  );
}

type InvitationCardProps = {
  from: AvatarPerson & { short: string };
  group: string;
  currency: string;
  openingText?: string | null;
  onAccept?: () => void;
  onDecline?: () => void;
};

// "Omar invited you" card with Accept / Decline. Joining only happens on Accept
export function InvitationCard({ from, group, currency, openingText, onAccept, onDecline }: InvitationCardProps) {
  return (
    <Card className="mb-3">
      <View className="flex-row items-start gap-2">
        <Avatar {...from} size="sm" className="mt-0.5" />
        <View className="min-w-0 flex-1">
          <View className="flex-row flex-wrap items-baseline gap-2">
            <Text variant="strong">{from.short} invited you</Text>
            <Text variant="numSmall" tone="muted">
              {currency}
            </Text>
          </View>
          <Text variant="caption" tone="ink2">
            {group}. You only join if you accept.
          </Text>
          {openingText ? (
            <Text variant="caption" tone="ink2" className="mt-1">
              {openingText}
            </Text>
          ) : null}
        </View>
      </View>
      <View className="mt-3 flex-row gap-2">
        <Button label="Accept" size="sm" className="flex-1 self-auto" onPress={onAccept} />
        <Button label="Decline" kind="secondary" size="sm" className="flex-1 self-auto" onPress={onDecline} />
      </View>
    </Card>
  );
}

// Capsule chip: sel fill; selected = ink with bg-coloured text
type ChipProps = { label: string; selected?: boolean; icon?: ReactNode; onPress?: () => void };

export function Chip({ label, selected = false, icon, onPress }: ChipProps) {
  return (
    <PressScale
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      boxClassName={cx('min-h-[34px] flex-row items-center justify-center gap-1.5 rounded-full px-3.5', selected ? 'bg-ink' : 'bg-sel')}
    >
      {icon}
      <Text variant="caption" tone={selected ? 'bg' : 'ink'} numberOfLines={1}>
        {label}
      </Text>
    </PressScale>
  );
}
