import { Email } from "../../../drizzle/schema";

export function exportToCSV(emails: Email[], filename: string = "briefings.csv") {
  const headers = ["Sender", "Subject", "Importance", "Received", "Summary"];
  const rows = emails.map((email) => [
    email.sender || "",
    email.subject || "",
    email.importance || "",
    new Date(email.receivedAt).toLocaleString(),
    email.summary || "",
  ]);

  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      row
        .map((cell) => {
          // Escape quotes and wrap in quotes if contains comma
          const escaped = String(cell).replace(/"/g, '""');
          return escaped.includes(",") ? `"${escaped}"` : escaped;
        })
        .join(",")
    ),
  ].join("\n");

  downloadFile(csv, filename, "text/csv");
}

export function exportToJSON(emails: Email[], filename: string = "briefings.json") {
  const json = JSON.stringify(emails, null, 2);
  downloadFile(json, filename, "application/json");
}

export function exportToMarkdown(
  emails: Email[],
  filename: string = "briefings.md"
) {
  const markdown = [
    "# Email Briefings\n",
    `Generated: ${new Date().toLocaleString()}\n`,
    `Total Emails: ${emails.length}\n`,
    "---\n",
    ...emails.map(
      (email) =>
        `## ${email.subject || "No Subject"}\n` +
        `**From:** ${email.sender}\n` +
        `**Importance:** ${email.importance}\n` +
        `**Received:** ${new Date(email.receivedAt).toLocaleString()}\n` +
        `**Summary:** ${email.summary || "No summary available"}\n` +
        "---\n"
    ),
  ].join("\n");

  downloadFile(markdown, filename, "text/markdown");
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
