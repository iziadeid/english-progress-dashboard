"use client";

import { CheckCircle2, CircleDashed, Info, MinusCircle } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MetricTooltip } from "@/components/shared/metric-tooltip";
import {
  calculateArticulationRate,
  calculateRatePer100,
  calculateRecordingRate,
  calculateSpeechTimePct,
} from "@/lib/calculations/metrics";
import { useDashboard } from "@/lib/store/dashboard-store";
import { formatDuration } from "@/lib/utils";

export function FluencyPanel({ assessmentId }: { assessmentId: string }) {
  const { state } = useDashboard();
  const details = state.fluencyDetails[assessmentId];

  if (!details) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-slate-400">
          No timestamped fluency details are attached to this assessment yet.
        </CardContent>
      </Card>
    );
  }

  const articulationRate = calculateArticulationRate(
    details.totalWords,
    details.actualSpeakingSeconds
  );
  const recordingRate = calculateRecordingRate(
    details.totalWords,
    details.recordingDurationSeconds
  );
  const speechTimePct = calculateSpeechTimePct(
    details.actualSpeakingSeconds,
    details.recordingDurationSeconds
  );
  const fillersPer100 = calculateRatePer100(details.fillerCount, details.totalWords);

  return (
    <div className="space-y-4">
      <Alert variant="info">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span className="text-xs leading-relaxed">
          <strong>Measurement rules:</strong> Long pauses are defined as <strong>&ge; 2 seconds within a speaking turn</strong>. Silence between separate turns is excluded. WPM is never treated as the sole fluency indicator — behavioral B2 descriptors are shown separately below.
        </span>
      </Alert>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-1">
            <div className="flex items-center gap-1.5">
              <CardDescription className="text-xs uppercase">Articulation Rate</CardDescription>
              <MetricTooltip glossaryKey="articulation_rate" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-50 tabular-nums">
              {articulationRate ?? "—"} <span className="text-sm font-normal text-slate-400">WPM</span>
            </div>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              {details.totalWords.toLocaleString()} words ÷ {formatDuration(details.actualSpeakingSeconds)} speaking
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <div className="flex items-center gap-1.5">
              <CardDescription className="text-xs uppercase">Recording-Level Rate</CardDescription>
              <MetricTooltip glossaryKey="recording_rate" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-50 tabular-nums">
              {recordingRate ?? "—"} <span className="text-sm font-normal text-slate-400">WPM</span>
            </div>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              {details.totalWords.toLocaleString()} words ÷ {formatDuration(details.recordingDurationSeconds)} total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Speech Time %</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-50 tabular-nums">
              {speechTimePct ?? "—"}%
            </div>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              Within-turn pauses: {formatDuration(details.totalPauseDurationSeconds)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Fillers / 100 Words</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-50 tabular-nums">
              {fillersPer100 ?? "—"}
            </div>
            <p className="text-xs text-slate-400 mt-1 tabular-nums">
              {details.fillerCount} / {details.totalWords.toLocaleString()} words
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-1">
            <div className="flex items-center gap-1.5">
              <CardDescription className="text-xs uppercase">Long Pauses (&ge; 2s)</CardDescription>
              <MetricTooltip glossaryKey="long_pause" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold text-slate-50 tabular-nums">{details.longPauseCount}</div>
            <p className="text-xs text-slate-400">Within-turn silence only</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Self-Corrections</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold text-slate-50 tabular-nums">{details.selfCorrectionsCount}</div>
            <p className="text-xs text-slate-400">Repairs during speaking turns</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Restarts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-semibold text-slate-50 tabular-nums">{details.restartsCount}</div>
            <p className="text-xs text-slate-400">False starts / rephrased openings</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Behavioral B2 Descriptors (Evaluated Separately)</CardTitle>
          <CardDescription>
            Qualitative descriptors complement numeric timing data — never merged into a single WPM score.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Criterion</TableHead>
                <TableHead>B2 Descriptor</TableHead>
                <TableHead>Observed</TableHead>
                <TableHead>Evidence Note</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {details.behavioralDescriptors.map((d) => (
                <TableRow key={d.criterion}>
                  <TableCell className="font-medium text-slate-100 whitespace-nowrap">{d.criterion}</TableCell>
                  <TableCell className="text-xs text-slate-300 max-w-[260px]">{d.b2Descriptor}</TableCell>
                  <TableCell>
                    {d.observedStatus === "consistent" ? (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" />
                        Consistent
                      </Badge>
                    ) : d.observedStatus === "partial" ? (
                      <Badge variant="info">
                        <MinusCircle className="h-3 w-3" />
                        Partial
                      </Badge>
                    ) : d.observedStatus === "emerging" ? (
                      <Badge variant="warning">
                        <CircleDashed className="h-3 w-3" />
                        Emerging
                      </Badge>
                    ) : (
                      <Badge variant="neutral">Not assessed</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-slate-400 max-w-[280px]">{d.evidenceNote}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
