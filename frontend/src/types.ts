export interface Profile {
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  phone: string;
  premium: boolean;
  verified: boolean;
  bio: string;
  photos: number;
  registration_estimate: string;
}

export interface Security {
  two_fa: boolean | null;
  has_recovery: boolean | null;
  hint: string;
  account_ttl_days: number | null;
  sensitive_content: boolean | null;
  global_privacy: Record<string, boolean>;
}

export interface Session {
  device: string;
  platform: string;
  system: string;
  app: string;
  app_version: string;
  ip: string;
  country: string;
  date_created: string;
  date_active: string;
  current: boolean;
}

export interface WebSession {
  domain: string;
  browser: string;
  platform: string;
  ip: string;
  region: string;
  date_active: string;
}

export interface Contact {
  name: string;
  username: string;
  phone: string;
  id: number;
  mutual: boolean;
}

export interface Peer {
  name: string;
  rating: number;
}

export interface ChatItem {
  title: string;
  link: string;
  id: number;
}

export interface Report {
  generated_at: string;
  profile: Profile;
  security: Security;
  sessions: Session[];
  web_sessions: WebSession[];
  privacy: Record<string, string>;
  contacts: { count: number; deleted: number; mutual: number; list: Contact[] };
  top_peers: { people: Peer[]; bots: Peer[]; groups: Peer[]; channels: Peer[]; disabled: boolean };
  chats: {
    total: number; users: number; bots: number; groups: number; channels: number;
    drafts: number; folders: string[]; groups_list: ChatItem[]; channels_list: ChatItem[];
  };
  collections: { sticker_sets: number; saved_gifs: number; faved_stickers: number };
  extras: { stars: number | null; stories: number | null };
  analytics: {
    total_sent: number; by_hour: number[]; by_weekday: number[];
    top_chats: [string, number][]; top_words: [string, number][];
    top_emojis: [string, number][]; utc_offset: number;
  };
}
