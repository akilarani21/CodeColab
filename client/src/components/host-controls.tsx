import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Lock, 
  Unlock, 
  Power, 
  Settings, 
  Users, 
  Copy, 
  Check,
  Download,
  Shield,
  Sliders
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Room } from "@shared/schema";

interface HostControlsProps {
  room: Room;
  onToggleLock: () => void;
  onEndRoom: () => void;
  onExport: (options: ExportOptions) => void;
  onUpdateSettings: (settings: RoomSettings) => void;
}

interface ExportOptions {
  code: boolean;
  chat: boolean;
  aiHistory: boolean;
  complexity: boolean;
}

interface RoomSettings {
  allowEditing: boolean;
  allowChat: boolean;
  allowAudioCall: boolean;
  autoSave: boolean;
}

export default function HostControls({
  room,
  onToggleLock,
  onEndRoom,
  onExport,
  onUpdateSettings,
}: HostControlsProps) {
  const [showEndDialog, setShowEndDialog] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [copied, setCopied] = useState(false);

  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    code: true,
    chat: true,
    aiHistory: true,
    complexity: true,
  });

  const [settings, setSettings] = useState<RoomSettings>({
    allowEditing: true,
    allowChat: true,
    allowAudioCall: true,
    autoSave: true,
  });

  const handleCopyCode = () => {
    navigator.clipboard.writeText(room.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    onExport(exportOptions);
    setShowExportDialog(false);
  };

  const handleSaveSettings = () => {
    onUpdateSettings(settings);
    setShowSettingsDialog(false);
  };

  return (
    <>
      <Card className="glass-panel">
        <CardHeader className="p-3 pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Shield className="w-4 h-4 text-neon-cyan" />
            Host Controls
          </CardTitle>
        </CardHeader>
        <CardContent className="p-3 pt-0 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Room Code:</span>
              <Badge 
                variant="outline" 
                className="font-mono text-sm neon-border-cyan cursor-pointer"
                onClick={handleCopyCode}
                data-testid="badge-room-code"
              >
                {room.code}
                {copied ? (
                  <Check className="w-3 h-3 ml-1" />
                ) : (
                  <Copy className="w-3 h-3 ml-1" />
                )}
              </Badge>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-2">
            <Button
              variant={room.isLocked ? "destructive" : "outline"}
              size="sm"
              onClick={onToggleLock}
              className="justify-start gap-2"
              data-testid="button-toggle-lock"
            >
              {room.isLocked ? (
                <>
                  <Lock className="w-3 h-3" />
                  Locked
                </>
              ) : (
                <>
                  <Unlock className="w-3 h-3" />
                  Unlocked
                </>
              )}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSettingsDialog(true)}
              className="justify-start gap-2"
              data-testid="button-room-settings"
            >
              <Sliders className="w-3 h-3" />
              Settings
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowExportDialog(true)}
              className="justify-start gap-2"
              data-testid="button-export"
            >
              <Download className="w-3 h-3" />
              Export
            </Button>

            <Button
              variant="destructive"
              size="sm"
              onClick={() => setShowEndDialog(true)}
              className="justify-start gap-2"
              data-testid="button-end-room"
            >
              <Power className="w-3 h-3" />
              End Room
            </Button>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              <Users className="w-3 h-3 inline mr-1" />
              {room.participants.length} participants
            </span>
            {room.isPermanent && (
              <Badge variant="secondary" className="text-xs">
                Permanent
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={showEndDialog} onOpenChange={setShowEndDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>End Room Session</DialogTitle>
            <DialogDescription>
              This will end the session for all participants. Are you sure?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEndDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                onEndRoom();
                setShowEndDialog(false);
              }}
              data-testid="button-confirm-end"
            >
              End Room
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Export Project</DialogTitle>
            <DialogDescription>
              Choose what to include in your export
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="export-code">Code File</Label>
              <Switch
                id="export-code"
                checked={exportOptions.code}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, code: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="export-chat">Chat Logs</Label>
              <Switch
                id="export-chat"
                checked={exportOptions.chat}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, chat: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="export-ai">AI History</Label>
              <Switch
                id="export-ai"
                checked={exportOptions.aiHistory}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, aiHistory: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="export-complexity">Complexity Reports</Label>
              <Switch
                id="export-complexity"
                checked={exportOptions.complexity}
                onCheckedChange={(checked) => 
                  setExportOptions(prev => ({ ...prev, complexity: checked }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExportDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleExport} data-testid="button-confirm-export">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Room Settings</DialogTitle>
            <DialogDescription>
              Configure room permissions and features
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="allow-editing">Allow Editing</Label>
                <p className="text-xs text-muted-foreground">
                  Let participants edit code
                </p>
              </div>
              <Switch
                id="allow-editing"
                checked={settings.allowEditing}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, allowEditing: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="allow-chat">Allow Chat</Label>
                <p className="text-xs text-muted-foreground">
                  Enable chat panel
                </p>
              </div>
              <Switch
                id="allow-chat"
                checked={settings.allowChat}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, allowChat: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="allow-audio">Allow Audio Call</Label>
                <p className="text-xs text-muted-foreground">
                  Enable voice communication
                </p>
              </div>
              <Switch
                id="allow-audio"
                checked={settings.allowAudioCall}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, allowAudioCall: checked }))
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="auto-save">Auto-Save</Label>
                <p className="text-xs text-muted-foreground">
                  Automatically save changes
                </p>
              </div>
              <Switch
                id="auto-save"
                checked={settings.autoSave}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({ ...prev, autoSave: checked }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSettingsDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveSettings} data-testid="button-save-settings">
              Save Settings
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
