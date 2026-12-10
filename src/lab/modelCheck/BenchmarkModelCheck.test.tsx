import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { callResearch } from "@/lib/researchApi";
import { BenchmarkModelCheck } from "./BenchmarkModelCheck";

vi.mock("@/lib/researchApi", () => ({ callResearch: vi.fn() }));
afterEach(cleanup);

it("renders locked alignment and paired changes for a real single-repeat run", async () => {
  vi.mocked(callResearch).mockResolvedValue({
    report: {
      dataset_name: "Fixed benchmark", dataset_version: 2, scorer_label: "Approved scorer",
      repeat_count: 1, answer_count: 2, scored_count: 2,
      alignment: [{ dimension_key: "execution", answers: 1, mean_absolute_error: 0.5, exact_share: 1 }],
      robustness: [{
        dimension_key: "execution", variant_type: "filler_added_10", variants: 1, comparisons: 1,
        mean_change: -1, mean_absolute_change: 1, max_absolute_change: 1,
      }],
      consistency: [],
    },
  });
  render(<QueryClientProvider client={new QueryClient()}>
    <MemoryRouter><BenchmarkModelCheck runId="locked-run" /></MemoryRouter>
  </QueryClientProvider>);
  expect(await screen.findByText(/Fixed benchmark v2/)).toBeTruthy();
  expect(callResearch).toHaveBeenCalledWith("fn_research_metrics", "model_check", { run_id: "locked-run" });
  expect(screen.getByText("100.0%")).toBeTruthy();
  expect(within(screen.getByText("Filler added (10%)").closest("tr")!).getByText("-1.00")).toBeTruthy();
  expect(screen.getByText(/Requires at least two scoring repeats/)).toBeTruthy();
  expect(screen.queryByText("Safe to deploy")).toBeNull();
});
