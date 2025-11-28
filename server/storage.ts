import { randomUUID } from "crypto";
import type { 
  Room, 
  Participant, 
  Message, 
  ExecutionResult, 
  AIInteraction 
} from "@shared/schema";
import { PARTICIPANT_COLORS } from "@shared/schema";

export interface IStorage {
  // Room operations
  createRoom(data: {
    name: string;
    language: string;
    isPermanent: boolean;
    hostId: string;
    hostUsername: string;
  }): Promise<Room>;
  getRoom(code: string): Promise<Room | undefined>;
  getRoomById(id: string): Promise<Room | undefined>;
  updateRoom(code: string, updates: Partial<Room>): Promise<Room | undefined>;
  deleteRoom(code: string): Promise<boolean>;
  
  // Participant operations
  addParticipant(roomCode: string, username: string): Promise<{ participant: Participant; room: Room } | undefined>;
  removeParticipant(roomCode: string, participantId: string): Promise<Room | undefined>;
  updateParticipant(roomCode: string, participantId: string, updates: Partial<Participant>): Promise<Room | undefined>;
  
  // Message operations
  addMessage(roomCode: string, message: Message): Promise<Message>;
  getMessages(roomCode: string): Promise<Message[]>;
  
  // Execution results
  addExecutionResult(roomCode: string, result: ExecutionResult): Promise<ExecutionResult>;
  getExecutionResults(roomCode: string): Promise<ExecutionResult[]>;
  
