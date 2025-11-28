import { z } from "zod";

// Participant in a room
export const participantSchema = z.object({
  id: z.string(),
  username: z.string(),
  color: z.string(),
  isHost: z.boolean(),
  canEdit: z.boolean(),
  isMuted: z.boolean(),
  isAudioConnected: z.boolean(),
  joinedAt: z.number(),
  cursorPosition: z.object({
    lineNumber: z.number(),
    column: z.number(),
  }).optional(),
  selection: z.object({
    startLineNumber: z.number(),
    startColumn: z.number(),
    endLineNumber: z.number(),
    endColumn: z.number(),
  }).optional(),
});

export type Participant = z.infer<typeof participantSchema>;

// Room schema
export const roomSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  hostId: z.string(),
  language: z.string(),
  content: z.string(),
  isLocked: z.boolean(),
  isPermanent: z.boolean(),
  participants: z.array(participantSchema),
  createdAt: z.number(),
  lastActivity: z.number(),
});

export type Room = z.infer<typeof roomSchema>;

// Chat message
export const messageSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  senderId: z.string(),
  senderName: z.string(),
  senderColor: z.string(),
  content: z.string(),
  type: z.enum(["text", "code", "system"]),
  codeLanguage: z.string().optional(),
  reactions: z.record(z.string(), z.array(z.string())).optional(),
  timestamp: z.number(),
});

export type Message = z.infer<typeof messageSchema>;

// Code execution result
export const executionResultSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  code: z.string(),
  language: z.string(),
  output: z.string(),
  error: z.string().optional(),
  executionTime: z.number(),
  memoryUsage: z.number(),
  timeComplexity: z.string().optional(),
  spaceComplexity: z.string().optional(),
  suggestions: z.array(z.string()).optional(),
  timestamp: z.number(),
});

export type ExecutionResult = z.infer<typeof executionResultSchema>;

// AI Assistant interaction
export const aiInteractionSchema = z.object({
  id: z.string(),
  roomId: z.string(),
  userId: z.string(),
  type: z.enum(["explain", "fix", "refactor", "convert", "optimize", "complexity"]),
  inputCode: z.string(),
  inputLanguage: z.string(),
  targetLanguage: z.string().optional(),
  response: z.string(),
  timestamp: z.number(),
});

export type AIInteraction = z.infer<typeof aiInteractionSchema>;

// Saved project
export const projectSchema = z.object({
  id: z.string(),
  userId: z.string(),
  name: z.string(),
  roomCode: z.string(),
  language: z.string(),
  content: z.string(),
  chatLogs: z.array(messageSchema).optional(),
  aiHistory: z.array(aiInteractionSchema).optional(),
  executionHistory: z.array(executionResultSchema).optional(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

export type Project = z.infer<typeof projectSchema>;

// User session (for dashboard)
export const userSessionSchema = z.object({
  id: z.string(),
  username: z.string(),
  recentRooms: z.array(z.object({
    code: z.string(),
    name: z.string(),
    language: z.string(),
    lastVisited: z.number(),
  })),
  savedProjects: z.array(projectSchema),
  aiHistory: z.array(aiInteractionSchema),
});

export type UserSession = z.infer<typeof userSessionSchema>;

// Supported programming languages
export const SUPPORTED_LANGUAGES = [
  { id: "python", name: "Python", extension: ".py", monacoId: "python" },
  { id: "javascript", name: "JavaScript", extension: ".js", monacoId: "javascript" },
  { id: "typescript", name: "TypeScript", extension: ".ts", monacoId: "typescript" },
  { id: "java", name: "Java", extension: ".java", monacoId: "java" },
  { id: "cpp", name: "C++", extension: ".cpp", monacoId: "cpp" },
  { id: "c", name: "C", extension: ".c", monacoId: "c" },
  { id: "go", name: "Go", extension: ".go", monacoId: "go" },
  { id: "rust", name: "Rust", extension: ".rs", monacoId: "rust" },
  { id: "php", name: "PHP", extension: ".php", monacoId: "php" },
  { id: "sql", name: "SQL", extension: ".sql", monacoId: "sql" },
  { id: "dart", name: "Dart", extension: ".dart", monacoId: "dart" },
  { id: "shell", name: "Shell", extension: ".sh", monacoId: "shell" },
] as const;

export type LanguageId = typeof SUPPORTED_LANGUAGES[number]["id"];

// Participant colors for cursor tracking
export const PARTICIPANT_COLORS = [
  "#00D4FF", // Cyan
  "#A855F7", // Purple
  "#22C55E", // Green
  "#F97316", // Orange
  "#EC4899", // Pink
  "#EAB308", // Yellow
  "#06B6D4", // Teal
  "#8B5CF6", // Violet
] as const;

// WebSocket event types
export type WSEventType = 
  | "join_room"
  | "leave_room"
  | "code_update"
  | "cursor_update"
  | "selection_update"
  | "chat_message"
  | "participant_joined"
  | "participant_left"
  | "room_locked"
  | "room_unlocked"
  | "permission_changed"
  | "audio_state_changed"
  | "execution_result"
  | "ai_response";

// Insert schemas for API requests
export const createRoomSchema = z.object({
  name: z.string().min(1).max(100),
  language: z.string(),
  isPermanent: z.boolean().optional(),
  username: z.string().min(1).max(50),
});

export type CreateRoomInput = z.infer<typeof createRoomSchema>;

export const joinRoomSchema = z.object({
  code: z.string().length(6),
  username: z.string().min(1).max(50),
});

export type JoinRoomInput = z.infer<typeof joinRoomSchema>;

export const sendMessageSchema = z.object({
  content: z.string().min(1),
  type: z.enum(["text", "code"]),
  codeLanguage: z.string().optional(),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;

export const aiRequestSchema = z.object({
  type: z.enum(["explain", "fix", "refactor", "convert", "optimize", "complexity"]),
  code: z.string(),
  language: z.string(),
  targetLanguage: z.string().optional(),
});

export type AIRequestInput = z.infer<typeof aiRequestSchema>;
