import { Clipboard, Loader2, Sparkles } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";

import { generateContext } from "./services/contextApi";
import type { ContextResponse, Tone } from "./types/context";

const tones: Tone[] = ["professional", "casual", "technical", "startup", "luxury"];

const resultLabels: Record<keyof ContextResponse, string> = {
  one_word_hook: "One Word Hook",
  short_summary: "Short Summary",
  small_context: "Small Context",
  long_context: "Long Context",
  tags: "Tags",
};

function App() {
  const [inputText, setInputText] = useState("");
  const [tone, setTone] = useState<Tone>("professional");
  const [result, setResult] = useState<ContextResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const charactersRemaining = useMemo(() => 3000 - inputText.length, [inputText.length]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setCopiedKey(null);

    if (inputText.trim().length < 5) {
      setError("Enter at least 5 characters before generating context.");
      return;
    }

    setIsLoading(true);
    try {
      const generated = await generateContext({ input_text: inputText.trim(), tone });
      setResult(generated);
    } catch (apiError) {
      const message = apiError instanceof Error ? apiError.message : "Something went wrong.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  async function copyValue(key: keyof ContextResponse, value: string | string[]) {
    const text = Array.isArray(value) ? value.join(", ") : value;
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  }

  return (
    <main className="min-h-screen bg-[#f7f8fb] text-slate-950">
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">AI Context Generator</p>
            <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-normal text-slate-950 sm:text-5xl">
              Turn rough text into structured context.
            </h1>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600 shadow-sm">
            <Sparkles className="h-4 w-4 text-teal-700" aria-hidden="true" />
            Mock AI ready
          </div>
        </header>

        <div className="grid flex-1 gap-6 py-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <form
            onSubmit={handleSubmit}
            className="flex h-fit flex-col gap-5 rounded-lg border border-slate-200 bg-white p-4 shadow-panel sm:p-6"
          >
            <div className="flex flex-col gap-2">
              <label htmlFor="input_text" className="text-sm font-semibold text-slate-800">
                Source Text
              </label>
              <textarea
                id="input_text"
                value={inputText}
                onChange={(event) => setInputText(event.target.value.slice(0, 3000))}
                placeholder="Paste a sentence, product idea, paragraph, or rough note..."
                className="min-h-[260px] resize-y rounded-md border border-slate-300 bg-white px-4 py-3 text-base leading-7 text-slate-900 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
              />
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Minimum 5 characters</span>
                <span className={charactersRemaining < 100 ? "font-semibold text-rose-700" : ""}>
                  {charactersRemaining} left
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              <div className="flex flex-col gap-2">
                <label htmlFor="tone" className="text-sm font-semibold text-slate-800">
                  Tone
                </label>
                <select
                  id="tone"
                  value={tone}
                  onChange={(event) => setTone(event.target.value as Tone)}
                  className="h-11 rounded-md border border-slate-300 bg-white px-3 text-sm capitalize text-slate-900 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
                >
                  {tones.map((toneOption) => (
                    <option key={toneOption} value={toneOption}>
                      {toneOption}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-teal-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
                {isLoading ? "Generating" : "Generate"}
              </button>
            </div>

            {error ? (
              <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
                {error}
              </div>
            ) : null}
          </form>

          <section className="min-h-[420px] rounded-lg border border-slate-200 bg-white p-4 shadow-panel sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-slate-950">Generated Context</h2>
                <p className="mt-1 text-sm text-slate-500">Each field is ready to copy into your next workflow.</p>
              </div>
            </div>

            {result ? (
              <div className="grid gap-4">
                {(Object.entries(result) as [keyof ContextResponse, string | string[]][]).map(([key, value]) => (
                  <article key={key} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <div className="mb-3 flex items-start justify-between gap-3">
                      <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-slate-600">{resultLabels[key]}</h3>
                      <button
                        type="button"
                        onClick={() => copyValue(key, value)}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:border-teal-600 hover:text-teal-700"
                        aria-label={`Copy ${resultLabels[key]}`}
                        title={`Copy ${resultLabels[key]}`}
                      >
                        <Clipboard className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    {Array.isArray(value) ? (
                      <div className="flex flex-wrap gap-2">
                        {value.map((tag) => (
                          <span key={tag} className="rounded-md bg-white px-3 py-1 text-sm font-medium text-slate-700 ring-1 ring-slate-200">
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap text-sm leading-6 text-slate-800 sm:text-base">{value}</p>
                    )}
                    {copiedKey === key ? <p className="mt-3 text-xs font-semibold text-teal-700">Copied</p> : null}
                  </article>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[320px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 text-center">
                <p className="max-w-md text-sm leading-6 text-slate-500">
                  Add source text, choose a tone, and generate context outputs for hooks, summaries, longer descriptions, and tags.
                </p>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}

export default App;
