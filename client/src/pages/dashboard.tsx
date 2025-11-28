import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { 
  Code2, 
  Clock, 
  Users, 
  Brain, 
  TrendingUp, 
  Folder, 
  ArrowRight,
  Plus,
  History,
  Sparkles,
  BarChart3,
  Timer,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUserSession } from "@/lib/store";
import { useQuery } from "@tanstack/react-query";
import type { Project, AIInteraction } from "@shared/schema";

export default function DashboardPage() {
  const [, navigate] = useLocation();
  const { session, initSession } = useUserSession();

  useEffect(() => {
    if (!session) {
      const stored = localStorage.getItem("currentUser");
      if (stored) {
        const user = JSON.parse(stored);
        initSession(user.username);
      }
    }
  }, [session, initSession]);

  const { data: stats } = useQuery<{
    totalSessions: number;
    totalCodeRuns: number;
    aiInteractions: number;
    languages: Record<string, number>;
  }>({
    queryKey: ["/api/user/stats"],
    enabled: !!session,
  });

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  const statCards = [
    {
      title: "Total Sessions",
      value: stats?.totalSessions || session?.recentRooms.length || 0,
      icon: Users,
      color: "text-neon-cyan",
      bgColor: "bg-neon-cyan/10",
    },
    {
      title: "Code Runs",
      value: stats?.totalCodeRuns || 0,
      icon: Zap,
      color: "text-neon-purple",
      bgColor: "bg-neon-purple/10",
    },
    {
      title: "AI Interactions",
      value: stats?.aiInteractions || session?.aiHistory.length || 0,
      icon: Brain,
      color: "text-neon-green",
      bgColor: "bg-neon-green/10",
    },
    {
      title: "Saved Projects",
      value: session?.savedProjects.length || 0,
      icon: Folder,
      color: "text-neon-pink",
      bgColor: "bg-neon-pink/10",
    },
  ];

  const languageColors: Record<string, string> = {
    python: "bg-yellow-500",
    javascript: "bg-yellow-400",
    typescript: "bg-blue-500",
    java: "bg-orange-500",
    cpp: "bg-blue-600",
    go: "bg-cyan-500",
    rust: "bg-orange-600",
    php: "bg-purple-500",
  };

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background pointer-events-none" />
      
      <div className="relative z-10">
        <header className="border-b border-border/50 backdrop-blur-sm sticky top-0">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
              <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center neon-glow-cyan">
                <Code2 className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold font-mono">CodeCollab</span>
            </div>
            
            <div className="flex items-center gap-3">
              {session && (
                <span className="text-sm text-muted-foreground">
                  Welcome, <span className="text-foreground font-medium">{session.username}</span>
                </span>
              )}
              <Button 
                onClick={() => navigate("/")}
                className="neon-glow-cyan"
                data-testid="button-new-session"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Session
              </Button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
            <p className="text-muted-foreground mb-8">
              Your coding activity and project overview
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statCards.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="hover-elevate">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">{stat.title}</p>
                        <p className="text-2xl font-bold">{stat.value}</p>
                      </div>
                      <div className={`w-10 h-10 rounded-md ${stat.bgColor} flex items-center justify-center`}>
                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <motion.div
              className="lg:col-span-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <Card className="h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <History className="w-5 h-5 text-neon-cyan" />
                    Recent Rooms
                  </CardTitle>
                  <CardDescription>Your recently visited coding sessions</CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px] custom-scrollbar">
                    {session?.recentRooms && session.recentRooms.length > 0 ? (
                      <div className="space-y-2">
                        {session.recentRooms.map((room, index) => (
                          <motion.div
                            key={room.code}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-center justify-between p-3 rounded-md bg-muted/50 hover:bg-muted transition-colors cursor-pointer group"
                            onClick={() => navigate(`/room/${room.code}`)}
                            data-testid={`card-room-${room.code}`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-md bg-card flex items-center justify-center border border-border">
                                <Code2 className="w-5 h-5 text-neon-cyan" />
                              </div>
                              <div>
                                <p className="font-medium">{room.name}</p>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <Badge variant="secondary" className="text-xs">
                                    {room.language}
                                  </Badge>
                                  <span className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {formatTime(room.lastVisited)}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm text-muted-foreground">
                                {room.code}
                              </span>
                              <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="h-full flex items-center justify-center">
                        <div className="text-center">
                          <History className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                          <p className="text-muted-foreground">No recent rooms</p>
                          <Button 
                            variant="link" 
                            onClick={() => navigate("/")}
                            className="mt-2"
                          >
                            Create your first room
                          </Button>
                        </div>
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <Card className="h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-neon-purple" />
                    Language Usage
                  </CardTitle>
                  <CardDescription>Your most used languages</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stats?.languages && Object.keys(stats.languages).length > 0 ? (
                      Object.entries(stats.languages)
                        .sort(([, a], [, b]) => b - a)
                        .slice(0, 5)
                        .map(([lang, count], index) => {
                          const total = Object.values(stats.languages).reduce((a, b) => a + b, 0);
                          const percentage = Math.round((count / total) * 100);
                          
                          return (
                            <motion.div
                              key={lang}
                              initial={{ opacity: 0, width: 0 }}
                              animate={{ opacity: 1, width: "100%" }}
                              transition={{ delay: index * 0.1 }}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-sm font-medium capitalize">{lang}</span>
                                <span className="text-xs text-muted-foreground">{percentage}%</span>
                              </div>
                              <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <motion.div
                                  className={`h-full ${languageColors[lang] || "bg-primary"}`}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${percentage}%` }}
                                  transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
                                />
                              </div>
                            </motion.div>
                          );
                        })
                    ) : (
                      <div className="h-[200px] flex items-center justify-center">
                        <div className="text-center">
                          <BarChart3 className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                          <p className="text-muted-foreground text-sm">No usage data yet</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <motion.div
            className="mt-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-neon-green" />
                  AI Improvement History
                </CardTitle>
                <CardDescription>Your recent AI-assisted code improvements</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[200px] custom-scrollbar">
                  {session?.aiHistory && session.aiHistory.length > 0 ? (
                    <div className="space-y-2">
                      {session.aiHistory.slice(-10).reverse().map((interaction, index) => (
                        <motion.div
                          key={interaction.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-center justify-between p-3 rounded-md bg-muted/50"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-md bg-neon-green/10 flex items-center justify-center">
                              <Brain className="w-4 h-4 text-neon-green" />
                            </div>
                            <div>
                              <p className="font-medium capitalize">{interaction.type}</p>
                              <p className="text-xs text-muted-foreground">
                                {interaction.inputLanguage}
                                {interaction.targetLanguage && ` → ${interaction.targetLanguage}`}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {formatTime(interaction.timestamp)}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full flex items-center justify-center">
                      <div className="text-center">
                        <Sparkles className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                        <p className="text-muted-foreground">No AI interactions yet</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Use the AI assistant in a room to get started
                        </p>
                      </div>
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            className="mt-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Folder className="w-5 h-5 text-neon-pink" />
                  Saved Projects
                </CardTitle>
                <CardDescription>Your permanent room snapshots</CardDescription>
              </CardHeader>
              <CardContent>
                {session?.savedProjects && session.savedProjects.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {session.savedProjects.map((project, index) => (
                      <motion.div
                        key={project.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Card className="hover-elevate cursor-pointer" onClick={() => navigate(`/room/${project.roomCode}`)}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="font-medium truncate">{project.name}</h3>
                              <Badge variant="secondary" className="text-xs shrink-0 ml-2">
                                {project.language}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                              {project.content.slice(0, 100)}...
                            </p>
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Timer className="w-3 h-3" />
                                {formatTime(project.updatedAt)}
                              </span>
                              <span className="font-mono">{project.roomCode}</span>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="h-[100px] flex items-center justify-center">
                    <div className="text-center">
                      <Folder className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                      <p className="text-muted-foreground">No saved projects</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Create a permanent room to save your work
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
