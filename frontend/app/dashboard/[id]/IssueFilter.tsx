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
      className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[11px] font-mono rounded-md border border-border bg-white text-muted hover:text-foreground active:scale-[0.93] transition-all duration-75 ease-ios"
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

export default function IssueFilter({ issues }: Readonly<{ issues: ReviewIssue[] }>) {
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
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all duration-100 ease-ios active:scale-[0.95] ${chip.style} ${
              filter === chip.key
                ? "opacity-100 ring-2 ring-offset-1 ring-current"
                : "opacity-55 hover:opacity-90"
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
            className="bg-white border border-border rounded-2xl shadow-card mb-4 overflow-hidden"
          >
            {/* 파일명 헤더 */}
            <div className="px-5 py-2.5 bg-surface-2 border-b border-border font-mono text-[12.5px] font-semibold text-muted">
              {file}
            </div>

            <div className="divide-y divide-border">
              {fileIssues.map((issue) => (
                <div key={issue.id} className="px-5 py-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border ${severityStyles[issue.severity]}`}
                    >
                      {severityLabels[issue.severity]}
                    </span>
                    <span className="text-[14px] font-semibold tracking-[-0.01em]">
                      {issue.title}
                    </span>
                  </div>
                  <p className="text-[13.5px] text-muted leading-relaxed mb-3">
                    {issue.description}
                  </p>
                  <div className="relative font-mono text-[12px] bg-surface-2 border border-border rounded-xl p-4 pr-16 whitespace-pre-wrap leading-relaxed text-foreground">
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
