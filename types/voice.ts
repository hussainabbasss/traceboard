export interface VoiceParticipant {
  userId: string;
  name: string;
  avatarUrl: string;
  isMuted: boolean;
  isSpeaking: boolean;
}

export interface VoicePresenceState {
  isJoined: boolean;
  isMuted: boolean;
  isSpeaking: boolean;
}
