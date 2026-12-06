import { ArrowRight } from 'lucide-react-native';
import { View } from 'react-native';

import { Avatar, type AvatarPerson } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { useColors } from '@/theme/colors';

type Person = AvatarPerson & { short: string };

// "You → Hamza   €166.60". Names truncate so the amount always stays on screen
export function PayerToRecipient({ from, to, amount }: { from: Person; to: Person; amount: string }) {
  const colors = useColors();

  return (
    <View className="flex-row items-center gap-2">
      <Avatar {...from} size="sm" />
      <Text variant="strong" numberOfLines={1} className="shrink">
        {from.short}
      </Text>
      <ArrowRight size={16} strokeWidth={1.5} color={colors.muted} />
      <Avatar {...to} size="sm" />
      <Text variant="strong" numberOfLines={1} className="shrink">
        {to.short}
      </Text>
      <Text variant="amount" className="ml-auto pl-2 text-lg leading-6">
        {amount}
      </Text>
    </View>
  );
}

type SuggestedProps = {
  from: Person;
  to: Person;
  amount: string;
  role: 'payer' | 'recipient' | 'other';
  pending?: boolean;
  recipientHasRequest?: boolean;
  onPaid?: () => void;
};

// A suggested payment. Ink outline when it involves you; only the payer gets "I paid"
export function SuggestedPaymentCard({ from, to, amount, role, pending, recipientHasRequest, onPaid }: SuggestedProps) {
  const text =
    role === 'payer'
      ? `You pay ${to.short}.`
      : role === 'recipient'
        ? recipientHasRequest
          ? 'Confirm it in the box above.'
          : `${from.short} says when they have paid. You then confirm that it arrived.`
        : `Only ${from.short} and ${to.short} can settle this one.`;

  return (
    <Card kind={role === 'other' ? 'card' : 'mine'} className="mb-3">
      <PayerToRecipient from={from} to={to} amount={amount} />
      <Text variant="caption" tone="ink2" className={role === 'payer' ? 'mb-3 mt-2' : 'mt-2'}>
        {text}
      </Text>
      {role === 'payer' ? (
        <Button
          label={pending ? `Waiting for ${to.short} to confirm` : `I paid ${to.short}`}
          disabled={pending}
          boxClassName="min-h-11"
          onPress={onPaid}
        />
      ) : null}
    </Card>
  );
}

type IncomingProps = { from: Person; me: Person; amount: string; onConfirm?: () => void; onReject?: () => void };

// Waiting for you: someone says they paid you
export function IncomingPaymentCard({ from, me, amount, onConfirm, onReject }: IncomingProps) {
  return (
    <Card kind="mine" className="mb-3">
      <PayerToRecipient from={from} to={me} amount={amount} />
      <Text variant="caption" tone="ink2" className="mb-3 mt-2">
        {from.short} says they paid you. Confirm only if the money has arrived.
      </Text>
      <View className="flex-row gap-2">
        <Button label="Confirm received" size="sm" className="flex-1 self-auto" onPress={onConfirm} />
        <Button label="Not received" kind="secondary" size="sm" className="flex-1 self-auto" onPress={onReject} />
      </View>
    </Card>
  );
}

type OutgoingProps = { me: Person; to: Person; amount: string; onCancel?: () => void };

// Waiting for confirmation: a dashed draft card, because a claim is not a fact yet
export function OutgoingPaymentCard({ me, to, amount, onCancel }: OutgoingProps) {
  return (
    <Card kind="draft" className="mb-3">
      <PayerToRecipient from={me} to={to} amount={amount} />
      <Text variant="caption" tone="ink2" className="mb-3 mt-2">
        You said you paid {to.short}. Waiting for {to.short} to confirm. Balances change only after that.
      </Text>
      <Button label="Cancel request" kind="secondary" size="sm" onPress={onCancel} />
    </Card>
  );
}
