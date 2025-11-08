import { apiService } from './api';
import { 
  Reply, 
  CreateReplyData, 
  PaginatedResponse,
  ApiResponse 
} from '@/types';

export const repliesService = {
  // Get replies for a post
  getPostReplies: async (postId: string, filters: any = {}): Promise<PaginatedResponse<Reply>> => {
    const params = new URLSearchParams();
    
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    
    const queryString = params.toString();
    const url = queryString ? `/replies/post/${postId}?${queryString}` : `/replies/post/${postId}`;
    
    return apiService.get<PaginatedResponse<Reply>>(url);
  },

  // Get single reply
  getReply: async (id: string): Promise<{ success: boolean; reply: Reply }> => {
    return apiService.get<{ success: boolean; reply: Reply }>(`/replies/${id}`);
  },

  // Create new reply
  createReply: async (data: CreateReplyData, images?: File[]): Promise<{ success: boolean; reply: Reply }> => {
    const formData = new FormData();
    
    // Add text data
    formData.append('content', data.content);
    formData.append('post', data.post);
    if (data.parentReply) formData.append('parentReply', data.parentReply);
    if (data.isAnonymous !== undefined) formData.append('isAnonymous', data.isAnonymous.toString());
    
    // Add images
    if (images && images.length > 0) {
      images.forEach((image, index) => {
        formData.append('images', image);
      });
    }
    
    return apiService.upload<{ success: boolean; reply: Reply }>('/replies', formData);
  },

  // Update reply
  updateReply: async (id: string, data: Partial<CreateReplyData>, images?: File[]): Promise<{ success: boolean; reply: Reply }> => {
    const formData = new FormData();
    
    // Add text data
    if (data.content) formData.append('content', data.content);
    
    // Add images
    if (images && images.length > 0) {
      images.forEach((image, index) => {
        formData.append('images', image);
      });
    }
    
    return apiService.upload<{ success: boolean; reply: Reply }>(`/replies/${id}`, formData, {
      method: 'PUT',
    });
  },

  // Delete reply
  deleteReply: async (id: string): Promise<ApiResponse> => {
    return apiService.delete<ApiResponse>(`/replies/${id}`);
  },

  // Vote on reply
  voteReply: async (id: string, voteType: 'upvote' | 'downvote' | 'remove'): Promise<{ success: boolean; voteScore: number; userVote: string | null }> => {
    return apiService.post<{ success: boolean; voteScore: number; userVote: string | null }>(`/replies/${id}/vote`, { voteType });
  },

  // Accept reply (for question posts)
  acceptReply: async (id: string): Promise<ApiResponse> => {
    return apiService.post<ApiResponse>(`/replies/${id}/accept`);
  },
};
