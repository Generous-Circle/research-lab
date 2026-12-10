import { TableCell, TableHead } from "@/components/ui/table";
import { Link } from "react-router-dom";
import { analyse, VERDICT_TEXT } from "./rules";
import { getModelCheckSource, MOCK_ENABLED } from "./source";
import { StatusPill } from "./ui";

/** "Model check" column for the Runs list. Renders nothing when the check has no data source. */
export function ModelCheckHead() {
  return <TableHead data-model-check-new>Model check</TableHead>;
}

export function ModelCheckCell({ runId, completed, benchmark }: { runId: string; completed: boolean; benchmark: boolean }) {
  if (!MOCK_ENABLED && completed && benchmark) {
    return <TableCell><Link className="underline" to={`/research-lab/runs/${runId}/check`}>Model check</Link></TableCell>;
  }
  const src = completed ? getModelCheckSource(runId) : null;
  if (!src || src.state !== "ready") return <TableCell data-model-check-new className="text-muted-foreground">—</TableCell>;
  const v = analyse(src.input).verdict;
  return (
    <TableCell data-model-check-new>
      <span className="inline-flex items-center gap-2">
        <StatusPill status={v} />
        <span className="text-xs text-muted-foreground">Sample: {VERDICT_TEXT[v]}</span>
      </span>
    </TableCell>
  );
}
