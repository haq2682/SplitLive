// Static seed data (CLAUDE.md sections 6 and 10) so screens render before the API exists.
// Replace each use with real query data. Amounts are integer cents.

export const people = {
  you: { name: 'Abdur Rehman', short: 'You', username: 'abdur', color: 0 },
  hamza: { name: 'Hamza Raza', short: 'Hamza', username: 'hamza', color: 3 },
  sara: { name: 'Sara Khan', short: 'Sara', username: 'sara', color: 2 },
  bilal: { name: 'Bilal Ahmed', short: 'Bilal', username: 'bilal', color: 5 },
  omar: { name: 'Omar Farooq', short: 'Omar', username: 'omar', color: 1 },
  ayesha: { name: 'Ayesha Siddiqui', short: 'Ayesha', username: 'ayesha', color: 8 },
  zainab: { name: 'Zainab Noor', short: 'Zainab', username: 'zainab', color: 4 },
  daniyal: { name: 'Daniyal Shah', short: 'Daniyal', username: 'daniyal', color: 6 },
  maria: { name: 'Maria Costa', short: 'Maria', username: 'maria', color: 7 },
  tariq: { name: 'Tariq Mahmood', short: 'Tariq', username: 'tariq', color: 9 },
};

export type Person = (typeof people)[keyof typeof people];

// Landing card: Dinner at Time Out Market, exact split
export const landingReceipt = {
  merchant: 'Time Out Market',
  day: 'Mon 3 Oct',
  label: 'Dinner',
  totalCents: 11460,
  lines: [
    { name: 'Bacalhau à Brás', cents: 1850 },
    { name: 'Polvo grelhado', cents: 2400 },
    { name: 'Vinho verde ×2', cents: 1980 },
  ],
  moreLabel: '3 more items',
  moreCents: 4650,
  shares: [
    { person: people.you, cents: 3200 },
    { person: people.hamza, cents: 2860 },
    { person: people.sara, cents: 2400 },
    { person: people.bilal, cents: 3000 },
  ],
};

export const lisbon = {
  name: 'Lisbon Trip',
  currency: 'EUR',
  members: [people.you, people.hamza, people.sara, people.bilal],
  invitedCount: 0,
  spentCents: 82595,
  you: { netCents: -16660, paidCents: 6080, shareCents: 22740, openingCents: 0 },
};

export type FeedCaption = 'you owe' | 'you lent' | 'only you' | 'not involved' | 'settled' | 'you paid' | 'you got';

export type FeedItem =
  | {
      kind: 'expense';
      id: string;
      title: string;
      payer: Person;
      totalCents: number;
      time: string;
      items?: number;
      caption: FeedCaption;
      captionCents: number | null;
      pending?: boolean;
      failed?: boolean;
      flash?: boolean;
    }
  | {
      kind: 'settlement';
      id: string;
      from: Person;
      to: Person;
      cents: number;
      time: string;
      caption: FeedCaption;
    };

// Newest first, grouped by day label (Today, Yesterday, "Mon 3 Oct")
export const lisbonFeed: { title: string; data: FeedItem[] }[] = [
  {
    title: 'Today',
    data: [
      { kind: 'expense', id: 'e8', title: 'Coffee', payer: people.hamza, totalCents: 1180, time: '18:16', caption: 'you owe', captionCents: 295, flash: true },
      { kind: 'expense', id: 'e7', title: 'Surf lesson', payer: people.sara, totalCents: 12000, time: '14:16', caption: 'you owe', captionCents: 3600 },
    ],
  },
  {
    title: 'Yesterday',
    data: [
      { kind: 'expense', id: 'e6', title: 'Tram day passes', payer: people.you, totalCents: 2480, time: '18:16', caption: 'you lent', captionCents: 1860 },
      { kind: 'settlement', id: 's1', from: people.bilal, to: people.hamza, cents: 4000, time: '17:16', caption: 'settled' },
      { kind: 'expense', id: 'e5', title: 'Groceries', payer: people.bilal, totalCents: 4275, time: '12:40', items: 7, caption: 'you owe', captionCents: 1425 },
    ],
  },
  {
    title: 'Mon 3 Oct',
    data: [
      { kind: 'expense', id: 'e4', title: 'Dinner at Time Out Market', payer: people.sara, totalCents: 11460, time: '21:40', items: 6, caption: 'you owe', captionCents: 3200 },
      { kind: 'expense', id: 'e3', title: 'Rental car', payer: people.bilal, totalCents: 9600, time: '11:05', caption: 'you owe', captionCents: 3200 },
      { kind: 'expense', id: 'e2', title: 'Airport taxi', payer: people.you, totalCents: 3600, time: '09:30', caption: 'you lent', captionCents: 2700 },
      { kind: 'expense', id: 'e1', title: 'Airbnb', payer: people.hamza, totalCents: 38000, time: '08:50', caption: 'you owe', captionCents: 9500 },
    ],
  },
];

