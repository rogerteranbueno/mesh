// ─── Supabase Database Types ──────────────────────────────────────────────────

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
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'reputation_score' | 'is_premium' | 'age_verified'> & {
          reputation_score?: number;
          is_premium?: boolean;
          age_verified?: boolean;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Row']>;
      };
      interests: {
        Row: {
          id: string;
          name: string;
          slug: string;
          emoji: string | null;
          description: string | null;
          category: string | null;
          is_restricted: boolean;
          min_age: number | null;
          tags: string[] | null;
          is_active: boolean;
          suggestion_id: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['interests']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['interests']['Row']>;
      };
      user_interests: {
        Row: {
          id: string;
          user_id: string;
          interest_id: string;
          intention: string[] | null;
          intensity: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['user_interests']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['user_interests']['Row']>;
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
        Insert: Omit<Database['public']['Tables']['swipes']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['swipes']['Row']>;
      };
      matches: {
        Row: {
          id: string;
          user1_id: string;
          user2_id: string;
          interest_id: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['matches']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['matches']['Row']>;
      };
      messages: {
        Row: {
          id: string;
          match_id: string;
          sender_id: string;
          content: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['messages']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['messages']['Row']>;
      };
      missions: {
        Row: {
          id: string;
          creator_id: string;
          title: string;
          description: string | null;
          interest_id: string | null;
          location: string | null;
          date_time: string | null;
          max_participants: number;
          is_public: boolean;
          status: 'open' | 'full' | 'closed' | 'done';
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['missions']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['missions']['Row']>;
      };
      suggestions: {
        Row: {
          id: string;
          user_id: string | null;
          type: 'interest' | 'feature' | 'improvement' | 'bug';
          title: string;
          description: string | null;
          use_case: string | null;
          votes_count: number;
          status: 'pending' | 'reviewing' | 'approved' | 'rejected' | 'launched' | 'wontdo';
          admin_notes: string | null;
          roadmap_priority: number | null;
          is_anonymous: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['suggestions']['Row'], 'id' | 'created_at' | 'votes_count'> & {
          id?: string;
          created_at?: string;
          votes_count?: number;
        };
        Update: Partial<Database['public']['Tables']['suggestions']['Row']>;
      };
      suggestion_votes: {
        Row: {
          id: string;
          suggestion_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['suggestion_votes']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['suggestion_votes']['Row']>;
      };
      crews: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          interest_id: string | null;
          creator_id: string;
          avatar_url: string | null;
          is_private: boolean;
          max_members: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['crews']['Row'], 'id' | 'created_at'> & {
          id?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['crews']['Row']>;
      };
      crew_members: {
        Row: {
          crew_id: string;
          user_id: string;
          role: 'admin' | 'moderator' | 'member';
          joined_at: string;
        };
        Insert: Omit<Database['public']['Tables']['crew_members']['Row'], 'joined_at'> & {
          role?: 'admin' | 'moderator' | 'member';
          joined_at?: string;
        };
        Update: Partial<Database['public']['Tables']['crew_members']['Row']>;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};

// ─── App Types ──────────────────────────────────────────────────────────────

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
  photos: string[];
  interests: Interest[];
  intentions: Record<string, Intention[]>;
  prompts: { question: string; answer: string }[];
  badges: string[];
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
  has_voted?: boolean; // client-side derived
};

export type RoadmapColumn = {
  id: string;
  label: string;
  emoji: string;
  statuses: SuggestionStatus[];
  color: string;
};
