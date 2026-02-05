export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  attachments?: { url: string; name: string; type: string }[];
  createdAt: string;
  updatedAt: string;
}
