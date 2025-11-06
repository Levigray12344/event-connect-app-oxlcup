
import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, Pressable, Dimensions, Platform } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { colors } from '@/styles/commonStyles';
import { mockEvents } from '@/data/mockEvents';
import { Attendee } from '@/types/Event';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

export default function AttendeesScreen() {
  const { eventId } = useLocalSearchParams();
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeMode, setSwipeMode] = useState<'friends' | 'romantic'>('friends');
  const [matches, setMatches] = useState<string[]>([]);

  const event = mockEvents.find(e => e.id === eventId);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  // Always call hooks unconditionally - moved before any conditional returns
  const animatedStyle = useAnimatedStyle(() => {
    const rotate = (translateX.value / SCREEN_WIDTH) * 25;
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  if (!event) {
    return null;
  }

  const currentAttendee = event.attendees[currentIndex];

  const handleSwipeLeft = () => {
    console.log('Swiped left on:', currentAttendee.name);
    if (currentIndex < event.attendees.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleSwipeRight = () => {
    console.log('Swiped right on:', currentAttendee.name);
    setMatches([...matches, currentAttendee.id]);
    if (currentIndex < event.attendees.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
    })
    .onEnd((event) => {
      if (Math.abs(event.translationX) > SWIPE_THRESHOLD) {
        if (event.translationX > 0) {
          translateX.value = withSpring(SCREEN_WIDTH * 1.5);
          runOnJS(handleSwipeRight)();
        } else {
          translateX.value = withSpring(-SCREEN_WIDTH * 1.5);
          runOnJS(handleSwipeLeft)();
        }
        setTimeout(() => {
          translateX.value = 0;
          translateY.value = 0;
        }, 300);
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  if (currentIndex >= event.attendees.length) {
    return (
      <>
        <Stack.Screen
          options={{
            title: 'Attendees',
            headerStyle: {
              backgroundColor: colors.card,
            },
            headerTintColor: colors.text,
          }}
        />
        <View style={[styles.container, styles.emptyContainer]}>
          <IconSymbol name="checkmark.circle.fill" size={80} color={colors.secondary} />
          <Text style={styles.emptyTitle}>You&apos;ve seen everyone!</Text>
          <Text style={styles.emptyText}>
            You matched with {matches.length} {matches.length === 1 ? 'person' : 'people'}
          </Text>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Back to Event</Text>
          </Pressable>
        </View>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Attendees',
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.text,
        }}
      />
      <View style={styles.container}>
        <View style={styles.modeSelector}>
          <Pressable
            style={[
              styles.modeButton,
              swipeMode === 'friends' && styles.modeButtonActive,
            ]}
            onPress={() => setSwipeMode('friends')}
          >
            <IconSymbol
              name="person.2.fill"
              size={20}
              color={swipeMode === 'friends' ? '#FFFFFF' : colors.primary}
            />
            <Text
              style={[
                styles.modeButtonText,
                swipeMode === 'friends' && styles.modeButtonTextActive,
              ]}
            >
              Friends
            </Text>
          </Pressable>
          <Pressable
            style={[
              styles.modeButton,
              swipeMode === 'romantic' && styles.modeButtonActive,
            ]}
            onPress={() => setSwipeMode('romantic')}
          >
            <IconSymbol
              name="heart.fill"
              size={20}
              color={swipeMode === 'romantic' ? '#FFFFFF' : colors.accent}
            />
            <Text
              style={[
                styles.modeButtonText,
                swipeMode === 'romantic' && styles.modeButtonTextActive,
              ]}
            >
              Dating
            </Text>
          </Pressable>
        </View>

        <View style={styles.cardContainer}>
          <GestureDetector gesture={panGesture}>
            <Animated.View style={[styles.card, animatedStyle]}>
              <Image
                source={{ uri: currentAttendee.photos[0] }}
                style={styles.cardImage}
              />
              <View style={styles.cardContent}>
                <Text style={styles.cardName}>
                  {currentAttendee.name}, {currentAttendee.age}
                </Text>
                <Text style={styles.cardBio}>{currentAttendee.bio}</Text>
                <View style={styles.interestsContainer}>
                  {currentAttendee.interests.map((interest, index) => (
                    <View key={index} style={styles.interestTag}>
                      <Text style={styles.interestText}>{interest}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </Animated.View>
          </GestureDetector>

          {currentIndex < event.attendees.length - 1 && (
            <View style={[styles.card, styles.cardBehind]}>
              <Image
                source={{ uri: event.attendees[currentIndex + 1].photos[0] }}
                style={styles.cardImage}
              />
            </View>
          )}
        </View>

        <View style={styles.actionsContainer}>
          <Pressable
            style={[styles.actionButton, styles.passButton]}
            onPress={handleSwipeLeft}
          >
            <IconSymbol name="xmark" size={32} color="#FFFFFF" />
          </Pressable>
          <Pressable
            style={[styles.actionButton, styles.likeButton]}
            onPress={handleSwipeRight}
          >
            <IconSymbol name="heart.fill" size={32} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={styles.infoBox}>
          <IconSymbol name="info.circle.fill" size={16} color={colors.primary} />
          <Text style={styles.infoText}>
            Buy a ticket to message your matches!
          </Text>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginTop: 20,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 32,
  },
  backButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modeSelector: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  modeButtonActive: {
    backgroundColor: colors.primary,
  },
  modeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 8,
  },
  modeButtonTextActive: {
    color: '#FFFFFF',
  },
  cardContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  card: {
    width: SCREEN_WIDTH - 40,
    height: '80%',
    backgroundColor: colors.card,
    borderRadius: 20,
    overflow: 'hidden',
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.15)',
    elevation: 5,
  },
  cardBehind: {
    position: 'absolute',
    opacity: 0.5,
    transform: [{ scale: 0.95 }],
  },
  cardImage: {
    width: '100%',
    height: '70%',
    backgroundColor: '#E0E0E0',
  },
  cardContent: {
    padding: 20,
  },
  cardName: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  cardBio: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: 12,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  interestTag: {
    backgroundColor: colors.highlight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  interestText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  actionButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 20,
    boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.2)',
    elevation: 4,
  },
  passButton: {
    backgroundColor: '#FF4444',
  },
  likeButton: {
    backgroundColor: colors.accent,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: 8,
    marginBottom: Platform.OS !== 'ios' ? 80 : 0,
  },
  infoText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 8,
    flex: 1,
  },
});
