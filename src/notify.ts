import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const OPENCLAW = "/home/admin/projects/secretary/openclaw-source/openclaw.mjs";

export async function sendWhatsApp(
  _gatewayUrl: string,
  _token: string,
  to: string,
  text: string,
): Promise<void> {
  // Split long messages into chunks (WhatsApp limit ~65k chars, but keep reasonable)
  const chunks = chunkMessage(text, 3000);

  for (const chunk of chunks) {
    const { stderr } = await execFileAsync("node", [
      OPENCLAW,
      "message", "send",
      "--channel", "whatsapp",
      "--target", `+${to}`,
      "--message", chunk,
    ], { timeout: 20_000 });

    if (stderr && !stderr.includes("✅") && !stderr.includes("Doctor warnings") && !stderr.includes("State dir migration")) {
      process.stderr.write(`[monitor] send warning: ${stderr.trim()}\n`);
    }
  }
}

function chunkMessage(text: string, maxLen: number): string[] {
  if (text.length <= maxLen) return [text];
  const chunks: string[] = [];
  let remaining = text;
  while (remaining.length > 0) {
    if (remaining.length <= maxLen) {
      chunks.push(remaining);
      break;
    }
    // Try to split at newline
    let cutAt = remaining.lastIndexOf("\n", maxLen);
    if (cutAt < maxLen / 2) cutAt = maxLen;
    chunks.push(remaining.slice(0, cutAt));
    remaining = remaining.slice(cutAt).trimStart();
  }
  return chunks;
}
