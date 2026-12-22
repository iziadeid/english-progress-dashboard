"use client";

import { useState } from "react";
import { Eye, EyeOff, Info, Plus } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { calculatePercentage } from "@/lib/calculations/metrics";
import { useDashboard } from "@/lib/store/dashboard-store";

export function VocabularyActivationPanel() {
  const { state, updateActivationTestItem, addActivationTestItem } = useDashboard();
  const [revealTargets, setRevealTargets] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [context, setContext] = useState("");
  const [intendedMeaning, setIntendedMeaning] = useState("");

  const items = state.activationTestItems;
  const completed = items.filter((i) => i.result !== "pending");
  const retrieved = completed.filter((i) => i.result === "retrieved");
  const blocking = completed.filter((i) => i.result === "blocking_gap");

  const retrievalPct = calculatePercentage(retrieved.length, completed.length);
  const blockingPct = calculatePercentage(blocking.length, completed.length);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || !intendedMeaning.trim()) return;
    addActivationTestItem({
      situationPrompt: prompt.trim(),
      context: context.trim() || "Spontaneous speech",
      intendedMeaning: intendedMeaning.trim(),
      result: "pending",
      cause: "none",
    });
    setPrompt("");
    setContext("");
    setIntendedMeaning("");
    setShowAdd(false);
  }

  return (
    <div className="space-y-4">
      <Alert variant="neutral">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-slate-400" />
        <div className="text-xs leading-relaxed">
          <strong>40-Situation Blind Retrieval Protocol:</strong> Prompts are shown <em>without</em> revealing target words so genuine spontaneous retrieval can be tested. Generic words such as &ldquo;something&rdquo;, &ldquo;stuff&rdquo;, and &ldquo;whatever&rdquo; are not automatically classified as errors.
        </div>
      </Alert>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Items Completed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-50 tabular-nums">
              {completed.length} / {items.length}
            </div>
            <p className="text-xs text-slate-400">Target test size: 40 situations</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Successful Retrieval</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-50 tabular-nums">
              {retrievalPct !== null ? `${retrievalPct}%` : "Not assessed"}
            </div>
            <p className="text-xs text-slate-400">Provisional target: &gt;= 80%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-1">
            <CardDescription className="text-xs uppercase">Blocking Lexical Gaps</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-slate-50 tabular-nums">
              {blockingPct !== null ? `${blockingPct}%` : "Not assessed"}
            </div>
            <p className="text-xs text-slate-400">Provisional target: &lt;= 10%</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Situation Retrieval Test Runner</CardTitle>
            <CardDescription>
              Record your spontaneous phrasing first, then toggle target hints only for post-test review.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRevealTargets((v) => !v)}
            >
              {revealTargets ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide target meanings
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Reveal review hints
                </>
              )}
            </Button>
            <Button size="sm" onClick={() => setShowAdd((v) => !v)}>
              <Plus className="h-3.5 w-3.5" />
              Add situation
            </Button>
          </div>
        </CardHeader>

        {showAdd && (
          <CardContent className="border-t border-slate-800 bg-[#0d1118]/80 pt-4">
            <form onSubmit={handleAdd} className="grid gap-3 md:grid-cols-3">
              <div className="md:col-span-2">
                <label className="text-xs font-medium text-slate-300">Situation prompt (no target word)</label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe what the speaker needs to communicate..."
                  className="mt-1 min-h-[60px]"
                  required
                />
              </div>
              <div className="space-y-2">
                <div>
                  <label className="text-xs font-medium text-slate-300">Context</label>
                  <Input
                    value={context}
                    onChange={(e) => setContext(e.target.value)}
                    placeholder="e.g., Client meeting"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300">Hidden target meaning</label>
                  <Input
                    value={intendedMeaning}
                    onChange={(e) => setIntendedMeaning(e.target.value)}
                    placeholder="e.g., escalate an issue"
                    className="mt-1"
                    required
                  />
                </div>
              </div>
              <div className="md:col-span-3 flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowAdd(false)}>
                  Cancel
                </Button>
                <Button type="submit" size="sm">Save situation</Button>
              </div>
            </form>
          </CardContent>
        )}

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Situation Prompt</TableHead>
                <TableHead>Your Actual Expression</TableHead>
                <TableHead>Result</TableHead>
                <TableHead>Cause</TableHead>
                {revealTargets && <TableHead>Intended Meaning / Better Form</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="max-w-[280px]">
                    <p className="text-xs font-medium text-slate-100">{item.situationPrompt}</p>
                    <Badge variant="neutral" className="mt-1">{item.context}</Badge>
                  </TableCell>
                  <TableCell className="min-w-[190px]">
                    <Input
                      value={item.actualExpression ?? ""}
                      onChange={(e) =>
                        updateActivationTestItem(item.id, { actualExpression: e.target.value })
                      }
                      placeholder="What you actually said..."
                      className="h-8 text-xs"
                    />
                  </TableCell>
                  <TableCell className="min-w-[140px]">
                    <NativeSelect
                      value={item.result}
                      onChange={(e) =>
                        updateActivationTestItem(item.id, {
                          result: e.target.value as typeof item.result,
                        })
                      }
                      className="h-8 text-xs"
                    >
                      <option value="pending">Pending</option>
                      <option value="retrieved">Retrieved</option>
                      <option value="delayed">Delayed</option>
                      <option value="blocking_gap">Blocking gap</option>
                    </NativeSelect>
                  </TableCell>
                  <TableCell className="min-w-[155px]">
                    <NativeSelect
                      value={item.cause ?? "none"}
                      onChange={(e) =>
                        updateActivationTestItem(item.id, {
                          cause: e.target.value as typeof item.cause,
                        })
                      }
                      className="h-8 text-xs"
                    >
                      <option value="none">N/A</option>
                      <option value="retrieval_difficulty">Retrieval difficulty</option>
                      <option value="lack_of_knowledge">Lack of knowledge</option>
                    </NativeSelect>
                  </TableCell>
                  {revealTargets && (
                    <TableCell className="text-xs text-slate-300 min-w-[180px]">
                      <div className="font-medium text-slate-100">{item.intendedMeaning}</div>
                      {item.betterExpression && (
                        <div className="text-emerald-400 mt-0.5">{item.betterExpression}</div>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
