// User types
export interface User {
  _id: string;
  username: string;
  email: string;
  profilePicture?: string;
  bio?: string;
  location?: string;
  website?: string;
  isEmailVerified: boolean;
  reputation: number;
  badges: Badge[];
  preferences: UserPreferences;
  createdAt: string;
  lastLogin: string;
}

export interface Badge {
  type: 'bronze' | 'silver' | 'gold' | 'platinum';
  name: string;
  description: string;
  earnedAt: string;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  notifications: {
    email: boolean;
    push: boolean;
  };
}

export interface UserStats {
  posts: number;
  replies: number;
  communities: number;
}

// Community types
export interface Community {
  _id: string;
  name: string;
  displayName: string;
  description: string;
  banner?: string;
  icon?: string;
  rules: CommunityRule[];
  creator: User;
  moderators: User[];
  members: CommunityMember[];
  memberCount: number;
  postCount: number;
  isPrivate: boolean;
  isActive: boolean;
  tags: string[];
  settings: CommunitySettings;
  createdAt: string;
  updatedAt: string;
  isMember?: boolean;
  isModerator?: boolean;
}

export interface CommunityRule {
  title: string;
  description: string;
}

export interface CommunityMember {
  user: User;
  joinedAt: string;
  role: 'member' | 'moderator' | 'admin';
}

export interface CommunitySettings {
  allowPosts: boolean;
  allowReplies: boolean;
  requireApproval: boolean;
  allowImages: boolean;
}

// Post types
export interface Post {
  _id: string;
  title: string;
  content: string;
  author: User;
  community: Community;
  images: PostImage[];
  upvotes: Vote[];
  downvotes: Vote[];
  bookmarks: Bookmark[];
  replyCount: number;
  lastReplyAt?: string;
  lastReplyBy?: User;
  acceptedReply?: string;
  poll?: Poll;
  voteScore: number;
  userVote?: 'upvote' | 'downvote' | null;
  isBookmarked?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PostImage {
  url: string;
  publicId: string;
  caption?: string;
}

export interface Vote {
  user: string;
  votedAt: string;
}

export interface Bookmark {
  user: string;
  bookmarkedAt: string;
}

export interface Poll {
  question: string;
  options: PollOption[];
  expiresAt?: string;
  allowMultiple: boolean;
}

export interface PollOption {
  text: string;
  votes: Vote[];
}

// Reply types
export interface Reply {
  _id: string;
  content: string;
  author: User;
  post: string | Post;
  parentReply?: string | Reply;
  images: PostImage[];
  status: 'published' | 'deleted' | 'hidden';
  isAccepted: boolean;
  isAnonymous: boolean;
  upvotes: Vote[];
  downvotes: Vote[];
  replyCount: number;
  lastReplyAt?: string;
  mentions: User[];
  voteScore: number;
  userVote?: 'upvote' | 'downvote' | null;
  replies?: Reply[];
  createdAt: string;
  updatedAt: string;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  username: string;
  email: string;
  password: string;
}

export interface AuthUser {
  _id: string;
  username: string;
  email: string;
  profilePicture?: string;
  isEmailVerified: boolean;
  reputation: number;
  preferences: UserPreferences;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: AuthUser;
}

// Form types
export interface CreatePostData {
  title: string;
  content: string;
  community: string;
  type?: 'question' | 'discussion' | 'announcement' | 'poll';
  tags?: string[];
  isAnonymous?: boolean;
}

export interface CreateReplyData {
  content: string;
  post: string;
  parentReply?: string;
  isAnonymous?: boolean;
}

export interface CreateCommunityData {
  name: string;
  displayName: string;
  description: string;
  rules?: CommunityRule[];
  tags?: string[];
  isPrivate?: boolean;
}

export interface UpdateProfileData {
  username?: string;
  bio?: string;
  location?: string;
  website?: string;
  preferences?: Partial<UserPreferences>;
}

// Search and filter types
export interface SearchParams {
  q?: string;
  type?: 'posts' | 'users' | 'communities' | 'all';
  page?: number;
  limit?: number;
}

export interface PostFilters {
  community?: string;
  type?: string;
  sort?: 'newest' | 'oldest' | 'popular' | 'trending';
  search?: string;
  page?: number;
  limit?: number;
}

export interface CommunityFilters {
  search?: string;
  sort?: 'newest' | 'oldest' | 'popular' | 'name';
  page?: number;
  limit?: number;
}

// Theme types
export type Theme = 'light' | 'dark' | 'auto';

// Notification types
export interface Notification {
  _id: string;
  type: 'like' | 'reply' | 'mention' | 'follow' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  data?: any;
}

// Error types
export interface ApiError {
  success: false;
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

// File upload types
export interface UploadedFile {
  file: File;
  preview: string;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

// Component prop types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface LoadingProps extends BaseComponentProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export interface ModalProps extends BaseComponentProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>;
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};
