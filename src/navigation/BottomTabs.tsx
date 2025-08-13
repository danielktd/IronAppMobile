import React, { useState, useEffect, useRef } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, Image, Platform, Dimensions, Animated } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Octicons from 'react-native-vector-icons/Octicons';
import LinearGradient from 'react-native-linear-gradient';
import FeedScreen from '../screens/FeedScreen';

// Import local assets
import homeIcon from '../assets/images/home.png';
import profileImage from '../assets/images/profile.png';
import ironImage from '../assets/images/iron.png';
import solomonAiImage from '../assets/images/solomon-ai.png';
import barImage from '../assets/images/bar-line-chart.png';
import blurImage from '../assets/images/blur.png';

const Tab = createBottomTabNavigator();

// Placeholder screens
const StatsScreen = () => (
  <View style={styles.placeholderScreen}>
    <Text style={styles.placeholderText}>Stats Screen</Text>
  </View>
);

const RecordScreen = () => (
  <View style={styles.placeholderScreen}>
    <Text style={styles.placeholderText}>Record Screen</Text>
  </View>
);

const AIScreen = () => (
  <View style={styles.placeholderScreen}>
    <Text style={styles.placeholderText}>Solomon AI Screen</Text>
  </View>
);

const ProfileScreen = () => (
  <View style={styles.placeholderScreen}>
    <Text style={styles.placeholderText}>Profile Screen</Text>
  </View>
);

const BottomTabs = () => {
  const insets = useSafeAreaInsets();
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const tabWidth = Dimensions.get('window').width / 5; // 5 tabs
  const translateX = useRef(new Animated.Value(0)).current;
  
  // Update position when active tab changes
  useEffect(() => {
    Animated.timing(translateX, {
      toValue: activeTabIndex * tabWidth,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [activeTabIndex, tabWidth, translateX]);

  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={{

        tabBarStyle: {
          backgroundColor: '#2E3138', // Updated background color
          borderTopWidth: 0, // Remove default top border
          height: 80 + (Platform.OS === 'ios' ? insets.bottom : 0), // Increased height
          paddingTop: 12,
          paddingBottom: 12 + (Platform.OS === 'ios' ? insets.bottom : 0),
          paddingHorizontal: 10,
          elevation: 0, // Remove shadow on Android
          shadowOpacity: 0, // Remove shadow on iOS
        },
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#888888',
        headerShown: false,
        tabBarItemStyle: {
          gap: 10,
        },
        tabBarLabelStyle: {
          fontSize: 12, // Increased text size
          fontWeight: '500',
          marginTop: 4,
        }
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={FeedScreen} 
        listeners={{
          tabPress: () => setActiveTabIndex(0),
        }}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={{ width: 28, height: 28, justifyContent: 'center', alignItems: 'center' }}>
              {focused ? (
                <Icon name="home" size={28} color="#FF8137" />
              ) : (
                <Icon name="home-outline" size={28} color="#888888" />
              )}
            </View>
          ),
        }}
      />
      <Tab.Screen 
        name="Stats" 
        component={StatsScreen} 
        listeners={{
          tabPress: () => setActiveTabIndex(1),
        }}
        options={{
          tabBarIcon: ({ focused }) => (
            <Image 
              source={barImage} 
              style={[styles.tabIcon, { tintColor: focused ? '#FF8137' : '#888888', width: 28, height: 28 }]} 
              resizeMode="contain"
            />
          ),
        }}
      />
      <Tab.Screen 
        name="Record" 
        component={RecordScreen} 
        listeners={{
          tabPress: () => setActiveTabIndex(2),
        }}
        options={{
          tabBarIcon: ({ focused }) => (
            <Image 
              source={ironImage} 
              style={[styles.tabIcon, { tintColor: focused ? '#FF8137' : '#888888', width: 28, height: 28 }]} 
              resizeMode="contain"
            />
          ),
        }}
      />
      <Tab.Screen 
        name="AI" 
        component={AIScreen} 
        listeners={{
          tabPress: () => setActiveTabIndex(3),
        }}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={{ transform: [{ scaleX: -1 }] }}>
              <Image 
                source={solomonAiImage} 
                style={[styles.tabIcon, { tintColor: focused ? '#FF8137' : '#888888', width: 28, height: 28 }]} 
                resizeMode="contain"
              />
            </View>
          ),
          tabBarLabel: 'Solomon AI',
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        listeners={{
          tabPress: () => setActiveTabIndex(4),
        }}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={[styles.avatarContainer, focused && styles.avatarContainerFocused]}>
              <Image 
                source={profileImage} 
                style={styles.avatar} 
              />
            </View>
          ),
          tabBarLabel: 'You',
        }}
      />
    </Tab.Navigator>
      
      {/* Gradient border and glow effect for active tab */}
      <Animated.View 
        style={{
          position: 'absolute',
          bottom: Platform.OS === 'ios' ? insets.bottom + 78 : 78, // Moved higher (was 72)
          width: tabWidth * 1.5, // Increased width by 50%
          height: 2, // Keep the height at 2px for visibility
          zIndex: 100,
          transform: [{ translateX: Animated.subtract(translateX, tabWidth * 0.25) }], // Adjust position to center the wider gradient
        }}
      >
        <LinearGradient
          colors={['transparent', '#FF8137', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{ flex: 1 }}
        />
      </Animated.View>
      
      {/* Blur light beam effect below the gradient border */}
      <Animated.View 
        style={{
          position: 'absolute',
          bottom: Platform.OS === 'ios' ? insets.bottom + 56 : 56, // Moved higher (was 50)
          width: tabWidth * 1.8, // Increased width to match the gradient (50% wider)
          height: 25, // Slightly taller for more visible beam
          zIndex: 99, // Just below the gradient line
          transform: [{ translateX: Animated.subtract(translateX, tabWidth * 0.25) }], // Match gradient positioning
          justifyContent: 'center',
          alignItems: 'center',
          opacity: 0.7, // Semi-transparent for a subtle effect
        }}
      >
        <Image 
          source={blurImage}
          style={{
            width: tabWidth * 1.2, // Wider to match the container (was 0.7)
            height: 20,
            resizeMode: 'stretch',
          }}
        />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  placeholderScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1B1D22',
  },
  placeholderText: {
    color: '#FFFFFF',
    fontSize: 18,
  },
  tabIcon: {
    width: 24,
    height: 24,
  },
  avatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#888888',
  },
  avatarContainerFocused: {
    borderColor: '#FF8137',
    borderWidth: 2,
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
});

export default BottomTabs;
