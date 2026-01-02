import { useState, useEffect, useCallback } from 'react';
import { UserProfile, CustomSection } from '@/types/profile';

const PROFILE_KEY = 'user_profile';

const defaultProfile: UserProfile = {
  name: '',
  age: '',
  bio: '',
  profilePicture: null,
  customSections: [],
};

export function useProfile() {
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);

  useEffect(() => {
    const saved = localStorage.getItem(PROFILE_KEY);
    if (saved) {
      setProfile(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }, [profile]);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  }, []);

  const setProfilePicture = useCallback((base64: string | null) => {
    setProfile(prev => ({ ...prev, profilePicture: base64 }));
  }, []);

  const addCustomSection = useCallback((label: string, value: string) => {
    const newSection: CustomSection = {
      id: Date.now().toString(),
      label,
      value,
    };
    setProfile(prev => ({
      ...prev,
      customSections: [...prev.customSections, newSection],
    }));
  }, []);

  const updateCustomSection = useCallback((id: string, label: string, value: string) => {
    setProfile(prev => ({
      ...prev,
      customSections: prev.customSections.map(s =>
        s.id === id ? { ...s, label, value } : s
      ),
    }));
  }, []);

  const deleteCustomSection = useCallback((id: string) => {
    setProfile(prev => ({
      ...prev,
      customSections: prev.customSections.filter(s => s.id !== id),
    }));
  }, []);

  return {
    profile,
    updateProfile,
    setProfilePicture,
    addCustomSection,
    updateCustomSection,
    deleteCustomSection,
  };
}
