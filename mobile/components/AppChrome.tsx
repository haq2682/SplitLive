import type { LucideIcon } from 'lucide-react-native';
import { router } from 'expo-router';
import { Moon, Plus, Sun } from 'lucide-react-native';
import { Pressable, useColorScheme, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar, AvatarStack, type AvatarPerson } from '@/components/Avatar';
import { IconButton } from '@/components/IconButton';
import { PressScale } from '@/components/PressScale';
import { Text } from '@/components/Text';
import { cx } from '@/lib/cx';
import { useColors } from '@/theme/colors';

export type Connection = 'live' | 'offline' | 'reconnecting' | 'syncing';

const connection = {
  live: { dot: 'bg-pos', word: 'Live' },
  offline: { dot: 'bg-neg', word: 'Offline' },
  reconnecting: { dot: 'bg-warn', word: 'Reconnecting' },
  syncing: { dot: 'bg-warn', word: 'Syncing' },
} as const;

// A dot and a word, no pill. The dot never pulses. " · N to sync" while the offline queue has items
export function ConnectionStatus({ state, queued = 0 }: { state: Connection; queued?: number }) {
  const c = connection[state];
  const label = queued > 0 ? `${c.word} · ${queued} to sync` : c.word;

  return (
    <View className="min-h-8 flex-row items-center gap-1.5 px-2" accessibilityLabel={`Connection: ${label}`}>
      <View className={cx('h-2 w-2 rounded-full', c.dot)} />
      <Text variant="caption" tone="ink2" numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

type HeaderProps = {
  eyebrow: string;
  title: string;
  currency?: string;
  members?: AvatarPerson[];
  sub?: string;
  me: AvatarPerson;
  connection: Connection;
  queued?: number;
  onToggleTheme?: () => void;
  onAccount?: () => void;
};

// Solid header: eyebrow, title (+ currency in mono), status, theme toggle, account; then members + sub line
export function AppHeader({
  eyebrow,
  title,
  currency,
  members,
  sub,
  me,
  connection: conn,
  queued,
  onToggleTheme,
  onAccount = () => router.push('/account'),
}: HeaderProps) {
  const isDark = useColorScheme() === 'dark';

  return (
    <View className="w-full max-w-[560px] self-center bg-bg px-5 pb-4 pt-5">
      <View className="flex-row items-start gap-2">
        <View className="min-w-0 flex-1">
          <Text variant="caption" tone="muted">
            {eyebrow}
          </Text>
          <View className="flex-row items-baseline gap-2">
            <Text variant="header" numberOfLines={1} className="shrink" accessibilityRole="header">
              {title}
            </Text>
            {currency ? (
              <Text variant="numSmall" tone="muted">
                {currency}
              </Text>
            ) : null}
          </View>
        </View>
        <View className="flex-row items-center gap-1">
          <ConnectionStatus state={conn} queued={queued} />
          <IconButton
            icon={isDark ? Sun : Moon}
            label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            onPress={onToggleTheme}
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Account" hitSlop={6} onPress={onAccount}>
            <Avatar {...me} size="nav" />
          </Pressable>
        </View>
      </View>
      {members || sub ? (
        <View className="mt-3 flex-row items-center gap-2">
          {members ? <AvatarStack people={members} max={5} /> : null}
          {sub ? (
            <Text variant="caption" tone="ink2" numberOfLines={1} className="shrink">
              {sub}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

type GroupHeaderProps = {
  name: string;
  currency: string;
  members: AvatarPerson[];
  spent: string;
  invitedCount?: number;
  me: AvatarPerson;
  connection: Connection;
  queued?: number;
  onToggleTheme?: () => void;
  onAccount?: () => void;
};

// Header for the three group tabs: "4 members · €825.95 spent · 2 invited"
export function GroupHeader({ name, currency, members, spent, invitedCount = 0, ...rest }: GroupHeaderProps) {
  const sub = [`${members.length} members`, `${spent} spent`, invitedCount > 0 ? `${invitedCount} invited` : null]
    .filter(Boolean)
    .join(' · ');
  return <AppHeader eyebrow="Group" title={name} currency={currency} members={members} sub={sub} {...rest} />;
}

// Header when you are in no group yet
export function NoGroupHeader(props: Pick<HeaderProps, 'me' | 'connection' | 'onToggleTheme' | 'onAccount'>) {
  return <AppHeader eyebrow="No group yet" title="Create one in the Groups tab" {...props} />;
}

// Cobalt count badge with a white mono number
export function CountBadge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    <View className={cx('h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-[5px]', className)}>
      <Text variant="numSmall" tone="white" className="text-[11px] leading-[14px]">
        {count > 99 ? '99+' : count}
      </Text>
    </View>
  );
}

// Space the floating tab bar takes, so the last row can scroll clear of it (and of the FAB)
export function useTabBarSpace(withFab = false) {
  const insets = useSafeAreaInsets();
  return insets.bottom + 14 + 64 + (withFab ? 64 : 16);
}

type FabProps = { label: string; icon?: LucideIcon; disabled?: boolean; onPress?: () => void };

// Ink capsule floating 16 from the right, above the tab bar. Disabled = raised with muted text
export function Fab({ label, icon: Icon = Plus, disabled, onPress }: FabProps) {
  const insets = useSafeAreaInsets();
  const colors = useColors();

  return (
    <View
      pointerEvents="box-none"
      className="absolute left-0 right-0 items-end px-4"
      style={{ bottom: insets.bottom + 14 + 64 + 16 }}
    >
      <View className="w-full max-w-[560px] items-end self-center" pointerEvents="box-none">
        <PressScale
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ disabled: !!disabled }}
          onPress={onPress}
          boxClassName={cx(
            'min-h-12 flex-row items-center gap-2 rounded-full px-5 shadow-float',
            disabled ? 'bg-raised' : 'bg-ink',
          )}
        >
          <Icon size={18} strokeWidth={1.5} color={disabled ? colors.muted : colors.onPrimary} />
          <Text variant="strong" tone={disabled ? 'muted' : 'onPrimary'}>
            {label}
          </Text>
        </PressScale>
      </View>
    </View>
  );
}

// Small muted label above a list section: "Today", "Invitations"
export function SectionLabel({ children, first = false }: { children: string; first?: boolean }) {
  return (
    <Text variant="caption" tone="muted" className={first ? 'mb-2 mt-2' : 'mb-2 mt-6'} accessibilityRole="header">
      {children}
    </Text>
  );
}
