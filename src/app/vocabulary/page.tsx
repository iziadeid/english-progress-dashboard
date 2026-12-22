"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Info, Plus, Search, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DemoDataBanner } from "@/components/shared/demo-data-banner";
import { EmptyState } from "@/components/shared/empty-state";
import { VocabularyStatusBadge } from "@/components/shared/status-badge";
import { VocabularyEntrySchema } from "@/lib/validation/schemas";
import { useDashboard } from "@/lib/store/dashboard-store";
import { formatDate, todayIso } from "@/lib/utils";
import type {
  VocabularyBankType,
  VocabularyEntry,
  VocabularyStatus,
} from "@/types/domain";

export default function VocabularyPage() {
  const {
    state,
    createVocabularyEntry,
    updateVocabularyEntry,
    deleteVocabularyEntry,
  } = useDashboard();

  const [tab, setTab] = useState<VocabularyBankType>("activation");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Add dialog
  const [addOpen, setAddOpen] = useState(false);
  const [expr, setExpr] = useState("");
  const [meaning, setMeaning] = useState("");
  const [arabic, setArabic] = useState("");
  const [example, setExample] = useState("");
  const [context, setContext] = useState("");
  const [origExpr, setOrigExpr] = useState("");
  const [issueId, setIssueId] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  // Spontaneous-use verification gate dialog
  const [activateTarget, setActivateTarget] = useState<VocabularyEntry | null>(null);
  const [useDate, setUseDate] = useState("");
  const [useContext, setUseContext] = useState("");
  const [gateError, setGateError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<VocabularyEntry | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.vocabularyEntries.filter((v) => {
      if (v.bankType !== tab) return false;
      if (statusFilter !== "all" && v.practiceStatus !== statusFilter) return false;
      if (q) {
        const hay = `${v.expression} ${v.meaning} ${v.arabicTranslation ?? ""} ${v.context} ${v.originalExpression ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.vocabularyEntries, tab, search, statusFilter]);

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setAddError(null);
    const catSlug =
      tab === "activation" ? "vocabulary-activation" : "vocabulary-precision";
    const parsed = VocabularyEntrySchema.safeParse({
      bankType: tab,
      expression: expr,
      meaning,
      arabicTranslation: arabic || undefined,
      example,
      context,
      originalExpression: origExpr || undefined,
      categorySlug: catSlug,
      sourceIssueId: issueId || null,
      practiceStatus: "new",
      spontaneousUseVerified: false,
    });
    if (!parsed.success) {
      setAddError(parsed.error.issues[0]?.message ?? "Invalid entry.");
      return;
    }
    const res = createVocabularyEntry({
      bankType: parsed.data.bankType,
      expression: parsed.data.expression,
      meaning: parsed.data.meaning,
      arabicTranslation: parsed.data.arabicTranslation,
      example: parsed.data.example,
      context: parsed.data.context,
      originalExpression: parsed.data.originalExpression,
      categorySlug: parsed.data.categorySlug,
      sourceIssueId: parsed.data.sourceIssueId ?? null,
      practiceStatus: "new",
      spontaneousUseVerified: false,
    });
    if (!res.ok) {
      setAddError(res.error ?? "Failed to save.");
      return;
    }
    setAddOpen(false);
    setExpr("");
    setMeaning("");
    setArabic("");
    setExample("");
    setContext("");
    setOrigExpr("");
    setIssueId("");
  }

  function handleStatusChange(entry: VocabularyEntry, next: VocabularyStatus) {
    if (next === "active" && !entry.spontaneousUseVerified) {
      // Enforce spontaneous use verification modal
      setGateError(null);
      setUseDate(todayIso());
      setUseContext("");
      setActivateTarget(entry);
      return;
    }
    updateVocabularyEntry(entry.id, { practiceStatus: next });
  }

  function confirmSpontaneousUse(e: React.FormEvent) {
    e.preventDefault();
    if (!activateTarget) return;
    if (useContext.trim().length < 5) {
      setGateError("Describe where you used this expression spontaneously (at least 5 characters).");
      return;
    }
    const res = updateVocabularyEntry(activateTarget.id, {
      practiceStatus: "active",
      spontaneousUseVerified: true,
      spontaneousUseDate: useDate,
      spontaneousUseContext: useContext.trim(),
    });
    if (!res.ok) {
      setGateError(res.error ?? "Verification failed.");
      return;
    }
    setActivateTarget(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Vocabulary Bank
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Separated into Activation (retrieval struggles) and Precision (incorrect or unnatural choices).
          </p>
        </div>
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Add to {tab === "activation" ? "Activation" : "Precision"} bank
        </Button>
      </div>

      <DemoDataBanner compact />

      <Alert variant="info" className="text-xs">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          <strong>Active Status Rule:</strong> An expression can only be marked <strong>Active</strong> after verified <em>spontaneous use</em> in real speaking — never simple recognition.
        </span>
      </Alert>

      <Tabs value={tab} onValueChange={(v) => setTab(v as VocabularyBankType)}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="activation">
              Activation Vocabulary (
              {state.vocabularyEntries.filter((v) => v.bankType === "activation").length})
            </TabsTrigger>
            <TabsTrigger value="precision">
              Precision Vocabulary (
              {state.vocabularyEntries.filter((v) => v.bankType === "precision").length})
            </TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search expressions..."
                className="pl-9 w-56"
              />
            </div>
            <NativeSelect
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-36"
            >
              <option value="all">All statuses</option>
              <option value="new">New</option>
              <option value="learning">Learning</option>
              <option value="practising">Practising</option>
              <option value="active">Active</option>
            </NativeSelect>
          </div>
        </div>

        {(["activation", "precision"] as const).map((bank) => (
          <TabsContent key={bank} value={bank}>
            {filtered.length === 0 ? (
              <EmptyState
                title={`No ${bank} expressions found`}
                description="Add expressions from real speaking transcripts or adjust your search filter."
              />
            ) : (
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Expression</TableHead>
                        <TableHead>Meaning &amp; Example</TableHead>
                        <TableHead>Original Used</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((entry) => (
                        <TableRow key={entry.id}>
                          <TableCell className="min-w-[180px]">
                            <div className="font-semibold text-slate-900">
                              {entry.expression}
                            </div>
                            {entry.arabicTranslation && (
                              <div className="text-xs text-slate-500 mt-0.5" dir="rtl">
                                {entry.arabicTranslation}
                              </div>
                            )}
                            <Badge variant="neutral" className="mt-1">
                              {entry.context}
                            </Badge>
                          </TableCell>
                          <TableCell className="max-w-[320px] text-xs">
                            <p className="text-slate-800">{entry.meaning}</p>
                            <p className="mt-1 italic text-slate-500">&ldquo;{entry.example}&rdquo;</p>
                            {entry.spontaneousUseVerified && (
                              <p className="mt-1 text-emerald-800 inline-flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" />
                                Spontaneous use verified {formatDate(entry.spontaneousUseDate)}
                              </p>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-slate-600">
                            {entry.originalExpression ? (
                              <span className="line-through text-red-700/80">
                                {entry.originalExpression}
                              </span>
                            ) : (
                              "—"
                            )}
                          </TableCell>
                          <TableCell className="min-w-[160px]">
                            <div className="space-y-1">
                              <VocabularyStatusBadge status={entry.practiceStatus} />
                              <NativeSelect
                                value={entry.practiceStatus}
                                onChange={(e) =>
                                  handleStatusChange(entry, e.target.value as VocabularyStatus)
                                }
                                className="h-7 text-xs"
                              >
                                <option value="new">New</option>
                                <option value="learning">Learning</option>
                                <option value="practising">Practising</option>
                                <option value="active">Active (requires check)</option>
                              </NativeSelect>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`Delete ${entry.expression}`}
                              onClick={() => setDeleteTarget(entry)}
                            >
                              <Trash2 className="h-4 w-4 text-slate-400 hover:text-red-600" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        ))}
      </Tabs>

      {/* Add vocabulary dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Add {tab === "activation" ? "Activation" : "Precision"} Expression
            </DialogTitle>
            <DialogDescription>
              Entries start as &ldquo;New&rdquo; until practised and spontaneously verified.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-slate-700">Expression</label>
                <Input value={expr} onChange={(e) => setExpr(e.target.value)} className="mt-1" required />
              </div>
              <div>
                <label className="font-medium text-slate-700">Arabic translation (optional)</label>
                <Input value={arabic} onChange={(e) => setArabic(e.target.value)} dir="rtl" className="mt-1" />
              </div>
            </div>
            <div>
              <label className="font-medium text-slate-700">Meaning</label>
              <Input value={meaning} onChange={(e) => setMeaning(e.target.value)} className="mt-1" required />
            </div>
            <div>
              <label className="font-medium text-slate-700">Natural example sentence</label>
              <Textarea value={example} onChange={(e) => setExample(e.target.value)} className="mt-1 min-h-[60px]" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-medium text-slate-700">Context</label>
                <Input value={context} onChange={(e) => setContext(e.target.value)} placeholder="e.g., Project update" className="mt-1" required />
              </div>
              <div>
                <label className="font-medium text-slate-700">Original expression (optional)</label>
                <Input value={origExpr} onChange={(e) => setOrigExpr(e.target.value)} placeholder="What you said instead" className="mt-1" />
              </div>
            </div>
            <div>
              <label className="font-medium text-slate-700">Source issue (optional)</label>
              <NativeSelect value={issueId} onChange={(e) => setIssueId(e.target.value)} className="mt-1">
                <option value="">None</option>
                {state.issues.map((i) => (
                  <option key={i.id} value={i.id}>{i.issueCode}: {i.title}</option>
                ))}
              </NativeSelect>
            </div>
            {addError && <Alert variant="danger">{addError}</Alert>}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button type="submit">Add expression</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Spontaneous use verification gate */}
      <Dialog open={Boolean(activateTarget)} onOpenChange={(open) => !open && setActivateTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Verify Spontaneous Use</DialogTitle>
            <DialogDescription>
              Before marking <strong>&ldquo;{activateTarget?.expression}&rdquo;</strong> as Active, confirm you produced it spontaneously in real speech — not only recognition.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={confirmSpontaneousUse} className="space-y-3 text-xs">
            <div>
              <label className="font-medium text-slate-700">Date of spontaneous use</label>
              <Input type="date" value={useDate} onChange={(e) => setUseDate(e.target.value)} className="mt-1" required />
            </div>
            <div>
              <label className="font-medium text-slate-700">Context / utterance evidence</label>
              <Textarea
                value={useContext}
                onChange={(e) => setUseContext(e.target.value)}
                placeholder="e.g., Used naturally in a standup update without prompting..."
                className="mt-1"
                required
              />
            </div>
            {gateError && <Alert variant="danger">{gateError}</Alert>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setActivateTarget(null)}>Cancel</Button>
              <Button type="submit">Confirm &amp; mark Active</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete vocabulary entry?"
        description={`Remove "${deleteTarget?.expression ?? ""}" from your ${deleteTarget?.bankType ?? ""} bank?`}
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          if (deleteTarget) deleteVocabularyEntry(deleteTarget.id);
        }}
      />
    </div>
  );
}
