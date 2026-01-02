import { useState } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useNotes } from '@/hooks/useNotes';
import { format, parseISO } from 'date-fns';
import { Plus, Save, Trash2, X, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const Notes = () => {
  const { notes, addNote, updateNote, deleteNote } = useNotes();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const handleOpenNew = () => {
    setEditingNote(null);
    setTitle('');
    setContent('');
    setIsDialogOpen(true);
  };

  const handleEdit = (note: { id: string; title: string; content: string }) => {
    setEditingNote(note.id);
    setTitle(note.title);
    setContent(note.content);
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    if (editingNote) {
      updateNote(editingNote, title, content);
      toast.success('Note updated!');
    } else {
      addNote(title, content);
      toast.success('Note created!');
    }

    setIsDialogOpen(false);
    setTitle('');
    setContent('');
    setEditingNote(null);
  };

  const handleDelete = (id: string) => {
    deleteNote(id);
    toast.success('Note deleted');
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Notes</h1>
            <p className="text-muted-foreground">Write and organize your thoughts</p>
          </div>
          <Button onClick={handleOpenNew} className="bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" />
            New Note
          </Button>
        </div>

        {notes.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">No notes yet</p>
            <p className="text-sm">Create your first note to get started</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {notes.map((note) => (
              <div
                key={note.id}
                className="bg-card border border-border rounded-xl p-4 hover:bg-secondary/30 transition-colors group"
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 
                    className="font-semibold text-foreground cursor-pointer hover:text-primary"
                    onClick={() => handleEdit(note)}
                  >
                    {note.title}
                  </h3>
                  <button
                    onClick={() => handleDelete(note.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-destructive/20 text-destructive transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p 
                  className="text-muted-foreground text-sm line-clamp-3 cursor-pointer"
                  onClick={() => handleEdit(note)}
                >
                  {note.content || 'No content'}
                </p>
                <div className="mt-3 text-xs text-muted-foreground">
                  {format(parseISO(note.updatedAt), 'MMM d, yyyy')}
                </div>
              </div>
            ))}
          </div>
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{editingNote ? 'Edit Note' : 'New Note'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <Input
                placeholder="Note title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Textarea
                placeholder="Write your note..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[200px] resize-none"
              />
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
                  <Save className="w-4 h-4 mr-2" />
                  {editingNote ? 'Update' : 'Save'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </main>

      <BottomNav />
    </div>
  );
};

export default Notes;
