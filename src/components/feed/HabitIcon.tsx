import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Habit } from '../../types';
import streakImage from '../../assets/images/streak.png';

// Import custom icon images
import meditationIcon from '../../assets/images/meditation.png';
import wakeUpEarlyIcon from '../../assets/images/wake-up-early.png';
import saunaIcon from '../../assets/images/sauna.png';
import yogaIcon from '../../assets/images/yoga.png';
import todoListIcon from '../../assets/images/to-do-list.png';
import exerciseIcon from '../../assets/images/weights.png';

// Map habit names to custom icon images
const iconMap: Record<string, any> = {
  'meditation': meditationIcon,
  'wake-up': wakeUpEarlyIcon,
  'sauna': saunaIcon,
  'yoga': yogaIcon,
  'todo': todoListIcon,
  'exercise': exerciseIcon,
  // Fallback to vector icons for these
  'food': null,
  'gym': null,
};

interface HabitIconProps {
  habit: Habit;
}

const HabitIcon: React.FC<HabitIconProps> = ({ habit }) => {
  const customIcon = iconMap[habit.icon];
  
  return (
    <View style={[
      styles.container, 
      habit.completed ? styles.completed : styles.notCompleted
    ]}>
      <View style={styles.contentContainer}>
        {customIcon ? (
          <Image source={customIcon} style={styles.icon} resizeMode="contain" />
        ) : (
          <Icon name={habit.icon === 'food' ? 'food-apple' : 'weight-lifter'} size={28} color="#fff" style={styles.icon} />
        )}
        <Text style={styles.name}>{habit.name}</Text>
        <View style={styles.infoRow}>
          <Text style={styles.duration}>{habit.duration}</Text>
          {habit.streak && (
            <>
              <Text style={styles.dot}>•</Text>
              <Text style={styles.streakText}>{habit.streak}</Text>
              <Icon name="fire" size={12} color="#FF9500" />
            </>
          )}
        </View>
      </View>
      
      {habit.completed ? (
        <View style={styles.checkmark}>
          <Icon name="check" size={12} color="#000" />
        </View>
      ) : (
        <View style={styles.xmark}>
          <Icon name="close" size={10} color="#25272D" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '49%',
    paddingVertical: 12,
    paddingHorizontal: 2,
    borderRadius: 12,
    marginBottom: 4,
  },
  completed: {
    backgroundColor: '#48FFAA1A',
  },
  notCompleted: {
    backgroundColor: '#25272D',
  },
  contentContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginBottom: 8,
  },
  name: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  duration: {
    color: '#aaa',
    fontSize: 12,
  },
  dot: {
    color: '#aaa',
    fontSize: 12,
    marginHorizontal: 4,
  },
  streakText: {
    color: '#FF9500',
    fontSize: 12,
    marginRight: 2,
  },
  checkmark: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#48FFAA',
    borderRadius: 10,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  xmark: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#737B8C',
    borderRadius: 10,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default HabitIcon;
