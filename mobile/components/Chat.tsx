import { BlurView } from 'expo-blur';
import { router, type Href } from 'expo-router';
import { ArrowLeft, ArrowUp } from 'lucide-react-native';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConnectionStatus, type Connection } from '@/components/AppChrome';
import { Avatar, AvatarStack, type AvatarPerson } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { IconButton } from '@/components/IconButton';
import { PressScale } from '@/components/PressScale';
import { EmptyState } from '@/components/StateViews';
import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';
import { formatCents } from '@/lib/money';
import { useReduceTransparency } from '@/lib/useReduceTransparency';
import type { ChatMessage } from '@/mocks/seed';
import { useColors } from '@/theme/colors';

type Person = AvatarPerson & { short: string; username: string };

// ---------- Header: back, avatars, title + sub (typing), status. Tapping the title opens the drawer

type HeaderProps = {
  title: string;
  sub: string;
  people: Person[];
  infoHref: Href;
  connection: Connection;
};

export function ChatHeader({ title, sub, people, infoHref, connection }: HeaderProps) {
  return (
    <View className="w-full max-w-[560px] flex-row items-center gap-2 self-center bg-bg px-3 pb-3 pt-2">
      <IconButton icon={ArrowLeft} label="Back" color="ink" onPress={() => router.back()} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}, details`}
        onPress={() => router.push(infoHref)}
        className="min-h-11 min-w-0 flex-1 flex-row items-center gap-2.5 active:opacity-70"
      >
        {people.length === 1 ? <Avatar {...people[0]} size="lg" /> : <AvatarStack people={people} max={3} />}
        <View className="min-w-0 flex-1">
          <Text variant="strong" numberOfLines={1}>
            {title}
          </Text>
          <Text variant="meta" tone="muted" numberOfLines={1} accessibilityLiveRegion="polite">
            {sub}
          </Text>
        </View>
      </Pressable>
      <ConnectionStatus state={connection} />
    </View>
  );
}

// ---------- Inline banner under the header while offline or reconnecting

export function ChatConnectionBanner({ state }: { state: Connection }) {
  if (state === 'live') return null;
  const offline = state === 'offline';
  return (
    <View
      accessibilityLiveRegion="polite"
      className={cx('mx-4 mb-1 flex-row items-center gap-2 rounded-2xl px-3 py-2', offline ? 'bg-neg-soft' : 'bg-warn-soft')}
    >
      <View className={cx('h-2 w-2 rounded-full', offline ? 'bg-neg' : 'bg-warn')} />
      <Text variant="caption" tone={offline ? 'neg' : 'warn'} className="min-w-0 flex-1">
        {offline ? 'You are offline. Messages will send when you reconnect.' : 'Reconnecting…'}
      </Text>
    </View>
  );
}

// ---------- Messages

type BubbleProps = {
  mine: boolean;
  body: string;
  firstInRun: boolean;
  lastInRun: boolean;
  pending?: boolean;
};

// Radius 20 with the tail corner at 6; the joined corners inside a run are 6 too
export function Bubble({ mine, body, firstInRun, lastInRun, pending }: BubbleProps) {
  const side = mine ? 'r' : 'l';
  return (
    <View
      className={cx(
        'max-w-[78%] rounded-[20px] px-3.5 py-[9px]',
        mine ? 'self-end bg-ink' : 'self-start bg-card shadow-soft',
        lastInRun && (side === 'r' ? 'rounded-br-md' : 'rounded-bl-md'),
        !firstInRun && (side === 'r' ? 'rounded-tr-md' : 'rounded-tl-md'),
        pending && 'opacity-65',
      )}
      style={{ borderCurve: 'continuous' }}
    >
      {/* Plain text only: React Native never renders markup from a message */}
      <Text variant="body" tone={mine ? 'onPrimary' : 'ink'} selectable>
        {body}
      </Text>
    </View>
  );
}

type MetaProps = { mine: boolean; time: string; status?: 'sending' | 'sent' | 'waiting' | 'failed' };

// Under the last bubble of a run: time, and for your own messages the delivery state
export function MessageMeta({ mine, time, status }: MetaProps) {
  if (mine && status === 'failed') {
    return (
      <View className="mb-2 mt-1 flex-row items-center justify-end gap-2">
        <Text variant="meta" tone="neg">
          Not sent
        </Text>
        <Button label="Retry" kind="secondary" size="sm" />
        <Button label="Delete" kind="destructive" size="sm" />
      </View>
    );
  }
  const state = !mine
    ? time
    : status === 'sending'
      ? 'Sending…'
      : status === 'waiting'
        ? 'Waiting to send'
        : `Sent · ${time}`;
  return (
    <Text variant="meta" tone={status === 'waiting' ? 'warn' : 'muted'} className={cx('mx-1 mb-2 mt-0.5 text-[11px]', mine && 'text-right')}>
      {state}
    </Text>
  );
}

export function DaySeparator({ label }: { label: string }) {
  return (
    <Text variant="meta" tone="muted" className="my-2 text-center" accessibilityRole="header">
      {label}
    </Text>
  );
}

// An expense posted in the group shows as a small card
export function ExpenseMessage({ title, amount, share }: { title: string; amount: string; share: string }) {
  return (
    <Card className="my-1 max-w-[78%] self-start px-3.5 py-3">
      <Text variant="meta" tone="muted">
        Expense added
      </Text>
      <View className="mt-0.5 flex-row justify-between gap-4">
        <Text variant="strong" numberOfLines={1} className="shrink">
          {title}
        </Text>
        <Text variant="amount">{amount}</Text>
      </View>
      <Text variant="meta" tone="muted" className="mt-0.5">
        Your share {share}
      </Text>
    </Card>
  );
}

// ---------- Composer: glass bar with the input and an ink send circle

type ComposerProps = { placeholder: string; value?: string };

export function Composer({ placeholder, value = '' }: ComposerProps) {
  const colors = useColors();
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const solid = useReduceTransparency();
  const canSend = value.trim().length > 0;

  return (
    <View className="overflow-hidden" style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
      {solid ? (
        <View className="absolute inset-0 bg-card" />
      ) : (
        <>
          <BlurView intensity={40} tint={isDark ? 'dark' : 'light'} style={{ position: 'absolute', inset: 0 }} />
          <View className="absolute inset-0 bg-glass" />
        </>
      )}
      <View className="absolute left-0 right-0 top-0 h-px bg-line" />
      <View className="w-full max-w-[560px] flex-row items-end gap-2 self-center px-3 pt-2.5">
        <View className="min-h-11 min-w-0 flex-1 justify-center rounded-[22px] border border-line bg-card px-4">
          <TextInput
            accessibilityLabel={placeholder}
            placeholder={placeholder}
            placeholderTextColor={colors.muted}
            defaultValue={value}
            maxLength={500}
            multiline
            // Web textareas start two rows tall; native grows from one line on its own
            {...(Platform.OS === 'web' ? { rows: 1 } : {})}
            submitBehavior="submit"
            returnKeyType="send"
            className="max-h-28 py-2.5 font-body text-[15px] text-ink"
          />
        </View>
        <PressScale
          accessibilityRole="button"
          accessibilityLabel="Send"
          accessibilityState={{ disabled: !canSend }}
          disabled={!canSend}
          boxClassName={cx('h-11 w-11 items-center justify-center rounded-full', canSend ? 'bg-ink' : 'bg-raised')}
        >
          <ArrowUp size={20} strokeWidth={1.75} color={canSend ? colors.onPrimary : colors.muted} />
        </PressScale>
      </View>
    </View>
  );
}

// ---------- The whole chat screen

type ViewProps = {
  header: Omit<HeaderProps, 'connection'>;
  currency?: string;
  messages: ChatMessage[];
  me: Person;
  isGroup: boolean;
  placeholder: string;
  emptyName: string;
  connection: Connection;
  draft?: string;
};

// Runs: here only "same sender" is checked. Your rule also splits on a >5 min gap or a new day
export function ChatView({ header, currency = 'EUR', messages, me, isGroup, placeholder, emptyName, connection, draft }: ViewProps) {
  const items = [...messages].reverse();

  const senderOf = (m: ChatMessage | undefined) => (m && m.kind !== 'day' ? m.sender : null);

  return (
    <View className="flex-1 bg-bg">
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ChatHeader {...header} connection={connection} />
        <ChatConnectionBanner state={connection} />
        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          {messages.length === 0 ? (
            <View className="flex-1 justify-center">
              <EmptyState title="No messages yet" body={`Say hello to ${emptyName}.`} />
            </View>
          ) : (
            <FlatList
              inverted
              data={items}
              keyExtractor={(m) => m.id}
              className="flex-1"
              contentContainerClassName="w-full max-w-[560px] self-center px-4 py-4"
              keyboardDismissMode="interactive"
              renderItem={({ item, index }) => {
                if (item.kind === 'day') return <DaySeparator label={item.label} />;
                // Inverted list: index - 1 is the next (newer) message, index + 1 the previous (older) one
                const mine = item.sender === me;
                const newer = senderOf(items[index - 1]);
                const older = senderOf(items[index + 1]);
                const firstInRun = older !== item.sender;
                const lastInRun = newer !== item.sender;
                const showName = isGroup && !mine && firstInRun;
                const showAvatar = isGroup && !mine;

                const content =
                  item.kind === 'expense' ? (
                    <ExpenseMessage
                      title={item.title}
                      amount={formatCents(item.amountCents, currency)}
                      share={formatCents(item.shareCents, currency)}
                    />
                  ) : (
                    <Bubble
                      mine={mine}
                      body={item.body}
                      firstInRun={firstInRun}
                      lastInRun={lastInRun}
                      pending={item.status === 'sending' || item.status === 'waiting'}
                    />
                  );

                return (
                  <View className={firstInRun ? 'mt-2' : 'mt-1'}>
                    {showName ? (
                      <Text variant="meta" tone="muted" className="mb-0.5 ml-8">
                        {item.sender.short}
                      </Text>
                    ) : null}
                    {showAvatar ? (
                      <View className="flex-row items-end gap-2">
                        <View className="w-6">{lastInRun ? <Avatar {...item.sender} size="sm" /> : null}</View>
                        <View className="min-w-0 flex-1">{content}</View>
                      </View>
                    ) : (
                      content
                    )}
                    {lastInRun ? (
                      <View className={showAvatar ? 'ml-8' : ''}>
                        <MessageMeta
                          mine={mine}
                          time={item.time}
                          status={item.kind === 'text' ? item.status : undefined}
                        />
                      </View>
                    ) : null}
                  </View>
                );
              }}
            />
          )}
          <Composer placeholder={placeholder} value={draft} />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

// Friendship or membership no longer exists
export function ChatUnavailable() {
  return (
    <View className="flex-1 bg-bg">
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View className="px-3 pt-2">
          <IconButton icon={ArrowLeft} label="Back" color="ink" onPress={() => router.back()} />
        </View>
        <View className="flex-1 justify-center">
          <EmptyState title="Chat is not available" body="You can chat with friends and with members of your groups." />
        </View>
      </SafeAreaView>
    </View>
  );
}
