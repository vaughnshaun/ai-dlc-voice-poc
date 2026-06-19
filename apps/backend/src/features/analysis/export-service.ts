import type { AnalysisJobResult } from "@voice-metrics/contracts";

export function buildExportText(result: AnalysisJobResult): string {
  return result.exportText;
}
