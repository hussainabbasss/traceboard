"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";

import {
  playJoinCallSound,
  playLeaveCallSound,
} from "@/lib/voice/call-sounds";
import {
  applyRemoteAnswer,
  applyRemoteIceCandidate,
  applyRemoteOffer,
  closePeerConnection,
  createPeerConnection,
  type PeerConnectionBundle,
} from "@/lib/voice/webrtc-peer";
import { createSpeakingDetector } from "@/lib/voice/speaking-detector";
import {
  useBroadcastEvent,
  useEventListener,
  useMyPresence,
  useOthers,
  useSelf,
} from "@/lib/liveblocks";
import type { VoiceParticipant } from "@/types/voice";

function shouldInitiateConnection(localUserId: string, remoteUserId: string) {
  return localUserId.localeCompare(remoteUserId) < 0;
}

function useVoiceConnect() {
  const self = useSelf();
  const others = useOthers();
  const [myPresence, updateMyPresence] = useMyPresence();
  const broadcast = useBroadcastEvent();

  const localStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Map<string, PeerConnectionBundle>>(new Map());
  const speakingDetectorRef = useRef<ReturnType<typeof createSpeakingDetector> | null>(
    null
  );
  const isJoinedRef = useRef(false);
  const selfUserIdRef = useRef<string | null>(null);

  const isJoined = myPresence.voiceState?.isJoined ?? false;
  const isMuted = myPresence.voiceState?.isMuted ?? false;
  const isSpeaking = myPresence.voiceState?.isSpeaking ?? false;

  isJoinedRef.current = isJoined;
  selfUserIdRef.current = self?.id ?? null;

  const sendSignal = useCallback(
    (signal: {
      signalType: "offer" | "answer" | "ice";
      fromUserId: string;
      toUserId: string;
      payload: string;
    }) => {
      broadcast({
        type: "VOICE_SIGNAL",
        ...signal,
      });
    },
    [broadcast]
  );

  const updateVoicePresence = useCallback(
    (patch: Partial<NonNullable<typeof myPresence.voiceState>>) => {
      updateMyPresence({
        voiceState: {
          isJoined: patch.isJoined ?? isJoinedRef.current,
          isMuted: patch.isMuted ?? false,
          isSpeaking: patch.isSpeaking ?? false,
        },
      });
    },
    [updateMyPresence]
  );

  const closePeer = useCallback((remoteUserId: string) => {
    const bundle = peersRef.current.get(remoteUserId);
    if (!bundle) {
      return;
    }

    closePeerConnection(bundle);
    peersRef.current.delete(remoteUserId);
  }, []);

  const connectToPeer = useCallback(
    async (remoteUserId: string) => {
      const selfUserId = selfUserIdRef.current;
      const localStream = localStreamRef.current;

      if (!selfUserId || !localStream || peersRef.current.has(remoteUserId)) {
        return;
      }

      const bundle = await createPeerConnection({
        remoteUserId,
        localStream,
        isInitiator: shouldInitiateConnection(selfUserId, remoteUserId),
        selfUserId,
        sendSignal,
      });

      peersRef.current.set(remoteUserId, bundle);
    },
    [sendSignal]
  );

  const ensurePeerForSignal = useCallback(
    async (remoteUserId: string) => {
      const selfUserId = selfUserIdRef.current;
      const localStream = localStreamRef.current;

      if (!selfUserId || !localStream) {
        return null;
      }

      const existing = peersRef.current.get(remoteUserId);
      if (existing) {
        return existing;
      }

      const bundle = await createPeerConnection({
        remoteUserId,
        localStream,
        isInitiator: false,
        selfUserId,
        sendSignal,
      });

      peersRef.current.set(remoteUserId, bundle);
      return bundle;
    },
    [sendSignal]
  );

  useEventListener(({ event }) => {
    if (event.type !== "VOICE_SIGNAL") {
      return;
    }

    const selfUserId = selfUserIdRef.current;
    if (!selfUserId || event.toUserId !== selfUserId || !isJoinedRef.current) {
      return;
    }

    void (async () => {
      try {
        if (event.signalType === "offer") {
          const offer = JSON.parse(event.payload) as RTCSessionDescriptionInit;
          const bundle = await ensurePeerForSignal(event.fromUserId);
          if (!bundle) {
            return;
          }
          await applyRemoteOffer(
            bundle,
            offer,
            selfUserId,
            event.fromUserId,
            sendSignal
          );
          return;
        }

        const bundle = peersRef.current.get(event.fromUserId);
        if (!bundle) {
          return;
        }

        if (event.signalType === "answer") {
          const answer = JSON.parse(event.payload) as RTCSessionDescriptionInit;
          await applyRemoteAnswer(bundle, answer);
          return;
        }

        const candidate = JSON.parse(event.payload) as RTCIceCandidateInit;
        await applyRemoteIceCandidate(bundle, candidate);
      } catch (error) {
        console.error("[voice:signal]", error);
      }
    })();
  });

  useEffect(() => {
    if (!isJoined || !self?.id) {
      return;
    }

    for (const other of others) {
      if (other.id && other.presence?.voiceState?.isJoined) {
        void connectToPeer(other.id);
      }
    }

    for (const remoteUserId of peersRef.current.keys()) {
      const stillJoined = others.some(
        (other) => other.id === remoteUserId && other.presence?.voiceState?.isJoined
      );

      if (!stillJoined) {
        closePeer(remoteUserId);
      }
    }
  }, [closePeer, connectToPeer, isJoined, others, self?.id]);

  const participants = useMemo((): VoiceParticipant[] => {
    const joinedParticipants: VoiceParticipant[] = [];

    if (isJoined && self) {
      joinedParticipants.push({
        userId: self.id,
        name: self.info?.name ?? "You",
        avatarUrl: self.info?.avatar ?? "",
        isMuted,
        isSpeaking: isMuted ? false : isSpeaking,
      });
    }

    for (const other of others) {
      const voiceState = other.presence?.voiceState;
      if (!voiceState?.isJoined || !other.id) {
        continue;
      }

      joinedParticipants.push({
        userId: other.id,
        name: other.info?.name ?? "Collaborator",
        avatarUrl: other.info?.avatar ?? "",
        isMuted: voiceState.isMuted,
        isSpeaking: voiceState.isMuted ? false : voiceState.isSpeaking,
      });
    }

    return joinedParticipants;
  }, [isJoined, isMuted, isSpeaking, others, self]);

  const cleanupVoiceSession = useCallback(() => {
    speakingDetectorRef.current?.stop();
    speakingDetectorRef.current = null;

    for (const remoteUserId of [...peersRef.current.keys()]) {
      closePeer(remoteUserId);
    }

    if (localStreamRef.current) {
      for (const track of localStreamRef.current.getTracks()) {
        track.stop();
      }
      localStreamRef.current = null;
    }

    updateMyPresence({ voiceState: null });
  }, [closePeer, updateMyPresence]);

  useEffect(() => {
    return () => {
      cleanupVoiceSession();
    };
  }, [cleanupVoiceSession]);

  const joinCall = useCallback(async () => {
    if (isJoinedRef.current) {
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
        video: false,
      });

      localStreamRef.current = stream;
      updateVoicePresence({ isJoined: true, isMuted: false, isSpeaking: false });

      speakingDetectorRef.current = createSpeakingDetector(stream, (speaking) => {
        if (!isJoinedRef.current) {
          return;
        }

        updateMyPresence({
          voiceState: {
            isJoined: true,
            isMuted:
              localStreamRef.current?.getAudioTracks().every((track) => !track.enabled) ??
              false,
            isSpeaking: speaking,
          },
        });
      });

      for (const other of others) {
        if (other.id && other.presence?.voiceState?.isJoined) {
          await connectToPeer(other.id);
        }
      }

      playJoinCallSound();
    } catch (error) {
      console.error("[voice:join]", error);
    }
  }, [connectToPeer, others, updateMyPresence, updateVoicePresence]);

  const leaveCall = useCallback(() => {
    if (!isJoinedRef.current) {
      return;
    }

    playLeaveCallSound();
    cleanupVoiceSession();
  }, [cleanupVoiceSession]);

  const toggleMute = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream || !isJoinedRef.current) {
      return;
    }

    const audioTrack = stream.getAudioTracks()[0];
    if (!audioTrack) {
      return;
    }

    const nextMuted = audioTrack.enabled;
    audioTrack.enabled = !nextMuted;

    updateMyPresence({
      voiceState: {
        isJoined: true,
        isMuted: nextMuted,
        isSpeaking: false,
      },
    });
  }, [updateMyPresence]);

  return {
    isJoined,
    isMuted,
    participants,
    joinCall,
    leaveCall,
    toggleMute,
  };
}

export { useVoiceConnect };
