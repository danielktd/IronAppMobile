import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Animated,
  Dimensions,
  PanResponder,
  SafeAreaView,
  Alert,
  Keyboard,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import ShimmerPlaceholder from 'react-native-shimmer-placeholder';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Comment, Post } from '../../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import commentEmojiIcon from '../../assets/images/comment-emoji.png';
import ironIcon from '../../assets/images/iron.png';
import { fetchComments, addComment as addCommentApi, likeComment as likeCommentApi } from '../../api/commentService';

interface CommentsBottomSheetProps {
  post: Post;
  comments: Comment[];
  onClose: () => void;
  onAddComment: (content: string) => void;
  visible: boolean;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const CommentsBottomSheet: React.FC<CommentsBottomSheetProps> = ({
  post,
  comments,
  onClose,
  onAddComment,
  visible,
}) => {
  // Get safe area insets
  const insets = useSafeAreaInsets();
  
  // Track keyboard status
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  // State to track comments with updated like status
  const [commentsList, setCommentsList] = useState<Comment[]>([]);
  // Loading state for comments
  const [isLoadingComments, setIsLoadingComments] = useState(true);
  
  // Keyboard listeners
  useEffect(() => {
    const keyboardWillShowListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => {
        setKeyboardVisible(true);
      }
    );
    
    const keyboardWillHideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardVisible(false);
      }
    );
    
