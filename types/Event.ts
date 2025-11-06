
export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  venue: string;
  price: number;
  imageUrl: string;
  hostName: string;
  hostType: 'club' | 'bar' | 'promoter' | 'venue';
  attendeeCount: number;
  attendees: Attendee[];
  category: string;
}

export interface Attendee {
  id: string;
  name: string;
  age: number;
  bio: string;
  photos: string[];
  interests: string[];
  lookingFor: 'friends' | 'romantic' | 'both';
}

export interface Ticket {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  eventLocation: string;
  purchaseDate: string;
  qrCode: string;
}

export interface Match {
  id: string;
  userId: string;
  eventId: string;
  matchedAt: string;
  canMessage: boolean;
}
