import React, { useState } from 'react';
import { Check, Copy, FileCode2, FileText } from 'lucide-react';
import { ANDROID_FILES } from '../data/androidCodeFiles';
import { AndroidFileSpec } from '../types/sambandh';

interface CodeExplorerProps {
  selectedFileId: string;
  onSelectFile: (id: string) => void;
}

const CATEGORIES: AndroidFileSpec['category'][] = ['Kotlin', 'XML Layouts', 'Values & Config'];

export const CodeExplorer: React.FC<CodeExplorerProps> = ({ selectedFileId, onSelectFile }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const selectedFile =
    ANDROID_FILES.find((f) => f.id === selectedFileId) ?? ANDROID_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopiedId(selectedFile.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked in restricted context; ignore gracefully
    }
  };

  return (
    <div className="flex h-full min-h-[680px] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white">
      {/* Top File Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-3.5">
        <div className="min-w-0">
          <p className="font-mono text-xs text-zinc-500 truncate">{selectedFile.path}</p>
          <p className="mt-0.5 text-sm font-medium text-zinc-900">{selectedFile.summary}</p>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4638]"
        >
          {copiedId === selectedFile.id ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#1E4638]" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-zinc-600" aria-hidden="true" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>

      {/* Split Sidebar + Code Viewer */}
      <div className="grid flex-1 grid-cols-1 md:grid-cols-[240px_1fr]">
        {/* Project File Tree */}
        <aside
          aria-label="Android Studio project files"
          className="border-b border-zinc-200 bg-zinc-50/70 p-3 md:border-r md:border-b-0"
        >
          <div className="space-y-4">
            {CATEGORIES.map((category) => {
              const files = ANDROID_FILES.filter((f) => f.category === category);
              return (
                <div key={category}>
                  <p className="px-2 pb-1.5 text-xs font-semibold text-zinc-500">{category}</p>
                  <div className="space-y-0.5">
                    {files.map((file) => {
                      const active = file.id === selectedFile.id;
                      return (
                        <button
                          key={file.id}
                          type="button"
                          onClick={() => onSelectFile(file.id)}
                          className={`flex min-h-[38px] w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                            active
                              ? 'bg-[#1E4638] text-white'
                              : 'text-zinc-700 hover:bg-zinc-200/70 hover:text-zinc-900'
                          }`}
                        >
                          {file.language === 'kotlin' ? (
                            <FileCode2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span className="truncate font-mono">{file.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Source Code Pre Block */}
        <div className="max-h-[640px] overflow-auto bg-[#181B1A] p-5 text-zinc-100">
          <pre className="font-mono text-xs leading-relaxed">
            <code>{selectedFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
