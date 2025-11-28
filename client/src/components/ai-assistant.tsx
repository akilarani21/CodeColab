import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Brain, 
  Wand2, 
  Bug, 
  RefreshCw, 
  Languages, 
  Gauge, 
  Sparkles,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { AIInteraction } from "@shared/schema";
import { SUPPORTED_LANGUAGES } from "@shared/schema";

type AIAction = "explain" | "fix" | "refactor" | "convert" | "optimize" | "complexity";

interface AIAssistantProps {
  selectedCode: string;
  currentLanguage: string;
  onApplyCode: (code: string) => void;
  interactions: AIInteraction[];
  onRequest: (type: AIAction, targetLanguage?: string) => Promise<void>;
  isLoading: boolean;
}

export default function AIAssistant({
  selectedCode,
  currentLanguage,
  onApplyCode,
  interactions,
  onRequest,
  isLoading,
}: AIAssistantProps) {
  const [targetLanguage, setTargetLanguage] = useState("python");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const actions: { id: AIAction; label: string; icon: typeof Brain; description: string }[] = [
    { id: "explain", label: "Explain", icon: Brain, description: "Get a detailed explanation of the code" },
    { id: "fix", label: "Fix Bugs", icon: Bug, description: "Find and fix potential bugs" },
    { id: "refactor", label: "Refactor", icon: RefreshCw, description: "Improve code structure and readability" },
    { id: "convert", label: "Convert", icon: Languages, description: "Convert to another language" },
    { id: "optimize", label: "Optimize", icon: Gauge, description: "Improve performance and efficiency" },
    { id: "complexity", label: "Analyze", icon: Sparkles, description: "Analyze time and space complexity" },
  ];

  const handleAction = async (action: AIAction) => {
    if (action === "convert") {
      await onRequest(action, targetLanguage);
    } else {
      await onRequest(action);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatResponse = (response: string) => {
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts: { type: "text" | "code"; content: string; language?: string }[] = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(response)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ type: "text", content: response.slice(lastIndex, match.index) });
      }
      parts.push({ type: "code", content: match[2], language: match[1] || "plaintext" });
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < response.length) {
      parts.push({ type: "text", content: response.slice(lastIndex) });
    }

    return parts;
  };

  const getComplexityColor = (complexity: string) => {
    if (complexity.includes("O(1)") || complexity.includes("O(log")) {
      return "text-neon-green";
    } else if (complexity.includes("O(n)") || complexity.includes("O(n log")) {
      return "text-yellow-400";
    } else {
      return "text-destructive";
    }
  };

  return (
    <div className="h-full flex flex-col bg-card rounded-md border border-border">
      <div className="p-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-neon-purple/20 flex items-center justify-center">
            <Wand2 className="w-4 h-4 text-neon-purple" />
          </div>
          <div>
            <h3 className="font-semibold text-sm">AI Assistant</h3>
            <p className="text-xs text-muted-foreground">Powered by GPT</p>
          </div>
        </div>
      </div>

      <div className="p-3 border-b border-border">
        {selectedCode ? (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              {selectedCode.split("\n").length} lines selected
            </p>
            <div className="grid grid-cols-2 gap-2">
              {actions.slice(0, 4).map((action) => (
                <Button
                  key={action.id}
                  size="sm"
                  variant="outline"
                  onClick={() => handleAction(action.id)}
                  disabled={isLoading}
                  className="justify-start gap-2"
                  data-testid={`button-ai-${action.id}`}
                >
                  <action.icon className="w-3 h-3" />
                  {action.label}
                </Button>
              ))}
            </div>
            
            <div className="flex gap-2">
              <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                <SelectTrigger className="flex-1 h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUPPORTED_LANGUAGES.filter(l => l.id !== currentLanguage).map((lang) => (
                    <SelectItem key={lang.id} value={lang.id}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleAction("convert")}
                disabled={isLoading}
                data-testid="button-ai-convert"
              >
                <Languages className="w-3 h-3 mr-1" />
                Convert
              </Button>
            </div>

            <div className="flex gap-2">
              {actions.slice(4).map((action) => (
                <Button
                  key={action.id}
                  size="sm"
                  variant="outline"
                  onClick={() => handleAction(action.id)}
                  disabled={isLoading}
                  className="flex-1 gap-2"
                  data-testid={`button-ai-${action.id}`}
                >
                  <action.icon className="w-3 h-3" />
                  {action.label}
                </Button>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-4">
            <Brain className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">
              Select code in the editor to use AI features
            </p>
          </div>
        )}
      </div>

      <ScrollArea className="flex-1 p-3 custom-scrollbar">
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 p-3 rounded-md bg-muted/50 border border-border mb-3"
          >
            <Loader2 className="w-4 h-4 animate-spin text-neon-cyan" />
            <span className="text-sm">AI is thinking...</span>
          </motion.div>
        )}

        <AnimatePresence mode="popLayout">
          {interactions.slice().reverse().map((interaction) => (
            <motion.div
              key={interaction.id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-3"
            >
              <Collapsible
                open={expandedId === interaction.id}
                onOpenChange={(open) => setExpandedId(open ? interaction.id : null)}
              >
                <Card className="hover-elevate">
                  <CollapsibleTrigger asChild>
                    <CardHeader className="p-3 cursor-pointer">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs capitalize">
                            {interaction.type}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(interaction.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        {expandedId === interaction.id ? (
                          <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                    </CardHeader>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent>
                    <CardContent className="p-3 pt-0">
                      <div className="space-y-3">
                        {formatResponse(interaction.response).map((part, idx) => (
                          <div key={idx}>
                            {part.type === "text" ? (
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {part.content}
                              </p>
                            ) : (
                              <div className="relative rounded-md bg-muted/50 border border-border overflow-hidden">
                                <div className="flex items-center justify-between px-3 py-1 border-b border-border bg-muted/30">
                                  <span className="text-xs text-muted-foreground font-mono">
                                    {part.language}
                                  </span>
                                  <div className="flex gap-1">
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      className="h-6 w-6"
                                      onClick={() => handleCopy(part.content, `${interaction.id}-${idx}`)}
                                    >
                                      {copiedId === `${interaction.id}-${idx}` ? (
                                        <Check className="w-3 h-3" />
                                      ) : (
                                        <Copy className="w-3 h-3" />
                                      )}
                                    </Button>
                                    <Button
                                      size="icon"
                                      variant="ghost"
                                      className="h-6 w-6"
                                      onClick={() => onApplyCode(part.content)}
                                      data-testid="button-apply-code"
                                    >
                                      <Wand2 className="w-3 h-3" />
                                    </Button>
                                  </div>
                                </div>
                                <pre className="p-3 text-sm font-mono overflow-x-auto">
                                  <code>{part.content}</code>
                                </pre>
                              </div>
                            )}
                          </div>
                        ))}

                        {interaction.type === "complexity" && (
                          <div className="flex gap-2">
                            <Badge className={getComplexityColor(interaction.response)}>
                              Time: {interaction.response.match(/O\([^)]+\)/)?.[0] || "N/A"}
                            </Badge>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            </motion.div>
          ))}
        </AnimatePresence>

        {interactions.length === 0 && !isLoading && (
          <div className="text-center py-8">
            <Sparkles className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              No AI interactions yet
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Select some code and try an action above
            </p>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
