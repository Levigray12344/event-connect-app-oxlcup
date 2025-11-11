import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  Platform,
  KeyboardAvoidingView,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { IconSymbol } from '@/components/IconSymbol';
import { Button } from '@/components/button';
import { colors } from '@/styles/commonStyles';
import { useAuth } from '@/contexts/AuthContext';

type RelationshipType = 'romantic' | 'friendships' | null;

const AVAILABLE_INTERESTS = [
  'Music',
  'Dancing',
  'Nightlife',
  'EDM',
  'Socializing',
  'Travel',
  'Sports',
  'Art',
  'Food',
  'Technology',
  'Fitness',
  'Reading',
  'Gaming',
  'Photography',
  'Movies',
];

export default function ProfileSetupScreen() {
  const router = useRouter();
  const { user, signUp, isLoading: authLoading } = useAuth();
  const [profileImages, setProfileImages] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [relationshipType, setRelationshipType] = useState<RelationshipType>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if user is not available
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/');
    }
  }, [user, authLoading, router]);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'We need access to your photos to upload profile pictures.'
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
        selectionLimit: 6 - profileImages.length,
      });

      if (!result.canceled && result.assets) {
        const newImages = result.assets.map((asset) => asset.uri);
        setProfileImages([...profileImages, ...newImages].slice(0, 6));
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick images. Please try again.');
      console.error('Image picker error:', error);
    }
  };

  const removeImage = (index: number) => {
    setProfileImages(profileImages.filter((_, i) => i !== index));
  };

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      if (selectedInterests.length < 10) {
        setSelectedInterests([...selectedInterests, interest]);
      } else {
        Alert.alert('Limit Reached', 'You can select up to 10 interests.');
      }
    }
  };

  const handleComplete = async () => {
    if (profileImages.length === 0) {
      Alert.alert('Photos Required', 'Please upload at least one profile photo.');
      return;
    }
    if (description.trim().length < 10) {
      Alert.alert('Description Required', 'Please add a description about yourself (at least 10 characters).');
      return;
    }
    if (selectedInterests.length === 0) {
      Alert.alert('Interests Required', 'Please select at least one interest.');
      return;
    }
    if (!relationshipType) {
      Alert.alert('Selection Required', 'Please select what you\'re looking for.');
      return;
    }

    setIsLoading(true);
    try {
      // Update user with profile data
      const updatedUser = {
        ...user!,
        profileImages,
        description: description.trim(),
        interests: selectedInterests,
        relationshipType,
        profileComplete: true,
      };

      await signUp(updatedUser);
      
      // Navigate to main app
      router.replace('/(tabs)/(home)');
    } catch (error) {
      Alert.alert('Error', 'Failed to save your profile. Please try again.');
      console.error('Profile setup error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading state while auth is loading
  if (authLoading || !user) {
    return (
      <>
        <Stack.Screen
          options={{
            title: 'Complete Your Profile',
            headerStyle: {
              backgroundColor: colors.card,
            },
            headerTintColor: colors.text,
          }}
        />
        <SafeAreaView style={styles.safeArea} edges={['bottom']}>
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        </SafeAreaView>
      </>
    );
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Complete Your Profile',
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.text,
          headerLeft: () => (
            <Pressable
              onPress={() => router.back()}
              style={styles.headerButton}
            >
              <IconSymbol name="arrow.left" size={24} color={colors.text} />
            </Pressable>
          ),
        }}
      />
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardView}
        >
          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.header}>
              <Text style={styles.title}>Let's Set Up Your Profile</Text>
              <Text style={styles.subtitle}>
                Add photos, interests, and tell others about yourself
              </Text>
            </View>

            {/* Profile Photos Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Profile Photos {profileImages.length > 0 && `(${profileImages.length}/6)`}
              </Text>
              <Text style={styles.sectionDescription}>
                Add up to 6 photos of yourself
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.imagesContainer}
                contentContainerStyle={styles.imagesContent}
              >
                {profileImages.map((uri, index) => (
                  <View key={index} style={styles.imageWrapper}>
                    <Image source={{ uri }} style={styles.profileImage} />
                    <Pressable
                      style={styles.removeImageButton}
                      onPress={() => removeImage(index)}
                    >
                      <IconSymbol name="xmark" size={16} color="#FFFFFF" />
                    </Pressable>
                  </View>
                ))}
                {profileImages.length < 6 && (
                  <Pressable style={styles.addImageButton} onPress={pickImage}>
                    <IconSymbol name="plus" size={32} color={colors.primary} />
                    <Text style={styles.addImageText}>Add Photo</Text>
                  </Pressable>
                )}
              </ScrollView>
            </View>

            {/* Description Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About Me</Text>
              <Text style={styles.sectionDescription}>
                Tell others about yourself (at least 10 characters)
              </Text>
              <TextInput
                style={styles.descriptionInput}
                placeholder="Write a short description about yourself..."
                placeholderTextColor={colors.textSecondary}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={4}
                maxLength={500}
                textAlignVertical="top"
              />
              <Text style={styles.characterCount}>
                {description.length}/500
              </Text>
            </View>

            {/* Interests Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Interests {selectedInterests.length > 0 && `(${selectedInterests.length}/10)`}
              </Text>
              <Text style={styles.sectionDescription}>
                Select your interests (up to 10)
              </Text>
              <View style={styles.interestsContainer}>
                {AVAILABLE_INTERESTS.map((interest) => {
                  const isSelected = selectedInterests.includes(interest);
                  return (
                    <Pressable
                      key={interest}
                      style={[
                        styles.interestTag,
                        isSelected && styles.interestTagSelected,
                      ]}
                      onPress={() => toggleInterest(interest)}
                    >
                      <Text
                        style={[
                          styles.interestText,
                          isSelected && styles.interestTextSelected,
                        ]}
                      >
                        {interest}
                      </Text>
                      {isSelected && (
                        <IconSymbol
                          name="checkmark"
                          size={16}
                          color="#FFFFFF"
                          style={styles.checkmark}
                        />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Relationship Type Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>What are you looking for?</Text>
              <Text style={styles.sectionDescription}>
                Select what you're interested in finding
              </Text>
              <View style={styles.relationshipOptions}>
                <Pressable
                  style={[
                    styles.relationshipCard,
                    relationshipType === 'romantic' && styles.relationshipCardActive,
                  ]}
                  onPress={() => setRelationshipType('romantic')}
                >
                  <IconSymbol
                    name="heart.fill"
                    size={32}
                    color={relationshipType === 'romantic' ? '#FFFFFF' : colors.accent}
                  />
                  <Text
                    style={[
                      styles.relationshipTitle,
                      relationshipType === 'romantic' && styles.relationshipTitleActive,
                    ]}
                  >
                    Romantic
                  </Text>
                  <Text
                    style={[
                      styles.relationshipDescription,
                      relationshipType === 'romantic' && styles.relationshipDescriptionActive,
                    ]}
                  >
                    Looking for a romantic connection
                  </Text>
                  {relationshipType === 'romantic' && (
                    <View style={styles.checkmarkContainer}>
                      <IconSymbol
                        name="checkmark.circle.fill"
                        size={24}
                        color="#FFFFFF"
                      />
                    </View>
                  )}
                </Pressable>

                <Pressable
                  style={[
                    styles.relationshipCard,
                    relationshipType === 'friendships' && styles.relationshipCardActive,
                  ]}
                  onPress={() => setRelationshipType('friendships')}
                >
                  <IconSymbol
                    name="person.2.fill"
                    size={32}
                    color={relationshipType === 'friendships' ? '#FFFFFF' : colors.primary}
                  />
                  <Text
                    style={[
                      styles.relationshipTitle,
                      relationshipType === 'friendships' && styles.relationshipTitleActive,
                    ]}
                  >
                    Friendships
                  </Text>
                  <Text
                    style={[
                      styles.relationshipDescription,
                      relationshipType === 'friendships' && styles.relationshipDescriptionActive,
                    ]}
                  >
                    Looking for friends and connections
                  </Text>
                  {relationshipType === 'friendships' && (
                    <View style={styles.checkmarkContainer}>
                      <IconSymbol
                        name="checkmark.circle.fill"
                        size={24}
                        color="#FFFFFF"
                      />
                    </View>
                  )}
                </Pressable>
              </View>
            </View>

            <View style={styles.buttonContainer}>
              <Button
                onPress={handleComplete}
                variant="filled"
                size="lg"
                disabled={
                  profileImages.length === 0 ||
                  description.trim().length < 10 ||
                  selectedInterests.length === 0 ||
                  !relationshipType ||
                  isLoading
                }
                loading={isLoading}
                style={styles.completeButton}
              >
                Complete Profile
              </Button>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  headerButton: {
    padding: 8,
    marginLeft: -8,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  imagesContainer: {
    marginTop: 12,
  },
  imagesContent: {
    paddingRight: 20,
  },
  imageWrapper: {
    position: 'relative',
    marginRight: 12,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 12,
    backgroundColor: '#E0E0E0',
  },
  removeImageButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addImageButton: {
    width: 120,
    height: 120,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
  },
  addImageText: {
    fontSize: 12,
    color: colors.primary,
    marginTop: 4,
    fontWeight: '600',
  },
  descriptionInput: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 16,
    fontSize: 16,
    color: colors.text,
    minHeight: 100,
    marginTop: 8,
  },
  characterCount: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'right',
    marginTop: 4,
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
  },
  interestTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  interestTagSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  interestText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  interestTextSelected: {
    color: '#FFFFFF',
  },
  checkmark: {
    marginLeft: 6,
  },
  relationshipOptions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  relationshipCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
    position: 'relative',
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 2,
  },
  relationshipCardActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  relationshipTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginTop: 12,
    marginBottom: 4,
  },
  relationshipTitleActive: {
    color: '#FFFFFF',
  },
  relationshipDescription: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  relationshipDescriptionActive: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  checkmarkContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  buttonContainer: {
    marginTop: 8,
    marginBottom: 24,
  },
  completeButton: {
    width: '100%',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
});

