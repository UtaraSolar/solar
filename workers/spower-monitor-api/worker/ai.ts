import type { Severity } from "../src/domain";
export interface DiagnosticInput {
  rule_code: string;
  severity: Severity;
  confidence: number;
  facts: Record<string, number | string | null>;
  baseline: { days: number; summary: string };
  confirmed_preferences: Record<string, string | null>;
}
export interface DiagnosticResult {
  summary: string;
  possible_causes: { cause: string; confidence: number }[];
  recommended_checks: string[];
  needs_technician: boolean;
  limitations: string;
}
export interface DiagnosticProvider {
  name: string;
  diagnose(input: DiagnosticInput): Promise<DiagnosticResult>;
}
export interface ServerAiBinding {
  run(model: string, input: unknown): Promise<unknown>;
}
export function qualifiesForAi(
  input: DiagnosticInput,
  event: "new" | "unchanged" | "material_change" | "reopened",
) {
  return (
    ["Warning", "Critical"].includes(input.severity) &&
    input.confidence >= 70 &&
    event !== "unchanged"
  );
}
export class WorkersAiProvider implements DiagnosticProvider {
  name = "cloudflare-workers-ai";
  private binding: ServerAiBinding;
  private model: string;
  constructor(binding: ServerAiBinding, model: string) {
    this.binding = binding;
    this.model = model;
  }
  async diagnose(input: DiagnosticInput): Promise<DiagnosticResult> {
    if(JSON.stringify(input).length>4096)throw new Error('AI_INPUT_TOO_LARGE');
    const output = await this.binding.run(this.model, {
      messages: [
        {
          role: "system",
          content:
            "You assist solar technicians. Write narrative fields in Simplified Chinese. Facts and possible causes must remain separate. Never assert hardware failure, EV charging or occupancy without evidence. If baseline days <3 state insufficient historical data. Never propose automatic device changes. Use only these learning stage names when mentioned: Learning, Early Pattern, Preliminary Profile, Reliable Profile, Mature Baseline, Re-learning, Insufficient Data, Data Gap. Health names: Healthy, Attention, Warning, Critical, Offline. Return only JSON with summary:string, possible_causes:array of {cause:string,confidence:number from 0 to 100}, recommended_checks:string[], needs_technician:boolean, limitations:string.",
        },
        { role: "user", content: JSON.stringify(input) },
      ],
      max_tokens: 650,
      response_format:{type:'json_object'},
      temperature:0.2,
    });
    const raw =
      typeof output === "object" && output !== null && "response" in output
        ? (output as { response: unknown }).response
        : output;
    const text = typeof raw === 'string' ? raw.trim().replace(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/i, '$1').trim() : raw;
    const result = typeof text === "string" ? JSON.parse(text) : text;
    if(!result || JSON.stringify(result).length>16000)throw new Error('AI_INVALID_JSON');
    if (
      !result ||
      typeof result.summary !== "string" ||
      typeof result.limitations !== "string" ||
      typeof result.needs_technician !== "boolean" ||
      !Array.isArray(result.recommended_checks) ||
      result.recommended_checks.some((x: unknown) => typeof x !== "string") ||
      !Array.isArray(result.possible_causes) ||
      result.possible_causes.some(
        (x: { cause?: unknown; confidence?: unknown }) =>
          !x || typeof x.cause !== "string" || typeof x.confidence !== "number" || !Number.isFinite(x.confidence) || x.confidence<0 || x.confidence>100,
      )
    )
      throw new Error("AI_INVALID_JSON");
    return result;
  }
}
// Provider-agnostic contract; production orchestration lives in monitoring.ts.
