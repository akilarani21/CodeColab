import { useState, useCallback, useEffect, useRef } from "react";
import type { Room, Participant, Message, ExecutionResult, AIInteraction, UserSession } from "@shared/schema";
import { PARTICIPANT_COLORS } from "@shared/schema";

// Generate a unique 6-character alphanumeric code
export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Generate unique ID
export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Get participant color
export function getParticipantColor(index: number): string {
  return PARTICIPANT_COLORS[index % PARTICIPANT_COLORS.length];
}

// Room state hook
export function useRoomState() {
  const [room, setRoom] = useState<Room | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [executionResults, setExecutionResults] = useState<ExecutionResult[]>([]);
  const [aiInteractions, setAiInteractions] = useState<AIInteraction[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  const getCurrentParticipant = useCallback((): Participant | undefined => {
    return room?.participants.find(p => p.id === currentUserId);
  }, [room, currentUserId]);

  const isHost = useCallback((): boolean => {
    const participant = getCurrentParticipant();
    return participant?.isHost ?? false;
  }, [getCurrentParticipant]);

  const addMessage = useCallback((message: Message) => {
    setMessages(prev => [...prev, message]);
  }, []);

  const addExecutionResult = useCallback((result: ExecutionResult) => {
    setExecutionResults(prev => [...prev, result]);
  }, []);

  const addAiInteraction = useCallback((interaction: AIInteraction) => {
    setAiInteractions(prev => [...prev, interaction]);
  }, []);

  const updateCode = useCallback((content: string) => {
    setRoom(prev => prev ? { ...prev, content } : null);
  }, []);

  const updateParticipant = useCallback((participantId: string, updates: Partial<Participant>) => {
    setRoom(prev => {
      if (!prev) return null;
      return {
        ...prev,
        participants: prev.participants.map(p =>
          p.id === participantId ? { ...p, ...updates } : p
        ),
      };
    });
  }, []);

  const addParticipant = useCallback((participant: Participant) => {
    setRoom(prev => {
      if (!prev) return null;
      if (prev.participants.some(p => p.id === participant.id)) return prev;
      return {
        ...prev,
        participants: [...prev.participants, participant],
      };
    });
  }, []);

  const removeParticipant = useCallback((participantId: string) => {
    setRoom(prev => {
      if (!prev) return null;
      return {
        ...prev,
        participants: prev.participants.filter(p => p.id !== participantId),
      };
    });
  }, []);

  return {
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
    getCurrentParticipant,
    isHost,
    addMessage,
    addExecutionResult,
    addAiInteraction,
    updateCode,
    updateParticipant,
    addParticipant,
    removeParticipant,
  };
}

// User session hook for dashboard
export function useUserSession() {
  const [session, setSession] = useState<UserSession | null>(() => {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem("userSession");
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  });

  useEffect(() => {
    if (session) {
      localStorage.setItem("userSession", JSON.stringify(session));
    }
  }, [session]);

  const initSession = useCallback((username: string) => {
    const newSession: UserSession = {
      id: generateId(),
      username,
      recentRooms: [],
      savedProjects: [],
      aiHistory: [],
    };
    setSession(newSession);
    return newSession;
  }, []);

  const addRecentRoom = useCallback((room: { code: string; name: string; language: string }) => {
    setSession(prev => {
      if (!prev) return null;
      const filtered = prev.recentRooms.filter(r => r.code !== room.code);
      return {
        ...prev,
        recentRooms: [
          { ...room, lastVisited: Date.now() },
          ...filtered,
        ].slice(0, 10),
      };
    });
  }, []);

  return {
    session,
    setSession,
    initSession,
    addRecentRoom,
  };
}

// WebSocket hook
export function useWebSocket(roomId: string | null, userId: string | null) {
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const messageHandlers = useRef<Map<string, (data: unknown) => void>>(new Map());

  const connect = useCallback(() => {
    if (!roomId || !userId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      ws.send(JSON.stringify({
        type: "join_room",
        roomId,
        userId,
      }));
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const handler = messageHandlers.current.get(data.type);
        if (handler) {
          handler(data);
        }
      } catch (e) {
        console.error("Failed to parse WebSocket message:", e);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
  }, [roomId, userId]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const send = useCallback((type: string, data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, ...data as object }));
    }
  }, []);

  const onMessage = useCallback((type: string, handler: (data: unknown) => void) => {
    messageHandlers.current.set(type, handler);
    return () => {
      messageHandlers.current.delete(type);
    };
  }, []);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return {
    isConnected,
    send,
    onMessage,
    reconnect: connect,
  };
}

// Audio call hook
export function useAudioCall() {
  const [isInCall, setIsInCall] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [participants, setParticipants] = useState<Map<string, { isSpeaking: boolean; isMuted: boolean }>>(new Map());
  const localStreamRef = useRef<MediaStream | null>(null);

  const joinCall = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;
      setIsInCall(true);
      return stream;
    } catch (error) {
      console.error("Failed to access microphone:", error);
      throw error;
    }
  }, []);

  const leaveCall = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }
    setIsInCall(false);
    setIsMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  }, []);

  return {
    isInCall,
    isMuted,
    participants,
    setParticipants,
    joinCall,
    leaveCall,
    toggleMute,
  };
}
