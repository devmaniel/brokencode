import React, { useState, useEffect, useRef } from 'react';
import { Code, Copy, Download, Maximize2, Minimize2, ExternalLink } from 'lucide-react';

interface RichTextCodeEditorProps {
  code: string;
  language: string;
  onChange?: (code: string) => void;
  readOnly?: boolean;
  maxHeight?: string;
  showLineNumbers?: boolean;
  placeholder?: string;
  title?: string;
  onCopy?: () => void;
  onDownload?: () => void;
  onFullscreen?: () => void;
  showFullscreenButton?: boolean;
  showCopyButton?: boolean;
  showDownloadButton?: boolean;
  showLanguageBadge?: boolean;
  cursed?: boolean;
  lineCount?: number;
  className?: string;
}

const RichTextCodeEditor: React.FC<RichTextCodeEditorProps> = ({
  code,
  language,
  onChange,
  readOnly = false,
  maxHeight = '300px',
  showLineNumbers = true,
  placeholder = "// Paste your code here...",
  title,
  onCopy,
  onDownload,
  onFullscreen,
  showFullscreenButton = true,
  showCopyButton = true,
  showDownloadButton = true,
  showLanguageBadge = true,
  cursed = false,
  lineCount,
  className = ""
}) => {
  const [editorFocused, setEditorFocused] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const preRef = useRef<HTMLPreElement>(null);

  // Initialize editor content
  useEffect(() => {
    if (editorRef.current && !readOnly) {
      editorRef.current.textContent = code;
    }
  }, [code, readOnly]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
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
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `code.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    if (onDownload) {
      onDownload();
    }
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

  const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
    if (onChange && e.currentTarget) {
      onChange(e.currentTarget.textContent || '');
    }
  };

  const highlightCode = (code: string, language: string) => {
    // Enhanced syntax highlighting for GitHub theme
    let highlighted = code;
    
    // Keywords
    highlighted = highlighted.replace(
      /\b(function|const|let|var|if|else|while|for|return|break|continue|true|false|null|undefined|class|extends|import|export|from|async|await|try|catch|finally|throw|new|this|super|static|public|private|protected|interface|type|enum)\b/g,
      '<span class="hljs-keyword">$1</span>'
    );
    
    // Strings
    highlighted = highlighted.replace(
      /"([^"\\]*(\\.[^"\\]*)*)"/g,
      '<span class="hljs-string">"$1"</span>'
    );
    highlighted = highlighted.replace(
      /'([^'\\]*(\\.[^'\\]*)*)'/g,
      '<span class="hljs-string">\'$1\'</span>'
    );
    highlighted = highlighted.replace(
      /`([^`\\]*(\\.[^`\\]*)*)`/g,
      '<span class="hljs-string">`$1`</span>'
    );
    
    // Numbers
    highlighted = highlighted.replace(
      /\b(\d+\.?\d*)\b/g,
      '<span class="hljs-number">$1</span>'
    );
    
    // Comments
    highlighted = highlighted.replace(
      /\/\/.*$/gm,
      '<span class="hljs-comment">$&</span>'
    );
    highlighted = highlighted.replace(
      /\/\*[\s\S]*?\*\//g,
      '<span class="hljs-comment">$&</span>'
    );
    
    // Built-in objects and functions
    highlighted = highlighted.replace(
      /\b(console|Math|Date|Array|Object|String|Number|Boolean|RegExp|Error|Promise|setTimeout|setInterval|JSON|window|document|process)\b/g,
      '<span class="hljs-built_in">$1</span>'
    );
    
    // Function names
    highlighted = highlighted.replace(
      /\b([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/g,
      '<span class="hljs-function">$1</span>('
    );
    
    // Properties and methods
    highlighted = highlighted.replace(
      /\.([a-zA-Z_$][a-zA-Z0-9_$]*)/g,
      '.<span class="hljs-attr">$1</span>'
    );
    
    return highlighted;
  };

  const addLineNumbers = (code: string) => {
    const lines = code.split('\n');
    return lines.map((line, index) => (
      <div key={index} className="flex">
        {showLineNumbers && (
          <span className="line-numbers pr-4 select-none text-fg-muted">
            {(index + 1).toString().padStart(3, ' ')}
          </span>
        )}
        <span 
          className="flex-1"
          dangerouslySetInnerHTML={{ 
            __html: highlightCode(line, language) 
          }}
        />
      </div>
    ));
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
            {showLanguageBadge && (
              <div className="flex items-center space-x-2">
                <Code className="w-4 h-4 text-success" />
                <span className="text-xs text-fg-muted font-mono">{language}</span>
                {cursed && (
                  <span className="text-xs bg-danger px-2 py-1 rounded-full text-white font-bold">CURSED</span>
                )}
              </div>
            )}
            {title && (
              <>
                <span className="text-xs text-fg-muted">•</span>
                <span className="text-xs text-fg-muted truncate max-w-[200px]">{title}</span>
              </>
            )}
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
              <ExternalLink className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      
      <div 
        className={`relative border-2 rounded-b-lg transition-colors ${
          editorFocused ? 'border-success/50' : 'border-default'
        }`}
      >
        {readOnly ? (
          <div 
            className="code-content p-4 bg-canvas-inset"
            style={{ maxHeight: isExpanded ? 'none' : maxHeight, overflowY: 'auto' }}
          >
            <pre 
              ref={preRef}
              className="text-sm font-mono leading-relaxed text-fg-default"
            >
              <code>
                {addLineNumbers(code || '')}
              </code>
            </pre>
          </div>
        ) : (
          <div
            ref={editorRef}
            contentEditable={!readOnly}
            onInput={handleInput}
            onFocus={() => setEditorFocused(true)}
            onBlur={() => setEditorFocused(false)}
            className="w-full bg-canvas-inset border-none px-4 py-3 text-success font-mono text-sm focus:outline-none"
            style={{ 
              maxHeight: isExpanded ? 'none' : maxHeight,
              minHeight: '100px',
              whiteSpace: 'pre',
              overflowX: 'auto',
              overflowY: 'auto'
            }}
            placeholder={placeholder}
            suppressContentEditableWarning={true}
          >
            {code}
          </div>
        )}
      </div>
      
      <div className="flex items-center justify-between text-xs text-fg-muted mt-1 px-1">
        <span>GitHub-themed code editor</span>
        <span>{code.length} characters</span>
      </div>
    </div>
  );
};

export default RichTextCodeEditor;