// src/api/index.ts
import axios from 'axios';
import { fetchInterceptor, setupAxiosInterceptor, SessionManager } from '@mapnests/gateway-web-sdk';
import { API_BASE_URL } from '../config';

// 1. Users via Fetch interceptor (automatic session handling)
export const getUser = () => fetchInterceptor(`${API_BASE_URL}/api/user`);

// 2. Products via Axios interceptor (automatic session handling)
export const axiosInstance = setupAxiosInterceptor(
  axios.create({ baseURL: API_BASE_URL, withCredentials: true })
);
export const getProducts = () => axiosInstance.get('/api/products');

// 3. Orders via Manual implementation
export const getOrders = async () => {
  const manager = SessionManager.getInstance();
  const sessionId = manager.getSessionId();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  
  // Only add session ID if it exists
  if (sessionId) {
    headers['cf-session-id'] = sessionId;
  }

  let response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: 'GET',
    headers,
    credentials: 'include',
  });

  // Handle 401 by refreshing token
  if (response.status === 401) {
    try {
      const error = await response.clone().json();
      if (error.error_msg === 'INVALID_SESSION') {
        // Wait if refresh already in progress, otherwise trigger refresh
        if (manager.isRefreshing()) {
          await manager.waitForRefresh();
        } else {
          await manager.refreshToken();
        }
        
        // Retry request with new session
        const newSessionId = manager.getSessionId();
        if (newSessionId) {
          headers['cf-session-id'] = newSessionId;
        }
        
        response = await fetch(`${API_BASE_URL}/api/orders`, {
          method: 'GET',
          headers,
          credentials: 'include',
        });
      }
    } catch (err) {
      // If not JSON or parsing failed, return original response
    }
  }

  return response;
};
