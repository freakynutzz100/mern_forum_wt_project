import { apiService } from './api';
import { 
  Post, 
  CreatePostData, 
  PostFilters, 
  PaginatedResponse,
  ApiResponse 
} from '@/types';

export const postsService = {
  // Get all posts
  getPosts: async (filters: PostFilters = {}): Promise<PaginatedResponse<Post>> => {
    const params = new URLSearchParams();
    
    if (filters.community) params.append('community', filters.community);
    if (filters.type) params.append('type', filters.type);
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.search) params.append('search', filters.search);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    
    const queryString = params.toString();
    const url = queryString ? `/posts?${queryString}` : '/posts';
    
    return apiService.get<PaginatedResponse<Post>>(url);
  },

  // Get single post
  getPost: async (id: string): Promise<{ success: boolean; post: Post }> => {
    return apiService.get<{ success: boolean; post: Post }>(`/posts/${id}`);
  },

  // Create new post
  createPost: async (data: CreatePostData, images?: File[]): Promise<{ success: boolean; post: Post }> => {
    const formData = new FormData();
    
    // Add text data
    formData.append('title', data.title);
    formData.append('content', data.content);
    formData.append('community', data.community);
    if (data.type) formData.append('type', data.type);
    if (data.tags) formData.append('tags', JSON.stringify(data.tags));
    if (data.isAnonymous !== undefined) formData.append('isAnonymous', data.isAnonymous.toString());
    
    // Add images
    if (images && images.length > 0) {
      images.forEach((image, index) => {
        formData.append('images', image);
      });
    }
    
    return apiService.upload<{ success: boolean; post: Post }>('/posts', formData);
  },

  // Update post
  updatePost: async (id: string, data: Partial<CreatePostData>, images?: File[]): Promise<{ success: boolean; post: Post }> => {
    const formData = new FormData();
    
    // Add text data
    if (data.title) formData.append('title', data.title);
    if (data.content) formData.append('content', data.content);
    if (data.type) formData.append('type', data.type);
    if (data.tags) formData.append('tags', JSON.stringify(data.tags));
    
    // Add images
    if (images && images.length > 0) {
      images.forEach((image, index) => {
        formData.append('images', image);
      });
    }
    
    return apiService.upload<{ success: boolean; post: Post }>(`/posts/${id}`, formData, {
      method: 'PUT',
    });
  },

  // Delete post
  deletePost: async (id: string): Promise<ApiResponse> => {
    return apiService.delete<ApiResponse>(`/posts/${id}`);
  },

  // Vote on post
  votePost: async (id: string, voteType: 'upvote' | 'downvote' | 'remove'): Promise<{ success: boolean; voteScore: number; userVote: string | null }> => {
    return apiService.post<{ success: boolean; voteScore: number; userVote: string | null }>(`/posts/${id}/vote`, { voteType });
  },

  // Bookmark post
  bookmarkPost: async (id: string): Promise<{ success: boolean; isBookmarked: boolean }> => {
    return apiService.post<{ success: boolean; isBookmarked: boolean }>(`/posts/${id}/bookmark`);
  },

  // Get trending posts
  getTrendingPosts: async (limit: number = 10, timeframe: string = 'week'): Promise<{ success: boolean; posts: Post[] }> => {
    return apiService.get<{ success: boolean; posts: Post[] }>(`/posts/trending?limit=${limit}&timeframe=${timeframe}`);
  },
};
