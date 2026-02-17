"use client";

import { X, CheckCircle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToastProps {
  message: string;
  type?: "success" | "error";
  onClose: () => void;
}

export function Toast({ message, type = "success", onClose }: ToastProps) {
  return (
    <div className="toast-enter fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-lg border border-border-default bg-bg-raised px-4 py-3 shadow-lg">
      {type === "success" ? (
        <CheckCircle className="h-5 w-5 text-success" />
      ) : (
        <AlertCircle className="h-5 w-5 text-error" />
      )}
      <span className="text-sm text-text-primary">{message}</span>
      <button
        onClick={onClose}
        className="interactive ml-2 rounded p-1 hover:bg-bg-hover"
      >
        <X className="h-4 w-4 text-text-secondary" />
      </button>
    </div>
  );
}