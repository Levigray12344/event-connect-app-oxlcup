
import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Image, Platform } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { colors, commonStyles } from '@/styles/commonStyles';
import { mockEvents } from '@/data/mockEvents';
import { Event } from '@/types/Event';

export default function HomeScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Party', 'Festival', 'Dance', 'Music'];

  const filteredEvents = selectedCategory === 'All' 
    ? mockEvents 
    : mockEvents.filter(event => event.category === selectedCategory);

  const renderEvent = ({ item }: { item: Event }) => (
    <Pressable
      style={styles.eventCard}
      onPress={() => router.push(`/event/${item.id}`)}
    >
      <Image source={{ uri: item.imageUrl }} style={styles.eventImage} />
      <View style={styles.eventContent}>
        <Text style={styles.eventTitle} numberOfLines={1}>{item.title}</Text>
        <View style={styles.eventInfo}>
          <IconSymbol name="calendar" size={14} color={colors.textSecondary} />
          <Text style={styles.eventInfoText}>{item.date} • {item.time}</Text>
        </View>
        <View style={styles.eventInfo}>
          <IconSymbol name="location.fill" size={14} color={colors.textSecondary} />
          <Text style={styles.eventInfoText}>{item.venue}</Text>
        </View>
        <View style={styles.eventFooter}>
          <View style={styles.attendeeInfo}>
            <IconSymbol name="person.2.fill" size={14} color={colors.primary} />
            <Text style={styles.attendeeCount}>{item.attendeeCount} attending</Text>
          </View>
          <Text style={styles.eventPrice}>${item.price}</Text>
        </View>
      </View>
    </Pressable>
  );

  const renderCategory = (category: string) => (
    <Pressable
      key={category}
      style={[
        styles.categoryChip,
        selectedCategory === category && styles.categoryChipActive,
      ]}
      onPress={() => setSelectedCategory(category)}
    >
      <Text
        style={[
          styles.categoryText,
          selectedCategory === category && styles.categoryTextActive,
        ]}
      >
        {category}
      </Text>
    </Pressable>
  );

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Discover Events',
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.text,
          headerRight: () => (
            <Pressable style={styles.headerButton}>
              <IconSymbol name="magnifyingglass" size={22} color={colors.primary} />
            </Pressable>
          ),
        }}
      />
      <View style={[commonStyles.container, styles.container]}>
        <View style={styles.categoriesContainer}>
          {categories.map(renderCategory)}
        </View>
        <FlatList
          data={filteredEvents}
          renderItem={renderEvent}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContainer,
            Platform.OS !== 'ios' && styles.listContainerWithTabBar,
          ]}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
  },
  categoriesContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.background,
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  categoryTextActive: {
    color: '#FFFFFF',
  },
  listContainer: {
    padding: 16,
  },
  listContainerWithTabBar: {
    paddingBottom: 100,
  },
  eventCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 3,
  },
  eventImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#E0E0E0',
  },
  eventContent: {
    padding: 16,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  eventInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  eventInfoText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: 6,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  attendeeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attendeeCount: {
    fontSize: 14,
    color: colors.primary,
    marginLeft: 6,
    fontWeight: '600',
  },
  eventPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.accent,
  },
  headerButton: {
    padding: 8,
    marginRight: 8,
  },
});
