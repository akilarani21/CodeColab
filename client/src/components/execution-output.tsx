import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, 
  Terminal, 
  Clock, 
  HardDrive, 
  Gauge, 
  TrendingUp,
  ChevronUp,
  ChevronDown,
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  Copy,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { ExecutionResult } from "@shared/schema";

interface ExecutionOutputProps {
  results: ExecutionResult[];
  onRun: () => void;
  isRunning: boolean;
}

export default function ExecutionOutput({
  results,
  onRun,
  isRunning,
}: ExecutionOutputProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const latestResult = results[results.length - 1];

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getComplexityBadgeClass = (complexity: string) => {
    if (complexity.includes("O(1)")) return "bg-neon-green/20 text-neon-green border-neon-green/50";
    if (complexity.includes("O(log")) return "bg-neon-cyan/20 text-neon-cyan border-neon-cyan/50";
    if (complexity.includes("O(n)")) return "bg-yellow-500/20 text-yellow-400 border-yellow-500/50";
    if (complexity.includes("O(n log")) return "bg-orange-500/20 text-orange-400 border-orange-500/50";
    return "bg-destructive/20 text-destructive border-destructive/50";
  };

  const formatMemory = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const formatTime = (ms: number) => {
    if (ms < 1) return `${(ms * 1000).toFixed(0)} μs`;
    if (ms < 1000) return `${ms.toFixed(1)} ms`;
    return `${(ms / 1000).toFixed(2)} s`;
  };

  return (
    <div className="border-t border-border bg-card">
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <div className="flex items-center justify-between px-4 py-2 border-b border-border">
          <div className="flex items-center gap-3">
            <Button
              onClick={onRun}
              disabled={isRunning}
              size="sm"
              className="gap-2 neon-glow-cyan"
              data-testid="button-run-code"
            >
              {isRunning ? (
                <>
                  <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="w-3 h-3" />
                  Run Code
                </>
              )}
            </Button>

            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Output</span>
            </div>

            {latestResult && (
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{formatTime(latestResult.executionTime)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <HardDrive className="w-3 h-3" />
                  <span>{formatMemory(latestResult.memoryUsage)}</span>
                </div>
                {latestResult.error ? (
                  <Badge variant="destructive" className="text-xs">
                    <AlertCircle className="w-3 h-3 mr-1" />
                    Error
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs bg-neon-green/20 text-neon-green">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Success
                  </Badge>
                )}
              </div>
            )}
          </div>

          <CollapsibleTrigger asChild>
            <Button size="icon" variant="ghost" className="h-8 w-8">
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronUp className="w-4 h-4" />
              )}
            </Button>
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent>
          <div className="h-[200px]">
            <Tabs defaultValue="output" className="h-full flex flex-col">
              <div className="px-4 border-b border-border">
                <TabsList className="h-8">
                  <TabsTrigger value="output" className="text-xs">Output</TabsTrigger>
                  <TabsTrigger value="analysis" className="text-xs">Analysis</TabsTrigger>
                  <TabsTrigger value="suggestions" className="text-xs">Suggestions</TabsTrigger>
                  <TabsTrigger value="history" className="text-xs">History</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="output" className="flex-1 m-0 p-0">
                <ScrollArea className="h-full p-4 custom-scrollbar">
                  {latestResult ? (
                    <div className="space-y-2">
                      {latestResult.error ? (
                        <pre className="text-sm font-mono text-destructive whitespace-pre-wrap">
                          {latestResult.error}
                        </pre>
                      ) : (
                        <pre className="text-sm font-mono text-foreground whitespace-pre-wrap">
                          {latestResult.output || "No output"}
                        </pre>
                      )}
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <Terminal className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Run your code to see output here</p>
                      </div>
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>

              <TabsContent value="analysis" className="flex-1 m-0 p-0">
                <ScrollArea className="h-full p-4 custom-scrollbar">
                  {latestResult?.timeComplexity || latestResult?.spaceComplexity ? (
                    <div className="grid grid-cols-2 gap-4">
                      <Card>
                        <CardHeader className="p-3 pb-2">
                          <CardTitle className="text-sm flex items-center gap-2">
                            <Gauge className="w-4 h-4 text-neon-cyan" />
                            Time Complexity
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="p-3 pt-0">
                          <Badge 
                            variant="outline" 
                            className={`text-lg font-mono ${getComplexityBadgeClass(latestResult.timeComplexity || "")}`}
                          >
                            {latestResult.timeComplexity || "N/A"}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-2">
                            Actual runtime: {formatTime(latestResult.executionTime)}
                          </p>
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader className="p-3 pb-2">
                          <CardTitle className="text-sm flex items-center gap-2">
                            <HardDrive className="w-4 h-4 text-neon-purple" />
                            Space Complexity
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="p-3 pt-0">
                          <Badge 
                            variant="outline" 
                            className={`text-lg font-mono ${getComplexityBadgeClass(latestResult.spaceComplexity || "")}`}
                          >
                            {latestResult.spaceComplexity || "N/A"}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-2">
                            Memory used: {formatMemory(latestResult.memoryUsage)}
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <Gauge className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Run code to see complexity analysis</p>
                      </div>
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>

              <TabsContent value="suggestions" className="flex-1 m-0 p-0">
                <ScrollArea className="h-full p-4 custom-scrollbar">
                  {latestResult?.suggestions && latestResult.suggestions.length > 0 ? (
                    <div className="space-y-2">
                      {latestResult.suggestions.map((suggestion, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="flex gap-2 p-3 rounded-md bg-muted/50 border border-border"
                        >
                          <Lightbulb className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
                          <p className="text-sm">{suggestion}</p>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <Lightbulb className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">AI suggestions will appear here after execution</p>
                      </div>
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>

              <TabsContent value="history" className="flex-1 m-0 p-0">
                <ScrollArea className="h-full p-4 custom-scrollbar">
                  {results.length > 0 ? (
                    <div className="space-y-2">
                      {results.slice().reverse().map((result, idx) => (
                        <div
                          key={result.id}
                          className="flex items-center justify-between p-2 rounded-md bg-muted/30 border border-border text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">
                              #{results.length - idx}
                            </span>
                            {result.error ? (
                              <AlertCircle className="w-3 h-3 text-destructive" />
                            ) : (
                              <CheckCircle2 className="w-3 h-3 text-neon-green" />
                            )}
                            <span>{result.language}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-muted-foreground">
                              {formatTime(result.executionTime)}
                            </span>
                            <span className="text-muted-foreground">
                              {new Date(result.timestamp).toLocaleTimeString()}
                            </span>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-6 w-6"
                              onClick={() => handleCopy(result.output, result.id)}
                            >
                              {copiedId === result.id ? (
                                <Check className="w-3 h-3" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">Execution history will appear here</p>
                      </div>
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
