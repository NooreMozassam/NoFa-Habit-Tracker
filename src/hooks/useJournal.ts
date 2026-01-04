import { useState, useEffect, useCallback } from 'react';
import { JournalEntry } from '@/types/journal';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface DbJournalEntry {
  id: string;
  date: string;
  content: string | null;
  mood: string | null;
  created_at: string;
  updated_at: string;
}

export function useJournal() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setEntries([]);
      setLoading(false);
      return;
    }

    const fetchEntries = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('journal_entries')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (data) {
        setEntries(data.map((e: DbJournalEntry) => ({
          id: e.id,
          date: e.date,
          content: e.content || '',
          mood: e.mood || undefined,
          createdAt: e.created_at,
          updatedAt: e.updated_at,
        })));
      }
      setLoading(false);
    };

    fetchEntries();
  }, [user]);

  const getEntryForDate = useCallback((date: string): JournalEntry | undefined => {
    return entries.find(e => e.date === date);
  }, [entries]);

  const saveEntry = useCallback(async (date: string, content: string) => {
    if (!user) return;

    const existing = entries.find(e => e.date === date);
    
    if (existing) {
      const { error } = await supabase
        .from('journal_entries')
        .update({ content, updated_at: new Date().toISOString() })
        .eq('id', existing.id);

      if (!error) {
        setEntries(prev => prev.map(e => 
          e.date === date 
            ? { ...e, content, updatedAt: new Date().toISOString() }
            : e
        ));
      }
    } else {
      const { data, error } = await supabase
        .from('journal_entries')
        .insert({ user_id: user.id, date, content })
        .select()
        .single();

      if (data && !error) {
        setEntries(prev => [{
          id: data.id,
          date: data.date,
          content: data.content || '',
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        }, ...prev]);
      }
    }
  }, [user, entries]);

  const deleteEntry = useCallback(async (id: string) => {
    if (!user) return;

    await supabase.from('journal_entries').delete().eq('id', id);
    setEntries(prev => prev.filter(e => e.id !== id));
  }, [user]);

  return {
    entries,
    loading,
    getEntryForDate,
    saveEntry,
    deleteEntry,
  };
}
