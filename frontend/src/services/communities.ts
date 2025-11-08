import { apiService } from './api';
import { 
  Community, 
  CreateCommunityData, 
  CommunityFilters, 
  PaginatedResponse,
  ApiResponse 
} from '@/types';

export const communitiesService = {
  // Get all communities
  getCommunities: async (filters: CommunityFilters = {}): Promise<PaginatedResponse<Community>> => {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    
    const queryString = params.toString();
    const url = queryString ? `/communities?${queryString}` : '/communities';
    
    return apiService.get<PaginatedResponse<Community>>(url);
  },

  // Get single community
  getCommunity: async (id: string): Promise<{ success: boolean; community: Community }> => {
    return apiService.get<{ success: boolean; community: Community }>(`/communities/${id}`);
  },

  // Create new community
  createCommunity: async (data: CreateCommunityData, banner?: File, icon?: File): Promise<{ success: boolean; community: Community }> => {
    const formData = new FormData();
    
    // Add text data
    formData.append('name', data.name);
    formData.append('displayName', data.displayName);
    formData.append('description', data.description);
    if (data.rules) formData.append('rules', JSON.stringify(data.rules));
    if (data.tags) formData.append('tags', JSON.stringify(data.tags));
    if (data.isPrivate !== undefined) formData.append('isPrivate', data.isPrivate.toString());
    
    // Add images
    if (banner) formData.append('banner', banner);
    if (icon) formData.append('icon', icon);
    
    return apiService.upload<{ success: boolean; community: Community }>('/communities', formData);
  },

  // Update community
  updateCommunity: async (id: string, data: Partial<CreateCommunityData>, banner?: File, icon?: File): Promise<{ success: boolean; community: Community }> => {
    const formData = new FormData();
    
    // Add text data
    if (data.displayName) formData.append('displayName', data.displayName);
    if (data.description) formData.append('description', data.description);
    if (data.rules) formData.append('rules', JSON.stringify(data.rules));
    if (data.tags) formData.append('tags', JSON.stringify(data.tags));
    if (data.isPrivate !== undefined) formData.append('isPrivate', data.isPrivate.toString());
    
    // Add images
    if (banner) formData.append('banner', banner);
    if (icon) formData.append('icon', icon);
    
    return apiService.upload<{ success: boolean; community: Community }>(`/communities/${id}`, formData, {
      method: 'PUT',
    });
  },

  // Join community
  joinCommunity: async (id: string): Promise<ApiResponse> => {
    return apiService.post<ApiResponse>(`/communities/${id}/join`);
  },

  // Leave community
  leaveCommunity: async (id: string): Promise<ApiResponse> => {
    return apiService.post<ApiResponse>(`/communities/${id}/leave`);
  },

  // Get community posts
  getCommunityPosts: async (id: string, filters: any = {}): Promise<PaginatedResponse<any>> => {
    const params = new URLSearchParams();
    
    if (filters.type) params.append('type', filters.type);
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    
    const queryString = params.toString();
    const url = queryString ? `/communities/${id}/posts?${queryString}` : `/communities/${id}/posts`;
    
    return apiService.get<PaginatedResponse<any>>(url);
  },

  // Get community members
  getCommunityMembers: async (id: string, filters: any = {}): Promise<PaginatedResponse<any>> => {
    const params = new URLSearchParams();
    
    if (filters.role) params.append('role', filters.role);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    
    const queryString = params.toString();
    const url = queryString ? `/communities/${id}/members?${queryString}` : `/communities/${id}/members`;
    
    return apiService.get<PaginatedResponse<any>>(url);
  },
};
