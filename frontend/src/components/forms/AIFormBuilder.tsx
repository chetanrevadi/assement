"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { aiApi, formsApi } from "@/lib/api";
import { useFormBuilderStore } from "@/lib/store/formBuilder";
import type { AgentResult, FormSchema, RecommendedField } from "@/lib/types";
import toast from "react-hot-toast";
import { Sparkles, Bot, CheckCircle, XCircle, Loader2, Plus, Save, ChevronDown, ChevronUp } from "lucide-react";
import { FormPreviewPanel } from "./FormPreviewPanel";
import { cn } from "@/lib/utils";

const EXAMPLE_PROMPTS = [
  "Create an AI Engineer Job Application Form with personal information, work experience, technical skills, certifications, GitHub profile, and expected salary.",
  "Create a Medical Patient Intake Form with personal details, medical history, current medications, allergies, and insurance information.",
  "Create a Vendor Registration Form for procurement with business details, tax information, compliance documents, and banking details.",
  "Create an Employee Onboarding Form with personal info, emergency contact, banking details, equipment preferences, and work mode.",
];

const AGENT_COLORS: Record<string, string> = {
  "Form Design Agent":      "from-blue-500 to-indigo-500",
  "Validation Agent":       "from-emerald-500 to-teal-500",
  "UX Optimization Agent":  "from-violet-500 to-purple-500",
  "Recommendation Agent":   "from-orange-500 to-amber-500",
};

