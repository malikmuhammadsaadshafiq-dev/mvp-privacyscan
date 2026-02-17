export async function askAI(prompt: string, systemPrompt?: string): Promise<string> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, systemPrompt }),
  });
  
  if (!res.ok) throw new Error("AI request failed");
  const data = await res.json();
  return data.result;
}

export function generatePrivacyPolicyPrompt(trackers: string[], cookies: number, url: string): string {
  return `Generate a GDPR and CCPA compliant privacy policy section for a website that uses the following tracking technologies: ${trackers.join(", ")}. 

The website has ${cookies} cookies detected and is located at ${url}.

Include specific disclosure requirements for:
${trackers.map(t => `- ${t}: purpose, data collected, and user rights`).join("\n")}

Format as markdown with clear sections for: Data Collection, Third-Party Services, User Rights, and Contact Information. Be specific about what each tracker does, not generic template language.`;
}