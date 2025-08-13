import apiClient from './client';
import { Comment } from '../types';

// Default user ID for testing (in a real app, this would come from authentication)
const DEFAULT_USER_ID = 'mikebrown';
const DEFAULT_USERNAME = '@mikebrown';
const DEFAULT_USER_AVATAR = 'https://randomuser.me/api/portraits/men/32.jpg';

export const fetchComments = async (mockPostId: string): Promise<Comment[]> => {
  try {
    console.log(`Fetching comments for mock post with ID: ${mockPostId}`);
    const response = await apiClient.get(`posts/${mockPostId}/comments`);
    console.log('Fetched comments:', response.data);
    return response.data;
  } catch (error) {
    console.error(`Error fetching comments for post ${mockPostId}:`, error);
    throw error;
  }
};

export const addComment = async (
  mockPostId: string, 
  content: string, 
  userId = DEFAULT_USER_ID,
  username = DEFAULT_USERNAME,
  userAvatar = DEFAULT_USER_AVATAR
): Promise<Comment> => {
  try {
    // Log detailed information about the request
    console.log(`Attempting to add comment to mock post with ID: ${mockPostId}`);
    console.log(`Using API URL: ${apiClient.defaults.baseURL}`);
    console.log(`Full request URL: ${apiClient.defaults.baseURL}/posts/${mockPostId}/comments`);
    console.log(`Request payload:`, { content, userId, username, userAvatar });
    
    const response = await apiClient.post(`posts/${mockPostId}/comments`, { 
      content, 
      userId, 
      username, 
      userAvatar 
    });
    console.log('Add comment response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error(`Error adding comment to post ${mockPostId}:`, error);
    
    if (error.response) {
      console.log('Error response data:', error.response.data);
      console.log('Error response status:', error.response.status);
    }
    
    throw error;
  }
};

export const likeComment = async (commentId: string, userId = DEFAULT_USER_ID): Promise<{ likes: number; liked: boolean }> => {
  try {
    // Log detailed information about the request
    console.log(`Attempting to like comment with ID: ${commentId}`);
    console.log(`Using API URL: ${apiClient.defaults.baseURL}`);
    console.log(`Full request URL: ${apiClient.defaults.baseURL}/comments/${commentId}/like`);
    console.log(`Request payload:`, { userId });
    
    const response = await apiClient.put(`comments/${commentId}/like`, { userId });
    console.log('Like comment response:', response.data);
    return response.data;
  } catch (error: any) {
    console.error(`Error liking comment ${commentId}:`, error);
    
    if (error.response) {
      console.log('Error response data:', error.response.data);
      console.log('Error response status:', error.response.status);
    }
    
    throw error;
  }
};
