export type Interest = {
  id: string;
  name: string;
  emoji: string;
  color: string; // tailwind gradient classes
  isRestricted?: boolean;
  minAge?: number | null;
  category?: string;
  description?: string;
};

export type Intention =
  | 'play'
  | 'learn'
  | 'teach'
  | 'build'
  | 'attend'
  | 'host'
  | 'friends'
  | 'date';

export type UserProfile = {
  id: string;
  name: string;
  age: number;
  location: string;
  bio: string;
  photos: string[]; // URLs from picsum or unsplash
  interests: Interest[];
  intentions: Record<string, Intention[]>; // interestId -> intentions
  prompts: { question: string; answer: string }[];
  badges: string[]; // 'Good Host', 'Fast Responder', etc.
  isVerified?: boolean;
  proof?: { type: string; label: string; url?: string }[];
};

export type Mission = {
  id: string;
  title: string;
  description: string;
  interest: Interest;
  host: Partial<UserProfile>;
  when: string;
  where: string;
  spotsLeft: number;
  totalSpots: number;
  tags: string[];
  createdAt: string;
};

export type Crew = {
  id: string;
  name: string;
  description: string;
  interest: Interest;
  members: number;
  maxMembers: number;
  tags: string[];
  isOpen: boolean;
};

export type Match = {
  id: string;
  profile: UserProfile;
  matchedAt: string;
  sharedInterests: Interest[];
  messages: ChatMessage[];
};

export type ChatMessage = {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
};

export type OnboardingData = {
  selectedInterests: Interest[];
  intentions: Record<string, Intention[]>;
  name: string;
  age: string;
  location: string;
  prompts: { question: string; answer: string }[];
  avatarIndex: number;
};

// ─── Suggestions / Roadmap ────────────────────────────────────────────────────

export type SuggestionStatus =
  | 'pending'
  | 'reviewing'
  | 'approved'
  | 'rejected'
  | 'launched'
  | 'wontdo';

export type SuggestionType = 'interest' | 'feature' | 'improvement' | 'bug';

export type Suggestion = {
  id: string;
  user_id: string | null;
  type: SuggestionType;
  title: string;
  description: string | null;
  use_case: string | null;
  votes_count: number;
  status: SuggestionStatus;
  admin_notes: string | null;
  roadmap_priority: number | null;
  is_anonymous: boolean;
  created_at: string;
  has_voted?: boolean;
};

export type RoadmapColumn = {
  id: string;
  label: string;
  emoji: string;
  statuses: SuggestionStatus[];
  color: string;
};

// ─── Supabase Database Types ──────────────────────────────────────────────────

type DbSuggestionRow = {
  id: string;
  user_id: string | null;
  type: SuggestionType;
  title: string;
  description: string | null;
  use_case: string | null;
  votes_count: number;
  status: SuggestionStatus;
  admin_notes: string | null;
  roadmap_priority: number | null;
  is_anonymous: boolean;
  created_at: string;
};

type DbSuggestionInsert = {
  id?: string;
  user_id?: string | null;
  type: SuggestionType;
  title: string;
  description?: string | null;
  use_case?: string | null;
  votes_count?: number;
  status?: SuggestionStatus;
  admin_notes?: string | null;
  roadmap_priority?: number | null;
  is_anonymous?: boolean;
  created_at?: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          display_name: string | null;
          bio: string | null;
          avatar_url: string | null;
          birth_date: string | null;
          age_verified: boolean;
          location_city: string | null;
          location_country: string | null;
          is_premium: boolean;
          reputation_score: number;
          created_at: string;
        };
        Insert: {
          id: string;
          username: string;
          display_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          birth_date?: string | null;
          age_verified?: boolean;
          location_city?: string | null;
          location_country?: string | null;
          is_premium?: boolean;
          reputation_score?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          display_name?: string | null;
          bio?: string | null;
          avatar_url?: string | null;
          birth_date?: string | null;
          age_verified?: boolean;
          location_city?: string | null;
          location_country?: string | null;
          is_premium?: boolean;
          reputation_score?: number;
          created_at?: string;
        };
      };
      suggestions: {
        Row: DbSuggestionRow;
        Insert: DbSuggestionInsert;
        Update: Partial<DbSuggestionRow>;
      };
      suggestion_votes: {
        Row: {
          id: string;
          suggestion_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          suggestion_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          suggestion_id?: string;
          user_id?: string;
          created_at?: string;
        };
      };
      swipes: {
        Row: {
          id: string;
          swiper_id: string;
          target_id: string;
          direction: 'like' | 'pass' | 'super';
          interest_context: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          swiper_id: string;
          target_id: string;
          direction: 'like' | 'pass' | 'super';
          interest_context?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          swiper_id?: string;
          target_id?: string;
          direction?: 'like' | 'pass' | 'super';
          interest_context?: string | null;
          created_at?: string;
        };
      };
      matches: {
        Row: {
          id: string;
          user1_id: string;
          user2_id: string;
          interest_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user1_id: string;
          user2_id: string;
          interest_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user1_id?: string;
          user2_id?: string;
          interest_id?: string | null;
          created_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          match_id: string;
          sender_id: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          match_id: string;
          sender_id: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          match_id?: string;
          sender_id?: string;
          content?: string;
          created_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: {
      increment_votes: { Args: { suggestion_id: string }; Returns: void };
      decrement_votes: { Args: { suggestion_id: string }; Returns: void };
    };
    Enums: Record<string, never>;
  };
};
