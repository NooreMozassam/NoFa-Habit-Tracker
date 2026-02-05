import { useState, useEffect } from 'react';
import { useRef } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useJournal } from '@/hooks/useJournal';
import { format, parseISO } from 'date-fns';
import { Calendar, Save, Trash2, BookOpen, Sparkles, Eye, Edit3, Paperclip, X, FileText, Image as ImageIcon, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

const Journal = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const { entries, getEntryForDate, saveEntry, deleteEntry } = useJournal();
  
  const currentEntry = getEntryForDate(selectedDate);
  const [content, setContent] = useState(currentEntry?.content || '');
  const [attachments, setAttachments] = useState<{ url: string; name: string; type: string }[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const entry = entries.find(e => e.date === selectedDate);
    setContent(entry?.content || '');
    setAttachments(entry?.attachments || []);
    setIsEditing(!entry); // Auto-edit mode for new entries
  }, [selectedDate, entries]);

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
  };

  const handleEntryClick = (date: string, editMode: boolean) => {
    setSelectedDate(date);
    setIsEditing(editMode);
  };

  const handleSave = () => {
    if (content.trim()) {
      saveEntry(selectedDate, content, attachments);
      toast.success('Journal entry saved!');
      setIsEditing(false);
    }
  };

  const handleDelete = () => {
    if (currentEntry) {
      deleteEntry(currentEntry.id);
      setContent('');
      setAttachments([]);
      setIsEditing(true);
      toast.success('Journal entry deleted');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !user) return;

    setIsUploading(true);
    const newAttachments: { url: string; name: string; type: string }[] = [];

    for (const file of Array.from(files)) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${selectedDate}/${Date.now()}.${fileExt}`;

      const { error } = await supabase.storage
        .from('journal-attachments')
        .upload(fileName, file);

      if (!error) {
        const { data: urlData } = supabase.storage
          .from('journal-attachments')
          .getPublicUrl(fileName);

        newAttachments.push({
          url: urlData.publicUrl,
          name: file.name,
          type: file.type,
        });
      }
    }

    setAttachments(prev => [...prev, ...newAttachments]);
    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (url: string) => {
    setAttachments(prev => prev.filter(a => a.url !== url));
  };

  const isImageType = (type: string) => type.startsWith('image/');

  return (
    <div className="min-h-screen bg-background pb-24">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-8 page-enter">
        {/* Page Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/20 mb-4">
            <BookOpen className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold text-foreground">Daily Journal</h1>
          <p className="text-muted-foreground text-lg">Capture your thoughts, feelings, and memories</p>
        </div>

        {/* Journal Editor */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-6 card-hover shadow-xl">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-3 bg-secondary/50 rounded-xl px-4 py-2">
              <Calendar className="w-5 h-5 text-primary" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="bg-transparent border-none text-foreground focus:outline-none cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="font-medium">
                {format(parseISO(selectedDate), 'EEEE, MMMM d, yyyy')}
              </span>
            </div>
                <div className="ml-auto flex gap-2">
                  <Button
                    variant={isEditing ? "outline" : "default"}
                    size="sm"
                    onClick={() => setIsEditing(false)}
                    className={!isEditing ? "bg-primary" : ""}
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    View
                  </Button>
                  <Button
                    variant={isEditing ? "default" : "outline"}
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className={isEditing ? "bg-primary" : ""}
                  >
                    <Edit3 className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                </div>
          </div>

          {isEditing ? (
            <>
              <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="How was your day? What did you learn? What are you grateful for? ✨"
                className="min-h-[300px] resize-none text-lg border-2 border-border focus:border-primary transition-all duration-300 input-glow"
              />
              
              {/* File Attachments */}
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                    multiple
                    accept="image/*,.pdf,.doc,.docx,.txt"
                  />
                  <input
                    type="file"
                    ref={cameraInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                    accept="image/*"
                    capture="environment"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    className="transition-all duration-300 hover:scale-105"
                  >
                    <Paperclip className="w-4 h-4 mr-2" />
                    Attach Files
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => cameraInputRef.current?.click()}
                    disabled={isUploading}
                    className="transition-all duration-300 hover:scale-105"
                  >
                    <Camera className="w-4 h-4 mr-2" />
                    Camera
                  </Button>
                  {isUploading && (
                    <span className="text-sm text-muted-foreground">Uploading...</span>
                  )}
                  <span className="text-sm text-muted-foreground">
                    Images, PDFs, documents
                  </span>
                </div>

                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {attachments.map((attachment, index) => (
                      <div
                        key={index}
                        className="relative group bg-secondary/50 rounded-lg p-2 flex items-center gap-2"
                      >
                        {isImageType(attachment.type) ? (
                          <img
                            src={attachment.url}
                            alt={attachment.name}
                            className="w-16 h-16 object-cover rounded"
                          />
                        ) : (
                          <div className="w-16 h-16 bg-primary/20 rounded flex items-center justify-center">
                            <FileText className="w-6 h-6 text-primary" />
                          </div>
                        )}
                        <span className="text-sm text-foreground max-w-[100px] truncate">
                          {attachment.name}
                        </span>
                        <button
                          onClick={() => removeAttachment(attachment.url)}
                          className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="min-h-[300px] bg-secondary/30 rounded-xl p-4">
              <p className="text-lg text-foreground whitespace-pre-wrap">
                {content || 'No content yet...'}
              </p>
              {attachments.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-3">
                  {attachments.map((attachment, index) => (
                    <a
                      key={index}
                      href={attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-secondary/50 rounded-lg p-2 flex items-center gap-2 hover:bg-secondary transition-colors"
                    >
                      {isImageType(attachment.type) ? (
                        <img
                          src={attachment.url}
                          alt={attachment.name}
                          className="w-16 h-16 object-cover rounded"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-primary/20 rounded flex items-center justify-center">
                          <FileText className="w-6 h-6 text-primary" />
                        </div>
                      )}
                      <span className="text-sm text-foreground max-w-[100px] truncate">
                        {attachment.name}
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}

          {isEditing && (
            <div className="flex gap-3 justify-end">
              {currentEntry && (
                <Button 
                  variant="destructive" 
                  onClick={handleDelete}
                  className="transition-all duration-300 hover:scale-105"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              )}
              <Button 
                onClick={handleSave} 
                className="bg-primary hover:bg-primary/90 btn-glow transition-all duration-300 hover:scale-105"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Entry
              </Button>
            </div>
          )}
        </div>

        {/* Previous Entries */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            📚 Previous Entries
          </h2>
          {entries.length === 0 ? (
            <div className="text-center py-16 bg-card rounded-2xl border border-border">
              <div className="text-6xl mb-4">📝</div>
              <p className="text-lg text-foreground font-medium">No journal entries yet</p>
              <p className="text-muted-foreground">Start writing your first entry above!</p>
            </div>
          ) : (
            <div className="grid gap-4 stagger-fade-in">
              {entries
                .sort((a, b) => b.date.localeCompare(a.date))
                .slice(0, 5)
                .map((entry) => (
                  <div
                    key={entry.id}
                    className="bg-card border border-border rounded-xl p-5 hover:bg-secondary/40 transition-all duration-300 card-hover group"
                  >
                    <div className="flex flex-wrap justify-between items-center gap-3 mb-3">
                      <span className="font-bold text-foreground text-lg">
                        {format(parseISO(entry.date), 'MMMM d, yyyy')}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground bg-secondary/50 px-3 py-1 rounded-full">
                          {format(parseISO(entry.date), 'EEEE')}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEntryClick(entry.date, false)}
                          className="h-8"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEntryClick(entry.date, true)}
                          className="h-8"
                        >
                          <Edit3 className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                      </div>
                    </div>
                    <p className="text-muted-foreground line-clamp-2">
                      {entry.content}
                    </p>
                    {entry.attachments && entry.attachments.length > 0 && (
                      <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                        <Paperclip className="w-3 h-3" />
                        <span>{entry.attachments.length} attachment{entry.attachments.length > 1 ? 's' : ''}</span>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Journal;
