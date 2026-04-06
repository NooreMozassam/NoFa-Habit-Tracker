import { useState, useRef, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { X, Save, Trash2, Sparkles, Paperclip, Camera, FileText, Edit3, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog';
import { supabase } from '@/integrations/supabase/client';
import { SignedImage } from '@/components/SignedImage';
import { getSignedUrl } from '@/hooks/useSignedUrl';
import { toast } from 'sonner';

interface Attachment {
  url: string;
  name: string;
  type: string;
}

interface JournalEntry {
  id: string;
  date: string;
  content: string;
  attachments?: Attachment[];
}

interface JournalEntryModalProps {
  entry: JournalEntry | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (date: string, content: string, attachments: Attachment[]) => void;
  onDelete: (id: string) => void;
  initialEditMode: boolean;
  userId: string | undefined;
}

const JournalEntryModal = ({
  entry,
  isOpen,
  onClose,
  onSave,
  onDelete,
  initialEditMode,
  userId,
}: JournalEntryModalProps) => {
  const [isEditing, setIsEditing] = useState(initialEditMode);
  const [content, setContent] = useState(entry?.content || '');
  const [attachments, setAttachments] = useState<Attachment[]>(entry?.attachments || []);
  const [isUploading, setIsUploading] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  // Track whether user has made edits to prevent DB sync from overwriting
  const userEditedRef = useRef(false);
  const lastEntryIdRef = useRef<string | null>(null);

  // Draft key for sessionStorage
  const draftKey = entry ? `draft:journal-modal-${entry.id}` : null;

  // Sync from entry prop only when entry actually changes (different id)
  useEffect(() => {
    if (!entry) return;
    
    if (lastEntryIdRef.current !== entry.id) {
      // New entry opened — check for draft first
      lastEntryIdRef.current = entry.id;
      userEditedRef.current = false;
      const key = `draft:journal-modal-${entry.id}`;
      try {
        const draft = sessionStorage.getItem(key);
        if (draft) {
          const parsed = JSON.parse(draft);
          setContent(parsed.content ?? entry.content ?? '');
          setAttachments(parsed.attachments ?? entry.attachments ?? []);
          userEditedRef.current = true;
        } else {
          setContent(entry.content || '');
          setAttachments(entry.attachments || []);
        }
      } catch {
        setContent(entry.content || '');
        setAttachments(entry.attachments || []);
      }
    }
    // Don't reset if same entry re-renders (e.g. after file picker)
    setIsEditing(initialEditMode);
  }, [entry?.id, initialEditMode]);

  // Persist draft to sessionStorage whenever content or attachments change
  useEffect(() => {
    if (!draftKey || !userEditedRef.current) return;
    try {
      sessionStorage.setItem(draftKey, JSON.stringify({ content, attachments }));
    } catch {}
  }, [content, attachments, draftKey]);

  const handleContentChange = (val: string) => {
    userEditedRef.current = true;
    setContent(val);
  };

  const handleSave = () => {
    if (content.trim() && entry) {
      onSave(entry.date, content, attachments);
      toast.success('Journal entry saved!');
      setIsEditing(false);
      userEditedRef.current = false;
      // Clear draft after successful save
      if (draftKey) {
        try { sessionStorage.removeItem(draftKey); } catch {}
      }
    }
  };

  const handleClose = () => {
    // Auto-save if user has edits and content is non-empty
    if (userEditedRef.current && content.trim() && entry) {
      onSave(entry.date, content, attachments);
      userEditedRef.current = false;
      if (draftKey) {
        try { sessionStorage.removeItem(draftKey); } catch {}
      }
    }
    onClose();
  };

  const handleDelete = () => {
    if (entry) {
      onDelete(entry.id);
      toast.success('Journal entry deleted!');
      if (draftKey) {
        try { sessionStorage.removeItem(draftKey); } catch {}
      }
      onClose();
      setDeleteConfirmOpen(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !userId || !entry) return;

    setIsUploading(true);
    const newAttachments: Attachment[] = [];

    for (const file of Array.from(files)) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${entry.date}/${Date.now()}.${fileExt}`;

      const { error } = await supabase.storage
        .from('journal-attachments')
        .upload(fileName, file);

      if (!error) {
        newAttachments.push({
          url: fileName,
          name: file.name,
          type: file.type,
        });
      }
    }

    userEditedRef.current = true;
    setAttachments(prev => [...prev, ...newAttachments]);
    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const removeAttachment = (url: string) => {
    userEditedRef.current = true;
    setAttachments(prev => prev.filter(a => a.url !== url));
  };

  const isImageType = (type: string) => type.startsWith('image/');

  if (!entry) return null;

  return (
    <>
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-card/95 backdrop-blur-xl border-border">
        <DialogHeader className="space-y-4">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-foreground flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              {format(parseISO(entry.date), 'MMMM d, yyyy')}
            </DialogTitle>
            <div className="flex gap-2">
              <Button
                variant={isEditing ? "outline" : "default"}
                size="sm"
                onClick={() => setIsEditing(false)}
                className={!isEditing ? "bg-primary" : ""}
              >
                <Eye className="w-4 h-4" />
              </Button>
              <Button
                variant={isEditing ? "default" : "outline"}
                size="sm"
                onClick={() => setIsEditing(true)}
                className={isEditing ? "bg-primary" : ""}
              >
                <Edit3 className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <p className="text-muted-foreground text-sm">
            {format(parseISO(entry.date), 'EEEE')}
          </p>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {isEditing ? (
            <>
              <Textarea
                value={content}
                onChange={(e) => handleContentChange(e.target.value)}
                placeholder="Write your thoughts..."
                className="min-h-[250px] resize-none text-base border-2 border-border focus:border-primary transition-all duration-300"
              />

              {/* File Attachments */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 flex-wrap">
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
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                  >
                    <Paperclip className="w-4 h-4 mr-1" />
                    Attach
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => cameraInputRef.current?.click()}
                    disabled={isUploading}
                  >
                    <Camera className="w-4 h-4 mr-1" />
                    Camera
                  </Button>
                  {isUploading && (
                    <span className="text-sm text-muted-foreground">Uploading...</span>
                  )}
                </div>

                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-3">
                    {attachments.map((attachment, index) => (
                      <div
                        key={index}
                        className="relative group bg-secondary/50 rounded-lg p-2 flex items-center gap-2"
                      >
                        {isImageType(attachment.type) ? (
                          <SignedImage
                            bucket="journal-attachments"
                            path={attachment.url}
                            alt={attachment.name}
                            className="w-14 h-14 object-cover rounded"
                          />
                        ) : (
                          <div className="w-14 h-14 bg-primary/20 rounded flex items-center justify-center">
                            <FileText className="w-5 h-5 text-primary" />
                          </div>
                        )}
                        <span className="text-xs text-foreground max-w-[80px] truncate">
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

              <div className="flex gap-3 justify-end pt-2">
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={() => setDeleteConfirmOpen(true)}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
                <Button 
                  onClick={handleSave}
                  size="sm"
                  className="bg-primary hover:bg-primary/90"
                >
                  <Save className="w-4 h-4 mr-1" />
                  Save
                </Button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="min-h-[200px] bg-secondary/30 rounded-xl p-4">
                <p className="text-base text-foreground whitespace-pre-wrap leading-relaxed">
                  {content || 'No content yet...'}
                </p>
              </div>
              
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {attachments.map((attachment, index) => (
                    isImageType(attachment.type) ? (
                      <button
                        key={index}
                        onClick={async () => {
                          const url = await getSignedUrl('journal-attachments', attachment.url);
                          if (url) setLightboxImage(url);
                        }}
                        className="bg-secondary/50 rounded-lg p-2 flex items-center gap-2 hover:bg-secondary transition-colors cursor-pointer"
                      >
                        <SignedImage
                          bucket="journal-attachments"
                          path={attachment.url}
                          alt={attachment.name}
                          className="w-14 h-14 object-cover rounded"
                        />
                        <span className="text-xs text-foreground max-w-[80px] truncate">
                          {attachment.name}
                        </span>
                      </button>
                    ) : (
                      <a
                        key={index}
                        href={attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-secondary/50 rounded-lg p-2 flex items-center gap-2 hover:bg-secondary transition-colors"
                      >
                        <div className="w-14 h-14 bg-primary/20 rounded flex items-center justify-center">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <span className="text-xs text-foreground max-w-[80px] truncate">
                          {attachment.name}
                        </span>
                      </a>
                    )
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>

      {/* Lightbox for full-screen image viewing */}
      {lightboxImage && (
        <div 
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <button
            className="absolute top-4 right-4 text-white hover:text-primary transition-colors"
            onClick={() => setLightboxImage(null)}
          >
            <X className="w-8 h-8" />
          </button>
          <img
            src={lightboxImage}
            alt="Full size"
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </Dialog>

      <ConfirmDeleteDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDelete}
        title="Delete Journal Entry"
        description="Are you sure you want to delete this journal entry? This action cannot be undone."
      />
    </>
  );
};

export default JournalEntryModal;
