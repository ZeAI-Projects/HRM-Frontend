interface MockProfileData {
  lastUpdated: string;
  identity: Record<string, string | number>;
  personal: Record<string, unknown>;
  education: Record<string, unknown>;
  professional: Record<string, unknown>;
  documents: Record<string, unknown>;
}

export const MOCK_PROFILE: MockProfileData;
