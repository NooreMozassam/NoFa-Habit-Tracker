import { useState, useEffect, useCallback } from 'react';
import { Note } from '@/types/note';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

interface DbNote {
  id: string;
  title: string;
  content: string | null;
  color: string | null;
  created_at: string;
  updated_at: string;
}

export function useNotes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setNotes([]);
      setLoading(false);
      return;
    }

    const fetchNotes = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (data) {
        setNotes(data.map((n: DbNote) => ({
          id: n.id,
          title: n.title,
          content: n.content || '',
          color: n.color || 'blue',
          createdAt: n.created_at,
          updatedAt: n.updated_at,
        })));
      }
      setLoading(false);
    };

    fetchNotes();
  }, [user]);

  const addNote = useCallback(async (title: string, content: string, color?: string) => {
    if (!user) return;

    const { data, error } = await supabase
      .from('notes')
      .insert({ user_id: user.id, title, content, color: color || 'blue' })
      .select()
      .single();

    if (data && !error) {
      setNotes(prev => [{
        id: data.id,
        title: data.title,
        content: data.content || '',
        color: data.color || 'blue',
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      }, ...prev]);
    }
  }, [user]);

  const updateNote = useCallback(async (id: string, title: string, content: string) => {
    if (!user) return;

    await supabase.from('notes').update({ title, content, updated_at: new Date().toISOString() }).eq('id', id);
    setNotes(prev => prev.map(n => 
      n.id === id 
        ? { ...n, title, content, updatedAt: new Date().toISOString() }
        : n
    ));
  }, [user]);

  const deleteNote = useCallback(async (id: string) => {
    if (!user) return;

    await supabase.from('notes').delete().eq('id', id);
    setNotes(prev => prev.filter(n => n.id !== id));
  }, [user]);

  return {
    notes,
    loading,
    addNote,
    updateNote,
    deleteNote,
  };
}
