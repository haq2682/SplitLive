import { ChatUnavailable, ChatView } from '@/components/Chat';
import { hamzaChat, people } from '@/mocks/seed';

// Markup only. Replace with the friend from the route param, your messages query and the socket state.
// `available` is false when you are no longer friends (the chat closes)
const available = true;
const typing = false;

export default function FriendChat() {
  const friend = people.hamza;
  if (!available) return <ChatUnavailable />;

  return (
    <ChatView
      header={{
        title: friend.name,
        sub: typing ? `${friend.short} is typing` : `@${friend.username}`,
        people: [friend],
        infoHref: `/chat-info/friend/${friend.username}`,
      }}
      messages={hamzaChat}
      me={people.you}
      isGroup={false}
      placeholder={`Message ${friend.short}`}
      emptyName={friend.short}
      connection="live"
    />
  );
}
