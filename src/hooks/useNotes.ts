import { useState, useEffect, useCallback } from 'react';
import { Note } from '@/types/note';

const NOTES_KEY = 'notes';

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem(NOTES_KEY);
    if (saved) {
      setNotes(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  }, [notes]);

  const addNote = useCallback((title: string, content: string) => {
    const newNote: Note = {
      id: Date.now().toString(),
      title,
      content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setNotes(prev => [newNote, ...prev]);
  }, []);

  const updateNote = useCallback((id: string, title: string, content: string) => {
    setNotes(prev => prev.map(n => 
      n.id === id 
        ? { ...n, title, content, updatedAt: new Date().toISOString() }
        : n
    ));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  }, []);

  return {
    notes,
    addNote,
    updateNote,
    deleteNote,
  };
}
