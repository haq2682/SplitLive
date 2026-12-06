import { Link } from 'expo-router';
import { X } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Avatar, type AvatarPerson } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { SmallInput } from '@/components/ExpenseForm';
import { Chip } from '@/components/GroupCards';
import { IconButton } from '@/components/IconButton';
import { SegmentedControl } from '@/components/Motion';
import { Tag } from '@/components/Tag';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { cx } from '@/lib/cx';

export const currencies = ['EUR', 'USD', 'GBP', 'PKR', 'AED', 'CHF'] as const;

type Person = AvatarPerson & { short: string; username: string };

export function CurrencyChips({ value, disabled }: { value: string; disabled?: boolean }) {
  return (
    <View className={cx('flex-row flex-wrap gap-2', disabled && 'opacity-45')} accessibilityRole="radiogroup">
      {currencies.map((c) => (
        <Chip key={c} label={c} selected={c === value} />
      ))}
    </View>
  );
}

// Shown before saving a currency change: rate + converted total
export function ConversionPreview({ text }: { text: string }) {
  return (
    <View className="mt-3 rounded-2xl bg-sel p-4" style={{ borderCurve: 'continuous' }}>
      <Text variant="strong" className="text-sm">
        Existing amounts will be converted
      </Text>
      <Text variant="caption" tone="ink2" className="mt-0.5">
        {text}
      </Text>
    </View>
  );
}

type InviteProps = { error?: string | null; suggestions: Person[]; hasFriends: boolean; emptyText?: string | null };

// Friend search with "@" prefix (Enter works), suggestions, and the friends-only note
export function InviteBox({ error, suggestions, hasFriends, emptyText }: InviteProps) {
  if (!hasFriends) {
    return (
      <View className="mt-4">
        <Text variant="caption" tone="ink2">
          Invite friends
        </Text>
        <View className="mt-1.5 flex-row flex-wrap items-center gap-1">
          <Text variant="caption" tone="muted">
            You have no friends yet.
          </Text>
          <Link href="/friends" asChild>
            <Pressable accessibilityRole="link" hitSlop={8} className="min-h-11 justify-center">
              <Text variant="caption" tone="accent" className="font-title">
                Add friends first
              </Text>
            </Pressable>
          </Link>
        </View>
      </View>
    );
  }

  return (
    <View className="mt-4">
      <TextField
        label="Invite friends"
        prefix="@"
        placeholder="search your friends"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="done"
        error={error}
        right={<Button label="Invite" kind="secondary" size="sm" className="-mr-1.5 ml-2" />}
      />
      {suggestions.length > 0 ? (
        <View className="mt-2 flex-row flex-wrap gap-2">
          {suggestions.map((p) => (
            <Chip key={p.username} label={`@${p.username}`} icon={<Avatar {...p} size="sm" className="-ml-2" />} />
          ))}
        </View>
      ) : emptyText ? (
        <Text variant="caption" tone="muted" className="mt-2">
          {emptyText}
        </Text>
      ) : null}
      <Text variant="meta" tone="muted" className="mt-2">
        You can only invite your friends. They join when they accept. Removing someone needs no approval.
      </Text>
    </View>
  );
}

export type MemberState = 'creator' | 'member' | 'toInvite' | 'waiting' | 'former';

type MemberRowProps = {
  person: Person;
  state: MemberState;
  isYou?: boolean;
  editable: boolean;
  openingSide?: 'owesYou' | 'youOwe';
  openingValue?: string;
  openingError?: boolean;
  openingText?: string | null;
  removeError?: string | null;
};

// A member line in the group sheet. Owner sees remove x + opening balance; others see it read-only
export function MemberRow({
  person,
  state,
  isYou,
  editable,
  openingSide = 'owesYou',
  openingValue,
  openingError,
  openingText,
  removeError,
}: MemberRowProps) {
  const tag =
    state === 'creator'
      ? 'Creator'
      : state === 'toInvite'
        ? 'To be invited'
        : state === 'waiting'
          ? 'Waiting to accept'
          : null;
  const canRemove = editable && state !== 'creator';
  const showOpening = editable && (state === 'member' || state === 'toInvite' || state === 'waiting');

  return (
    <View className="border-b border-line py-2.5">
      <View className="min-h-10 flex-row items-center gap-2.5">
        <Avatar {...person} />
        <View className="min-w-0 flex-1">
          <Text variant="strong" numberOfLines={1}>
            {isYou ? `${person.short} (you)` : person.name}
          </Text>
          <View className="flex-row flex-wrap items-center gap-1.5">
            <Text variant="caption" tone="muted" numberOfLines={1}>
              @{person.username}
            </Text>
            {tag ? <Tag label={tag} kind={state === 'waiting' ? 'pending' : 'neutral'} /> : null}
          </View>
        </View>
        {canRemove ? (
          <IconButton
            icon={X}
            label={state === 'member' ? `Remove ${person.short}` : `Cancel invitation for ${person.short}`}
          />
        ) : null}
      </View>

      {showOpening ? (
        <View className="ml-[46px] mt-2 flex-row items-center gap-2">
          <SegmentedControl
            label={`Opening balance for ${person.short}`}
            className="min-w-0 flex-1"
            value={openingSide}
            options={[
              { value: 'owesYou', label: 'Owes you' },
              { value: 'youOwe', label: 'You owe' },
            ]}
          />
          <SmallInput
            accessibilityLabel={`Opening amount for ${person.short}`}
            defaultValue={openingValue}
            placeholder="0.00"
            error={openingError}
            className="w-24"
          />
        </View>
      ) : null}

      {openingText ? (
        <Text variant="caption" tone="ink2" className="ml-[46px] mt-1">
          {openingText}
        </Text>
      ) : null}
      {removeError ? (
        <Text variant="caption" tone="neg" className="ml-[46px] mt-1" accessibilityRole="alert">
          {removeError}
        </Text>
      ) : null}
    </View>
  );
}
