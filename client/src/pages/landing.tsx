import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Code2, Users, Zap, Brain, ArrowRight, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { SUPPORTED_LANGUAGES } from "@shared/schema";
import { generateRoomCode, generateId, getParticipantColor } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function LandingPage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  
  const [roomName, setRoomName] = useState("");
  const [username, setUsername] = useState("");
  const [language, setLanguage] = useState("python");
  const [isPermanent, setIsPermanent] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joinUsername, setJoinUsername] = useState("");
  const [createdCode, setCreatedCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  const handleCreateRoom = async () => {
    if (!roomName.trim() || !username.trim()) {
      toast({
        title: "Missing information",
        description: "Please enter a room name and your username.",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    try {
      const response = await apiRequest("POST", "/api/rooms", {
        name: roomName,
        language,
        isPermanent,
        username,
      });

      const data = await response.json();
      setCreatedCode(data.code);
      
      localStorage.setItem("currentUser", JSON.stringify({
        id: data.userId,
        username,
        color: getParticipantColor(0),
      }));
    } catch (error) {
      toast({
        title: "Failed to create room",
        description: "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!joinCode.trim() || !joinUsername.trim()) {
      toast({
        title: "Missing information",
        description: "Please enter a room code and your username.",
        variant: "destructive",
      });
      return;
    }

    setIsJoining(true);
    try {
      const response = await apiRequest("POST", "/api/rooms/join", {
        code: joinCode.toUpperCase(),
        username: joinUsername,
      });

      const data = await response.json();
      
      localStorage.setItem("currentUser", JSON.stringify({
        id: data.userId,
        username: joinUsername,
        color: data.color,
      }));
      
      navigate(`/room/${joinCode.toUpperCase()}`);
    } catch (error) {
      toast({
        title: "Failed to join room",
        description: "Please check the room code and try again.",
        variant: "destructive",
      });
    } finally {
      setIsJoining(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(createdCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEnterRoom = () => {
    navigate(`/room/${createdCode}`);
  };

  const features = [
    {
      icon: Code2,
      title: "Multi-Language Editor",
      description: "Support for 10+ languages including Python, JavaScript, Java, C++, and more",
      color: "text-neon-cyan",
    },
    {
      icon: Users,
      title: "Real-time Collaboration",
      description: "See teammates' cursors, selections, and edits in real-time",
      color: "text-neon-purple",
    },
    {
      icon: Zap,
      title: "Instant Execution",
      description: "Run code securely with execution time and memory metrics",
      color: "text-neon-green",
    },
    {
      icon: Brain,
      title: "AI Assistant",
      description: "Get code explanations, bug fixes, and optimization suggestions",
      color: "text-neon-pink",
    },
  ];

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background pointer-events-none" />
      
      <div className="relative z-10">
        <header className="border-b border-border/50 backdrop-blur-sm">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center neon-glow-cyan">
                <Code2 className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold font-mono">CodeCollab</span>
            </div>
            <Button 
              variant="outline"
              onClick={() => navigate("/dashboard")}
              data-testid="link-dashboard"
            >
              Dashboard
            </Button>
          </div>
        </header>

        <main className="container mx-auto px-4 py-16">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              <span className="neon-text-cyan">Code Together,</span>{" "}
              <span className="neon-text-purple">Build Faster</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
              Real-time collaborative code editor with AI assistance, voice calls, 
              and instant execution. The ultimate platform for pair programming.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                size="lg" 
                onClick={() => setShowCreateDialog(true)}
                className="neon-glow-cyan min-w-[180px]"
                data-testid="button-create-room"
              >
                Create Room
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => setShowJoinDialog(true)}
                className="min-w-[180px]"
                data-testid="button-join-room"
              >
                Join Room
              </Button>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="h-full hover-elevate">
                  <CardContent className="pt-6">
                    <div className={`w-12 h-12 rounded-md bg-muted flex items-center justify-center mb-4 ${feature.color}`}>
                      <feature.icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-semibold mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border/50 bg-card/50 backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-neon-green"></span>
              </span>
              <span className="text-sm text-muted-foreground">
                Trusted by developers worldwide
              </span>
            </div>
          </motion.div>
        </main>
      </div>

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="glass-panel sm:max-w-[425px]">
          {!createdCode ? (
            <>
              <DialogHeader>
                <DialogTitle>Create a New Room</DialogTitle>
                <DialogDescription>
                  Set up your collaborative coding session
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="username">Your Name</Label>
                  <Input
                    id="username"
                    placeholder="Enter your name"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    data-testid="input-create-username"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="roomName">Room Name</Label>
                  <Input
                    id="roomName"
                    placeholder="My Coding Session"
                    value={roomName}
                    onChange={(e) => setRoomName(e.target.value)}
                    data-testid="input-room-name"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="language">Language</Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger data-testid="select-language">
                      <SelectValue placeholder="Select language" />
                    </SelectTrigger>
                    <SelectContent>
                      {SUPPORTED_LANGUAGES.map((lang) => (
                        <SelectItem key={lang.id} value={lang.id}>
                          {lang.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between">
                  <div className="grid gap-1">
                    <Label htmlFor="permanent">Permanent Room</Label>
                    <p className="text-xs text-muted-foreground">
                      Save room for future access
                    </p>
                  </div>
                  <Switch
                    id="permanent"
                    checked={isPermanent}
                    onCheckedChange={setIsPermanent}
                    data-testid="switch-permanent"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={handleCreateRoom}
                  disabled={isCreating}
                  className="w-full"
                  data-testid="button-confirm-create"
                >
                  {isCreating ? "Creating..." : "Create Room"}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Room Created!</DialogTitle>
                <DialogDescription>
                  Share this code with others to invite them
                </DialogDescription>
              </DialogHeader>
              <div className="py-6">
                <div className="flex items-center justify-center gap-2">
                  <div className="text-4xl font-mono font-bold tracking-widest neon-text-cyan px-6 py-4 rounded-md border neon-border-cyan bg-muted/50" data-testid="text-room-code">
                    {createdCode}
                  </div>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handleCopyCode}
                    data-testid="button-copy-code"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              <DialogFooter>
                <Button
                  onClick={handleEnterRoom}
                  className="w-full neon-glow-cyan"
                  data-testid="button-enter-room"
                >
                  Enter Room
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={showJoinDialog} onOpenChange={setShowJoinDialog}>
        <DialogContent className="glass-panel sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Join a Room</DialogTitle>
            <DialogDescription>
              Enter the room code shared with you
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="joinUsername">Your Name</Label>
              <Input
                id="joinUsername"
                placeholder="Enter your name"
                value={joinUsername}
                onChange={(e) => setJoinUsername(e.target.value)}
                data-testid="input-join-username"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="joinCode">Room Code</Label>
              <Input
                id="joinCode"
                placeholder="ABC123"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="text-center text-2xl font-mono tracking-widest"
                data-testid="input-room-code"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={handleJoinRoom}
              disabled={isJoining}
              className="w-full"
              data-testid="button-confirm-join"
            >
              {isJoining ? "Joining..." : "Join Room"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
