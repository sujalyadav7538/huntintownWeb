export interface UserSocialLinks {
  github?: string;
  linkedin?: string;
  twitter?: string;
  website?: string;
  instagram?: string;
  facebook?: string;
  youtube?: string;
}

export interface UserLocation {
  type: "Point";
  coordinates: [number, number]; // [longitude, latitude]
}

/**
 * The API mirrors every Mongo `_id` onto `id` (see sujal/middlewares/serializeIds.js),
 * so both are present on documents coming from the backend. Prefer `_id`; `id` is
 * declared because a lot of the UI reads it.
 */
export interface User {
  // Identity
  _id: string;
  id?: string;

  // Authentication / basic profile
  email?: string;
  name: string;
  bio?: string;
  about?: string;
  role?: string;

  // ShowCase
  showcase?: ShowCase;

  // Images
  avatar?: string;
  avatar_public_id?: string;
  coverImage?: string;
  coverImage_public_id?: string;

  // Contact
  phone?: string;
  website?: string;
  socialLinks?: UserSocialLinks;

  // Skills
  skills?: string[];
  services?: string[];

  // Address
  address?: string;
  location?: UserLocation;

  // Reputation mirrored onto the user document by the metric service
  rating?: number;
  trustscore?: number;

  // Verification
  isEmailVerified?: boolean;
  isPhoneVerified?: boolean;
  isGovernmentVerified?: boolean;
  governmentVerificationStatus?: string;

  // Account
  isActive?: boolean;
  googleId?: string | null;
  isOnline?: boolean;
  lastSeen?: string;

  // Relations
  // showcase?: string | UserShowcase;

  // Metrics
  metric?: UserMetric;
  badges?: UserBadgeItem[];

  // Timestamps
  createdAt?: string;
  updatedAt?: string;
  joinedAt?: string;
}

// ── Reputation System ─────────────────────────────────────────────────────────

export interface UserMetric {
  reviewMetrics: {
    averageRating: number;
    totalReviews: number;
    totalStars: number;
    score: number;
  };
  profileMetrics: {
    completion: number;
    calculationVersion?: number;
    score: number;
  };
  helperMetrics: {
    responsesSubmitted: number;
    responsesAccepted: number;
    responsesContacted: number;
    contactScore: number;
    acceptanceScore: number;
    completedResponses: number;
    chatCompletedResponses?: number;
    cancelledResponses: number;
    completionScore: number;
    score?: number;
  };
  hunterMetrics: {
    postsCreated: number;
    postsCompleted: number;
    postsCancelled: number;
    completionScore: number;
    responsesReceived: number;
    responsesAccepted: number;
    responsesContacted: number;
    contactScore: number;
    acceptanceScore: number;
    score?: number;
  };
  responseMetrics: {
    responseScore: number;
    hunter: {
      totalResponseTime: number;
      totalResponses: number;
      averageResponseTime: number;
      responseScore?: number;
    };
    helper: {
      totalResponseTime: number;
      totalResponses: number;
      averageResponseTime: number;
      responseScore?: number;
    };
  };
  activityMetrics: {
    activeDays: number;
    postsCreated?: number;
    responsesSubmitted?: number;
    conversationsStarted?: number;
    lastActiveAt?: string | null;
  };
  trustScore: number;
}

export interface UserBadgeItem {
  badgeId: string;
  level: "bronze" | "silver" | "gold" | string;
  earnedAt: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  rarity: "common" | "rare" | "epic" | "legendary" | string;
}

export interface Comment {
  _id: string;
  id?: string;
  postId: string;
  author: User;
  content: string;
  createdAt: string;
  isOffer?: boolean;
  offerBudget?: string;
  offerDuration?: string;
  answers?: { question: string; answer: string }[];
}

