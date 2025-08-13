import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, FlatList, Alert, Animated } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Post, Comment } from '../../types';
import HabitIcon from './HabitIcon';
import streakImage from '../../assets/images/streak.png';
import ironImage from '../../assets/images/iron.png';
import commentImage from '../../assets/images/comments.png';
import CommentsBottomSheet from './CommentsBottomSheet';
import { likePost, getLikeStatus } from '../../api/postService';

interface PostItemProps {
  post: Post;
}

const PostItem: React.FC<PostItemProps> = ({ post }) => {
  const [liked, setLiked] = useState(post.liked);
  const [likesCount, setLikesCount] = useState(post.likes);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  const formatCount = (count: number): string => {
    if (count >= 1000) {
      return (count / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    }
    return count.toString();
  };
  const [comments, setComments] = useState<Comment[]>(post.comments);
  const [commentsVisible, setCommentsVisible] = useState(false);
  
  // Fetch initial like status and comments when component mounts
  useEffect(() => {
    // Initialize with post comments from props
    if (post.comments && post.comments.length > 0) {
      setComments(post.comments);
    }
    
    // Fetch like status from backend with predefined counts
    const fetchLikeStatus = async () => {
      try {
        console.log(`Fetching like status for post ${post.id}`);
        const likeStatus = await getLikeStatus(post.id);
        console.log(`Received like status for post ${post.id}:`, likeStatus);
        
        // Update state with fetched like status
        setLiked(likeStatus.liked);
        setLikesCount(likeStatus.likes);
      } catch (error) {
        console.error(`Error fetching like status for post ${post.id}:`, error);
        // Fallback to props if API fails
        setLiked(post.liked);
        setLikesCount(post.likes);
      }
    };
    
    fetchLikeStatus();
  }, [post.id, post.comments]);

  const handleLike = () => {
    // Log post information for debugging
    console.log('Post being liked:', { 
      id: post.id, 
      content: post.content.substring(0, 20) + '...',
      user: post.user.username
    });
    
    // Store current state for potential rollback
    const previousLikedState = liked;
    const previousLikesCount = likesCount;
    
    // Immediate optimistic UI update
    const newLikedState = !liked;
    const newLikesCount = newLikedState ? likesCount + 1 : likesCount - 1;
    
    setLiked(newLikedState);
    setLikesCount(newLikesCount);
    
    // Trigger pulse animation if liking (not unliking)
    if (newLikedState) {
      // Reset animation value
      pulseAnim.setValue(1);
      
      // Create pulse sequence
      Animated.sequence([
        // Scale up quickly
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 150,
          useNativeDriver: true,
        }),
        // Scale down to slightly smaller than original
        Animated.timing(pulseAnim, {
          toValue: 0.9,
          duration: 100,
          useNativeDriver: true,
        }),
        // Return to original size
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    }
    
    // Call API in the background without awaiting
    console.log('Sending like request for mockPostId:', post.id);
    likePost(post.id)
      .then(response => {
        console.log('Like response:', response);
        
        // Only update if the response differs from our optimistic update
        // This prevents UI flicker if the user clicks rapidly
        if (response.likes !== newLikesCount || response.liked !== newLikedState) {
          setLikesCount(response.likes);
          setLiked(response.liked);
        }
      })
      .catch(error => {
        // Revert optimistic update on error
        setLiked(previousLikedState);
        setLikesCount(previousLikesCount);
        console.error('Error liking post:', error);
        Alert.alert('Error', 'Failed to update like status. Please try again.');
      });
  };

  const renderMoodEmoji = () => {
    switch (post.mood) {
      case 'happy':
      return '🙂';
    case 'neutral':
      return '😐';
    case 'sad':
      return '🙁';
    default:
      return '';
    }
  };

  // Open comments bottom sheet
  const openCommentsSheet = () => {
    setCommentsVisible(true);
  };

  // Close comments bottom sheet
  const closeCommentsSheet = () => {
    setCommentsVisible(false);
  };

  // This function is no longer needed as comments are handled by the backend
  // We're keeping the function signature for compatibility with CommentsBottomSheet props
  const handleAddComment = async (content: string) => {
    // Comment handling is now done directly in CommentsBottomSheet via the backend API
    console.log('Comment handling is now done via backend API');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Image source={{ uri: post.user.avatar }} style={styles.avatar} />
          <View style={styles.userTextContainer}>
            <View style={styles.usernameRow}>
              <Text style={styles.usernameAt}>{post.user.username} felt {renderMoodEmoji()}</Text>
            </View>
            <Text style={styles.time}>{post.timeAgo}</Text>
          </View>
        </View>
        <TouchableOpacity>
          <Text style={styles.invite}>Invite</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.content}>{post.content}</Text>

      <View style={styles.statsContainer}>
        <View style={styles.statColumn}>
          <Text style={styles.statLabel}>Habits Complete</Text>
          <Text style={styles.statValue}>{post.completed} / {post.total}</Text>
        </View>
        <View style={styles.statColumn}>
          <Text style={styles.statLabel}>Streak</Text>
          {post.streak > 0 && (
          <View style={styles.streakContainer}>
              <Text style={styles.streakValue}>{post.streak}</Text>
              <Image source={streakImage} style={styles.streakIcon} />
          </View>
          )}
        </View>
      </View>

      <View style={styles.habitsContainer}>
        <FlatList
          data={post.habits}
          renderItem={({ item }) => <HabitIcon habit={item} />}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.habitRow}
          scrollEnabled={false}
        />
      </View>

      <View style={styles.actionsContainer}>
        <View style={styles.likesContainer}>
          <Image 
            source={{ uri: 'https://randomuser.me/api/portraits/men/32.jpg' }} 
            style={styles.likeAvatar} 
          />
          <Image 
            source={{ uri: 'https://randomuser.me/api/portraits/women/44.jpg' }} 
            style={[styles.likeAvatar, styles.likeAvatarOffset]} 
          />
          <Image 
            source={{ uri: 'https://randomuser.me/api/portraits/women/68.jpg' }} 
            style={[styles.likeAvatar, styles.likeAvatarOffset2]} 
          />
          <Text style={styles.likesText}>{formatCount(likesCount)} showed respect</Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.actionButton, liked && styles.actionButtonActive]} 
            onPress={handleLike}
            activeOpacity={0.7}
          >
            <Animated.View style={{
              transform: [{ scale: pulseAnim }]
            }}>
              <Image 
                source={ironImage} 
                style={styles.actionIcon}
                resizeMode="contain"
                tintColor={liked ? '#FF8137' : '#FFFFFF'}
              />
            </Animated.View>
            <Text style={[styles.actionText, liked && styles.actionTextActive]}>Respect</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={openCommentsSheet}
            activeOpacity={0.7}
          >
            <Image 
              source={commentImage} 
              style={styles.actionIcon}
              resizeMode="contain"
            />
            <Text style={styles.actionText}>Comments</Text>
          </TouchableOpacity>

        </View>
      </View>

      <CommentsBottomSheet
        post={post}
        comments={comments}
        onClose={closeCommentsSheet}
        onAddComment={handleAddComment}
        visible={commentsVisible}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1B1D22',
    borderRadius: 16,
    padding: 16,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  userTextContainer: {
    justifyContent: 'center',
  },
  avatar: {
    width:44,
    height: 44,
    borderRadius: 200,
    marginRight: 12,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  usernameAt: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
    marginRight: 8,
  },
  felt: {
    color: '#888888',
    fontSize: 14,
    marginRight: 8,
  },
  invite: {
    color: '#FF8137',
    fontSize: 14,
    fontWeight: '700',
  },
  invited: {
    color: '#888888',
    fontSize: 14,
  },
  time: {
    color: '#888888',
    fontSize: 14,
    marginTop: 4,
  },
  content: {
    color: '#FFFFFF',
    fontSize: 20,
    marginBottom: 24,
    fontWeight: '600',
    lineHeight: 24,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statColumn: {
    alignItems: 'flex-start',
  },
  statLabel: {
    color: '#E3E4E8',
    fontSize: 14,
    marginBottom: 4,
    fontWeight: '400',
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  streakValue: {
    fontSize: 20,
    fontWeight: '700',
    marginRight: 3,
    color: '#FFAD35',
  },
  streakIcon: {
    width: 20,
    height: 20,
  },
  moodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  habitsContainer: {
    marginBottom: 8,
  },
  habitRow: {
    justifyContent: 'space-between',
    gap: 2,
  },
  actionsContainer: {
    paddingTop: 4,
  },
  likesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  likeAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1A1A1A',
  },
  likeAvatarOffset: {
    marginLeft: -8,
  },
  likeAvatarOffset2: {
    marginLeft: -8,
  },
  likesText: {
    color: '#CCCCCC',
    fontSize: 14,
    marginLeft: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#25272D',
    paddingTop: 12,
    marginTop: 0,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  actionButtonActive: {
    opacity: 1,
  },
  actionIcon: {
    width: 22,
    height: 22,
  },
  actionIconActive: {
    tintColor: '#FF8137',
  },
  actionText: {
    color: '#F1F2F4',
    marginLeft: 8,
    fontSize: 14,
  },
  actionTextActive: {
    color: '#FF8137',
  },
  commentCountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 4,
  },
  commentBadge: {
    backgroundColor: '#FF8137',
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  commentBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  commentsSection: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#333333',
    paddingTop: 16,
  },
  commentContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  commentUsername: {
    color: '#FFFFFF',
    fontWeight: '500',
    fontSize: 14,
  },
  commentText: {
    color: '#DDDDDD',
    fontSize: 14,
    marginTop: 2,
  },
  commentTime: {
    color: '#888888',
    fontSize: 12,
    marginTop: 2,
  },
  noComments: {
    color: '#888888',
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 16,
  },
  addCommentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  commentInput: {
    flex: 1,
    backgroundColor: '#2A2A2A',
    borderRadius: 20,
    padding: 10,
    marginLeft: 8,
  },
  commentInputText: {
    color: '#888888',
    fontSize: 14,
  },
});

export default PostItem;
