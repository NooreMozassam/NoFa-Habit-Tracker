import { useState, useEffect, useCallback } from 'react';
import { UserProfile, CustomSection } from '@/types/profile';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

const defaultProfile: UserProfile = {
  name: '',
  age: '',
  bio: '',
  profilePicture: null,
  customSections: [],
};

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setProfile(defaultProfile);
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('profiles')
        .select('display_name, age, bio, avatar_url, custom_sections')
        .eq('id', user.id)
        .maybeSingle();

      if (data) {
        const customSections = Array.isArray(data.custom_sections) 
          ? (data.custom_sections as unknown as CustomSection[])
          : [];
        setProfile({
          name: data.display_name || '',
          age: data.age?.toString() || '',
          bio: data.bio || '',
          profilePicture: data.avatar_url,
          customSections,
        });
      }
      setLoading(false);
    };

    fetchProfile();
  }, [user]);

  const updateProfile = useCallback(async (updates: Partial<UserProfile>) => {
    if (!user) return;

    const dbUpdates: Record<string, unknown> = {};
    if (updates.name !== undefined) dbUpdates.display_name = updates.name;
    if (updates.age !== undefined) dbUpdates.age = updates.age ? parseInt(updates.age) : null;
    if (updates.bio !== undefined) dbUpdates.bio = updates.bio;
    if (updates.profilePicture !== undefined) dbUpdates.avatar_url = updates.profilePicture;
    if (updates.customSections !== undefined) dbUpdates.custom_sections = updates.customSections;

    await supabase.from('profiles').update(dbUpdates).eq('id', user.id);
    setProfile(prev => ({ ...prev, ...updates }));
  }, [user]);

  const setProfilePicture = useCallback(async (base64: string | null) => {
    await updateProfile({ profilePicture: base64 });
  }, [updateProfile]);

  const addCustomSection = useCallback(async (label: string, value: string) => {
    const newSection: CustomSection = {
      id: Date.now().toString(),
      label,
      value,
    };
    const newSections = [...profile.customSections, newSection];
    await updateProfile({ customSections: newSections });
  }, [profile.customSections, updateProfile]);

  const updateCustomSection = useCallback(async (id: string, label: string, value: string) => {
    const newSections = profile.customSections.map(s =>
      s.id === id ? { ...s, label, value } : s
    );
    await updateProfile({ customSections: newSections });
  }, [profile.customSections, updateProfile]);

  const deleteCustomSection = useCallback(async (id: string) => {
    const newSections = profile.customSections.filter(s => s.id !== id);
    await updateProfile({ customSections: newSections });
  }, [profile.customSections, updateProfile]);

  return {
    profile,
    loading,
    updateProfile,
    setProfilePicture,
    addCustomSection,
    updateCustomSection,
    deleteCustomSection,
  };
}
