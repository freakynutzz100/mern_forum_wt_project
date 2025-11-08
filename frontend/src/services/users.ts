import { apiService } from './api';
import { 
  User, 
  UpdateProfileData, 
  UserStats,
  PaginatedResponse,
  ApiResponse 
} from '@/types';

export const usersService = {
  // Get user profile
  getUserProfile: async (id: string): Promise<{ success: boolean; user: User & { stats: UserStats; recentPosts: any[] } }> => {
    return apiService.get<{ success: boolean; user: User & { stats: UserStats; recentPosts: any[] } }>(`/users/${id}`);
  },

  // Get current user profile
  getMyProfile: async (): Promise<{ success: boolean; user: User & { stats: UserStats; bookmarkedPosts: any[] } }> => {
    return apiService.get<{ success: boolean; user: User & { stats: UserStats; bookmarkedPosts: any[] } }>('/users/me/profile');
  },

  // Update user profile
  updateProfile: async (data: UpdateProfileData): Promise<{ success: boolean; user: User }> => {
    return apiService.put<{ success: boolean; user: User }>('/users/me', data);
  },

  // Upload avatar
  uploadAvatar: async (image: File): Promise<{ success: boolean; message: string; profilePicture: string }> => {
    const formData = new FormData();
    formData.append('image', image);
    
    return apiService.upload<{ success: boolean; message: string; profilePicture: string }>('/users/me/avatar', formData);
  },

  // Get user posts
  getUserPosts: async (id: string, filters: any = {}): Promise<PaginatedResponse<any>> => {
    const params = new URLSearchParams();
    
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    
    const queryString = params.toString();
    const url = queryString ? `/users/${id}/posts?${queryString}` : `/users/${id}/posts`;
    
    return apiService.get<PaginatedResponse<any>>(url);
  },

  // Get user replies
  getUserReplies: async (id: string, filters: any = {}): Promise<PaginatedResponse<any>> => {
    const params = new URLSearchParams();
    
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    
    const queryString = params.toString();
    const url = queryString ? `/users/${id}/replies?${queryString}` : `/users/${id}/replies`;
    
    return apiService.get<PaginatedResponse<any>>(url);
  },

  // Search users
  searchUsers: async (query: string, filters: any = {}): Promise<PaginatedResponse<User>> => {
    const params = new URLSearchParams();
    
    params.append('q', query);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    
    const queryString = params.toString();
    const url = queryString ? `/users/search?${queryString}` : '/users/search';
    
    return apiService.get<PaginatedResponse<User>>(url);
  },

  // Deactivate account
  deactivateAccount: async (): Promise<ApiResponse> => {
    return apiService.delete<ApiResponse>('/users/me');
  },
};
