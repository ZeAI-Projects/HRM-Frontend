export interface MockAnnouncement {
  id: string;
  author: string;
  department: string;
  date: string;
  title: string;
  description: string;
  details?: string[];
  image?: string;
  imageAlt?: string;
}

export const MOCK_ANNOUNCEMENTS: MockAnnouncement[];
