"use client";

import { Mic, MicOff, PhoneOff } from "lucide-react";

import { useVoiceConnect } from "@/app/workspace/[projectId]/_components/use-voice-connect";
import { Button } from "@/components/ui/button";
import type { VoiceParticipant } from "@/types/voice";
import { cn } from "@/lib/utils";

function VoiceParticipantAvatar({
  participant,
}: {
  participant: VoiceParticipant;
}) {
  return (
    <div
      className="relative shrink-0"
      title={participant.name}
      aria-label={`${participant.name}${participant.isMuted ? ", muted" : ""}${participant.isSpeaking ? ", speaking" : ""}`}
    >
      <div
        className={cn(
          "relative h-8 w-8 overflow-hidden rounded-full border-2 border-default bg-surface",
          participant.isSpeaking && "ring-2 ring-brand animate-pulse"
        )}
      >
        {participant.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={participant.avatarUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-medium text-primary">
            {participant.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      {participant.isMuted ? (
        <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border border-default bg-sidebar">
          <MicOff className="h-2.5 w-2.5 text-secondary" aria-hidden />
        </span>
      ) : null}
    </div>
  );
}

function VoiceConnectControls() {
  const { isJoined, isMuted, participants, joinCall, leaveCall, toggleMute } =
    useVoiceConnect();

  return (
    <div className="mx-2 flex items-center gap-2 rounded-lg border border-default bg-sidebar px-2 py-1 shadow-sm">
      {isJoined && participants.length > 0 ? (
        <div className="flex items-center pl-1">
          {participants.map((participant) => (
            <div key={participant.userId} className="-ml-2 first:ml-0">
              <VoiceParticipantAvatar participant={participant} />
            </div>
          ))}
        </div>
      ) : null}

      {!isJoined ? (
        <Button
          type="button"
          size="sm"
          className="rounded-lg bg-brand text-primary hover:bg-brand/90"
          onClick={() => void joinCall()}
        >
          <Mic className="h-4 w-4" />
          Connect Voice
        </Button>
      ) : (
        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-lg border-default"
            onClick={toggleMute}
            aria-pressed={isMuted}
          >
            {isMuted ? (
              <MicOff className="h-4 w-4 line-through" aria-hidden />
            ) : (
              <Mic className="h-4 w-4" aria-hidden />
            )}
            Mute
          </Button>
          <Button
            type="button"
            size="sm"
            variant="destructive"
            className="rounded-lg"
            onClick={leaveCall}
          >
            <PhoneOff className="h-4 w-4" />
            Leave Call
          </Button>
        </div>
      )}
    </div>
  );
}

export { VoiceConnectControls };
