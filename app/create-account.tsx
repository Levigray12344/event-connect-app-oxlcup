import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { colors } from '@/styles/commonStyles';

type UserType = 'host' | 'guest';

export default function RoleSelectionScreen() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<UserType | null>(null);

  const handleContinue = () => {
    if (selectedType) {
      router.push({
        pathname: '/signup',
        params: { userType: selectedType },
      });
    }
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Create Account',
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
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Welcome to Event Connect</Text>
            <Text style={styles.subtitle}>
              Choose how you'd like to use the app
            </Text>
          </View>

          <View style={styles.userTypeContainer}>
            <Pressable
              style={[
                styles.userTypeCard,
                selectedType === 'host' && styles.userTypeCardActive,
              ]}
              onPress={() => setSelectedType('host')}
            >
              <View
                style={[
                  styles.userTypeIconContainer,
                  selectedType === 'host' && styles.userTypeIconContainerActive,
                ]}
              >
                <IconSymbol
                  name="person.fill"
                  size={40}
                  color={selectedType === 'host' ? '#FFFFFF' : colors.primary}
                />
              </View>
              <Text
                style={[
                  styles.userTypeTitle,
                  selectedType === 'host' && styles.userTypeTitleActive,
                ]}
              >
                Host
              </Text>
              <Text
                style={[
                  styles.userTypeDescription,
                  selectedType === 'host' && styles.userTypeDescriptionActive,
                ]}
              >
                Create and manage events
              </Text>
              {selectedType === 'host' && (
                <View style={styles.checkmarkContainer}>
                  <IconSymbol
                    name="checkmark.circle.fill"
                    size={28}
                    color="#FFFFFF"
                  />
                </View>
              )}
            </Pressable>

            <Pressable
              style={[
                styles.userTypeCard,
                selectedType === 'guest' && styles.userTypeCardActive,
              ]}
              onPress={() => setSelectedType('guest')}
            >
              <View
                style={[
                  styles.userTypeIconContainer,
                  selectedType === 'guest' && styles.userTypeIconContainerActive,
                ]}
              >
                <IconSymbol
                  name="person.2.fill"
                  size={40}
                  color={selectedType === 'guest' ? '#FFFFFF' : colors.primary}
                />
              </View>
              <Text
                style={[
                  styles.userTypeTitle,
                  selectedType === 'guest' && styles.userTypeTitleActive,
                ]}
              >
                Guest
              </Text>
              <Text
                style={[
                  styles.userTypeDescription,
                  selectedType === 'guest' && styles.userTypeDescriptionActive,
                ]}
              >
                Discover and attend events
              </Text>
              {selectedType === 'guest' && (
                <View style={styles.checkmarkContainer}>
                  <IconSymbol
                    name="checkmark.circle.fill"
                    size={28}
                    color="#FFFFFF"
                  />
                </View>
              )}
            </Pressable>
          </View>

          <Pressable
            style={[
              styles.continueButton,
              !selectedType && styles.continueButtonDisabled,
            ]}
            onPress={handleContinue}
            disabled={!selectedType}
          >
            <Text
              style={[
                styles.continueButtonText,
                !selectedType && styles.continueButtonTextDisabled,
              ]}
            >
              Continue
            </Text>
            {selectedType && (
              <IconSymbol
                name="arrow.right"
                size={20}
                color="#FFFFFF"
                style={styles.continueButtonIcon}
              />
            )}
          </Pressable>
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  headerButton: {
    padding: 8,
    marginLeft: -8,
  },
  header: {
    marginBottom: 48,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
  },
  userTypeContainer: {
    marginBottom: 32,
  },
  userTypeCard: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
    position: 'relative',
    marginBottom: 20,
    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
    elevation: 4,
  },
  userTypeCardActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  userTypeIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  userTypeIconContainerActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  userTypeTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  userTypeTitleActive: {
    color: '#FFFFFF',
  },
  userTypeDescription: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  userTypeDescriptionActive: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  checkmarkContainer: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  continueButton: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 4px 12px rgba(98, 0, 238, 0.3)',
    elevation: 4,
  },
  continueButtonDisabled: {
    backgroundColor: colors.textSecondary,
    opacity: 0.5,
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  continueButtonTextDisabled: {
    color: '#FFFFFF',
  },
  continueButtonIcon: {
    marginLeft: 8,
  },
});

