import { apiService } from './api';
import { 
  LoginCredentials, 
  RegisterCredentials, 
  AuthResponse, 
  AuthUser,
  ApiResponse 
} from '@/types';

export const authService = {
  // Login user
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    return apiService.post<AuthResponse>('/auth/login', credentials);
  },

  // Register user
  register: async (credentials: RegisterCredentials): Promise<AuthResponse> => {
    return apiService.post<AuthResponse>('/auth/register', credentials);
  },

  // Logout user
  logout: async (): Promise<ApiResponse> => {
    return apiService.post<ApiResponse>('/auth/logout');
  },

  // Get current user
  getMe: async (): Promise<{ success: boolean; user: AuthUser }> => {
    return apiService.get<{ success: boolean; user: AuthUser }>('/auth/me');
  },

  // Update user details
  updateDetails: async (data: any): Promise<{ success: boolean; user: AuthUser }> => {
    return apiService.put<{ success: boolean; user: AuthUser }>('/auth/updatedetails', data);
  },

  // Update password
  updatePassword: async (data: { currentPassword: string; newPassword: string }): Promise<AuthResponse> => {
    return apiService.put<AuthResponse>('/auth/updatepassword', data);
  },

  // Forgot password
  forgotPassword: async (email: string): Promise<ApiResponse> => {
    return apiService.post<ApiResponse>('/auth/forgotpassword', { email });
  },

  // Reset password
  resetPassword: async (token: string, password: string): Promise<AuthResponse> => {
    return apiService.put<AuthResponse>(`/auth/resetpassword/${token}`, { password });
  },

  // Verify email
  verifyEmail: async (token: string): Promise<ApiResponse> => {
    return apiService.get<ApiResponse>(`/auth/verifyemail/${token}`);
  },

  // Resend verification email
  resendVerification: async (): Promise<ApiResponse> => {
    return apiService.post<ApiResponse>('/auth/resendverification');
  },

  // Google OAuth login
  googleLogin: (): void => {
    window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/auth/google`;
  },
};
