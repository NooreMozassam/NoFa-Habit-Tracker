export interface CustomSection {
  id: string;
  label: string;
  value: string;
}

export interface UserProfile {
  name: string;
  age: string;
  bio: string;
  profilePicture: string | null;
  customSections: CustomSection[];
}
