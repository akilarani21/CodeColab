import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Code, Smile, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import type { Message } from "@shared/schema";
import { SUPPORTED_LANGUAGES } from "@shared/schema";

const REACTIONS = ["like", "love", "laugh", "surprise", "think", "fire"];

interface ChatPanelProps {
  messages: Message[];
  onSendMessage: (content: string, type: "text" | "code", codeLanguage?: string) => void;
  onReaction: (messageId: string, reaction: string) => void;
  currentUserId: string;
}

export default function ChatPanel({
  messages,
  onSendMessage,
  onReaction,
  currentUserId,
}: ChatPanelProps) {
  const [input, setInput] = useState("");
  const [isCodeMode, setIsCodeMode] = useState(false);
  const [codeLanguage, setCodeLanguage] = useState("javascript");
  const [showScrollButton, setShowScrollButton] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.target as HTMLDivElement;
    const isNearBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 100;
    setShowScrollButton(!isNearBottom);
  };

  const handleSend = () => {
    if (!input.trim()) return;
    onSendMessage(input, isCodeMode ? "code" : "text", isCodeMode ? codeLanguage : undefined);
    setInput("");
    setIsCodeMode(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !isCodeMode) {
      e.preventDefault();
      handleSend();
    } else if (e.key === "Enter" && e.metaKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const getReactionIcon = (reaction: string) => {
    const icons: Record<string, string> = {
      like: "thumb-up",
      love: "heart",
      laugh: "laugh",
      surprise: "alert-circle",
      think: "help-circle",
      fire: "flame",
    };
    return icons[reaction] || reaction;
  };

  return (
    <div className="h-full flex flex-col bg-card rounded-md border border-border">
      <div className="p-3 border-b border-border flex items-center justify-between">
        <h3 className="font-semibold text-sm">Chat</h3>
        <Badge variant="secondary" className="text-xs">
          {messages.length} messages
        </Badge>
      </div>

      <ScrollArea 
        className="flex-1 p-3 custom-scrollbar" 
        onScroll={handleScroll}
        ref={scrollRef}
      >
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-2 ${message.senderId === currentUserId ? "flex-row-reverse" : ""}`}
              >
                {message.type === "system" ? (
                  <div className="w-full text-center">
                    <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-full">
                      {message.content}
                    </span>
                  </div>
                ) : (
                  <>
                    <Avatar className="w-8 h-8 shrink-0">
                      <AvatarFallback 
                        style={{ backgroundColor: message.senderColor }}
                        className="text-xs font-medium text-white"
                      >
                        {message.senderName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className={`flex-1 max-w-[80%] ${message.senderId === currentUserId ? "text-right" : ""}`}>
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-xs font-medium" style={{ color: message.senderColor }}>
                          {message.senderName}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                      
                      {message.type === "code" ? (
                        <div className="rounded-md bg-muted/50 border border-border overflow-hidden">
                          <div className="flex items-center justify-between px-3 py-1 border-b border-border bg-muted/30">
                            <span className="text-xs text-muted-foreground font-mono">
                              {message.codeLanguage || "code"}
                            </span>
                          </div>
                          <pre className="p-3 text-sm font-mono overflow-x-auto">
                            <code>{message.content}</code>
                          </pre>
                        </div>
                      ) : (
                        <div
                          className={`inline-block px-3 py-2 rounded-md text-sm ${
                            message.senderId === currentUserId
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }`}
                        >
                          {message.content}
                        </div>
                      )}

                      {message.reactions && Object.keys(message.reactions).length > 0 && (
                        <div className="flex gap-1 mt-1">
                          {Object.entries(message.reactions).map(([reaction, users]) => (
                            <button
                              key={reaction}
                              onClick={() => onReaction(message.id, reaction)}
                              className={`text-xs px-2 py-0.5 rounded-full border ${
                                users.includes(currentUserId)
                                  ? "bg-primary/20 border-primary/50"
                                  : "bg-muted/50 border-border"
                              }`}
                            >
                              {reaction} {users.length}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      {showScrollButton && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          onClick={scrollToBottom}
          className="absolute bottom-20 left-1/2 -translate-x-1/2 p-2 rounded-full bg-primary text-primary-foreground shadow-lg"
        >
          <ChevronDown className="w-4 h-4" />
        </motion.button>
      )}

      <div className="p-3 border-t border-border space-y-2">
        {isCodeMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2"
          >
            <Select value={codeLanguage} onValueChange={setCodeLanguage}>
              <SelectTrigger className="w-32 h-8">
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
            <Button
              size="icon"
              variant="ghost"
              onClick={() => setIsCodeMode(false)}
              className="h-8 w-8"
            >
              <X className="w-4 h-4" />
            </Button>
          </motion.div>
        )}

        <div className="flex items-end gap-2">
          <Button
            size="icon"
            variant={isCodeMode ? "secondary" : "ghost"}
            onClick={() => setIsCodeMode(!isCodeMode)}
            className="shrink-0"
            data-testid="button-code-mode"
          >
            <Code className="w-4 h-4" />
          </Button>

          {isCodeMode ? (
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Paste code here..."
              className="min-h-[80px] font-mono text-sm resize-none"
              data-testid="input-code-message"
            />
          ) : (
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="flex-1"
              data-testid="input-chat-message"
            />
          )}

          <Button
            size="icon"
            onClick={handleSend}
            disabled={!input.trim()}
            className="shrink-0"
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