export type GroupCardData = {
  slug: string;
  name: string;
  currency: string;
  open: boolean;
  netCents: number | null;
  members: Person[];
  invitedCount: number;
  createdBy: string;
  isOwner: boolean;
  unread: number;
};

export const groups: GroupCardData[] = [
  { slug: 'lisbon-trip', name: 'Lisbon Trip', currency: 'EUR', open: true, netCents: -16660, members: lisbon.members, invitedCount: 0, createdBy: 'you', isOwner: true, unread: 2 },
  { slug: 'lahore-weekend', name: 'Lahore Weekend', currency: 'PKR', open: false, netCents: 326666, members: [people.you, people.omar, people.ayesha], invitedCount: 0, createdBy: 'you', isOwner: true, unread: 0 },
  { slug: 'flat-4b', name: 'Flat 4B', currency: 'GBP', open: false, netCents: 0, members: [people.sara, people.you, people.zainab], invitedCount: 0, createdBy: 'Sara', isOwner: false, unread: 0 },
];

export const invitations = [
  { id: 'i1', from: people.omar, group: 'Weekend Camp', currency: 'AED', openingText: 'Opening balance set by Omar: you owe Omar AED 25.00' },
];

export const friends = [
  { person: people.hamza, preview: 'Taxi from the airport was 36', mine: false, unread: 1 },
  { person: people.sara, preview: 'See you at 10', mine: true, unread: 0 },
  { person: people.bilal, preview: null, mine: false, unread: 0 },
  { person: people.omar, preview: null, mine: false, unread: 0 },
  { person: people.ayesha, preview: null, mine: false, unread: 0 },
];

export const incomingRequests = [{ id: 'r1', from: people.daniyal }];
export const sentRequests = [{ id: 'r2', to: people.maria }];
export const friendSuggestions = [people.tariq, people.zainab];

// Balances tab: most owed first. settledCents > 0 = got back, < 0 = paid back
export const lisbonBalances = [
  { person: people.hamza, netCents: 17005, paidCents: 39180, shareCents: 18175, settledCents: 4000, openingCents: 0 },
  { person: people.sara, netCents: 4320, paidCents: 23460, shareCents: 19140, settledCents: 0, openingCents: 0 },
  { person: people.bilal, netCents: -4665, paidCents: 13875, shareCents: 22540, settledCents: -4000, openingCents: 0 },
  { person: people.you, netCents: -16660, paidCents: 6080, shareCents: 22740, settledCents: 0, openingCents: 0 },
];

// Settle up: simplify() on the Lisbon balances
export const lisbonPayments = [
  { id: 'p1', from: people.you, to: people.hamza, cents: 16660 },
  { id: 'p2', from: people.bilal, to: people.sara, cents: 4320 },
  { id: 'p3', from: people.bilal, to: people.hamza, cents: 345 },
];
export const lisbonPairwiseDebts = 6;

// Requests: one you sent and are waiting on, one someone sent you to confirm
export const outgoingRequests = [{ id: 'q1', to: people.hamza, cents: 16660 }];
export const incomingPaymentRequests = [{ id: 'q2', from: people.sara, cents: 1200 }];