/** Matches responseSchema in backend */
export interface Response {
  _id: string;
  id?: string;
  postId: string;
  respondedBy: User;
  message: string;
  answers: { question: string; answer: string }[];
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  _id: string;
  id?: string;
  title: string;
  description: string;
  category: string;
  /** Human-readable address */
  address: string;
  /** GeoJSON location object */
  location: {
    type: "Point";
    coordinates: [number, number]; // [longitude, latitude]
  };
  type?: "help_needed" | "offer_help";
  /** Set by the API: urgent wording or timeline, posted within the last 3 days. */
  isUrgent?: boolean;
  /** Present when the listing was found through a location search. */
  distanceKm?: number;
  budget?: string;
  timeline?: string;
  author: User;
  createdAt: string;
  expiresAt: string;
  expiryDays?: number;
  questions?: string[];
  images?: string[];
  contactMethods?: {
    whatsApp?: boolean;
    phone?: boolean;
    chat?: boolean;
  };
  /** Raw backend status values */
  status: "live" | "in_progress" | "completed" | "expired" | "cancelled";
  comments: Comment[];
  responsesCount: number;
}

export interface Message {
  _id: string;
  id?: string;
  conversationId: string;
  sender: {
    _id: string;
    id?: string;
    name: string;
    avatar: string;
  };
  text: string;
  content?: string;
  messageType?: "text" | "image" | "video" | "audio" | "document";
  attachment?: {
    url?: string;
    publicId?: string;
    fileName?: string;
    mimeType?: string;
    size?: number;
    thumbnail?: string;
  };
  isRead: boolean;
  readBy?: string[];
  createdAt: string;
  updatedAt?: string;
  /** Frontend-only: tracks optimistic send lifecycle */
  sendStatus?: "sending" | "sent" | "failed";
}

export interface Conversation {
  _id: string;
  id?: string;
  post?: {
    _id: string;
    title: string;
    category: string;
    budget?: string;
    location?: string;
    status?: string;
  };
  offerId?: string;
  responseId?: string;
  participants: User[];
  status: string;
  lastMessage?: string;
  lastMessageAt?: string;
  /** Number of messages not yet read by the current user. */
  unreadCount?: number;
}

/** Aggregated post entry returned by GET /api/chat/posts — used in the messaging post picker */
export interface ChatPost {
  _id: string;
  id?: string;
  title: string;
  category: string;
  budget?: string;
  location?: string;
  status: string;
  conversationCount: number;
  lastMessageAt?: string;
}

export interface ActivityPost {
  _id: string;
  id?: string;
  title: string;
  description: string;
  category: string;
  address?: string;
  budget?: string;
  timeline?: string;
  status: string;
  expiresAt: string;
  questions?: string[];
  author: {
    _id: string;
    id?: string;
    name: string;
    avatar: string;
    role?: string;
    rating?: number;
    trustscore?: number;
    isGovernmentVerified?: boolean;
  };
}

export interface ActivityResponse {
  _id: string;
  id?: string;
  postId: ActivityPost;
  message: string;
  answers: { question: string; answer: string }[];
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
  createdAt: string;
  updatedAt: string;
  acceptedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  hasReviewedOwner?: boolean;
}

export interface ShowcaseLink {
  label: string;
  url: string;
}

export interface ShowcaseMedia {
  url: string;
  public_id?: string;
}

export interface ShowcaseItem {
  _id: string;
  id?: string;
  type: ShowcaseType;
  title: string;
  subtitle?: string;
  description?: string;
  organization?: string;
  role?: string;
  location?: string;
  currentlyActive?: boolean;
  startDate?: string | Date | null;
  endDate?: string | Date | null;
  coverImage?: string;
  coverImage_public_id?: string;
  gallery?: ShowcaseMedia[];
  skills?: string[];
  tags?: string[];
  links?: ShowcaseLink[];
  metadata?: {
    client?: string;
    credential?: string;
    year?: string;
    duration?: string;
    result?: string;
    category?: string;
  };
}

export interface ShowCase{
  _id:string;
  items:ShowcaseItem[]
}



export type ShowcaseType =
  | "work"
  | "project"
  | "service"
  | "business"
  | "achievement"
  | "skill"
  | "experience"
  | "product"
  | "portfolio"
  | "feed"
  | "other";
