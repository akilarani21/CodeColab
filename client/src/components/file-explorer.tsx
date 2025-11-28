import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  File, 
  Folder, 
  FolderOpen, 
  ChevronRight, 
  ChevronDown,
  Plus,
  MoreVertical,
  FileCode,
  Trash2,
  Edit2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { SUPPORTED_LANGUAGES } from "@shared/schema";

interface FileItem {
  id: string;
  name: string;
  type: "file" | "folder";
  children?: FileItem[];
  language?: string;
}

interface FileExplorerProps {
  files: FileItem[];
  activeFileId: string | null;
  onFileSelect: (fileId: string) => void;
  onCreateFile?: (parentId: string | null, name: string) => void;
  onCreateFolder?: (parentId: string | null, name: string) => void;
  onDeleteFile?: (fileId: string) => void;
  onRenameFile?: (fileId: string, newName: string) => void;
}

export default function FileExplorer({
  files,
  activeFileId,
  onFileSelect,
  onCreateFile,
  onCreateFolder,
  onDeleteFile,
  onRenameFile,
}: FileExplorerProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(["root"]));
  const [isCreating, setIsCreating] = useState<{ type: "file" | "folder"; parentId: string | null } | null>(null);
  const [newItemName, setNewItemName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const toggleFolder = (folderId: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  };

  const getFileIcon = (item: FileItem) => {
    if (item.type === "folder") {
      return expandedFolders.has(item.id) ? (
        <FolderOpen className="w-4 h-4 text-neon-cyan" />
      ) : (
        <Folder className="w-4 h-4 text-neon-cyan" />
      );
    }

    const ext = item.name.split(".").pop()?.toLowerCase();
    const lang = SUPPORTED_LANGUAGES.find(l => l.extension.slice(1) === ext);
    
    if (lang) {
      return <FileCode className="w-4 h-4 text-neon-purple" />;
    }
    
    return <File className="w-4 h-4 text-muted-foreground" />;
  };

  const handleCreate = () => {
    if (!newItemName.trim() || !isCreating) return;
    
    if (isCreating.type === "file" && onCreateFile) {
      onCreateFile(isCreating.parentId, newItemName);
    } else if (isCreating.type === "folder" && onCreateFolder) {
      onCreateFolder(isCreating.parentId, newItemName);
    }
    
    setIsCreating(null);
    setNewItemName("");
  };

  const handleRename = (id: string) => {
    if (!editingName.trim() || !onRenameFile) return;
    onRenameFile(id, editingName);
    setEditingId(null);
    setEditingName("");
  };

  const renderItem = (item: FileItem, depth: number = 0) => {
    const isExpanded = expandedFolders.has(item.id);
    const isActive = item.id === activeFileId;
    const isEditing = editingId === item.id;

    return (
      <div key={item.id}>
        <div
          className={`flex items-center gap-1 py-1 px-2 rounded-md cursor-pointer group ${
            isActive ? "bg-primary/20 text-primary" : "hover:bg-muted/50"
          }`}
          style={{ paddingLeft: `${depth * 12 + 8}px` }}
          onClick={() => {
            if (item.type === "folder") {
              toggleFolder(item.id);
            } else {
              onFileSelect(item.id);
            }
          }}
        >
          {item.type === "folder" && (
            <span className="w-4 h-4 flex items-center justify-center">
              {isExpanded ? (
                <ChevronDown className="w-3 h-3" />
              ) : (
                <ChevronRight className="w-3 h-3" />
              )}
            </span>
          )}
          
          {getFileIcon(item)}
          
          {isEditing ? (
            <Input
              value={editingName}
              onChange={(e) => setEditingName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleRename(item.id);
                if (e.key === "Escape") setEditingId(null);
              }}
              onBlur={() => handleRename(item.id)}
              className="h-5 text-xs py-0 px-1"
              autoFocus
            />
          ) : (
            <span className="text-sm truncate flex-1">{item.name}</span>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="icon"
                variant="ghost"
                className="h-5 w-5 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreVertical className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {item.type === "folder" && (
                <>
                  <DropdownMenuItem 
                    onClick={() => {
                      setIsCreating({ type: "file", parentId: item.id });
                      setExpandedFolders(prev => new Set([...prev, item.id]));
                    }}
                  >
                    <File className="w-3 h-3 mr-2" />
                    New File
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => {
                      setIsCreating({ type: "folder", parentId: item.id });
                      setExpandedFolders(prev => new Set([...prev, item.id]));
                    }}
                  >
                    <Folder className="w-3 h-3 mr-2" />
                    New Folder
                  </DropdownMenuItem>
                </>
              )}
              {onRenameFile && (
                <DropdownMenuItem 
                  onClick={() => {
                    setEditingId(item.id);
                    setEditingName(item.name);
                  }}
                >
                  <Edit2 className="w-3 h-3 mr-2" />
                  Rename
                </DropdownMenuItem>
              )}
              {onDeleteFile && (
                <DropdownMenuItem 
                  onClick={() => onDeleteFile(item.id)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="w-3 h-3 mr-2" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {item.type === "folder" && isExpanded && (
          <AnimatePresence initial={false}>
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {isCreating?.parentId === item.id && (
                <div 
                  className="flex items-center gap-1 py-1 px-2"
                  style={{ paddingLeft: `${(depth + 1) * 12 + 8}px` }}
                >
                  {isCreating.type === "folder" ? (
                    <Folder className="w-4 h-4 text-neon-cyan" />
                  ) : (
                    <File className="w-4 h-4 text-muted-foreground" />
                  )}
                  <Input
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreate();
                      if (e.key === "Escape") setIsCreating(null);
                    }}
                    onBlur={() => {
                      if (newItemName.trim()) handleCreate();
                      else setIsCreating(null);
                    }}
                    placeholder={isCreating.type === "folder" ? "folder name" : "file.ext"}
                    className="h-5 text-xs py-0 px-1 flex-1"
                    autoFocus
                  />
                </div>
              )}
              {item.children?.map(child => renderItem(child, depth + 1))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-card rounded-md border border-border">
      <div className="p-2 border-b border-border flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Files
        </span>
        <div className="flex gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6"
            onClick={() => setIsCreating({ type: "file", parentId: null })}
            data-testid="button-new-file"
          >
            <Plus className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 custom-scrollbar">
        <div className="py-1">
          {isCreating?.parentId === null && (
            <div className="flex items-center gap-1 py-1 px-2">
              {isCreating.type === "folder" ? (
                <Folder className="w-4 h-4 text-neon-cyan" />
              ) : (
                <File className="w-4 h-4 text-muted-foreground" />
              )}
              <Input
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreate();
                  if (e.key === "Escape") setIsCreating(null);
                }}
                onBlur={() => {
                  if (newItemName.trim()) handleCreate();
                  else setIsCreating(null);
                }}
                placeholder={isCreating.type === "folder" ? "folder name" : "file.ext"}
                className="h-5 text-xs py-0 px-1 flex-1"
                autoFocus
              />
            </div>
          )}
          {files.map(file => renderItem(file))}
        </div>
      </ScrollArea>
    </div>
  );
}
