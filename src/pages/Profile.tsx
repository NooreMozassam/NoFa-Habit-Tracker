import { useState, useRef } from 'react';
import { Header } from '@/components/Header';
import { BottomNav } from '@/components/BottomNav';
import { useProfile } from '@/hooks/useProfile';
import { Camera, Plus, Save, Trash2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const Profile = () => {
  const {
    profile,
    updateProfile,
    setProfilePicture,
    addCustomSection,
    updateCustomSection,
    deleteCustomSection,
  } = useProfile();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newSectionLabel, setNewSectionLabel] = useState('');
  const [newSectionValue, setNewSectionValue] = useState('');
  const [showAddSection, setShowAddSection] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image must be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        setProfilePicture(event.target?.result as string);
        toast.success('Profile picture updated!');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddSection = () => {
    if (!newSectionLabel.trim()) {
      toast.error('Please enter a section label');
      return;
    }
    addCustomSection(newSectionLabel, newSectionValue);
    setNewSectionLabel('');
    setNewSectionValue('');
    setShowAddSection(false);
    toast.success('Section added!');
  };

  const handleSave = () => {
    toast.success('Profile saved!');
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />
      
      <main className="container mx-auto px-4 py-8 space-y-6 max-w-2xl">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">Profile</h1>
          <p className="text-muted-foreground">Customize your profile</p>
        </div>

        {/* Profile Picture */}
        <div className="flex flex-col items-center gap-4">
          <div 
            className="relative w-32 h-32 rounded-full border-4 border-primary overflow-hidden bg-secondary cursor-pointer group"
            onClick={() => fileInputRef.current?.click()}
          >
            {profile.profilePicture ? (
              <img 
                src={profile.profilePicture} 
                alt="Profile" 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User className="w-16 h-16 text-muted-foreground" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="w-8 h-8 text-white" />
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <p className="text-sm text-muted-foreground">Click to upload profile picture</p>
        </div>

        {/* Basic Info */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <h2 className="text-lg font-semibold text-foreground">Basic Information</h2>
          
          <div className="space-y-3">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Name</label>
              <Input
                placeholder="Enter your name"
                value={profile.name}
                onChange={(e) => updateProfile({ name: e.target.value })}
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Age</label>
              <Input
                placeholder="Enter your age"
                type="number"
                value={profile.age}
                onChange={(e) => updateProfile({ age: e.target.value })}
              />
            </div>

            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Bio</label>
              <Textarea
                placeholder="Tell us about yourself..."
                value={profile.bio}
                onChange={(e) => updateProfile({ bio: e.target.value })}
                className="resize-none"
                rows={4}
              />
            </div>
          </div>
        </div>

        {/* Custom Sections */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Custom Sections</h2>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowAddSection(true)}
            >
              <Plus className="w-4 h-4 mr-1" />
              Add Section
            </Button>
          </div>

          {profile.customSections.length === 0 && !showAddSection && (
            <p className="text-muted-foreground text-sm text-center py-4">
              Add custom sections like "Favorite Song", "Crush Name", etc.
            </p>
          )}

          {profile.customSections.map((section) => (
            <div key={section.id} className="flex gap-3 items-start">
              <div className="flex-1 space-y-2">
                <Input
                  placeholder="Label"
                  value={section.label}
                  onChange={(e) => updateCustomSection(section.id, e.target.value, section.value)}
                  className="font-medium"
                />
                <Input
                  placeholder="Value"
                  value={section.value}
                  onChange={(e) => updateCustomSection(section.id, section.label, e.target.value)}
                />
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => deleteCustomSection(section.id)}
                className="text-destructive hover:bg-destructive/20"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}

          {showAddSection && (
            <div className="border border-dashed border-border rounded-xl p-4 space-y-3">
              <Input
                placeholder="Section label (e.g., Favorite Song)"
                value={newSectionLabel}
                onChange={(e) => setNewSectionLabel(e.target.value)}
              />
              <Input
                placeholder="Section value"
                value={newSectionValue}
                onChange={(e) => setNewSectionValue(e.target.value)}
              />
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowAddSection(false)}>
                  Cancel
                </Button>
                <Button size="sm" onClick={handleAddSection} className="bg-primary hover:bg-primary/90">
                  Add
                </Button>
              </div>
            </div>
          )}
        </div>

        <Button onClick={handleSave} className="w-full bg-primary hover:bg-primary/90">
          <Save className="w-4 h-4 mr-2" />
          Save Profile
        </Button>
      </main>

      <BottomNav />
    </div>
  );
};

export default Profile;
