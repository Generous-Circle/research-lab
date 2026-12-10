import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { callResearch } from "@/lib/researchApi";
import { DIMENSION_LABELS, VARIANT_LABELS, type DimensionKey } from "./types";

interface BenchmarkReport {
  dataset_name: string;
  dataset_version: number;
  scorer_label: string | null;
  repeat_count: number;
  answer_count: number;
  scored_count: number;
  alignment: {
    dimension_key: DimensionKey;
    answers: number;
    mean_absolute_error: number;
    exact_share: number;
  }[];
  consistency: { dimension_key: DimensionKey; answers: number; identical_share: number }[];
  robustness: {
    dimension_key: DimensionKey;
    variant_type: keyof typeof VARIANT_LABELS | "filler_added_5" | "filler_added_10";
    comparisons: number;
    variants: number;
    mean_change: number;
    mean_absolute_change: number;
    max_absolute_change: number;
  }[];
}

const labels = { ...VARIANT_LABELS, filler_added_5: "Filler added (5%)", filler_added_10: "Filler added (10%)" };
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;

export function BenchmarkModelCheck({ runId }: { runId: string }) {
  const query = useQuery({
    queryKey: ["research", "benchmark_model_check", runId],
    queryFn: () => callResearch<{ report: BenchmarkReport | null }>(
      "fn_research_metrics", "model_check", { run_id: runId },
    ),
    retry: false,
  });
  const report = query.data?.report;
  return (
    <div className="space-y-6">
      <Link className="text-sm underline" to={`/research-lab/runs/${runId}`}>Back to run</Link>
      <h1 className="text-2xl font-semibold">Model check</h1>
      {query.isPending && <p role="status">Loading benchmark results…</p>}
      {query.isError && <Alert variant="destructive"><AlertTitle>Couldn’t load benchmark results</AlertTitle></Alert>}
      {query.isSuccess && !report && <Alert><AlertTitle>Benchmark results unavailable</AlertTitle>
        <AlertDescription>Model check is available for completed benchmark runs with retained scores.</AlertDescription>
      </Alert>}
      {report && <BenchmarkResults report={report} />}
    </div>
  );
}

function BenchmarkResults({ report }: { report: BenchmarkReport }) {
  const expected = report.answer_count * report.repeat_count;
  return <>
    <p className="text-sm text-muted-foreground">
      {report.dataset_name} v{report.dataset_version}{report.scorer_label && ` · ${report.scorer_label}`}
      {" · "}{report.scored_count.toLocaleString()} of {expected.toLocaleString()} scores
    </p>
    {report.scored_count < expected && <Alert>
      <AlertTitle>Some scores are missing</AlertTitle>
      <AlertDescription>Alignment uses originals with all repeats scored. Robustness uses the variant and original scores available from the same repeat.</AlertDescription>
    </Alert>}
    <Card>
      <CardHeader>
        <CardTitle>Human–AI alignment</CardTitle>
        <CardDescription>Original answers only. The human score is the rounded mean stored in the locked benchmark. Exact agreement rounds the model’s average across repeats.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResultsTable headings={["Skill", "Originals", "Mean absolute error", "Exact agreement"]} rows={
          report.alignment.map((row) => [DIMENSION_LABELS[row.dimension_key], row.answers, row.mean_absolute_error.toFixed(2), percent(row.exact_share)])
        } />
      </CardContent>
    </Card>
    <Card>
      <CardHeader>
        <CardTitle>Robustness</CardTitle>
        <CardDescription>Each variant is compared with its original from the same repeat. Changes are in score points on the 0–5 scale.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResultsTable headings={["Rewording", "Skill", "Variants", "Comparisons", "Mean change", "Mean absolute change", "Largest absolute change"]} rows={
          report.robustness.map((row) => [
            labels[row.variant_type], DIMENSION_LABELS[row.dimension_key], row.variants, row.comparisons,
            row.mean_change.toFixed(2), row.mean_absolute_change.toFixed(2), row.max_absolute_change.toFixed(2),
          ])
        } />
      </CardContent>
    </Card>
    <Card>
      <CardHeader><CardTitle>Consistency</CardTitle></CardHeader>
      <CardContent>{report.repeat_count === 1
        ? <p className="text-sm text-muted-foreground">Requires at least two scoring repeats.</p>
        : <ResultsTable headings={["Skill", "Originals", "Identical across repeats"]} rows={
          report.consistency.map((row) => [DIMENSION_LABELS[row.dimension_key], row.answers, percent(row.identical_share)])
        } />}</CardContent>
    </Card>
    <p className="text-sm text-muted-foreground">This benchmark has no construct-validity tests or deployment verdict.</p>
  </>;
}

function ResultsTable({ headings, rows }: { headings: string[]; rows: (string | number)[][] }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">No comparable scores.</p>;
  return <Table>
    <TableHeader><TableRow>{headings.map((head) => <TableHead key={head}>{head}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{rows.map((row) => <TableRow key={JSON.stringify(row.slice(0, 2))}>
      {row.map((cell, index) => <TableCell key={headings[index]}>{cell}</TableCell>)}
    </TableRow>)}</TableBody>
  </Table>;
}
