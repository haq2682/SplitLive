import { View } from 'react-native';

import { Button } from '@/components/Button';
import { ConversionPreview, CurrencyChips, InviteBox, MemberRow } from '@/components/GroupForm';
import { Sheet } from '@/components/Sheet';
import { ErrorState, StatusLine } from '@/components/StateViews';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { people } from '@/mocks/seed';

type Mode = 'edit' | 'view';
type Status = 'ready' | 'notFound' | 'error';

// Markup only. mode = edit for the owner, view for everyone else. Replace the constants with your state
const mode: Mode = 'edit';
const status: Status = 'ready';
const isOffline = false;
const currencyChanged = true;
const deleteArmed = false;
const formStatus = { text: 'Changes ready to save', tone: 'pos' as const, valid: true };

export default function EditGroup() {
  if (status !== 'ready') {
    return (
      <Sheet>
        <ErrorState
          title={status === 'notFound' ? 'Group not found' : 'Could not load this group'}
          body={
            status === 'notFound'
              ? 'It may have been deleted, or you are no longer in it.'
              : 'Check your connection and try again.'
          }
        />
      </Sheet>
    );
  }

  const editable = mode === 'edit';

  return (
    <Sheet
      title={editable ? 'Edit group' : 'Group details'}
      sub={
        editable
          ? 'Only you can change this group.'
          : 'Created by Sara. Only they can edit it. Everyone in it can add expenses.'
      }
      footer={
        editable ? (
          <>
            <StatusLine
              text={isOffline ? 'You are offline. Reconnect to save group changes.' : formStatus.text}
              tone={isOffline ? 'neg' : formStatus.tone}
            />
            <Button label="Save changes" className="mt-3" disabled={isOffline || !formStatus.valid} />
          </>
        ) : (
          <StatusLine text="Only Sara can change this group." />
        )
      }
    >
      <TextField
        label="Name"
        placeholder="Lisbon Trip, Flat 4B"
        defaultValue="Lisbon Trip"
        maxLength={40}
        editable={editable}
      />

      <Text variant="caption" tone="ink2" className="mb-1.5 mt-4">
        Currency
      </Text>
      <CurrencyChips value={currencyChanged ? 'GBP' : 'EUR'} disabled={!editable} />
      {editable && currencyChanged ? (
        <ConversionPreview text="1 EUR = 0.8600 GBP. 8 expenses and 1 payment convert. Total spent €825.95 becomes £710.33." />
      ) : null}

      {editable ? <InviteBox hasFriends suggestions={[people.omar, people.ayesha]} /> : null}

      <Text variant="caption" tone="muted" className="mt-6" accessibilityRole="header">
        Members (5) · 1 invited
      </Text>
      <View>
        <MemberRow person={people.you} isYou state="creator" editable={editable} />
        <MemberRow
          person={people.hamza}
          state="member"
          editable={editable}
          removeError="Hamza is owed €170.05. Settle up before removing."
        />
        <MemberRow person={people.sara} state="member" editable={editable} />
        <MemberRow person={people.bilal} state="member" editable={editable} openingSide="youOwe" openingValue="12.50" />
        <MemberRow
          person={people.omar}
          state="waiting"
          editable={editable}
          openingText={editable ? null : 'Opening balance: Omar owes you €20.00'}
        />
      </View>

      {editable ? (
        <Button
          label={deleteArmed ? 'Tap again to delete the group and its 8 expenses' : 'Delete group'}
          kind="destructive"
          className="mt-6"
        />
      ) : null}
    </Sheet>
  );
}