function AgentCard({ result }: { result: AgentResult }) {
  const color = AGENT_COLORS[result.agent_name] || "from-gray-500 to-gray-600";
  return (
    <div className={cn(
      "flex items-center gap-3 p-3 rounded-xl border transition-all",
      result.status === "completed" && "border-emerald-500/20 bg-emerald-500/5",
      result.status === "running" && "border-[var(--primary)]/20 bg-[var(--primary)]/5 animate-pulse",
      result.status === "error" && "border-red-500/20 bg-red-500/5",
      result.status === "idle" && "border-[var(--border)] opacity-50",
    )}>
      <div className={cn("w-8 h-8 rounded-xl bg-gradient-to-br flex items-center justify-center flex-shrink-0", color)}>
        <Bot className="w-4 h-4 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{result.agent_name}</p>
        {result.output && (
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
            {Object.entries(result.output).map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`).join(" · ")}
          </p>
        )}
        {result.error && <p className="text-xs text-red-400">{result.error}</p>}
      </div>
      <div className="flex items-center gap-2">
        {result.execution_time_ms && (
          <span className="text-xs text-[var(--muted-foreground)]">{result.execution_time_ms}ms</span>
        )}
        {result.status === "running" && <Loader2 className="w-4 h-4 text-[var(--primary)] animate-spin" />}
        {result.status === "completed" && <CheckCircle className="w-4 h-4 text-emerald-500" />}
        {result.status === "error" && <XCircle className="w-4 h-4 text-red-400" />}
      </div>
    </div>
  );
}

function RecommendationCard({
  rec,
  onAdd,
}: {
  rec: RecommendedField;
  onAdd: () => void;
}) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-xl border border-[var(--border)] hover:border-[var(--primary)]/40 transition-all">
      <div className={cn(
        "w-2 h-2 rounded-full mt-2 flex-shrink-0",
        rec.priority === "high" && "bg-red-400",
        rec.priority === "medium" && "bg-yellow-400",
        rec.priority === "low" && "bg-emerald-400",
      )} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{rec.field.label}</p>
        <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{rec.reason}</p>
      </div>
      <button
        onClick={onAdd}
        className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-[var(--primary)]/10 text-[var(--primary)] hover:bg-[var(--primary)]/20 transition-colors flex-shrink-0"
      >
        <Plus className="w-3 h-3" /> Add
      </button>
    </div>
  );
}

export function AIFormBuilder() {
  const router = useRouter();
  const { setSchema, addField } = useFormBuilderStore();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [generatedSchema, setGeneratedSchema] = useState<FormSchema | null>(null);
  const [agentResults, setAgentResults] = useState<AgentResult[]>([]);
  const [recommendations, setRecommendations] = useState<RecommendedField[]>([]);
  const [totalMs, setTotalMs] = useState(0);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }
    setLoading(true);
    setAgentResults([
      { agent_name: "Form Design Agent", status: "running" },
      { agent_name: "Validation Agent", status: "idle" },
      { agent_name: "UX Optimization Agent", status: "idle" },
      { agent_name: "Recommendation Agent", status: "idle" },
    ]);
    setGeneratedSchema(null);

    try {
      const response = await aiApi.generate({ prompt });
      setAgentResults(response.agent_results);
      setRecommendations((response as any).recommendations || []);
      setTotalMs(response.total_time_ms);

      const errorResult = response.agent_results.find((result) => result.status === "error");
      if (errorResult) {
        toast.error(errorResult.error || "AI generation failed while running the agent pipeline.");
        setGeneratedSchema(null);
      } else {
        setGeneratedSchema(response.schema);
        toast.success("Form generated successfully!");
      }
    } catch (err: any) {
      const errMsg = err?.response?.data?.detail || "AI generation failed. Check your NIA API key.";
      toast.error(errMsg);
      setAgentResults((prev) => prev.map((a) => ({ ...a, status: "error" as const, error: errMsg })));
      setGeneratedSchema(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!generatedSchema) return;
    setSaving(true);
    try {
      const form = await formsApi.create({
        name: generatedSchema.form_name,
        description: generatedSchema.description,
        schema: generatedSchema,
      });
      toast.success("Form saved!");
      router.push(`/forms/${form.id}/edit`);
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleEditInBuilder = () => {
    if (!generatedSchema) return;
    setSchema(generatedSchema);
    toast.success("Schema loaded in Manual Builder — switch to the Manual tab to edit");
  };

  const handleAddRecommendation = (rec: RecommendedField) => {
    if (!generatedSchema) return;
    const lastSection = generatedSchema.sections[generatedSchema.sections.length - 1];
    if (!lastSection) return;
    const updated = {
      ...generatedSchema,
      sections: generatedSchema.sections.map((s) =>
        s.id === lastSection.id ? { ...s, fields: [...s.fields, rec.field] } : s
      ),
    };
    setGeneratedSchema(updated);
    setRecommendations((prev) => prev.filter((r) => r.field.id !== rec.field.id));
    toast.success(`"${rec.field.label}" added to form`);
  };

  return (
    <div className="flex gap-6 min-h-[70vh]">
      {/* Left: Generator */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        {/* Prompt Input */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold">AI Form Generator</h3>
              <p className="text-xs text-[var(--muted-foreground)]">Powered by NIA AI (4-agent pipeline)</p>
            </div>
          </div>

          <textarea
            id="ai-prompt-input"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the form you need... e.g. 'Create a job application form with personal info, experience, skills, and certifications'"
            rows={4}
            className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition-all resize-none"
          />

          {/* Example Prompts */}
          <div className="mt-3">
            <p className="text-xs text-[var(--muted-foreground)] mb-2">Try an example:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_PROMPTS.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setPrompt(p)}
                  className="px-2.5 py-1 rounded-full text-xs border border-[var(--border)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors text-[var(--muted-foreground)]"
                >
                  {p.split(" ").slice(0, 5).join(" ")}...
                </button>
              ))}
            </div>
          </div>

          <button
            id="generate-form-btn"
            onClick={handleGenerate}
            disabled={loading || !prompt.trim()}
            className="mt-4 w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Running AI Agents...</>
            ) : (
              <><Sparkles className="w-4 h-4" /> Generate Form with AI</>
            )}
          </button>
        </div>

        {/* Agent Pipeline Status */}
        {agentResults.length > 0 && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold">Agent Pipeline</h4>
              {totalMs > 0 && (
                <span className="text-xs text-[var(--muted-foreground)] font-mono">
                  Total: {(totalMs / 1000).toFixed(1)}s
                </span>
              )}
            </div>
            <div className="space-y-2">
              {agentResults.map((result) => (
                <AgentCard key={result.agent_name} result={result} />
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
            <h4 className="text-sm font-semibold mb-1">💡 Recommended Fields</h4>
            <p className="text-xs text-[var(--muted-foreground)] mb-3">These fields are commonly needed for this type of form</p>
            <div className="space-y-2">
              {recommendations.map((rec) => (
                <RecommendationCard
                  key={rec.field.id}
                  rec={rec}
                  onAdd={() => handleAddRecommendation(rec)}
                />
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        {generatedSchema && (
          <div className="flex gap-3">
            <button
              id="save-generated-form"
              onClick={handleSave}
              disabled={saving}
              className="flex-1 py-3 rounded-xl gradient-primary text-white font-semibold hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Form</>}
            </button>
            <button
              id="edit-in-builder"
              onClick={handleEditInBuilder}
              className="flex-1 py-3 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] font-semibold transition-colors text-sm"
            >
              Edit in Builder
            </button>
          </div>
        )}
      </div>

      {/* Right: Schema Preview */}
      <div className="w-96 flex-shrink-0">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] h-full overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-[var(--border)] flex items-center gap-2 flex-shrink-0">
            <span className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Form Preview</span>
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {generatedSchema ? (
              <FormPreviewPanel schema={generatedSchema} />
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-[var(--muted-foreground)] py-16">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/10 to-purple-500/10 flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8 text-violet-400" />
                </div>
                <p className="font-medium">No form generated yet</p>
                <p className="text-sm mt-1">Enter a prompt above and click Generate</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
