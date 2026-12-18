export type PhotoCollection =
  | "Couple Moments"
  | "Ring Exchange"
  | "Engagement Ceremony"
  | "Family Memories"
  | "Friends"
  | "Special Highlights";

export const PHOTO_COLLECTIONS: PhotoCollection[] = [
  "Couple Moments",
  "Ring Exchange",
  "Engagement Ceremony",
  "Family Memories",
  "Friends",
  "Special Highlights",
];

export interface PhotoItem {
  id: string;
  title: string;
  caption: string;
  collection: PhotoCollection;
  url: string;
  aspectRatio?: "portrait" | "landscape" | "square";
  featured?: boolean;
  createdAt: string;
}

export interface VideoHighlight {
  id: string;
  title: string;
  description: string;
  timestampSeconds: number;
  durationLabel: string;
  thumbnailUrl: string;
  clipUrl?: string;
}

export interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  subtitle: string;
  description: string;
  photoUrl: string;
}

export interface EngagementSiteData {
  couple: {
    partnerOne: string;
    partnerTwo: string;
    engagementDate: string;
    venue: string;
    tagline: string;
    openingPhotoUrl: string;
    heroPrimaryPhotoUrl: string;
    heroSecondaryPhotoUrl: string;
    closingPhotoUrl: string;
    closingMessage: string;
  };
  video: {
    title: string;
    subtitle: string;
    url: string;
    posterUrl: string;
    durationLabel: string;
  };
  music: {
    title: string;
    artist: string;
    url: string;
  };
  photos: PhotoItem[];
  highlights: VideoHighlight[];
  timeline: TimelineEvent[];
}
