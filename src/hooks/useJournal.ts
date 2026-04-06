import { useState, useEffect, useCallback } from 'react';
import { JournalEntry } from '@/types/journal';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { Json } from '@/integrations/supabase/types';

interface Attachment {
  url: string;
  name: string;
  type: string;
}

const parseAttachments = (json: Json | null): Attachment[] => {
  if (!json || !Array.isArray(json)) return [];
  return json.filter((item): item is { url: string; name: string; type: string } => 
    typeof item === 'object' && 
    item !== null && 
    'url' in item && 
    'name' in item && 
    'type' in item
  );
};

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
        .select('id, date, content, mood, attachments, created_at, updated_at')
        .eq('user_id', user.id)
        .order('date', { ascending: false })
        .limit(90);

      if (data) {
        setEntries(data.map((e) => ({
          id: e.id,
          date: e.date,
          content: e.content || '',
          mood: e.mood || undefined,
          attachments: parseAttachments(e.attachments),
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

  const saveEntry = useCallback(async (date: string, content: string, attachments?: Attachment[]) => {
    if (!user) return;

    const existing = entries.find(e => e.date === date);
    
    if (existing) {
      const updateData: { content: string; updated_at: string; attachments?: Json } = { 
        content, 
        updated_at: new Date().toISOString() 
      };
      if (attachments !== undefined) {
        updateData.attachments = attachments as unknown as Json;
      }
      const { error } = await supabase
        .from('journal_entries')
        .update(updateData)
        .eq('id', existing.id);

      if (!error) {
        setEntries(prev => prev.map(e => 
          e.date === date 
            ? { ...e, content, attachments: attachments !== undefined ? attachments : e.attachments, updatedAt: new Date().toISOString() }
            : e
        ));
      }
    } else {
      const { data, error } = await supabase
        .from('journal_entries')
        .insert({ user_id: user.id, date, content, attachments: (attachments || []) as unknown as Json })
        .select()
        .single();

      if (data && !error) {
        setEntries(prev => [{
          id: data.id,
          date: data.date,
          content: data.content || '',
          attachments: parseAttachments(data.attachments),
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
