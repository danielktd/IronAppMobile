import apiClient from './client';
import { Post } from '../types';

// Default user ID for testing (in a real app, this would come from authentication)
const DEFAULT_USER_ID = 'current-user';

export const fetchPosts = async (): Promise<Post[]> => {
  try {
    const response = await apiClient.get('/posts');
    return response.data;
  } catch (error) {
    console.log('Error fetching posts:', error)
    console.error('Error fetching posts:', error);
    throw error;
  }
};

export const fetchPostById = async (postId: string): Promise<Post> => {
  try {
    const response = await apiClient.get(`/posts/${postId}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching post ${postId}:`, error);
    throw error;
  }
};

// Map of predefined like counts for specific posts
const PREDEFINED_LIKES: Record<string, number> = {
  '1': 1200, // 1.2K likes for post 1
  '2': 850,  // 850 likes for post 2
  '3': 432, // 2.5K likes for post 3
  '4': 367   // 320 likes for post 4
};

export const likePost = async (mockPostId: string, userId = DEFAULT_USER_ID): Promise<{ likes: number; liked: boolean }> => {
  try {
    console.log(`Liking post with mockPostId: ${mockPostId}`);
    const response = await apiClient.put(`/posts/${mockPostId}/like`, { userId });
    console.log('Like response:', response.data);
    
    // If this post has a predefined like count, use that instead of the actual count
    if (mockPostId in PREDEFINED_LIKES) {
      const predefinedLikes = PREDEFINED_LIKES[mockPostId];
      // If the user just liked the post, increment by 1, otherwise use the predefined count
      const finalLikeCount = response.data.liked ? predefinedLikes + 1 : predefinedLikes;
      
      return {
        ...response.data,
        likes: finalLikeCount
      };
    }
    
    return response.data;
  } catch (error) {
    console.error(`Error liking post ${mockPostId}:`, error);
    throw error;
  }
};

// Function to get the initial like status with predefined counts
export const getLikeStatus = async (mockPostId: string, userId = DEFAULT_USER_ID): Promise<{ likes: number; liked: boolean }> => {
  try {
    console.log(`Getting like status for mockPostId: ${mockPostId}`);
    const response = await apiClient.get(`/posts/${mockPostId}/like?userId=${userId}`);
    console.log('Like status response:', response.data);
    
    // If this post has a predefined like count, use that instead of the actual count
    if (mockPostId in PREDEFINED_LIKES) {
      return {
        ...response.data,
        likes: PREDEFINED_LIKES[mockPostId]
      };
    }
    
    return response.data;
  } catch (error) {
    console.error(`Error getting like status for post ${mockPostId}:`, error);
    throw error;
  }
};
