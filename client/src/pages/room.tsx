import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MessageSquare, 
  Wand2, 
  Users, 
  ChevronLeft, 
  ChevronRight,
  Copy,
  Check,
  LogOut,
  Maximize2,
  Minimize2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useRoomState, useWebSocket, useAudioCall, generateId, getParticipantColor } from "@/lib/store";
import CodeEditor from "@/components/code-editor";
import ChatPanel from "@/components/chat-panel";
import AIAssistant from "@/components/ai-assistant";
import AudioCall from "@/components/audio-call";
import ExecutionOutput from "@/components/execution-output";
import ParticipantsList from "@/components/participants-list";
import HostControls from "@/components/host-controls";
import FileExplorer from "@/components/file-explorer";
import { SUPPORTED_LANGUAGES } from "@shared/schema";
import type { Room, Message, ExecutionResult, AIInteraction, Participant } from "@shared/schema";

export default function RoomPage() {
  const params = useParams<{ code: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const roomCode = params.code;

  const {
    room,
    setRoom,
    currentUserId,
    setCurrentUserId,
    messages,
    setMessages,
    executionResults,
    setExecutionResults,
    aiInteractions,
    setAiInteractions,
    isConnected,
    setIsConnected,
    isHost,
    addMessage,
    addExecutionResult,
    addAiInteraction,
    updateCode,
    updateParticipant,
    addParticipant,
    removeParticipant,
  } = useRoomState();

  const [selectedCode, setSelectedCode] = useState("");
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [rightPanelTab, setRightPanelTab] = useState<"chat" | "ai">("chat");
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const audioCall = useAudioCall();

  const currentUser = useRef<{ id: string; username: string; color: string } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("currentUser");
    if (stored) {
      currentUser.current = JSON.parse(stored);
      setCurrentUserId(currentUser.current!.id);
    } else {
      navigate("/");
    }
  }, [navigate, setCurrentUserId]);

  const { data: roomData, isLoading: isLoadingRoom } = useQuery<Room>({
    queryKey: ["/api/rooms", roomCode],
    enabled: !!roomCode && !!currentUserId,
  });

  useEffect(() => {
    if (roomData) {
      setRoom(roomData);
    }
  }, [roomData, setRoom]);

  const ws = useWebSocket(room?.id || null, currentUserId);

  useEffect(() => {
    if (!ws.isConnected) return;

    const cleanups = [
      ws.onMessage("code_update", (data: any) => {
        updateCode(data.content);
      }),
      ws.onMessage("cursor_update", (data: any) => {
        updateParticipant(data.participantId, {
          cursorPosition: data.position,
        });
      }),
      ws.onMessage("selection_update", (data: any) => {
        updateParticipant(data.participantId, {
          selection: data.selection,
        });
      }),
      ws.onMessage("chat_message", (data: any) => {
        addMessage(data.message);
      }),
      ws.onMessage("participant_joined", (data: any) => {
        addParticipant(data.participant);
        addMessage({
          id: generateId(),
          roomId: room?.id || "",
          senderId: "system",
          senderName: "System",
          senderColor: "#6B7280",
          content: `${data.participant.username} joined the room`,
          type: "system",
          timestamp: Date.now(),
        });
      }),
      ws.onMessage("participant_left", (data: any) => {
        removeParticipant(data.participantId);
      }),
      ws.onMessage("execution_result", (data: any) => {
        addExecutionResult(data.result);
      }),
      ws.onMessage("ai_response", (data: any) => {
        addAiInteraction(data.interaction);
      }),
    ];

    setIsConnected(true);

    return () => {
      cleanups.forEach(cleanup => cleanup());
    };
  }, [ws.isConnected]);

  const handleCodeChange = useCallback((content: string) => {
    updateCode(content);
    ws.send("code_update", { content });
  }, [ws, updateCode]);

  const handleCursorChange = useCallback((position: { lineNumber: number; column: number }) => {
    ws.send("cursor_update", { position });
  }, [ws]);

  const handleSelectionChange = useCallback((selection: any) => {
    const model = (window as any).monaco?.editor?.getModels()?.[0];
    if (model && selection.startLineNumber !== selection.endLineNumber || selection.startColumn !== selection.endColumn) {
      const text = model.getValueInRange(selection);
      setSelectedCode(text);
    } else {
      setSelectedCode("");
    }
    ws.send("selection_update", { selection });
  }, [ws]);

  const handleSendMessage = useCallback(async (content: string, type: "text" | "code", codeLanguage?: string) => {
    const message: Message = {
      id: generateId(),
      roomId: room?.id || "",
      senderId: currentUserId,
      senderName: currentUser.current?.username || "Unknown",
      senderColor: currentUser.current?.color || "#6B7280",
      content,
      type,
      codeLanguage,
      timestamp: Date.now(),
    };

    addMessage(message);
    
    try {
      await apiRequest("POST", `/api/rooms/${roomCode}/messages`, message);
      ws.send("chat_message", { message });
    } catch (error) {
      toast({
        title: "Failed to send message",
        variant: "destructive",
      });
    }
  }, [room, currentUserId, roomCode, addMessage, ws, toast]);

  const handleReaction = useCallback((messageId: string, reaction: string) => {
    setMessages(prev => prev.map(m => {
      if (m.id === messageId) {
        const reactions = { ...m.reactions };
        if (!reactions[reaction]) {
          reactions[reaction] = [];
        }
        if (reactions[reaction].includes(currentUserId)) {
          reactions[reaction] = reactions[reaction].filter(id => id !== currentUserId);
        } else {
          reactions[reaction].push(currentUserId);
        }
        return { ...m, reactions };
      }
      return m;
    }));
  }, [currentUserId, setMessages]);

  const handleRunCode = useCallback(async () => {
    if (!room) return;
    setIsRunning(true);

    try {
      const response = await apiRequest("POST", `/api/rooms/${roomCode}/execute`, {
        code: room.content,
        language: room.language,
      });

      const result = await response.json();
      addExecutionResult(result);
      ws.send("execution_result", { result });
    } catch (error) {
      toast({
        title: "Execution failed",
        description: "There was an error running your code",
        variant: "destructive",
      });
    } finally {
      setIsRunning(false);
    }
  }, [room, roomCode, addExecutionResult, ws, toast]);

  const handleAiRequest = useCallback(async (type: string, targetLanguage?: string) => {
    if (!selectedCode || !room) {
      toast({
        title: "No code selected",
        description: "Please select some code first",
        variant: "destructive",
      });
      return;
    }

    setIsAiLoading(true);

    try {
      const response = await apiRequest("POST", `/api/rooms/${roomCode}/ai`, {
        type,
        code: selectedCode,
        language: room.language,
        targetLanguage,
      });

      const interaction = await response.json();
      addAiInteraction(interaction);
    } catch (error) {
      toast({
        title: "AI request failed",
        description: "There was an error processing your request",
        variant: "destructive",
      });
    } finally {
      setIsAiLoading(false);
    }
  }, [selectedCode, room, roomCode, addAiInteraction, toast]);

  const handleApplyCode = useCallback((code: string) => {
    if (!room) return;
    updateCode(code);
    ws.send("code_update", { content: code });
    toast({
      title: "Code applied",
      description: "The AI suggestion has been applied to the editor",
    });
  }, [room, updateCode, ws, toast]);

  const handleLanguageChange = useCallback(async (language: string) => {
    if (!room) return;
    
    try {
      await apiRequest("PATCH", `/api/rooms/${roomCode}`, { language });
      setRoom(prev => prev ? { ...prev, language } : null);
    } catch (error) {
      toast({
        title: "Failed to change language",
        variant: "destructive",
      });
    }
  }, [room, roomCode, setRoom, toast]);

  const handleCopyCode = () => {
    if (!roomCode) return;
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLeaveRoom = () => {
    ws.send("leave_room", {});
    navigate("/");
  };

  const handleToggleLock = async () => {
    if (!room) return;
    try {
      await apiRequest("PATCH", `/api/rooms/${roomCode}`, { isLocked: !room.isLocked });
      setRoom(prev => prev ? { ...prev, isLocked: !prev.isLocked } : null);
    } catch (error) {
      toast({ title: "Failed to update room", variant: "destructive" });
    }
  };

  const handleEndRoom = async () => {
    try {
      await apiRequest("DELETE", `/api/rooms/${roomCode}`);
      navigate("/");
    } catch (error) {
      toast({ title: "Failed to end room", variant: "destructive" });
    }
  };

  const handleExport = (options: any) => {
    if (!room) return;
    
    const exportData: any = {};
    if (options.code) exportData.code = room.content;
    if (options.chat) exportData.chat = messages;
    if (options.aiHistory) exportData.aiHistory = aiInteractions;
    if (options.complexity) exportData.executionHistory = executionResults;

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${room.name || "project"}-export.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast({ title: "Export complete" });
  };

  const handleJoinCall = async () => {
    try {
      await audioCall.joinCall();
      updateParticipant(currentUserId, { isAudioConnected: true, isMuted: false });
      ws.send("audio_state_changed", { isAudioConnected: true, isMuted: false });
    } catch (error) {
      toast({
        title: "Failed to join call",
        description: "Could not access your microphone",
        variant: "destructive",
      });
    }
  };

  const handleLeaveCall = () => {
    audioCall.leaveCall();
    updateParticipant(currentUserId, { isAudioConnected: false, isMuted: false });
    ws.send("audio_state_changed", { isAudioConnected: false, isMuted: false });
  };

  const handleToggleMute = () => {
    audioCall.toggleMute();
    updateParticipant(currentUserId, { isMuted: !audioCall.isMuted });
    ws.send("audio_state_changed", { isMuted: !audioCall.isMuted });
  };

  const remoteCursors = room?.participants
    .filter(p => p.id !== currentUserId && p.cursorPosition)
    .map(p => ({
      participantId: p.id,
      username: p.username,
      color: p.color,
      position: p.cursorPosition!,
      selection: p.selection,
    })) || [];

  const mockFiles = [
    { id: "main", name: `main${SUPPORTED_LANGUAGES.find(l => l.id === room?.language)?.extension || ".txt"}`, type: "file" as const },
  ];

  if (isLoadingRoom) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading room...</p>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-lg mb-4">Room not found</p>
          <Button onClick={() => navigate("/")}>Go Home</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <header className="h-12 border-b border-border flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-4">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => navigate("/")}
            data-testid="button-back-home"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <div className="flex items-center gap-2">
            <span className="font-semibold truncate max-w-[200px]">{room.name}</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 px-2 py-1 rounded border neon-border-cyan text-xs font-mono"
                  data-testid="button-header-copy-code"
                >
                  {roomCode}
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </button>
              </TooltipTrigger>
              <TooltipContent>Copy room code</TooltipContent>
            </Tooltip>
          </div>

          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isConnected ? "bg-neon-green" : "bg-destructive"}`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isConnected ? "bg-neon-green" : "bg-destructive"}`} />
            </span>
            <span className="text-xs text-muted-foreground">
              {isConnected ? "Connected" : "Connecting..."}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Select value={room.language} onValueChange={handleLanguageChange}>
            <SelectTrigger className="w-32 h-8" data-testid="select-room-language">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SUPPORTED_LANGUAGES.map((lang) => (
                <SelectItem key={lang.id} value={lang.id}>
                  {lang.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Badge variant="secondary" className="gap-1">
            <Users className="w-3 h-3" />
            {room.participants.length}
          </Badge>

          <Button
            size="icon"
            variant="ghost"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </Button>

          <Button
            size="icon"
            variant="ghost"
            onClick={handleLeaveRoom}
            data-testid="button-leave-room"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <AnimatePresence initial={false}>
          {showLeftPanel && !isFullscreen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 200, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="shrink-0 border-r border-border overflow-hidden"
            >
              <div className="h-full flex flex-col p-2 gap-2">
                <FileExplorer
                  files={mockFiles}
                  activeFileId="main"
                  onFileSelect={() => {}}
                />

                {isHost() && (
                  <HostControls
                    room={room}
                    onToggleLock={handleToggleLock}
                    onEndRoom={handleEndRoom}
                    onExport={handleExport}
                    onUpdateSettings={() => {}}
                  />
                )}

                <AudioCall
                  participants={room.participants}
                  currentUserId={currentUserId}
                  isHost={isHost()}
                  isInCall={audioCall.isInCall}
                  isMuted={audioCall.isMuted}
                  onJoinCall={handleJoinCall}
                  onLeaveCall={handleLeaveCall}
                  onToggleMute={handleToggleMute}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Button
          size="icon"
          variant="ghost"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-8 w-4 rounded-none rounded-r-md"
          onClick={() => setShowLeftPanel(!showLeftPanel)}
        >
          {showLeftPanel ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </Button>

        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 p-2 overflow-hidden">
            <CodeEditor
              value={room.content}
              language={room.language}
              onChange={handleCodeChange}
              onCursorChange={handleCursorChange}
              onSelectionChange={handleSelectionChange}
              remoteCursors={remoteCursors}
              currentUserId={currentUserId}
              readOnly={!room.participants.find(p => p.id === currentUserId)?.canEdit}
            />
          </div>

          <ExecutionOutput
            results={executionResults}
            onRun={handleRunCode}
            isRunning={isRunning}
          />
        </div>

        <Button
          size="icon"
          variant="ghost"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 h-8 w-4 rounded-none rounded-l-md"
          onClick={() => setShowRightPanel(!showRightPanel)}
        >
          {showRightPanel ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
        </Button>

        <AnimatePresence initial={false}>
          {showRightPanel && !isFullscreen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="shrink-0 border-l border-border overflow-hidden"
            >
              <Tabs value={rightPanelTab} onValueChange={(v) => setRightPanelTab(v as "chat" | "ai")} className="h-full flex flex-col">
                <div className="p-2 border-b border-border">
                  <TabsList className="w-full">
                    <TabsTrigger value="chat" className="flex-1 gap-1">
                      <MessageSquare className="w-3 h-3" />
                      Chat
                    </TabsTrigger>
                    <TabsTrigger value="ai" className="flex-1 gap-1">
                      <Wand2 className="w-3 h-3" />
                      AI
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="chat" className="flex-1 m-0 p-2 overflow-hidden">
                  <ChatPanel
                    messages={messages}
                    onSendMessage={handleSendMessage}
                    onReaction={handleReaction}
                    currentUserId={currentUserId}
                  />
                </TabsContent>

                <TabsContent value="ai" className="flex-1 m-0 p-2 overflow-hidden">
                  <AIAssistant
                    selectedCode={selectedCode}
                    currentLanguage={room.language}
                    onApplyCode={handleApplyCode}
                    interactions={aiInteractions}
                    onRequest={handleAiRequest}
                    isLoading={isAiLoading}
                  />
                </TabsContent>

                <div className="p-2 border-t border-border">
                  <ParticipantsList
                    participants={room.participants}
                    currentUserId={currentUserId}
                    isHost={isHost()}
                    onToggleEdit={(id) => {
                      const p = room.participants.find(x => x.id === id);
                      if (p) updateParticipant(id, { canEdit: !p.canEdit });
                    }}
                    onMute={(id) => {
                      const p = room.participants.find(x => x.id === id);
                      if (p) updateParticipant(id, { isMuted: !p.isMuted });
                    }}
                  />
                </div>
              </Tabs>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
