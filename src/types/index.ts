export interface User {
  id: string;
  username: string;
  avatar: string;
}

export interface Habit {
  id: string;
  name: string;
  duration: string;
  completed: boolean;
  icon: string;
  streak?: number;
}

export interface Post {
  id: string;
  user: User;
  content: string;
  timeAgo: string;
  completed: number;
  total: number;
  streak: number;
  mood: 'happy' | 'neutral' | 'sad';
  habits: Habit[];
  likes: number;
  liked: boolean;
  comments: Comment[];
  invited?: boolean;
}

export interface Comment {
  id: string;
  user: User;
  content: string;
  timeAgo: string;
  likes: number;
  liked: boolean;
}
