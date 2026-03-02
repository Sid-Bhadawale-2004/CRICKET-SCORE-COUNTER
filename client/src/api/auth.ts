import api from './api';
import type { AxiosError } from 'axios';

// Get auth configuration (strategy and OAuth config if applicable)
// Endpoint: GET /api/auth/config
// Response: { strategy: 'email' | 'pythagora_oauth', oauth?: { authorizeUrl, clientId, redirectUri, scope } }
export async function getAuthConfig() {
  try {
    const response = await api.get('/api/auth/config');
    return response.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string }>;
    const message = err.response?.data?.message || err.message || 'Failed to load auth config';
    console.error('Error fetching auth config:', err);
    throw new Error(message);
  }
}

// Description: Login user functionality (email/password)
// Endpoint: POST /api/auth/login
// Request: { email: string, password: string }
// Response: User fields spread at root level + { accessToken: string, refreshToken: string }
export async function login(email: string, password: string) {
  try {
    const response = await api.post('/api/auth/login', { email, password });
    return response.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string }>;
    const message = err.response?.data?.message || err.message || 'Login failed';
    console.error('Login error:', err);
    throw new Error(message);
  }
}

// Description: Register user functionality
// Endpoint: POST /api/auth/register
// Request: { email: string, password: string }
// Response: { email: string }
export async function register(email: string, password: string) {
  try {
    const response = await api.post('/api/auth/register', {email, password});
    return response.data;
  } catch (error) {
    const err = error as AxiosError<{ message?: string }>;
    const message = err.response?.data?.message || err.message || 'Registration failed';
    throw new Error(message);
  }
}

// Description: Logout
// Endpoint: POST /api/auth/logout
// Request: {}
// Response: { success: boolean, message: string }
export async function logout() {
  try {
    return await api.post('/api/auth/logout');
  } catch (error) {
    const err = error as AxiosError<{ message?: string }>;
    const message = err.response?.data?.message || err.message || 'Logout failed';
    throw new Error(message);
  }
}
