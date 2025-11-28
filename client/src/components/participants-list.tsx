import { motion, AnimatePresence } from "framer-motion";
import { Crown, Mic, MicOff, Edit3, EyeOff, MoreVertical, UserMinus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Participant } from "@shared/schema";

interface ParticipantsListProps {
  participants: Participant[];
  currentUserId: string;
  isHost: boolean;
  onToggleEdit?: (participantId: string) => void;
  onMute?: (participantId: string) => void;
  onRemove?: (participantId: string) => void;
}

export default function ParticipantsList({
  participants,
  currentUserId,
  isHost,
  onToggleEdit,
  onMute,
  onRemove,
}: ParticipantsListProps) {
  return (
    <div className="bg-card rounded-md border border-border">
      <div className="p-3 border-b border-border flex items-center justify-between">
        <h3 className="font-semibold text-sm">Participants</h3>
        <Badge variant="secondary" className="text-xs">
          {participants.length}
        </Badge>
      </div>

      <ScrollArea className="h-[200px] custom-scrollbar">
        <div className="p-2 space-y-1">
          <AnimatePresence initial={false}>
            {participants.map((participant, index) => (
              <motion.div
                key={participant.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-2 rounded-md hover:bg-muted/50 group"
              >
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback 
                        style={{ backgroundColor: participant.color }}
                        className="text-xs font-medium text-white"
                      >
                        {participant.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    {participant.cursorPosition && (
                      <span 
                        className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-card"
                        style={{ backgroundColor: participant.color }}
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span 
                        className="text-sm font-medium truncate"
                        style={{ color: participant.color }}
                      >
                        {participant.username}
                        {participant.id === currentUserId && (
                          <span className="text-muted-foreground ml-1">(you)</span>
                        )}
                      </span>
                      {participant.isHost && (
                        <Tooltip>
                          <TooltipTrigger>
                            <Crown className="w-3 h-3 text-yellow-400" />
                          </TooltipTrigger>
                          <TooltipContent>Host</TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-1 mt-0.5">
                      {participant.canEdit ? (
                        <Tooltip>
                          <TooltipTrigger>
                            <Edit3 className="w-3 h-3 text-neon-green" />
                          </TooltipTrigger>
                          <TooltipContent>Can edit</TooltipContent>
                        </Tooltip>
                      ) : (
                        <Tooltip>
                          <TooltipTrigger>
                            <EyeOff className="w-3 h-3 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>View only</TooltipContent>
                        </Tooltip>
                      )}
                      
                      {participant.isAudioConnected && (
                        participant.isMuted ? (
                          <Tooltip>
                            <TooltipTrigger>
                              <MicOff className="w-3 h-3 text-destructive" />
                            </TooltipTrigger>
                            <TooltipContent>Muted</TooltipContent>
                          </Tooltip>
                        ) : (
                          <Tooltip>
                            <TooltipTrigger>
                              <Mic className="w-3 h-3 text-neon-cyan" />
                            </TooltipTrigger>
                            <TooltipContent>In call</TooltipContent>
                          </Tooltip>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {isHost && participant.id !== currentUserId && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {onToggleEdit && (
                        <DropdownMenuItem onClick={() => onToggleEdit(participant.id)}>
                          {participant.canEdit ? (
                            <>
                              <EyeOff className="w-3 h-3 mr-2" />
                              Revoke Edit
                            </>
                          ) : (
                            <>
                              <Edit3 className="w-3 h-3 mr-2" />
                              Allow Edit
                            </>
                          )}
                        </DropdownMenuItem>
                      )}
                      
                      {onMute && participant.isAudioConnected && (
                        <DropdownMenuItem onClick={() => onMute(participant.id)}>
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
                      )}
                      
                      {onRemove && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => onRemove(participant.id)}
                            className="text-destructive focus:text-destructive"
                          >
                            <UserMinus className="w-3 h-3 mr-2" />
                            Remove
                          </DropdownMenuItem>
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </ScrollArea>
    </div>
  );
}
