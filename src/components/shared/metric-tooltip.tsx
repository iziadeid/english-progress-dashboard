"use client";

import { HelpCircle } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { GLOSSARY } from "@/lib/data/glossary";

export function MetricTooltip({
  glossaryKey,
  label,
}: {
  glossaryKey: keyof typeof GLOSSARY | string;
  label?: string;
}) {
  const entry = GLOSSARY[glossaryKey];
  if (!entry) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={`Explain ${label ?? entry.term}`}
          className="inline-flex items-center text-slate-500 hover:text-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-sm cursor-help"
        >
          <HelpCircle className="h-3.5 w-3.5" />
        </button>
      </TooltipTrigger>
      <TooltipContent>
        <p className="font-semibold text-white mb-1">{entry.term}</p>
        <p className="text-slate-200">{entry.shortDefinition}</p>
        <p className="mt-1.5 text-slate-400">{entry.detail}</p>
      </TooltipContent>
    </Tooltip>
  );
}
