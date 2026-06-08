import type { ContextRequest, ContextResponse } from "../types/context";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export async function generateContext(payload: ContextRequest): Promise<ContextResponse> {
  const response = await fetch(`${API_BASE_URL}/api/generate-context`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const detail = await readErrorDetail(response);
    throw new Error(detail ?? "Unable to generate context. Please try again.");
  }

  return response.json() as Promise<ContextResponse>;
}

async function readErrorDetail(response: Response): Promise<string | null> {
  try {
    const data = (await response.json()) as { detail?: unknown };
    if (typeof data.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data.detail) && data.detail.length > 0) {
      return "Please check your input and try again.";
    }
    return null;
  } catch {
    return null;
  }
}
