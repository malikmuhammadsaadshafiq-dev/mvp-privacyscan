"use client";

import { useState, useRef } from "react";
import { Upload, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onFileSelect: (content: string, filename: string) => void;
  accept?: string;
}

export function FileUpload({ onFileSelect, accept = ".json,.csv,.txt" }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      alert("File too large. Max 5MB.");
      return;
    }
    
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      onFileSelect(text, file.name);
    };
    reader.readAsText(file);
  };

  return (
    <div
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
      className={cn(
        "interactive relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-colors",
        dragActive
          ? "border-accent bg-accent/10"
          : "border-border-default bg-bg-raised hover:border-border-strong"
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        className="hidden"
      />
      
      {fileName ? (
        <div className="flex items-center gap-2 text-text-primary">
          <FileText className="h-5 w-5 text-accent" />
          <span className="text-sm font-medium">{fileName}</span>
        </div>
      ) : (
        <>
          <Upload className="mb-2 h-8 w-8 text-text-secondary" />
          <p className="text-sm text-text-primary">
            Drop files here or{" "}
            <button
              onClick={() => inputRef.current?.click()}
              className="text-accent hover:underline"
            >
              browse
            </button>
          </p>
          <p className="mt-1 text-xs text-text-tertiary">
            Supports JSON, CSV, TXT (max 5MB)
          </p>
        </>
      )}
    </div>
  );
}