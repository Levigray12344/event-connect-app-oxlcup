
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, Pressable, Platform } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { colors, commonStyles } from '@/styles/commonStyles';
import { mockEvents } from '@/data/mockEvents';

export default function EventDetailsScreen() {
  const { eventId } = useLocalSearchParams();
  const router = useRouter();
  const [ticketPurchased, setTicketPurchased] = useState(false);

  const event = mockEvents.find(e => e.id === eventId);

  if (!event) {
    return (
      <View style={[commonStyles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={commonStyles.text}>Event not found</Text>
      </View>
    );
  }

  const handleBuyTicket = () => {
    setTicketPurchased(true);
    console.log('Ticket purchased for event:', event.id);
  };

  const handleViewAttendees = () => {
    router.push(`/event/${eventId}/attendees`);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: '',
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.text,
          headerRight: () => (
            <Pressable style={styles.headerButton}>
              <IconSymbol name="heart" size={24} color={colors.accent} />
            </Pressable>
          ),
        }}
      />
      <View style={commonStyles.container}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            Platform.OS !== 'ios' && styles.scrollContentWithTabBar,
          ]}
          showsVerticalScrollIndicator={false}
        >
          <Image source={{ uri: event.imageUrl }} style={styles.headerImage} />
          
          <View style={styles.content}>
            <Text style={styles.title}>{event.title}</Text>
            
            <View style={styles.hostInfo}>
              <IconSymbol name="building.2.fill" size={16} color={colors.primary} />
              <Text style={styles.hostText}>Hosted by {event.hostName}</Text>
            </View>

            <View style={styles.infoSection}>
              <View style={styles.infoRow}>
                <IconSymbol name="calendar" size={20} color={colors.primary} />
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>Date & Time</Text>
                  <Text style={styles.infoValue}>{event.date} at {event.time}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <IconSymbol name="location.fill" size={20} color={colors.primary} />
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>Location</Text>
                  <Text style={styles.infoValue}>{event.venue}</Text>
                  <Text style={styles.infoSubtext}>{event.location}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <IconSymbol name="person.2.fill" size={20} color={colors.primary} />
                <View style={styles.infoTextContainer}>
                  <Text style={styles.infoLabel}>Attendees</Text>
                  <Text style={styles.infoValue}>{event.attendeeCount} people attending</Text>
                </View>
              </View>
            </View>

            <View style={styles.descriptionSection}>
              <Text style={styles.sectionTitle}>About This Event</Text>
              <Text style={styles.description}>{event.description}</Text>
            </View>

            <Pressable
              style={styles.attendeesButton}
              onPress={handleViewAttendees}
            >
              <View style={styles.attendeesButtonContent}>
                <View style={styles.attendeesPhotos}>
                  {event.attendees.slice(0, 3).map((attendee, index) => (
                    <Image
                      key={attendee.id}
                      source={{ uri: attendee.photos[0] }}
                      style={[styles.attendeePhoto, { marginLeft: index > 0 ? -12 : 0 }]}
                    />
                  ))}
                </View>
                <Text style={styles.attendeesButtonText}>
                  See who&apos;s going & start swiping
                </Text>
              </View>
              <IconSymbol name="chevron.right" size={20} color={colors.primary} />
            </Pressable>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.priceContainer}>
            <Text style={styles.priceLabel}>Price</Text>
            <Text style={styles.price}>${event.price}</Text>
          </View>
          <Pressable
            style={[styles.buyButton, ticketPurchased && styles.buyButtonPurchased]}
            onPress={handleBuyTicket}
            disabled={ticketPurchased}
          >
            <Text style={styles.buyButtonText}>
              {ticketPurchased ? 'Ticket Purchased ✓' : 'Buy Ticket'}
            </Text>
          </Pressable>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  scrollContentWithTabBar: {
    paddingBottom: 180,
  },
  headerImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#E0E0E0',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  hostInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  hostText: {
    fontSize: 14,
    color: colors.primary,
    marginLeft: 6,
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.05)',
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  infoTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '600',
  },
  infoSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 2,
  },
  descriptionSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: colors.text,
    lineHeight: 24,
  },
  attendeesButton: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.05)',
    elevation: 2,
  },
  attendeesButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  attendeesPhotos: {
    flexDirection: 'row',
    marginRight: 12,
  },
  attendeePhoto: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.card,
  },
  attendeesButtonText: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
    flex: 1,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.card,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    boxShadow: '0px -2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 5,
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  buyButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
    marginLeft: 16,
  },
  buyButtonPurchased: {
    backgroundColor: colors.secondary,
  },
  buyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  headerButton: {
    padding: 8,
    marginRight: 8,
  },
});
