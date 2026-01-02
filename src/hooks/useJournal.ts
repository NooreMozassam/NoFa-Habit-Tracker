import { useState, useEffect, useCallback } from 'react';
import { JournalEntry } from '@/types/journal';
import { format } from 'date-fns';

const JOURNAL_KEY = 'journal_entries';

export function useJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(JOURNAL_KEY);
    if (saved) {
      setEntries(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(JOURNAL_KEY, JSON.stringify(entries));
  }, [entries]);

  const getEntryForDate = useCallback((date: string): JournalEntry | undefined => {
    return entries.find(e => e.date === date);
  }, [entries]);

  const saveEntry = useCallback((date: string, content: string) => {
    setEntries(prev => {
      const existing = prev.find(e => e.date === date);
      if (existing) {
        return prev.map(e => 
          e.date === date 
            ? { ...e, content, updatedAt: new Date().toISOString() }
            : e
        );
      }
      return [...prev, {
        id: Date.now().toString(),
        date,
        content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }];
    });
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
  }, []);

  return {
    entries,
    getEntryForDate,
    saveEntry,
    deleteEntry,
  };
}
