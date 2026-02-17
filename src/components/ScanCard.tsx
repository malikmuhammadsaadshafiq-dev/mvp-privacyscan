"use client";

import { Shield, ShieldAlert, ShieldCheck, Trash2, FileText, ExternalLink } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";

interface Scan {
  id: string;
  url: string;
  date: string;
  status: "completed" | "scanning" | "failed";
  trackers: string[];
  cookies: number;
  localStorageItems: number;
  thirdPartyScripts: number;
  riskScore: "low" | "medium" | "high";
  privacyPolicy?: string;
}

interface ScanCardProps {
  scan: Scan;
  onDelete: (id: string) => void;
  onGeneratePolicy: (scan: Scan) => void;
  isGenerating?: boolean;
}

export function ScanCard({ scan, onDelete, onGeneratePolicy, isGenerating }: ScanCardProps) {
  const riskColors = {
    low: "text-success border-success/30 bg-success/10",
    medium: "text-warning border-warning/30 bg-warning/10",
    high: "text-error border-error/30 bg-error/10",
  };

  const RiskIcon = {
    low: ShieldCheck,
    medium: Shield,
    high: ShieldAlert,
  }[scan.riskScore];

  return (
    <div className="interactive group relative flex flex-col rounded-bento border border-border-default bg-bg-raised p-5 hover:border-border-strong">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={cn("flex h-10 w-10 items-center justify-center rounded-full border", riskColors[scan.riskScore])}>
            <RiskIcon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="max-w-[200px] truncate text-sm font-medium text-text-primary">
              {scan.url.replace(/^https?:\/\//, "")}
            </h3>
            <p className="text-xs text-text-tertiary">{formatDate(scan.date)}</p>
          </div>
        </div>
        <button
          onClick={() => onDelete(scan.id)}
          className="interactive rounded p-2 text-text-tertiary opacity-0 hover:bg-bg-hover hover:text-error group-hover:opacity-100"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-bg-base p-3">
          <p className="text-xs text-text-tertiary">Trackers</p>
          <p className="text-lg font-semibold text-text-primary">{scan.trackers.length}</p>
        </div>
        <div className="rounded-lg bg-bg-base p-3">
          <p className="text-xs text-text-tertiary">Cookies</p>
          <p className="text-lg font-semibold text-text-primary">{scan.cookies}</p>
        </div>
        <div className="rounded-lg bg-bg-base p-3">
          <p className="text-xs text-text-tertiary">Scripts</p>
          <p className="text-lg font-semibold text-text-primary">{scan.thirdPartyScripts}</p>
        </div>
        <div className="rounded-lg bg-bg-base p-3">
          <p className="text-xs text-text-tertiary">Storage</p>
          <p className="text-lg font-semibold text-text-primary">{scan.localStorageItems}</p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {scan.trackers.slice(0, 3).map((tracker) => (
          <span
            key={tracker}
            className="rounded-full bg-bg-overlay px-2 py-1 text-xs text-text-secondary"
          >
            {tracker}
          </span>
        ))}
        {scan.trackers.length > 3 && (
          <span className="rounded-full bg-bg-overlay px-2 py-1 text-xs text-text-tertiary">
            +{scan.trackers.length - 3} more
          </span>
        )}
      </div>

      <div className="mt-auto flex gap-2">
        <button
          onClick={() => onGeneratePolicy(scan)}
          disabled={isGenerating}
          className="interactive flex flex-1 items-center justify-center gap-2 rounded-lg bg-accent py-2 text-sm font-medium text-black hover:bg-accent-hover disabled:opacity-50"
        >
          <FileText className="h-4 w-4" />
          {isGenerating ? "Generating..." : "Generate Policy"}
        </button>
        <a
          href={scan.url}
          target="_blank"
          rel="noopener noreferrer"
          className="interactive flex items-center justify-center rounded-lg border border-border-default px-3 text-text-secondary hover:border-border-strong hover:text-text-primary"
        >
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}