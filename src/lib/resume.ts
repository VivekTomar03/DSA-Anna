// Reads a resume PDF, strips contact details and writes a short profile summary.
import "server-only";
import { extractText, getDocumentProxy } from "unpdf";
import { ApiError } from "./errors";
import { LANGUAGE_LABELS, type Level, type User } from "./types";

export const MAX_RESUME_BYTES = 2_000_000;

export function redact(text: string): string {
  return text
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "[email]")
    .replace(/\b(https?:\/\/|www\.)\S+/gi, "[link]")
    .replace(/\b(linkedin\.com|github\.com)\/\S+/gi, "[link]")
    .replace(/\+?\d[\d\s().-]{7,}\d/g, (match) => (match.replace(/\D/g, "").length >= 10 ? "[phone]" : match));
}

export async function readResume(bytes: Uint8Array): Promise<string> {
  if (Buffer.from(bytes.subarray(0, 5)).toString() !== "%PDF-") throw new ApiError(400, "Upload the resume as a PDF.");
  try {
    const pdf = await getDocumentProxy(bytes);
    const { text } = await extractText(pdf, { mergePages: true });
    return redact(text).replace(/\s+/g, " ").trim().slice(0, 12_000);
  } catch {
    throw new ApiError(400, "That PDF could not be read.");
  }
}

const SKILLS = [
  "JavaScript", "TypeScript", "Python", "Java", "C++", "C#", "Go", "React", "Angular", "Node.js", "Express",
  "Spring", "Django", "Flask", "SQL", "MongoDB", "PostgreSQL", "AWS", "Docker", "Kubernetes",
  "Data Structures", "Algorithms", "System Design", "Machine Learning",
];

export function skillsIn(text: string): string[] {
  return SKILLS.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?<![A-Za-z])${escaped}(?![A-Za-z+#])`, "i").test(text);
  });
}

const EXPERIENCE_TEXT = { student: "Student", "0-1": "Under 1 year of work", "1-3": "1 to 3 years of work", "3+": "Over 3 years of work" };

/** The summary used when there is no AI. */
export function plainSummary(user: User, resumeText: string): { summary: string; level: Level } {
  const { experience, language, level } = user.profile;
  const skills = skillsIn(resumeText);
  const summary = [
    `${EXPERIENCE_TEXT[experience]}. Practises in ${LANGUAGE_LABELS[language]}. Self-rated ${level}.`,
    skills.length ? `Resume mentions: ${skills.slice(0, 10).join(", ")}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
  const suggested: Level = experience === "3+" ? "advanced" : experience === "1-3" ? "intermediate" : "beginner";
  return { summary, level: suggested };
}
