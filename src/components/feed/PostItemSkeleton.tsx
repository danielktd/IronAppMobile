import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'react-native-linear-gradient';
import { createShimmerPlaceholder } from 'react-native-shimmer-placeholder';

const ShimmerPlaceholder = createShimmerPlaceholder(LinearGradient);

const PostItemSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Header with avatar and username */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <ShimmerPlaceholder
            style={styles.avatar}
            shimmerColors={['#25272D', '#3A3D45', '#25272D']}
          />
          <View style={styles.userTextContainer}>
            <ShimmerPlaceholder
              style={styles.usernameShimmer}
              shimmerColors={['#25272D', '#3A3D45', '#25272D']}
            />
            <ShimmerPlaceholder
              style={styles.timeShimmer}
              shimmerColors={['#25272D', '#3A3D45', '#25272D']}
            />
          </View>
        </View>
        <ShimmerPlaceholder
          style={styles.inviteShimmer}
          shimmerColors={['#25272D', '#3A3D45', '#25272D']}
        />
      </View>

      {/* Content */}
      <View style={styles.contentContainer}>
        <ShimmerPlaceholder
          style={styles.contentLine1}
          shimmerColors={['#25272D', '#3A3D45', '#25272D']}
        />
        <ShimmerPlaceholder
          style={styles.contentLine2}
          shimmerColors={['#25272D', '#3A3D45', '#25272D']}
        />
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statColumn}>
          <ShimmerPlaceholder
            style={styles.statLabelShimmer}
            shimmerColors={['#25272D', '#3A3D45', '#25272D']}
          />
          <ShimmerPlaceholder
            style={styles.statValueShimmer}
            shimmerColors={['#25272D', '#3A3D45', '#25272D']}
          />
        </View>
        <View style={styles.statColumn}>
          <ShimmerPlaceholder
            style={styles.statLabelShimmer}
            shimmerColors={['#25272D', '#3A3D45', '#25272D']}
          />
          <ShimmerPlaceholder
            style={styles.streakShimmer}
            shimmerColors={['#25272D', '#3A3D45', '#25272D']}
          />
        </View>
      </View>

      {/* Habits Grid */}
      <View style={styles.habitsContainer}>
        <View style={styles.habitRow}>
          <ShimmerPlaceholder
            style={styles.habitShimmer}
            shimmerColors={['#25272D', '#3A3D45', '#25272D']}
          />
          <ShimmerPlaceholder
            style={styles.habitShimmer}
            shimmerColors={['#25272D', '#3A3D45', '#25272D']}
          />
        </View>
        <View style={styles.habitRow}>
          <ShimmerPlaceholder
            style={styles.habitShimmer}
            shimmerColors={['#25272D', '#3A3D45', '#25272D']}
          />
          <ShimmerPlaceholder
            style={styles.habitShimmer}
            shimmerColors={['#25272D', '#3A3D45', '#25272D']}
          />
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        <View style={styles.likesContainer}>
          <ShimmerPlaceholder
            style={styles.likesShimmer}
            shimmerColors={['#25272D', '#3A3D45', '#25272D']}
          />
        </View>
        <View style={styles.buttonContainer}>
          <ShimmerPlaceholder
            style={styles.actionButtonShimmer}
            shimmerColors={['#25272D', '#3A3D45', '#25272D']}
          />
          <ShimmerPlaceholder
            style={styles.actionButtonShimmer}
            shimmerColors={['#25272D', '#3A3D45', '#25272D']}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1B1D22',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  userTextContainer: {
    marginLeft: 12,
  },
  usernameShimmer: {
    width: 120,
    height: 16,
    borderRadius: 4,
    marginBottom: 4,
  },
  timeShimmer: {
    width: 60,
    height: 12,
    borderRadius: 4,
  },
  inviteShimmer: {
    width: 50,
    height: 16,
    borderRadius: 4,
  },
  contentContainer: {
    marginBottom: 16,
  },
  contentLine1: {
    width: '100%',
    height: 16,
    borderRadius: 4,
    marginBottom: 8,
  },
  contentLine2: {
    width: '80%',
    height: 16,
    borderRadius: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statColumn: {
    alignItems: 'flex-start',
  },
  statLabelShimmer: {
    width: 100,
    height: 14,
    borderRadius: 4,
    marginBottom: 4,
  },
  statValueShimmer: {
    width: 60,
    height: 18,
    borderRadius: 4,
  },
  streakShimmer: {
    width: 40,
    height: 18,
    borderRadius: 4,
  },
  habitsContainer: {
    marginBottom: 16,
  },
  habitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  habitShimmer: {
    width: '48%',
    height: 80,
    borderRadius: 12,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  likesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  likesShimmer: {
    width: 150,
    height: 16,
    borderRadius: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
  },
  actionButtonShimmer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginLeft: 8,
  },
});

export default PostItemSkeleton;