    return () => {
      keyboardWillShowListener.remove();
      keyboardWillHideListener.remove();
    };
  }, []);
  
  // Load comments when visible changes
  useEffect(() => {
    const loadComments = async () => {
      if (visible) {
        console.log('Loading comments for post:', post.id);
        console.log('Initial mock comments:', comments);
        
        // Start with empty comments list and show shimmer
        setCommentsList([]);
        setIsLoadingComments(true);
        
        // Short delay to show shimmer effect even for mock comments
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Initialize mock comments
        const initializedComments = comments.map(comment => ({
          ...comment,
          likes: comment.likes !== undefined ? comment.likes : 0,
          liked: comment.liked !== undefined ? comment.liked : false
        }));
        
        // Set comments from mock data
        setCommentsList(initializedComments);
        
        try {
          // Try to fetch additional comments from backend
          const fetchedComments = await fetchComments(post.id);
          console.log('Fetched backend comments:', fetchedComments);
          
          // Only use backend comments if they exist and aren't empty
          if (fetchedComments && fetchedComments.length > 0) {
            // Merge mock comments with backend comments, avoiding duplicates
            const mergedComments = [...initializedComments];
            
            fetchedComments.forEach(backendComment => {
              // Check if this comment already exists in our mock data
              const existingIndex = mergedComments.findIndex(c => c.id === backendComment.id);
              if (existingIndex === -1) {
                // Add new backend comment if it doesn't exist in mock data
                mergedComments.push(backendComment);
              }
            });
            
            setCommentsList(mergedComments);
          }
        } catch (error) {
          console.error('Error fetching comments:', error);
          // Already using mock comments, so no need to fallback
        } finally {
          // Hide shimmer effect after loading
          setIsLoadingComments(false);
        }
      }
    };
    
    loadComments();
  }, [visible, post.id, comments]);
  
  // Handle liking a comment with backend API or locally for mock comments
  const handleLikeComment = useCallback(async (commentId: string, pulseAnim?: Animated.Value) => {
    try {
      // Find the comment to update
      const commentToUpdate = commentsList.find(comment => comment.id === commentId);
      if (!commentToUpdate) return;
      
      // Optimistic UI update
      const newLiked = !commentToUpdate.liked;
      const newLikes = newLiked ? commentToUpdate.likes + 1 : Math.max(0, commentToUpdate.likes - 1);
      
      // Trigger pulse animation if liking and animation value is provided
      if (newLiked && pulseAnim) {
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
      
      // Update UI immediately
      setCommentsList(prevComments => {
        return prevComments.map(comment => {
          if (comment.id === commentId) {
            return {
              ...comment,
              liked: newLiked,
              likes: newLikes
            };
          }
          return comment;
        });
      });
      
      // Check if this is a mock comment (non-MongoDB ID format)
      // MongoDB IDs are 24-character hex strings
      const isMockComment = !/^[0-9a-f]{24}$/i.test(commentId);
      
      if (isMockComment) {
        console.log('This is a mock comment. Skipping backend API call.');
        // For mock comments, we just keep the optimistic update
        // No need to call the backend API
        return;
      }
      
      // For real comments, call API to update like status
      const response = await likeCommentApi(commentId);
      
      // Update with actual server response
      setCommentsList(prevComments => {
        return prevComments.map(comment => {
          if (comment.id === commentId) {
            return {
              ...comment,
              liked: response.liked,
              likes: response.likes
            };
          }
          return comment;
        });
      });
    } catch (error: any) {
      // Revert optimistic update on error
      console.error('Error liking comment:', error);
      
      // Don't show alert for mock comments
      if (error.response && error.response.status === 404) {
        console.log('Comment not found in database. This is likely a mock comment.');
      } else {
        Alert.alert('Error', 'Failed to update comment like. Please try again.');
      }
      
      // Fetch comments again to ensure consistency
      try {
        const refreshedComments = await fetchComments(post.id);
        setCommentsList(refreshedComments);
      } catch (refreshError) {
        console.error('Error refreshing comments:', refreshError);
      }
    }
  }, [commentsList, post.id]);
  const [newComment, setNewComment] = useState('');
  // Create a ref for the comment input
  const commentInputRef = useRef<TextInput>(null);
  const translateY = useState(new Animated.Value(SCREEN_HEIGHT))[0];
  const [modalVisible, setModalVisible] = useState(false);
  
  // Handle sheet animation
  useEffect(() => {
    if (visible) {
      setModalVisible(true);
      // Add a small delay to ensure modal is rendered before animation starts
      setTimeout(() => {
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 0,
          speed: 14,
          // Removed damping as it can't be used with bounciness/speed
        }).start();
      }, 10);
    } else {
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT,
        duration: 250,
        useNativeDriver: true,
      }).start(() => setModalVisible(false));
    }
  }, [visible, translateY]);
  
  // Pan responder for swipe down to close
  const panResponder = useCallback(() => {
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only respond to vertical gestures
        return Math.abs(gestureState.dy) > Math.abs(gestureState.dx * 3);
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) { // Only allow downward swipes
          translateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        // Close if swipe velocity is high enough or distance is past threshold
        if (gestureState.dy > 100 || gestureState.vy > 0.5) {
          Animated.timing(translateY, {
            toValue: SCREEN_HEIGHT,
            duration: 250,
            useNativeDriver: true,
          }).start(() => onClose());
        } else {
          // Snap back to open position
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 0,
            speed: 12,
            // Removed damping as it can't be used with bounciness/speed
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        // Reset to open position if gesture is interrupted
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          bounciness: 0,
        }).start();
      },
    });
  }, [onClose, translateY]);

  // Handle comment submission with backend API
  const handleAddComment = async () => {
    if (newComment.trim() === '') return;
    
    try {
      // Call API to add comment
      const addedComment = await addCommentApi(post.id, newComment.trim());
      
      // Update local state with the new comment
      setCommentsList(prevComments => [addedComment, ...prevComments]);
      
      // Clear input field
      setNewComment('');
      
      // IMPORTANT: We're removing this call to prevent duplicate comments
      // The parent component's onAddComment would create a second local comment
      // onAddComment(newComment.trim());
    } catch (error) {
      console.error('Error adding comment:', error);
      Alert.alert('Error', 'Failed to add comment. Please try again.');
    }
  };

  // Render individual comment
  // Map to store animation values for each comment
  const commentAnimations = useRef<Map<string, Animated.Value>>(new Map()).current;
  
  // Function to get or create animation value for a comment
  const getCommentAnimationValue = useCallback((commentId: string) => {
    if (!commentAnimations.has(commentId)) {
      commentAnimations.set(commentId, new Animated.Value(1));
    }
    return commentAnimations.get(commentId)!;
  }, [commentAnimations]);

  const renderComment = ({ item }: { item: Comment }) => {
    // Default values for when user object is undefined or incomplete
    const defaultAvatar = 'https://randomuser.me/api/portraits/men/32.jpg';
    const defaultUsername = '@mikebrown';
    
    // Safely access user properties with fallbacks
    const avatar = item.user?.avatar || defaultAvatar;
    // Display the full username including @ symbol
    const username = item.user?.username || defaultUsername;
    // Remove @ for display if needed
    const displayUsername = username.startsWith('@') ? username.substring(1) : username;
    
    return (
      <View style={styles.commentContainer}>
        <Image source={{ uri: avatar }} style={styles.commentAvatar} />
        <View style={styles.commentContent}>
          <View style={styles.commentHeader}>
            <Text style={styles.commentUsername}>{displayUsername}</Text>
            <Text style={styles.commentTime}> {item.timeAgo || 'Just now'}</Text>
          </View>
          <Text style={styles.commentText}>{item.content}</Text>
        </View>
        <View style={styles.likeContainer}>
          <TouchableOpacity 
            style={styles.likeButton} 
            onPress={() => handleLikeComment(item.id, getCommentAnimationValue(item.id))}
          >
            <Animated.View style={{
              transform: [{ scale: getCommentAnimationValue(item.id) }]
            }}>
              <Image 
                source={ironIcon} 
                style={[styles.ironIcon, item.liked && styles.likedIcon]} 
              />
            </Animated.View>
          </TouchableOpacity>
          {(item.likes > 0) && (
            <Text style={styles.likeCount}>{item.likes}</Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <Modal
      visible={modalVisible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalContainer}
      >
        <TouchableOpacity 
          style={styles.backdrop} 
          activeOpacity={1} 
          onPress={onClose}
        />
        <Animated.View 
          style={[
            styles.sheetContainer, 
            { 
              transform: [{ translateY }],
              height: keyboardVisible ? '89%' : '92%' 
            }
          ]}
          {...panResponder().panHandlers}
        >
          {/* Drag handle area with increased touch target */}
          <View 
            style={styles.dragHandleContainer}
          >
          
          </View>
          <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Comments</Text>
          </View>
        </View>

        {isLoadingComments && commentsList.length === 0 ? (
          <CommentShimmer count={comments.length > 0 ? comments.length : 3} />
        ) : commentsList.length > 0 ? (
          <>
            <FlatList
              data={commentsList}
              renderItem={renderComment}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.commentsList}
              ListFooterComponent={isLoadingComments ? <CommentShimmer count={2} /> : null}
            />
          </>
        ) : (
          <View style={styles.emptyCommentsContainer}>
            <Text style={styles.noComments}>No comments yet. Be the first!</Text>
          </View>
        )}

        <SafeAreaView style={styles.inputContainer}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
            style={{width: '100%'}}
          >
          <View style={styles.addCommentContainer}>
            <Image
              source={{ uri: 'https://randomuser.me/api/portraits/men/32.jpg' }}
              style={styles.commentAvatar}
            />
            <View style={styles.commentInputWrapper}>
              <TextInput
                ref={commentInputRef}
                style={styles.commentInput}
                placeholder="add a comment here...."
                placeholderTextColor="#9DA3AF"
                value={newComment}
                onChangeText={setNewComment}
                multiline
              />
              {newComment.trim() ? (
                <TouchableOpacity 
                  style={styles.sendButton} 
                  onPress={handleAddComment}
                >
                  <View style={styles.sendButtonCircle}>
                    <Icon name="arrow-up" size={18} color="#FFFFFF" />
                  </View>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity 
                  style={styles.emojiButton}
                  onPress={() => {
                    // Create a reference to the input
                    const inputRef = commentInputRef.current;
                    if (inputRef) {
                      inputRef.focus(); // Focus the input to open the keyboard
                    }
                  }}
                >
                  <Image source={commentEmojiIcon} style={styles.emojiIcon} />
                </TouchableOpacity>
              )}
            </View>
          </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
  </Modal>
  );
};

// Define styles using StyleSheet.create without explicit type annotation
const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  sheetContainer: {
    backgroundColor: '#1B1D22',
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    // Height will be set dynamically in the component
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 16,
  },
  dragHandleContainer: {
    width: '100%',
    height: 15, // Reduced from 30 to 20
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 4, // Reduced from 10 to 6
  },
  container: {
    flex: 1,
  },
  indicator: {
    height: 4,
    width: 40,
    backgroundColor: '#888888',
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12, // Reduced from 12 to 6
    borderBottomWidth: 1,
    borderBottomColor: '#25272D',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  commentCount: {
    color: '#888888',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
    backgroundColor: '#25272D',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  closeButton: {
    padding: 4,
  },
  commentsList: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 80,
  },
  commentContainer: {
    flexDirection: 'row',
    marginBottom: 28,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 6,
    marginLeft: 12,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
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
    color: '#9DA3AF',
    fontSize: 12,
  },
  likeContainer: {
    alignItems: 'center',
    marginLeft: 8,
    paddingRight: 12,
  },
  likeButton: {
    padding: 4,
  },
  ironIcon: {
    width: 20,
    height: 20,
    tintColor: '#888888',
  },
  likedIcon: {
    tintColor: '#FF8137',
  },
  likeCount: {
    color: '#888888',
    fontSize: 12,
    marginTop: 2,
  },
  emptyCommentsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  noComments: {
    color: '#888888',
    fontSize: 14,
    fontStyle: 'italic',
  },
  inputContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#25272D',
    borderTopWidth: 1,
    borderTopColor: '#2E3138',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  addCommentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#25272D',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  emojiButton: {
    padding: 6,
    marginLeft: 8,
  },
  emojiIcon: {
    width: 22,
    height: 22,
    resizeMode: 'contain',
  },
  commentInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 14,
    maxHeight: 80,
  },
  sendButton: {
    padding: 6,
    marginLeft: 8,
  },
  sendButtonCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FF8137',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonActive: {
    opacity: 1,
  },
  shimmerContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  shimmerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 6,
    marginLeft: 12,
  },
  shimmerUsername: {
    width: 100,
    height: 14,
    marginBottom: 8,
    borderRadius: 4,
  },
  shimmerText: {
    width: '80%',
    height: 14,
    borderRadius: 4,
  },
  shimmerLike: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
});

// Shimmer placeholder for loading comments
const CommentShimmer = ({ count = 3 }: { count?: number }) => {
  return (
    <View style={styles.shimmerContainer}>
      {[...Array(count)].map((_, index) => (
        <View key={index} style={styles.commentContainer}>
          <ShimmerPlaceholder
            LinearGradient={LinearGradient}
            style={styles.shimmerAvatar}
            shimmerColors={['#25272D', '#333740', '#25272D']}
          />
          <View style={styles.commentContent}>
            <ShimmerPlaceholder
              LinearGradient={LinearGradient}
              style={styles.shimmerUsername}
              shimmerColors={['#25272D', '#333740', '#25272D']}
            />
            <ShimmerPlaceholder
              LinearGradient={LinearGradient}
              style={styles.shimmerText}
              shimmerColors={['#25272D', '#333740', '#25272D']}
            />
          </View>
          <View style={styles.likeContainer}>
            <ShimmerPlaceholder
              LinearGradient={LinearGradient}
              style={styles.shimmerLike}
              shimmerColors={['#25272D', '#333740', '#25272D']}
            />
          </View>
        </View>
      ))}
    </View>
  );
};

export default CommentsBottomSheet;
