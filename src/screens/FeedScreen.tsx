import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  SafeAreaView, 
  TouchableOpacity,
  StatusBar,
  Image,
  ActivityIndicator,
  Alert,
  RefreshControl
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import PostItem from '../components/feed/PostItem';
import PostItemSkeleton from '../components/feed/PostItemSkeleton';
import { mockPosts } from '../data/mockData'; // Keep for fallback
import { Post } from '../types';
import ironImage from '../assets/images/iron.png';
import searchImage from "../assets/images/search.png";
import messageNotificationImage from "../assets/images/message-notification-circle.png";
import { fetchPosts } from '../api/postService';

const FeedScreen: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeTab, setActiveTab] = useState('discover');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const [page, setPage] = useState(1);
  
  // Load initial posts or refresh posts
  const loadPosts = async (showLoading = true) => {
    if (showLoading) {
      setLoading(true);
    }
    setPage(1);
    
    // Simulate API call with delay
    try {
      console.log('Loading initial posts');
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      setPosts(mockPosts.slice(0, 3)); // Show first 3 posts initially
      setHasMorePosts(true);
    } catch (error) {
      console.error('Error loading posts:', error);
      Alert.alert('Error', 'Failed to load posts. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  
  // Load more posts when scrolling
  const loadMorePosts = async () => {
    if (loadingMore || !hasMorePosts) return;
    
    setLoadingMore(true);
    console.log('Loading more posts, page:', page + 1);
    
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const nextPage = page + 1;
      const startIndex = page * 3;
      const endIndex = startIndex + 3;
      const morePosts = mockPosts.slice(startIndex, endIndex);
      
      if (morePosts.length > 0) {
        setPosts(prevPosts => [...prevPosts, ...morePosts]);
        setPage(nextPage);
      } else {
        setHasMorePosts(false);
      }
    } catch (error) {
      console.error('Error loading more posts:', error);
    } finally {
      setLoadingMore(false);
    }
  };
  
  // Load posts when component mounts
  useEffect(() => {
    loadPosts();
  }, []);
  
  // Handle pull-to-refresh
  const handleRefresh = () => {
    setRefreshing(true);
    loadPosts();
  };

  const renderPost = ({ item }: { item: Post }) => (
    <PostItem post={item} />
  );

  const renderSeparator = () => (
    <View style={styles.separator} />
  );
  
  // Render footer with loading indicator or end message
  const renderFooter = () => {
    if (!loadingMore) return null;
    
    return (
      <View style={styles.footerContainer}>
        <PostItemSkeleton />
      </View>
    );
  };
  
  // Handle reaching end of list
  const handleEndReached = () => {
    if (!loading && !loadingMore && hasMorePosts) {
      loadMorePosts();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />
      
      <View style={styles.header}>
        <View style={styles.logoContainer}>
          <View style={styles.logoBackground}>
            <Image source={ironImage} style={styles.logoIcon} resizeMode="contain" />
          </View>
          <Text style={styles.logoText}>IRON</Text>
        </View>
        
        <View style={styles.headerIcons}>
          <TouchableOpacity 
            style={styles.iconButton} 
          >
            <Image source={searchImage} style={styles.icon} resizeMode="contain" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.iconButton}       
          >
            <Image source={messageNotificationImage} style={styles.icon} resizeMode="contain" />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'discover' && styles.activeTab]}
          onPress={() => setActiveTab('discover')}
        >
          <Text style={[styles.tabText, activeTab === 'discover' && styles.activeTabText]}>
            Discover
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'friends' && styles.activeTab]}
          onPress={() => setActiveTab('friends')}
        >
          <Text style={[styles.tabText, activeTab === 'friends' && styles.activeTabText]}>
            Friends
          </Text>
        </TouchableOpacity>
      </View>
      
      {
        <FlatList
          data={loading ? [] : posts}
          renderItem={renderPost}
          keyExtractor={item => item.id}
          ItemSeparatorComponent={renderSeparator}
          contentContainerStyle={styles.feedContainer}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#FF8137']} // Orange app color
              tintColor="#FF8137" // For iOS
              progressBackgroundColor="#25272D" // Dark background for contrast
            />
          }
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.3}
          ListHeaderComponent={loading ? (
            <View>
              <PostItemSkeleton />
              <View style={styles.separator} />
              <PostItemSkeleton />
            </View>
          ) : null}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={
            !loading ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No posts available</Text>
              </View>
            ) : null
          }
        />
      }
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1B1D22',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: '#888888',
    fontSize: 16,
    fontStyle: 'italic',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBackground: {
    backgroundColor: '#FF8137',
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    boxShadow: '0px 0.88px 3.5px 0px #FFFFFF66 inset',
  },
  logoIcon: {
    width: 20,
    height: 20,
    tintColor: '#FFFFFF',
  },
  logoText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    marginLeft: 20,
    position: 'relative',
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
    height: 40,
  },
  icon: {
    width: 20,
    height: 20,
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FF8137',
    borderRadius: 10,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#FF8137',
    borderRadius: 4,
    width: 8,
    height: 8,
    borderWidth: 1,
    borderColor: '#FF8137',
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#25272D',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#FF8137',
  },
  tabText: {
    color: '#888888',
    fontSize: 16,
    fontWeight: '500',
  },
  activeTabText: {
    color: '#FF8137',
    fontWeight: '600',
  },
  feedContainer: {
    padding: 16,
    paddingBottom: 0,
  },
  separator: {
    height: 4,
    backgroundColor: '#17181A',
    marginVertical: 0,
    marginHorizontal: -16,
  },
  footerContainer: {
    paddingVertical: 8,
  },
});

export default FeedScreen;