  // AI interactions
  addAiInteraction(roomCode: string, interaction: AIInteraction): Promise<AIInteraction>;
  getAiInteractions(roomCode: string): Promise<AIInteraction[]>;
}

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export class MemStorage implements IStorage {
  private rooms: Map<string, Room>;
  private messages: Map<string, Message[]>;
  private executionResults: Map<string, ExecutionResult[]>;
  private aiInteractions: Map<string, AIInteraction[]>;

  constructor() {
    this.rooms = new Map();
    this.messages = new Map();
    this.executionResults = new Map();
    this.aiInteractions = new Map();
  }

  async createRoom(data: {
    name: string;
    language: string;
    isPermanent: boolean;
    hostId: string;
    hostUsername: string;
  }): Promise<Room> {
    let code = generateRoomCode();
    while (this.rooms.has(code)) {
      code = generateRoomCode();
    }

    const hostParticipant: Participant = {
      id: data.hostId,
      username: data.hostUsername,
      color: PARTICIPANT_COLORS[0],
      isHost: true,
      canEdit: true,
      isMuted: false,
      isAudioConnected: false,
      joinedAt: Date.now(),
    };

    const room: Room = {
      id: randomUUID(),
      code,
      name: data.name,
      hostId: data.hostId,
      language: data.language,
      content: this.getDefaultCode(data.language),
      isLocked: false,
      isPermanent: data.isPermanent,
      participants: [hostParticipant],
      createdAt: Date.now(),
      lastActivity: Date.now(),
    };

    this.rooms.set(code, room);
    this.messages.set(code, []);
    this.executionResults.set(code, []);
    this.aiInteractions.set(code, []);

    return room;
  }

  private getDefaultCode(language: string): string {
    const defaults: Record<string, string> = {
      python: '# Welcome to CodeCollab!\n# Start coding together...\n\ndef main():\n    print("Hello, World!")\n\nif __name__ == "__main__":\n    main()\n',
      javascript: '// Welcome to CodeCollab!\n// Start coding together...\n\nfunction main() {\n    console.log("Hello, World!");\n}\n\nmain();\n',
      typescript: '// Welcome to CodeCollab!\n// Start coding together...\n\nfunction main(): void {\n    console.log("Hello, World!");\n}\n\nmain();\n',
      java: '// Welcome to CodeCollab!\n// Start coding together...\n\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}\n',
      cpp: '// Welcome to CodeCollab!\n// Start coding together...\n\n#include <iostream>\n\nint main() {\n    std::cout << "Hello, World!" << std::endl;\n    return 0;\n}\n',
      c: '// Welcome to CodeCollab!\n// Start coding together...\n\n#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}\n',
      go: '// Welcome to CodeCollab!\n// Start coding together...\n\npackage main\n\nimport "fmt"\n\nfunc main() {\n    fmt.Println("Hello, World!")\n}\n',
      rust: '// Welcome to CodeCollab!\n// Start coding together...\n\nfn main() {\n    println!("Hello, World!");\n}\n',
      php: '<?php\n// Welcome to CodeCollab!\n// Start coding together...\n\nfunction main() {\n    echo "Hello, World!\\n";\n}\n\nmain();\n',
      sql: '-- Welcome to CodeCollab!\n-- Start coding together...\n\nSELECT "Hello, World!" AS greeting;\n',
      dart: '// Welcome to CodeCollab!\n// Start coding together...\n\nvoid main() {\n  print("Hello, World!");\n}\n',
      shell: '#!/bin/bash\n# Welcome to CodeCollab!\n# Start coding together...\n\necho "Hello, World!"\n',
    };
    return defaults[language] || '// Welcome to CodeCollab!\n// Start coding together...\n';
  }

  async getRoom(code: string): Promise<Room | undefined> {
    return this.rooms.get(code);
  }

  async getRoomById(id: string): Promise<Room | undefined> {
    for (const room of this.rooms.values()) {
      if (room.id === id) return room;
    }
    return undefined;
  }

  async updateRoom(code: string, updates: Partial<Room>): Promise<Room | undefined> {
    const room = this.rooms.get(code);
    if (!room) return undefined;

    const updated = { ...room, ...updates, lastActivity: Date.now() };
    this.rooms.set(code, updated);
    return updated;
  }

  async deleteRoom(code: string): Promise<boolean> {
    const exists = this.rooms.has(code);
    this.rooms.delete(code);
    this.messages.delete(code);
    this.executionResults.delete(code);
    this.aiInteractions.delete(code);
    return exists;
  }

  async addParticipant(
    roomCode: string, 
    username: string
  ): Promise<{ participant: Participant; room: Room } | undefined> {
    const room = this.rooms.get(roomCode);
    if (!room) return undefined;
    if (room.isLocked) return undefined;

    const participantId = randomUUID();
    const colorIndex = room.participants.length % PARTICIPANT_COLORS.length;

    const participant: Participant = {
      id: participantId,
      username,
      color: PARTICIPANT_COLORS[colorIndex],
      isHost: false,
      canEdit: true,
      isMuted: false,
      isAudioConnected: false,
      joinedAt: Date.now(),
    };

    room.participants.push(participant);
    room.lastActivity = Date.now();
    this.rooms.set(roomCode, room);

    return { participant, room };
  }

  async removeParticipant(roomCode: string, participantId: string): Promise<Room | undefined> {
    const room = this.rooms.get(roomCode);
    if (!room) return undefined;

    room.participants = room.participants.filter(p => p.id !== participantId);
    room.lastActivity = Date.now();
    this.rooms.set(roomCode, room);

    return room;
  }

  async updateParticipant(
    roomCode: string, 
    participantId: string, 
    updates: Partial<Participant>
  ): Promise<Room | undefined> {
    const room = this.rooms.get(roomCode);
    if (!room) return undefined;

    room.participants = room.participants.map(p =>
      p.id === participantId ? { ...p, ...updates } : p
    );
    room.lastActivity = Date.now();
    this.rooms.set(roomCode, room);

    return room;
  }

  async addMessage(roomCode: string, message: Message): Promise<Message> {
    const messages = this.messages.get(roomCode) || [];
    messages.push(message);
    this.messages.set(roomCode, messages);
    return message;
  }

  async getMessages(roomCode: string): Promise<Message[]> {
    return this.messages.get(roomCode) || [];
  }

  async addExecutionResult(roomCode: string, result: ExecutionResult): Promise<ExecutionResult> {
    const results = this.executionResults.get(roomCode) || [];
    results.push(result);
    this.executionResults.set(roomCode, results);
    return result;
  }

  async getExecutionResults(roomCode: string): Promise<ExecutionResult[]> {
    return this.executionResults.get(roomCode) || [];
  }

  async addAiInteraction(roomCode: string, interaction: AIInteraction): Promise<AIInteraction> {
    const interactions = this.aiInteractions.get(roomCode) || [];
    interactions.push(interaction);
    this.aiInteractions.set(roomCode, interactions);
    return interaction;
  }

  async getAiInteractions(roomCode: string): Promise<AIInteraction[]> {
    return this.aiInteractions.get(roomCode) || [];
  }
}

export const storage = new MemStorage();
