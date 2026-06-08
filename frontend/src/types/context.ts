export type Tone = "professional" | "casual" | "technical" | "startup" | "luxury";

export interface ContextRequest {
  input_text: string;
  tone: Tone;
}

export interface ContextResponse {
  one_word_hook: string;
  short_summary: string;
  small_context: string;
  long_context: string;
  tags: string[];
}
