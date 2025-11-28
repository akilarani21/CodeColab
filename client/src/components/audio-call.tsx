import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Phone, 
  PhoneOff, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX,
  Users,
  Crown,
  MoreVertical
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import type { Participant } from "@shared/schema";

interface AudioCallProps {
  participants: Participant[];
  currentUserId: string;
  isHost: boolean;
  isInCall: boolean;
  isMuted: boolean;
  onJoinCall: () => void;
  onLeaveCall: () => void;
  onToggleMute: () => void;
  onMuteParticipant?: (participantId: string) => void;
}

export default function AudioCall({
  participants,
  currentUserId,
  isHost,
  isInCall,
  isMuted,
  onJoinCall,
  onLeaveCall,
  onToggleMute,
  onMuteParticipant,
}: AudioCallProps) {
  const [speakingParticipants, setSpeakingParticipants] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isInCall) return;

    const interval = setInterval(() => {
      const newSpeaking = new Set<string>();
      participants.forEach(p => {
        if (p.isAudioConnected && !p.isMuted && Math.random() > 0.7) {
          newSpeaking.add(p.id);
        }
      });
      setSpeakingParticipants(newSpeaking);
    }, 500);

    return () => clearInterval(interval);
  }, [isInCall, participants]);

  const callParticipants = participants.filter(p => p.isAudioConnected);

  if (!isInCall) {
    return (
      <div className="glass-panel rounded-md p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-neon-cyan" />
            <span className="text-sm font-medium">Voice Call</span>
          </div>
          <Badge variant="secondary" className="text-xs">
            {callParticipants.length} in call
          </Badge>
        </div>

        <Button
          onClick={onJoinCall}
          className="w-full neon-glow-cyan"
          data-testid="button-join-call"
        >
          <Phone className="w-4 h-4 mr-2" />
          Join Call
        </Button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="glass-panel rounded-md p-4"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Phone className="w-4 h-4 text-neon-green" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-neon-green rounded-full animate-pulse" />
          </div>
          <span className="text-sm font-medium">In Call</span>
        </div>
        <Badge variant="outline" className="text-xs border-neon-green/50 text-neon-green">
          {callParticipants.length} participants
        </Badge>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <AnimatePresence mode="popLayout">
          {callParticipants.map((participant) => (
            <motion.div
              key={participant.id}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative"
            >
              <div
                className={`relative p-2 rounded-md text-center transition-all ${
                  speakingParticipants.has(participant.id)
                    ? "ring-2 ring-neon-green ring-opacity-50"
                    : ""
                }`}
              >
                <div className="relative inline-block mb-1">
                  <Avatar className="w-10 h-10 mx-auto">
                    <AvatarFallback 
                      style={{ backgroundColor: participant.color }}
                      className="text-xs font-medium text-white"
                    >
                      {participant.username.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  {speakingParticipants.has(participant.id) && (
                    <>
                      <span 
                        className="absolute inset-0 rounded-full pulse-ring"
                        style={{ borderColor: participant.color, border: "2px solid" }}
                      />
                      <span 
                        className="absolute inset-0 rounded-full pulse-ring"
                        style={{ 
                          borderColor: participant.color, 
                          border: "2px solid",
                          animationDelay: "0.3s"
                        }}
                      />
                    </>
                  )}

                  {participant.isMuted && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-destructive flex items-center justify-center">
                      <MicOff className="w-3 h-3 text-white" />
                    </div>
                  )}

                  {participant.isHost && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-yellow-500 flex items-center justify-center">
                      <Crown className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>

                <p className="text-xs truncate" style={{ color: participant.color }}>
                  {participant.id === currentUserId ? "You" : participant.username}
                </p>

                {participant.id !== currentUserId && isHost && onMuteParticipant && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="absolute top-0 right-0 h-5 w-5 opacity-0 hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="w-3 h-3" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onMuteParticipant(participant.id)}>
                        {participant.isMuted ? (
                          <>
                            <Mic className="w-3 h-3 mr-2" />
                            Unmute
                          </>
                        ) : (
                          <>
                            <MicOff className="w-3 h-3 mr-2" />
                            Mute
                          </>
                        )}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-center gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              variant={isMuted ? "destructive" : "secondary"}
              onClick={onToggleMute}
              data-testid="button-toggle-mute"
            >
              {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {isMuted ? "Unmute" : "Mute"}
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              variant="destructive"
              onClick={onLeaveCall}
              data-testid="button-leave-call"
            >
              <PhoneOff className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Leave Call</TooltipContent>
        </Tooltip>
      </div>

      <div className="mt-3 flex items-center justify-center gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="w-1 bg-neon-green rounded-full equalizer-bar"
            style={{ 
              height: speakingParticipants.size > 0 ? "16px" : "4px",
              opacity: speakingParticipants.size > 0 ? 1 : 0.3,
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}