export const lisbonMaths = [
  'You owe the most (€166.60) and Hamza is owed the most (€170.05), so you pay Hamza €166.60.',
  'Bilal owes the most (€46.65) and Sara is owed the most (€43.20), so Bilal pays Sara €43.20.',
  'Bilal still owes €3.45 and Hamza is still owed €3.45, so Bilal pays Hamza €3.45.',
];

// Expense detail: Dinner at Time Out Market (exact split, 6 items + tax/tip)
export const dinnerDetail = {
  id: 'e4',
  title: 'Dinner at Time Out Market',
  totalCents: 11460,
  payer: people.sara,
  addedBy: people.sara,
  when: 'Mon 3 Oct, 21:40',
  splitType: 'exact' as const,
  source: 'receipt_scan' as const,
  status: 'synced' as 'synced' | 'pending' | 'failed',
  failReason: null as string | null,
  idempotencyKey: '7f3c2a9e-5b1d-4e8a-9c6f-2d4b8e1a0f53',
  items: [
    { name: 'Bacalhau à Brás', cents: 1850 },
    { name: 'Polvo grelhado', cents: 2400 },
    { name: 'Vinho verde ×2', cents: 1980 },
    { name: 'Pastéis de nata ×4', cents: 600 },
    { name: 'Tuna steak', cents: 2250 },
    { name: 'Water ×2', cents: 1800 },
  ],
  otherCents: 580,
  shares: [
    { person: people.you, cents: 3200, detail: null as string | null },
    { person: people.hamza, cents: 2860, detail: null as string | null },
    { person: people.sara, cents: 2400, detail: null as string | null },
    { person: people.bilal, cents: 3000, detail: null as string | null },
  ],
};

export const quickLabels = ['Dinner', 'Taxi', 'Groceries', 'Tickets', 'Coffee'];

// A chat message: text bubble, or an expense posted to the group
export type ChatMessage =
  | { kind: 'text'; id: string; sender: Person; body: string; time: string; status?: 'sending' | 'sent' | 'waiting' | 'failed' }
  | { kind: 'expense'; id: string; sender: Person; title: string; amountCents: number; shareCents: number; time: string }
  | { kind: 'day'; id: string; label: string };

// Oldest first; the screen reverses it for the inverted list
export const lisbonChat: ChatMessage[] = [
  { kind: 'day', id: 'd1', label: 'Yesterday' },
  { kind: 'text', id: 'm1', sender: people.sara, body: 'Who has the Airbnb code?', time: '09:12' },
  { kind: 'text', id: 'm2', sender: people.you, body: 'It is 4821, front door and the box', time: '09:14', status: 'sent' },
  { kind: 'day', id: 'd2', label: 'Today' },
  { kind: 'text', id: 'm3', sender: people.hamza, body: 'Taxi from the airport was 36', time: '14:02' },
  { kind: 'text', id: 'm4', sender: people.hamza, body: 'Adding it now', time: '14:02' },
  { kind: 'expense', id: 'm5', sender: people.hamza, title: 'Airport taxi', amountCents: 3600, shareCents: 900, time: '14:03' },
  { kind: 'text', id: 'm6', sender: people.you, body: "Thanks. I'll get the tram passes tomorrow", time: '14:05', status: 'sent' },
  { kind: 'text', id: 'm7', sender: people.sara, body: 'Surf lesson booked for 10:00', time: '14:16' },
  { kind: 'text', id: 'm8', sender: people.you, body: 'Perfect, see you there', time: '14:20', status: 'sending' },
];

export const hamzaChat: ChatMessage[] = [
  { kind: 'day', id: 'd1', label: 'Today' },
  { kind: 'text', id: 'h1', sender: people.hamza, body: 'Did you see the Lisbon totals?', time: '11:40' },
  { kind: 'text', id: 'h2', sender: people.you, body: 'Yes, I will settle up tonight', time: '11:42', status: 'sent' },
  { kind: 'text', id: 'h3', sender: people.hamza, body: 'Taxi from the airport was 36', time: '14:02' },
];

export const account = {
  person: { ...people.you, uri: null as string | null },
  email: 'abdur@example.com',
  google: false,
  friends: 5,
  groups: 3,
};
