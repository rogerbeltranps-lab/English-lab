// 🔒 A web exam locked until ▶ Start (Roger, 5 Dec 2026: "build it"; docs/REQUIREMENTS.md § 6.8). build.mjs (and the real-use test
// 33-exam-locked) turn the readable EL_EXAM into the one data/exam.js publishes: the papers (texts, questions, writing tasks) and the
// listening's title, about and script are encrypted with AES-256-GCM into `lock` = {v: 1, iv, ct, papers: {paper: number of items}};
// the audio file's place (src), its plays and link stay readable. ct = ciphertext + GCM tag, base64url; k = the key, 32 bytes base64url.
// The page opens it with ELExamSeal.unlock (shared/js/el-exam-seal.js) once it can read examSeal/{key}.k (firestore.rules).
import crypto from "node:crypto";
const SECTIONS = ["listening", "reading", "vocabulary", "grammar", "writing"];
const AU_OPEN = ["src", "plays", "link"];
export const newLockKey = () => crypto.randomBytes(32).toString("base64url");
export function lockExam(X, k) {
  const audioOpen = X.audio ? Object.fromEntries(Object.entries(X.audio).filter(([n]) => AU_OPEN.includes(n))) : null;
  const audioLocked = X.audio ? Object.fromEntries(Object.entries(X.audio).filter(([n]) => !AU_OPEN.includes(n))) : {};
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", Buffer.from(k, "base64url"), iv);
  const ct = Buffer.concat([c.update(JSON.stringify({ papers: X.papers, audio: audioLocked }), "utf8"), c.final(), c.getAuthTag()]);
  const lock = { v: 1, iv: iv.toString("base64url"), ct: ct.toString("base64url"),
    papers: Object.fromEntries(Object.entries(X.papers).map(([p, P]) => [p, SECTIONS.reduce((a, s) => a + ((P.sections || {})[s] || []).length, 0)])) };   // only how many items: the rules screen says it
  const out = {};
  for (const [n, v] of Object.entries(X)) {
    if (n === "papers") continue;
    if (n === "audio") { if (audioOpen) out.audio = audioOpen; continue; }
    out[n] = v; if (n === "pass") out.lock = lock;
  }
  if (!out.lock) out.lock = lock;
  return out;
}
