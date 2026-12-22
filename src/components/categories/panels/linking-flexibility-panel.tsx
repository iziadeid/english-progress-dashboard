"use client";

import { AlertTriangle, CheckCircle2, CircleDashed, Info } from "lucide-react";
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
import { useDashboard } from "@/lib/store/dashboard-store";

export function LinkingFlexibilityPanel({
  assessmentId,
}: {
  assessmentId: string;
}) {
  const { state } = useDashboard();
  const entries = state.linkingRelationships[assessmentId] ?? [];

  if (entries.length === 0) {
    return (
      <Card>
        <CardContent className="py-6 text-sm text-slate-400">
          No linking relationship breakdown is attached to this assessment yet.
        </CardContent>
      </Card>
    );
  }

  const coveredCount = entries.filter((e) => e.expressionsUsed.length > 0).length;
  const multiFormCount = entries.filter((e) => e.expressionsUsed.length >= 2).length;
  const singleFormCount = entries.filter((e) => e.expressionsUsed.length === 1).length;

  return (
    <div className="space-y-4">
      <Alert variant="info">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span className="text-xs">
          Formal connectors such as &ldquo;therefore&rdquo; are <strong>not required</strong> when natural spoken alternatives (&ldquo;so&rdquo;, &ldquo;that&apos;s why&rdquo;, &ldquo;since&rdquo;, &ldquo;even though&rdquo;) express the relationship clearly.
        </span>
      </Alert>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Types Covered</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-50 tabular-nums">{coveredCount} / 7</div>
            <p className="text-xs text-slate-400">Provisional target: &gt;= 5/7</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Multi-Structure Types</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-50 tabular-nums">{multiFormCount} / 7</div>
            <p className="text-xs text-slate-400">Provisional target: &gt;= 4/7</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Single-Form Only</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-amber-400 tabular-nums">
              {singleFormCount} / 7
            </div>
            <p className="text-xs text-slate-400">Relying on one identified connector</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Seven Logical Relationship Matrix</CardTitle>
          <CardDescription>
            Tracks expressions used, natural spoken alternatives, correctness, opportunities, and overuse flags.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Relationship</TableHead>
                <TableHead>Expressions Used</TableHead>
                <TableHead>Natural Alternatives</TableHead>
                <TableHead className="text-right">Freq / Opp</TableHead>
                <TableHead className="text-right">Correct %</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const count = entry.expressionsUsed.length;
                return (
                  <TableRow key={entry.type}>
                    <TableCell>
                      <div className="font-medium text-slate-100">{entry.label}</div>
                      <p className="text-xs text-slate-400 mt-0.5 max-w-[210px]">{entry.note}</p>
                    </TableCell>
                    <TableCell>
                      {count === 0 ? (
                        <span className="text-xs text-slate-400">None identified</span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {entry.expressionsUsed.map((ex) => (
                            <Badge key={ex} variant="outline">{ex}</Badge>
                          ))}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {entry.alternativeExpressions.map((alt) => (
                          <Badge key={alt} variant="neutral">{alt}</Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums whitespace-nowrap">
                      {entry.frequency} / {entry.opportunities}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {entry.correctnessPct !== null ? `${entry.correctnessPct}%` : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1 items-start">
                        {count >= 2 ? (
                          <Badge variant="success">
                            <CheckCircle2 className="h-3 w-3" />
                            Multi-form
                          </Badge>
                        ) : count === 1 ? (
                          <Badge variant="warning">
                            <AlertTriangle className="h-3 w-3" />
                            Single form
                          </Badge>
                        ) : (
                          <Badge variant="danger">
                            <CircleDashed className="h-3 w-3" />
                            Uncovered
                          </Badge>
                        )}
                        {entry.overuseFlag && (
                          <Badge variant="warning">Overuse risk</Badge>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
