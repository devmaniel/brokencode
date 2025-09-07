import React, { useEffect, useState } from 'react';
import { LexicalComposer } from '@lexical/react/LexicalComposer';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { HistoryPlugin } from '@lexical/react/LexicalHistoryPlugin';
import { OnChangePlugin } from '@lexical/react/LexicalOnChangePlugin';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { EditorState } from 'lexical';
import { Code, Copy, Download, Maximize2, Minimize2 } from 'lucide-react';

interface LexicalEditorProps {
  initialValue?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  language?: string;
  placeholder?: string;
  maxHeight?: string;
  cursed?: boolean;
  onCopy?: () => void;
  onFullscreen?: () => void;
  showCopyButton?: boolean;
  showDownloadButton?: boolean;
  showFullscreenButton?: boolean;
  className?: string;
}

// Theme for the editor
const theme = {
  paragraph: 'mb-1',
  text: {
    bold: 'font-bold',
    italic: 'italic',
    underline: 'underline',
    code: 'font-mono bg-canvas-subtle px-1 py-0.5 rounded',
  },
  code: 'font-mono text-success',
};

// Custom plugin to set initial content
function InitialValuePlugin({ initialValue }: { initialValue?: string }) {
  const [editor] = useLexicalComposerContext();
  
  useEffect(() => {
    if (initialValue) {
      editor.update(() => {
        const root = $getRoot();
        const paragraph = $createParagraphNode();
        const text = $createTextNode(initialValue);
        paragraph.append(text);
        root.append(paragraph);
      });
    }
  }, [editor, initialValue]);
  
  return null;
}

// Import these from lexical
import { $getRoot, $createParagraphNode, $createTextNode } from 'lexical';

const LexicalEditor: React.FC<LexicalEditorProps> = ({
  initialValue = '',
  onChange,
  readOnly = false,
  language = 'JavaScript',
  placeholder = '// Enter your code here...',
  maxHeight = '300px',
  cursed = false,
  onCopy,
  onFullscreen,
  showCopyButton = true,
  showDownloadButton = true,
  showFullscreenButton = true,
  className = ''
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  
  const handleCopy = () => {
    navigator.clipboard.writeText(initialValue);
    setIsCopied(true);
    
    if (onCopy) {
      onCopy();
    }
    
    setTimeout(() => {
      setIsCopied(false);
    }, 2000);
  };

  const handleDownload = () => {
    const extension = getFileExtension(language);
    const blob = new Blob([initialValue], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  const handleFullscreen = () => {
    if (onFullscreen) {
      onFullscreen();
    }
  };

  const getFileExtension = (lang: string) => {
    const extensions: { [key: string]: string } = {
      'JavaScript': 'js',
      'TypeScript': 'ts',
      'Python': 'py',
      'Java': 'java',
      'C++': 'cpp',
      'C#': 'cs',
      'PHP': 'php',
      'Ruby': 'rb',
      'Go': 'go',
      'Rust': 'rs',
      'CSS': 'css',
      'HTML': 'html',
      'SQL': 'sql',
    };
    return extensions[lang] || 'txt';
  };

  const handleEditorChange = (editorState: EditorState) => {
    editorState.read(() => {
      const root = $getRoot();
      const text = root.getTextContent();
      if (onChange) {
        onChange(text);
      }
    });
  };

  // Initial editor configuration
  const initialConfig = {
    namespace: 'CodeEditor',
    theme,
    onError: (error: Error) => console.error(error),
    editable: !readOnly,
  };

  return (
    <div className={`code-editor-container ${className}`}>
      <div className="code-editor-header bg-canvas-subtle border-b border-default p-2 flex items-center justify-between rounded-t-lg">
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1">
            <div className="w-3 h-3 rounded-full bg-danger"></div>
            <div className="w-3 h-3 rounded-full bg-warning"></div>
            <div className="w-3 h-3 rounded-full bg-success"></div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-2">
              <Code className="w-4 h-4 text-success" />
              <span className="text-xs text-fg-muted font-mono">{language}</span>
              {cursed && (
                <span className="text-xs bg-danger px-2 py-1 rounded-full text-white font-bold">CURSED</span>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center space-x-1">
          {showCopyButton && (
            <button
              onClick={handleCopy}
              className="p-1 text-fg-muted hover:text-accent transition-colors rounded"
              title={isCopied ? "Copied!" : "Copy code"}
            >
              <Copy className="w-4 h-4" />
              {isCopied && <span className="sr-only">Copied!</span>}
            </button>
          )}
          
          {showDownloadButton && (
            <button
              onClick={handleDownload}
              className="p-1 text-fg-muted hover:text-accent transition-colors rounded"
              title="Download code"
            >
              <Download className="w-4 h-4" />
            </button>
          )}
          
          {!readOnly && (
            <button
              onClick={handleToggleExpand}
              className="p-1 text-fg-muted hover:text-accent transition-colors rounded"
              title={isExpanded ? "Collapse" : "Expand"}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}
          
          {showFullscreenButton && (
            <button
              onClick={handleFullscreen}
              className="p-1 text-fg-muted hover:text-accent transition-colors rounded"
              title="View fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      
      <div 
        className={`relative border-2 rounded-b-lg transition-colors border-default`}
        style={{ 
          maxHeight: isExpanded ? 'none' : maxHeight,
          overflow: 'auto'
        }}
      >
        <LexicalComposer initialConfig={initialConfig}>
          <div className="editor-container bg-canvas-inset p-4">
            <RichTextPlugin
              contentEditable={
                <ContentEditable 
                  className="editor-input font-mono text-sm text-success outline-none min-h-[100px]"
                  style={{ 
                    whiteSpace: 'pre',
                    overflowWrap: 'normal',
                    overflowX: 'auto'
                  }}
                />
              }
              placeholder={
                <div className="editor-placeholder absolute top-4 left-4 text-fg-muted text-sm pointer-events-none font-mono">
                  {placeholder}
                </div>
              }
            />
            <HistoryPlugin />
            <OnChangePlugin onChange={handleEditorChange} />
            <InitialValuePlugin initialValue={initialValue} />
          </div>
        </LexicalComposer>
      </div>
      
      <div className="flex items-center justify-between text-xs text-fg-muted mt-1 px-1">
        <span>GitHub-themed code editor</span>
        <span>{initialValue.length} characters</span>
      </div>
    </div>
  );
};

export default LexicalEditor;