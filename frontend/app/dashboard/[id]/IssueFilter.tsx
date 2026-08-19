"use client";

import { useState } from "react";

function CopyButton({ text }: Readonly<{ text: string }>) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="absolute top-2 right-2 px-2 py-0.5 text-[11px] font-mono rounded border border-border bg-surface text-muted hover:text-foreground transition-colors"
    >
      {copied ? "✓ 복사됨" : "복사"}
    </button>
  );
}

export interface ReviewIssue {
  id: number;
  file: string;
  severity: "critical" | "warning" | "info";
  title: string;
  description: string;
  suggestion: string;
}

type Filter = "all" | "critical" | "warning" | "info";

const severityStyles: Record<string, string> = {
  critical: "bg-crit-soft text-crit border-crit-border",
  warning: "bg-warn-soft text-warn border-warn-border",
  info: "bg-info-soft text-info border-info-border",
};

const severityLabels: Record<string, string> = {
  critical: "Critical",
  warning: "Warning",
  info: "Info",
};

export default function IssueFilter({ issues }: { issues: ReviewIssue[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const counts = {
    critical: issues.filter((i) => i.severity === "critical").length,
    warning: issues.filter((i) => i.severity === "warning").length,
    info: issues.filter((i) => i.severity === "info").length,
  };

  const filtered =
    filter === "all" ? issues : issues.filter((i) => i.severity === filter);

  const issuesByFile = new Map<string, ReviewIssue[]>();
  for (const issue of filtered) {
    const list = issuesByFile.get(issue.file) ?? [];
    list.push(issue);
    issuesByFile.set(issue.file, list);
  }

  const chips: { key: Filter; label: string; count: number; style: string }[] =
    [
      {
        key: "all",
        label: "전체",
        count: issues.length,
        style: "bg-surface-2 text-foreground border-border",
      },
      {
        key: "critical",
        label: "Critical",
        count: counts.critical,
        style: "bg-crit-soft text-crit border-crit-border",
      },
      {
        key: "warning",
        label: "Warning",
        count: counts.warning,
        style: "bg-warn-soft text-warn border-warn-border",
      },
      {
        key: "info",
        label: "Info",
        count: counts.info,
        style: "bg-info-soft text-info border-info-border",
      },
    ];

  return (
    <>
      {/* 필터 chip */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {chips.map((chip) => (
          <button
            key={chip.key}
            onClick={() => setFilter(chip.key)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-opacity ${chip.style} ${
              filter === chip.key ? "opacity-100 ring-2 ring-offset-1 ring-current" : "opacity-60 hover:opacity-90"
            }`}
          >
            {chip.label}
            <span className="font-mono">{chip.count}</span>
          </button>
        ))}
      </div>

      {/* 이슈 목록 */}
      {filtered.length === 0 ? (
        <p className="text-sm text-muted text-center py-12">
          해당 심각도의 이슈가 없습니다.
        </p>
      ) : (
        Array.from(issuesByFile.entries()).map(([file, fileIssues]) => (
          <div
            key={file}
            className="bg-surface border border-border rounded-2xl shadow mb-5 overflow-hidden"
          >
            <div className="px-5 py-3 bg-surface-2 border-b border-border font-mono text-sm font-semibold">
              {file}
            </div>
            <div className="px-5">
              {fileIssues.map((issue) => (
                <div
                  key={issue.id}
                  className="py-4 border-t border-border first:border-t-0"
                >
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold border ${severityStyles[issue.severity]}`}
                  >
                    {severityLabels[issue.severity]}
                  </span>
                  <div className="text-[14.5px] font-semibold mt-2 mb-1">
                    {issue.title}
                  </div>
                  <div className="text-[13.5px] text-muted mb-2">
                    {issue.description}
                  </div>
                  <div className="relative font-mono text-xs bg-surface-2 border border-border rounded-lg p-3 whitespace-pre-wrap">
                    <CopyButton text={issue.suggestion} />
                    {issue.suggestion}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </>
  );
}
