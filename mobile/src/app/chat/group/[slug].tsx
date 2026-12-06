import { ChatUnavailable, ChatView } from '@/components/Chat';
import { lisbon, lisbonChat, people } from '@/mocks/seed';

// Markup only. Replace with the group from the route param, your messages query and the socket state.
// `available` is false when you are no longer a member (the chat closes)
const available = true;
const typingNames: string[] = ['Sara'];

export default function GroupChat() {
  if (!available) return <ChatUnavailable />;

  const sub =
    typingNames.length === 1
      ? `${typingNames[0]} is typing`
      : typingNames.length > 1
        ? `${typingNames.join(' and ')} are typing`
        : `${lisbon.members.length} members`;

  return (
    <ChatView
      header={{ title: lisbon.name, sub, people: lisbon.members, infoHref: '/chat-info/group/lisbon-trip' }}
      currency={lisbon.currency}
      messages={lisbonChat}
      me={people.you}
      isGroup
      placeholder={`Message ${lisbon.name}`}
      emptyName={lisbon.name}
      connection="live"
    />
  );
}
