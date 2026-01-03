import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Habit } from '@/types/habit';

interface EditHabitDialogProps {
  habit: Habit | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (id: string, name: string, emoji: string) => void;
}

const emojiOptions = ['⏰', '💪', '📚', '🧘', '💧', '🥗', '🚿', '📵', '🎯', '✍️', '🏃', '😴', '🧠', '💰', '🎨', '🎵', '🔥', '⭐', '💎', '🌟'];

export function EditHabitDialog({ habit, open, onOpenChange, onSave }: EditHabitDialogProps) {
  const [name, setName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('🎯');
  const [customEmoji, setCustomEmoji] = useState('');

  useEffect(() => {
    if (habit) {
      setName(habit.name);
      setSelectedEmoji(habit.emoji);
      setCustomEmoji('');
    }
  }, [habit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && habit) {
      const finalEmoji = customEmoji.trim() || selectedEmoji;
      onSave(habit.id, name.trim(), finalEmoji);
      onOpenChange(false);
    }
  };

  const handleCustomEmojiChange = (value: string) => {
    setCustomEmoji(value);
    if (value.trim()) {
      setSelectedEmoji('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-card border-border animate-scale-in">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            ✏️ Edit Habit
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground block">
              Habit Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Read 10 pages"
              className="bg-secondary border-border input-glow"
              autoFocus
            />
          </div>
          
          <div className="space-y-3">
            <label className="text-sm font-medium text-muted-foreground block">
              Choose an Emoji
            </label>
            <div className="flex flex-wrap gap-2">
              {emojiOptions.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => {
                    setSelectedEmoji(emoji);
                    setCustomEmoji('');
                  }}
                  className={`w-10 h-10 text-xl rounded-lg transition-all duration-200 hover:scale-110 ${
                    selectedEmoji === emoji && !customEmoji
                      ? 'bg-primary/20 ring-2 ring-primary scale-110'
                      : 'bg-secondary hover:bg-muted'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground block">
              Or Enter Custom Emoji
            </label>
            <Input
              value={customEmoji}
              onChange={(e) => handleCustomEmojiChange(e.target.value)}
              placeholder="Paste any emoji here..."
              className="bg-secondary border-border input-glow text-center text-2xl"
              maxLength={2}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1 gradient-success text-primary-foreground btn-glow">
              Save Changes
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
