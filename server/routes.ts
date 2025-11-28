import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { randomUUID } from "crypto";
import { createRoomSchema, joinRoomSchema, sendMessageSchema, aiRequestSchema } from "@shared/schema";
import type { Message, ExecutionResult, AIInteraction } from "@shared/schema";
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

interface WSClient {
  id: string;
  roomId: string;
  userId: string;
  ws: WebSocket;
}

const clients: Map<string, WSClient> = new Map();

function broadcastToRoom(roomId: string, message: object, excludeUserId?: string) {
  const messageStr = JSON.stringify(message);
  clients.forEach((client) => {
    if (
      client.roomId === roomId &&
      client.userId !== excludeUserId &&
      client.ws.readyState === WebSocket.OPEN
    ) {
      client.ws.send(messageStr);
    }
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // WebSocket server setup
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws) => {
    const clientId = randomUUID();
    let currentClient: WSClient | null = null;

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());

        switch (message.type) {
          case "join_room": {
            const room = await storage.getRoomById(message.roomId);
            if (room) {
              currentClient = {
                id: clientId,
                roomId: message.roomId,
                userId: message.userId,
                ws,
              };
              clients.set(clientId, currentClient);

              // Send current room state
              ws.send(JSON.stringify({
                type: "room_state",
                room,
                messages: await storage.getMessages(room.code),
                executionResults: await storage.getExecutionResults(room.code),
                aiInteractions: await storage.getAiInteractions(room.code),
              }));
            }
            break;
          }

          case "leave_room": {
            if (currentClient) {
              const room = await storage.getRoomById(currentClient.roomId);
              if (room) {
                await storage.removeParticipant(room.code, currentClient.userId);
                broadcastToRoom(currentClient.roomId, {
                  type: "participant_left",
                  participantId: currentClient.userId,
                });
              }
              clients.delete(clientId);
              currentClient = null;
            }
            break;
          }

          case "code_update": {
            if (currentClient) {
              const room = await storage.getRoomById(currentClient.roomId);
              if (room) {
                await storage.updateRoom(room.code, { content: message.content });
                broadcastToRoom(currentClient.roomId, {
                  type: "code_update",
                  content: message.content,
                  userId: currentClient.userId,
                }, currentClient.userId);
              }
            }
            break;
          }

          case "cursor_update": {
            if (currentClient) {
              broadcastToRoom(currentClient.roomId, {
                type: "cursor_update",
                participantId: currentClient.userId,
                position: message.position,
              }, currentClient.userId);
            }
            break;
          }

          case "selection_update": {
            if (currentClient) {
              broadcastToRoom(currentClient.roomId, {
                type: "selection_update",
                participantId: currentClient.userId,
                selection: message.selection,
              }, currentClient.userId);
            }
            break;
          }

          case "chat_message": {
            if (currentClient) {
              broadcastToRoom(currentClient.roomId, {
                type: "chat_message",
                message: message.message,
              }, currentClient.userId);
            }
            break;
          }

          case "audio_state_changed": {
            if (currentClient) {
              const room = await storage.getRoomById(currentClient.roomId);
              if (room) {
                await storage.updateParticipant(room.code, currentClient.userId, {
                  isAudioConnected: message.isAudioConnected,
                  isMuted: message.isMuted,
                });
                broadcastToRoom(currentClient.roomId, {
                  type: "audio_state_changed",
                  participantId: currentClient.userId,
                  isAudioConnected: message.isAudioConnected,
                  isMuted: message.isMuted,
                });
              }
            }
            break;
          }

          case "execution_result": {
            if (currentClient) {
              broadcastToRoom(currentClient.roomId, {
                type: "execution_result",
                result: message.result,
              }, currentClient.userId);
            }
            break;
          }

          case "ai_response": {
            if (currentClient) {
              broadcastToRoom(currentClient.roomId, {
                type: "ai_response",
                interaction: message.interaction,
              }, currentClient.userId);
            }
            break;
          }
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on("close", async () => {
      if (currentClient) {
        const room = await storage.getRoomById(currentClient.roomId);
        if (room) {
          await storage.removeParticipant(room.code, currentClient.userId);
          broadcastToRoom(currentClient.roomId, {
            type: "participant_left",
            participantId: currentClient.userId,
          });
        }
        clients.delete(clientId);
      }
    });
  });

  // API Routes

  // Create room
  app.post("/api/rooms", async (req, res) => {
    try {
      const parsed = createRoomSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const { name, language, isPermanent, username } = parsed.data;
      const hostId = randomUUID();

      const room = await storage.createRoom({
        name,
        language,
        isPermanent: isPermanent || false,
        hostId,
        hostUsername: username,
      });

      res.json({
        code: room.code,
        roomId: room.id,
        userId: hostId,
      });
    } catch (error) {
      console.error("Create room error:", error);
      res.status(500).json({ error: "Failed to create room" });
    }
  });

  // Join room
  app.post("/api/rooms/join", async (req, res) => {
    try {
      const parsed = joinRoomSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const { code, username } = parsed.data;
      const result = await storage.addParticipant(code, username);

      if (!result) {
        return res.status(404).json({ error: "Room not found or locked" });
      }

      // Broadcast to existing participants
      broadcastToRoom(result.room.id, {
        type: "participant_joined",
        participant: result.participant,
      });

      res.json({
        roomId: result.room.id,
        userId: result.participant.id,
        color: result.participant.color,
      });
    } catch (error) {
      console.error("Join room error:", error);
      res.status(500).json({ error: "Failed to join room" });
    }
  });

  // Get room
  app.get("/api/rooms/:code", async (req, res) => {
    try {
      const room = await storage.getRoom(req.params.code);
      if (!room) {
        return res.status(404).json({ error: "Room not found" });
      }
      res.json(room);
    } catch (error) {
      console.error("Get room error:", error);
      res.status(500).json({ error: "Failed to get room" });
    }
  });

  // Update room
  app.patch("/api/rooms/:code", async (req, res) => {
    try {
      const room = await storage.updateRoom(req.params.code, req.body);
      if (!room) {
        return res.status(404).json({ error: "Room not found" });
      }
      res.json(room);
    } catch (error) {
      console.error("Update room error:", error);
      res.status(500).json({ error: "Failed to update room" });
    }
  });

  // Delete room
  app.delete("/api/rooms/:code", async (req, res) => {
    try {
      const deleted = await storage.deleteRoom(req.params.code);
      if (!deleted) {
        return res.status(404).json({ error: "Room not found" });
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Delete room error:", error);
      res.status(500).json({ error: "Failed to delete room" });
    }
  });

  // Send message
  app.post("/api/rooms/:code/messages", async (req, res) => {
    try {
      const message: Message = req.body;
      const savedMessage = await storage.addMessage(req.params.code, message);
      res.json(savedMessage);
    } catch (error) {
      console.error("Send message error:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // Get messages
  app.get("/api/rooms/:code/messages", async (req, res) => {
    try {
      const messages = await storage.getMessages(req.params.code);
      res.json(messages);
    } catch (error) {
      console.error("Get messages error:", error);
      res.status(500).json({ error: "Failed to get messages" });
    }
  });

  // Execute code
  app.post("/api/rooms/:code/execute", async (req, res) => {
    try {
      const { code, language } = req.body;
      const startTime = Date.now();

      // Simulated execution (in a real app, you'd use Docker containers or a code execution service)
      let output = "";
      let error = "";
      let memoryUsage = Math.floor(Math.random() * 50000) + 10000;

      // Simple simulation based on language
      try {
        if (language === "python") {
          if (code.includes("print")) {
            const printMatches = code.matchAll(/print\s*\(\s*["']([^"']*)["']\s*\)/g);
            output = Array.from(printMatches).map(m => m[1]).join("\n") || "Hello, World!";
          } else {
            output = "Code executed successfully (no output)";
          }
        } else if (language === "javascript" || language === "typescript") {
          if (code.includes("console.log")) {
            const logMatches = code.matchAll(/console\.log\s*\(\s*["']([^"']*)["']\s*\)/g);
            output = Array.from(logMatches).map(m => m[1]).join("\n") || "Hello, World!";
          } else {
            output = "Code executed successfully (no output)";
          }
        } else {
          output = "Code executed successfully";
        }
      } catch (e) {
        error = `Execution error: ${(e as Error).message}`;
      }

      const executionTime = Date.now() - startTime + Math.random() * 100;

      // Analyze complexity using AI if available
      let timeComplexity = "O(n)";
      let spaceComplexity = "O(1)";
      let suggestions: string[] = [];

      if (openai) {
        try {
          const complexityResponse = await openai.chat.completions.create({
            model: "gpt-5",
            messages: [
              {
                role: "system",
                content: "You are a code complexity analyzer. Analyze the time and space complexity of the given code and provide optimization suggestions. Respond in JSON format with keys: timeComplexity, spaceComplexity, suggestions (array of strings)."
              },
              {
                role: "user",
                content: `Analyze this ${language} code:\n\n${code}`
              }
            ],
            response_format: { type: "json_object" },
            max_completion_tokens: 500,
          });

          const analysis = JSON.parse(complexityResponse.choices[0].message.content || "{}");
          timeComplexity = analysis.timeComplexity || "O(n)";
          spaceComplexity = analysis.spaceComplexity || "O(1)";
          suggestions = analysis.suggestions || [];
        } catch (e) {
          console.error("AI complexity analysis error:", e);
        }
      }

      const result: ExecutionResult = {
        id: randomUUID(),
        roomId: req.params.code,
        code,
        language,
        output,
        error: error || undefined,
        executionTime,
        memoryUsage,
        timeComplexity,
        spaceComplexity,
        suggestions,
        timestamp: Date.now(),
      };

      await storage.addExecutionResult(req.params.code, result);
      res.json(result);
    } catch (error) {
      console.error("Execute code error:", error);
      res.status(500).json({ error: "Failed to execute code" });
    }
  });

  // AI Assistant
  app.post("/api/rooms/:code/ai", async (req, res) => {
    try {
      const parsed = aiRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const { type, code, language, targetLanguage } = parsed.data;

      if (!openai) {
        return res.status(503).json({ 
          error: "AI features require an OpenAI API key. Please add OPENAI_API_KEY to your environment." 
        });
      }

      let systemPrompt = "";
      let userPrompt = "";

      switch (type) {
        case "explain":
          systemPrompt = "You are a code explanation expert. Explain the given code clearly and concisely, covering its purpose, logic flow, and key concepts.";
          userPrompt = `Explain this ${language} code:\n\n${code}`;
          break;

        case "fix":
          systemPrompt = "You are a debugging expert. Find and fix any bugs in the given code. Explain what was wrong and provide the corrected code.";
          userPrompt = `Find and fix bugs in this ${language} code:\n\n${code}`;
          break;

        case "refactor":
          systemPrompt = "You are a code refactoring expert. Improve the code's structure, readability, and maintainability while preserving its functionality.";
          userPrompt = `Refactor this ${language} code for better quality:\n\n${code}`;
          break;

        case "convert":
          systemPrompt = `You are a code conversion expert. Convert the given code to ${targetLanguage} while maintaining the same functionality.`;
          userPrompt = `Convert this ${language} code to ${targetLanguage}:\n\n${code}`;
          break;

        case "optimize":
          systemPrompt = "You are a performance optimization expert. Optimize the code for better time and space complexity.";
          userPrompt = `Optimize this ${language} code for better performance:\n\n${code}`;
          break;

        case "complexity":
          systemPrompt = "You are an algorithm complexity analyst. Analyze the time and space complexity of the code and explain your reasoning.";
          userPrompt = `Analyze the complexity of this ${language} code:\n\n${code}`;
          break;
      }

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        max_completion_tokens: 2000,
      });

      const aiResponse = response.choices[0].message.content || "No response generated.";

      const interaction: AIInteraction = {
        id: randomUUID(),
        roomId: req.params.code,
        userId: req.body.userId || "unknown",
        type,
        inputCode: code,
        inputLanguage: language,
        targetLanguage,
        response: aiResponse,
        timestamp: Date.now(),
      };

      await storage.addAiInteraction(req.params.code, interaction);
      res.json(interaction);
    } catch (error) {
      console.error("AI request error:", error);
      res.status(500).json({ error: "Failed to process AI request" });
    }
  });

  // Get user stats (for dashboard)
  app.get("/api/user/stats", async (req, res) => {
    try {
      // In a real app, this would query actual user data
      res.json({
        totalSessions: 0,
        totalCodeRuns: 0,
        aiInteractions: 0,
        languages: {},
      });
    } catch (error) {
      console.error("Get stats error:", error);
      res.status(500).json({ error: "Failed to get stats" });
    }
  });

  return httpServer;
}
