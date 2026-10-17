import { useState } from 'react';
import { useTraderNotes, type TraderNote } from '@/hooks/useTraderNotes';
import { StrategyPhotos } from './StrategyPhotos';
import { SignedImage } from '@/components/SignedImage';
import { format, parseISO } from 'date-fns';
import { Plus, Save, Trash2, FileText, BookMarked, Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { useDraft } from '@/hooks/useDraft';

const noteColors = [
  'from-primary/20 to-primary/5',
  'from-amber-500/20 to-amber-500/5',
  'from-purple-500/20 to-purple-500/5',
  'from-cyan-500/20 to-cyan-500/5',
];

export function TraderNotes() {
  const { notes, loading, addNote, updateNote, deleteNote } = useTraderNotes();
  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId, clearEditDraft] = useDraft<string | null>('trader-note-edit-id', null);
  const [title, setTitle, clearTitleDraft] = useDraft('trader-note-title', '');
  const [content, setContent, clearContentDraft] = useDraft('trader-note-content', '');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [photoPaths, setPhotoPaths, clearPhotosDraft] = useDraft<string[]>('trader-note-photos', []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [viewPhoto, setViewPhoto] = useState<string | null>(null);

  const clearDrafts = () => { clearTitleDraft(); clearContentDraft(); clearPhotosDraft(); clearEditDraft(); };
  const openNew = () => { setIsOpen(true); };
  const openEdit = (note: TraderNote) => {
    setEditId(note.id); setTitle(note.title); setContent(note.content); setPhotoPaths(note.photoPaths); setIsOpen(true);
  };


  const handleSave = async () => {
    if (!title.trim() || uploading || saving) return;
    setSaving(true);
    try {
      const success = editId ? await updateNote(editId, title, content, photoPaths) : await addNote(title, content, photoPaths);
      if (!success) return;
      setTitle(''); setContent(''); setPhotoPaths([]); setEditId(null);
      clearDrafts();
      setIsOpen(false);
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/20">
            <BookMarked className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Strategy Notebook</h1>
            <p className="text-muted-foreground">Trading strategies, backtests & observations</p>
          </div>
        </div>
        <Button onClick={openNew} className="bg-primary hover:bg-primary/90 btn-glow">
          <Plus className="w-5 h-5 mr-2" /> New Note
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-muted-foreground">Loading...</div>
      ) : notes.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-2xl border border-border">
          <div className="text-6xl mb-6">📓</div>
          <p className="text-xl text-foreground font-semibold mb-2">No strategy notes yet</p>
          <p className="text-muted-foreground mb-6">Document your trading strategies and ideas</p>
          <Button onClick={openNew} className="bg-primary hover:bg-primary/90 btn-glow">
            <Plus className="w-4 h-4 mr-2" /> Create Note
          </Button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 stagger-fade-in">
          {notes.map((note, i) => (
            <div key={note.id} className={`bg-gradient-to-br ${noteColors[i % noteColors.length]} border border-border rounded-2xl p-5 hover:shadow-xl transition-all duration-300 card-hover group`}>
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-lg text-foreground pr-2">{note.title}</h3>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" aria-label={`Edit ${note.title}`} onClick={() => openEdit(note)} className="p-2 rounded-lg hover:bg-primary/20 text-primary transition-all"><Edit3 className="w-4 h-4" /></Button>
                  <button onClick={() => setDeleteId(note.id)} className="p-2 rounded-lg hover:bg-destructive/20 text-destructive transition-all"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <p className="text-muted-foreground line-clamp-4 mb-4 whitespace-pre-wrap">{note.content || 'No content...'}</p>
              {note.photoPaths.length > 0 && <div className="grid grid-cols-3 gap-2 mb-4">
                {note.photoPaths.map((path, index) => <Button key={path} variant="ghost" className="p-0 h-auto aspect-square overflow-hidden rounded-lg" aria-label={`View ${note.title} photo ${index + 1}`} onClick={() => setViewPhoto(path)}>
                  <SignedImage bucket="strategy-photos" path={path} alt={`${note.title} photo ${index + 1}`} className="w-full h-full object-cover" />
                </Button>)}
              </div>}
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <FileText className="w-3 h-3" /> {format(parseISO(note.updatedAt), 'MMM d, yyyy')}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={open => { if (!uploading && !saving) setIsOpen(open); }}>
        <DialogContent className="sm:max-w-[600px] max-h-[85dvh] overflow-y-auto bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold flex items-center gap-2">
              {editId ? <><Edit3 className="w-5 h-5 text-primary" />Edit Note</> : <><Plus className="w-5 h-5 text-primary" />New Strategy Note</>}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <Input placeholder="e.g. Breakout Strategy" value={title} onChange={e => setTitle(e.target.value)} className="text-lg font-medium border-2 focus:border-primary" />
            <Textarea placeholder="Document rules, observations, backtesting results..." value={content} onChange={e => setContent(e.target.value)} className="min-h-[200px] resize-none border-2 focus:border-primary" />
            <StrategyPhotos paths={photoPaths} onChange={setPhotoPaths} busy={uploading || saving} onBusyChange={setUploading} />
            <div className="flex gap-3 justify-end pt-2">
              <Button variant="outline" disabled={uploading || saving} onClick={() => setIsOpen(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={!title.trim() || uploading || saving} className="bg-primary hover:bg-primary/90 btn-glow">
                <Save className="w-4 h-4 mr-2" /> {editId ? 'Update' : 'Save'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewPhoto} onOpenChange={open => { if (!open) setViewPhoto(null); }}>
        <DialogContent className="sm:max-w-4xl bg-card border-border">
          <DialogHeader><DialogTitle>Strategy Photo</DialogTitle></DialogHeader>
          {viewPhoto && <SignedImage bucket="strategy-photos" path={viewPhoto} alt="Strategy photo" className="w-full max-h-[75dvh] object-contain" />}
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        onConfirm={() => { if (deleteId) { deleteNote(deleteId); setDeleteId(null); } }}
        title="Delete Note"
        description="Are you sure you want to delete this strategy note?"
      />
    </div>
  );
}
