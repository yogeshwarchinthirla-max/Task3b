export type UiState = 'pending' | 'loading' | 'error' | 'loaded';

export type ScreenId = 'profile' | 'score_details' | 'complete_profile';

export type IntentOption = 'Marriage' | 'Dating' | 'Casual' | 'Friendship';

export interface TrustSignal {
  id: string;
  label: string;
  status: string;
  detail: string;
}

export interface UserProfile {
  displayName: string;
  age: number;
  location: string;
  education: string;
  profession: string;
  heightCm: number | null;
  intents: IntentOption[];
  isVerified: boolean;
  consentAccepted: boolean;
  trustScore: number;
  trustGrade: string;
  recoveryNote: string;
  signals: TrustSignal[];
}

export interface AndroidFileSpec {
  id: string;
  name: string;
  path: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'markdown';
  category: 'Kotlin' | 'XML Layouts' | 'Values & Config';
  summary: string;
  content: string;
}
