import { View } from 'react-native';

import { Button } from '@/components/Button';
import { CurrencyChips, InviteBox, MemberRow } from '@/components/GroupForm';
import { Sheet } from '@/components/Sheet';
import { StatusLine } from '@/components/StateViews';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { people } from '@/mocks/seed';

// Markup only. Your form state replaces these; default currency for a new group is EUR
const isOffline = false;
const invitees = [people.hamza, people.sara];
const status = { text: 'Ready to create', tone: 'pos' as const, valid: true };

export default function AddGroup() {
  return (
    <Sheet
      title="Add group"
      sub="Pick a name, a currency and which friends to invite."
      footer={
        <>
          <StatusLine
            text={isOffline ? 'You are offline. Reconnect to save group changes.' : status.text}
            tone={isOffline ? 'neg' : status.tone}
          />
          <Button label="Create group" className="mt-3" disabled={isOffline || !status.valid} />
        </>
      }
    >
      <TextField label="Name" placeholder="Lisbon Trip, Flat 4B" maxLength={40} returnKeyType="next" />

      <Text variant="caption" tone="ink2" className="mb-1.5 mt-4">
        Currency
      </Text>
      <CurrencyChips value="EUR" />

      <InviteBox hasFriends suggestions={[people.bilal, people.omar, people.ayesha]} />

      <Text variant="caption" tone="muted" className="mt-6" accessibilityRole="header">
        {`Members (${invitees.length + 1}) · ${invitees.length} invited`}
      </Text>
      <View>
        <MemberRow person={people.you} isYou state="creator" editable />
        {invitees.map((p) => (
          <MemberRow key={p.username} person={p} state="toInvite" editable />
        ))}
      </View>
    </Sheet>
  );
}
