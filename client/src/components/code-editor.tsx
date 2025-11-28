import { useRef, useEffect, useCallback, memo } from "react";
import Editor, { OnMount, OnChange } from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import type { Participant } from "@shared/schema";

interface RemoteCursor {
  participantId: string;
  username: string;
  color: string;
  position: { lineNumber: number; column: number };
  selection?: {
    startLineNumber: number;
    startColumn: number;
    endLineNumber: number;
    endColumn: number;
  };
}

interface CodeEditorProps {
  value: string;
  language: string;
  onChange: (value: string) => void;
  onCursorChange?: (position: { lineNumber: number; column: number }) => void;
  onSelectionChange?: (selection: {
    startLineNumber: number;
    startColumn: number;
    endLineNumber: number;
    endColumn: number;
  }) => void;
  remoteCursors?: RemoteCursor[];
  readOnly?: boolean;
  currentUserId?: string;
}

const CodeEditor = memo(function CodeEditor({
  value,
  language,
  onChange,
  onCursorChange,
  onSelectionChange,
  remoteCursors = [],
  readOnly = false,
  currentUserId,
}: CodeEditorProps) {
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const decorationsRef = useRef<string[]>([]);
  const monacoRef = useRef<typeof import("monaco-editor") | null>(null);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    monaco.editor.defineTheme("codecollab-dark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "6A737D" },
        { token: "keyword", foreground: "00D4FF" },
        { token: "string", foreground: "A855F7" },
        { token: "number", foreground: "22C55E" },
        { token: "type", foreground: "F97316" },
      ],
      colors: {
        "editor.background": "#0D1117",
        "editor.foreground": "#E6EDF3",
        "editor.lineHighlightBackground": "#161B22",
        "editor.selectionBackground": "#264F78",
        "editorCursor.foreground": "#00D4FF",
        "editor.selectionHighlightBackground": "#264F7866",
        "editorLineNumber.foreground": "#484F58",
        "editorLineNumber.activeForeground": "#E6EDF3",
        "editorIndentGuide.background1": "#21262D",
        "editorIndentGuide.activeBackground1": "#30363D",
        "editorWidget.background": "#161B22",
        "editorWidget.border": "#30363D",
        "editorSuggestWidget.background": "#161B22",
        "editorSuggestWidget.border": "#30363D",
        "editorSuggestWidget.selectedBackground": "#264F78",
      },
    });

    monaco.editor.setTheme("codecollab-dark");

    editor.onDidChangeCursorPosition((e) => {
      if (onCursorChange) {
        onCursorChange({
          lineNumber: e.position.lineNumber,
          column: e.position.column,
        });
      }
    });

    editor.onDidChangeCursorSelection((e) => {
      if (onSelectionChange) {
        onSelectionChange({
          startLineNumber: e.selection.startLineNumber,
          startColumn: e.selection.startColumn,
          endLineNumber: e.selection.endLineNumber,
          endColumn: e.selection.endColumn,
        });
      }
    });
  };

  const handleChange: OnChange = (value) => {
    if (value !== undefined) {
      onChange(value);
    }
  };

  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;

    const editor = editorRef.current;
    const monaco = monacoRef.current;

    const newDecorations: editor.IModelDeltaDecoration[] = [];

    remoteCursors.forEach((cursor) => {
      if (cursor.participantId === currentUserId) return;

      newDecorations.push({
        range: new monaco.Range(
          cursor.position.lineNumber,
          cursor.position.column,
          cursor.position.lineNumber,
          cursor.position.column
        ),
        options: {
          className: "remote-cursor",
          beforeContentClassName: "remote-cursor-line",
          hoverMessage: { value: cursor.username },
          stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
        },
      });

      newDecorations.push({
        range: new monaco.Range(
          cursor.position.lineNumber,
          1,
          cursor.position.lineNumber,
          1
        ),
        options: {
          isWholeLine: false,
          glyphMarginClassName: "remote-cursor-glyph",
          glyphMarginHoverMessage: { value: cursor.username },
        },
      });

      if (cursor.selection) {
        newDecorations.push({
          range: new monaco.Range(
            cursor.selection.startLineNumber,
            cursor.selection.startColumn,
            cursor.selection.endLineNumber,
            cursor.selection.endColumn
          ),
          options: {
            className: "remote-selection",
            inlineClassName: `remote-selection-${cursor.participantId}`,
          },
        });
      }
    });

    decorationsRef.current = editor.deltaDecorations(
      decorationsRef.current,
      newDecorations
    );

    const styleId = "remote-cursor-styles";
    let styleEl = document.getElementById(styleId);
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    const styles = remoteCursors
      .filter((c) => c.participantId !== currentUserId)
      .map(
        (cursor) => `
        .remote-cursor-${cursor.participantId} {
          border-left: 2px solid ${cursor.color};
        }
        .remote-selection-${cursor.participantId} {
          background-color: ${cursor.color}33;
        }
      `
      )
      .join("\n");

    styleEl.textContent = `
      .remote-cursor {
        border-left: 2px solid currentColor;
        animation: cursor-blink 1s step-end infinite;
      }
      .remote-cursor-line::before {
        content: "";
        position: absolute;
        top: 0;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: currentColor;
      }
      ${styles}
    `;
  }, [remoteCursors, currentUserId]);

  const getMonacoLanguage = (lang: string): string => {
    const mapping: Record<string, string> = {
      python: "python",
      javascript: "javascript",
      typescript: "typescript",
      java: "java",
      cpp: "cpp",
      c: "c",
      go: "go",
      rust: "rust",
      php: "php",
      sql: "sql",
      dart: "dart",
      shell: "shell",
    };
    return mapping[lang] || "plaintext";
  };

  return (
    <div className="h-full w-full rounded-md overflow-hidden border border-border">
      <Editor
        height="100%"
        language={getMonacoLanguage(language)}
        value={value}
        onChange={handleChange}
        onMount={handleEditorMount}
        theme="codecollab-dark"
        options={{
          readOnly,
          minimap: { enabled: true },
          fontSize: 14,
          fontFamily: "JetBrains Mono, monospace",
          lineNumbers: "on",
          renderLineHighlight: "all",
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: "on",
          cursorBlinking: "smooth",
          cursorSmoothCaretAnimation: "on",
          smoothScrolling: true,
          padding: { top: 16, bottom: 16 },
          suggest: {
            showMethods: true,
            showFunctions: true,
            showConstructors: true,
            showFields: true,
            showVariables: true,
            showClasses: true,
            showStructs: true,
            showInterfaces: true,
            showModules: true,
            showProperties: true,
            showEvents: true,
            showOperators: true,
            showUnits: true,
            showValues: true,
            showConstants: true,
            showEnums: true,
            showEnumMembers: true,
            showKeywords: true,
            showWords: true,
            showColors: true,
            showFiles: true,
            showReferences: true,
            showFolders: true,
            showTypeParameters: true,
            showSnippets: true,
          },
        }}
        loading={
          <div className="h-full w-full flex items-center justify-center bg-background">
            <div className="flex items-center gap-2 text-muted-foreground">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span>Loading editor...</span>
            </div>
          </div>
        }
      />
    </div>
  );
});

export default CodeEditor;
