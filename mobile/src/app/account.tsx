import { Camera } from 'lucide-react-native';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { PressScale } from '@/components/PressScale';
import { Sheet } from '@/components/Sheet';
import { Tag } from '@/components/Tag';
import { Text } from '@/components/Text';
import { account as a } from '@/mocks/seed';
import { useColors } from '@/theme/colors';

// Markup only. Replace the mock and the flags with your auth store data
const isOffline = false;
const uploading = false;

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View className="flex-1 items-center rounded-2xl bg-card py-3 shadow-soft" style={{ borderCurve: 'continuous' }}>
      <Text variant="amount">{value}</Text>
      <Text variant="meta" tone="muted">
        {label}
      </Text>
    </View>
  );
}

export default function Account() {
  const colors = useColors();
  const hasPhoto = !!a.person.uri;

  return (
    <Sheet
      title="Account"
      sub={a.google ? 'Signed in with Google' : 'Signed in'}
      footer={
        <>
          {isOffline ? (
            <Text variant="caption" tone="neg" className="mb-2 text-center">
              You are offline. Reconnect to log out.
            </Text>
          ) : null}
          <Button label="Log out" kind="secondary" disabled={isOffline} />
        </>
      }
    >
      <View className="items-center pt-2">
        <PressScale
          accessibilityRole="button"
          accessibilityLabel="Change profile picture"
          disabled={isOffline || uploading}
          boxClassName={isOffline ? 'opacity-45' : ''}
        >
          <Avatar {...a.person} size="xl" />
          <View className="absolute -bottom-0.5 -right-0.5 h-8 w-8 items-center justify-center rounded-full border-2 border-bg bg-ink">
            <Camera size={16} strokeWidth={1.5} color={colors.onPrimary} />
          </View>
        </PressScale>
        <View className="mt-3 flex-row flex-wrap justify-center gap-2">
          <Button
            label="Change profile picture"
            kind="secondary"
            size="sm"
            loading={uploading}
            disabled={isOffline}
          />
          {hasPhoto ? <Button label="Remove" kind="secondary" size="sm" disabled={isOffline} /> : null}
        </View>

        <Text variant="header" className="mt-4 text-center" numberOfLines={2}>
          {a.person.name}
        </Text>
        <Text variant="caption" tone="muted">
          @{a.person.username}
        </Text>
        <Text variant="caption" tone="ink2" className="mt-0.5">
          {a.email}
        </Text>
        {a.google ? <Tag label="Signed in with Google" className="mt-2 self-center" /> : null}
      </View>

      <View className="mt-6 flex-row gap-3">
        <Stat label="Friends" value={a.friends} />
        <Stat label="Groups" value={a.groups} />
      </View>
    </Sheet>
  );
}
