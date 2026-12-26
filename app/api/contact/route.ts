// app/api/contact/route.ts
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* ------------------------- Anti-abuse ------------------------- */
// Hosts allowed to POST this form (Origin/Referer must match in production)
const ALLOWED_HOSTS = ["jashtechno.com", "www.jashtechno.com"];

// In-memory rate limiter. Survives per warm instance (Vercel Fluid keeps
// instances warm), resets on cold start. Good enough to kill bursts.
const PER_IP_LIMIT = 3;          // max submissions per IP...
const PER_IP_WINDOW_MS = 10 * 60 * 1000; // ...per 10 minutes
const GLOBAL_LIMIT = 20;         // max emails this instance sends...
const GLOBAL_WINDOW_MS = 60 * 60 * 1000; // ...per hour (circuit breaker)

const ipHits = new Map<string, number[]>();
let globalHits: number[] = [];

function allow(ip: string): boolean {
  const now = Date.now();
  globalHits = globalHits.filter((t) => now - t < GLOBAL_WINDOW_MS);
  if (globalHits.length >= GLOBAL_LIMIT) return false;

  const hits = (ipHits.get(ip) ?? []).filter((t) => now - t < PER_IP_WINDOW_MS);
  if (hits.length >= PER_IP_LIMIT) return false;

  hits.push(now);
  ipHits.set(ip, hits);
  globalHits.push(now);
  if (ipHits.size > 5000) ipHits.clear(); // memory guard
  return true;
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

function sameOrigin(req: Request): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  const source = req.headers.get("origin") ?? req.headers.get("referer");
  if (!source) return false; // browsers always send Origin on fetch POST; scripts often don't
  try {
    return ALLOWED_HOSTS.includes(new URL(source).hostname);
  } catch {
    return false;
  }
}

/* ------------------------- Helpers ------------------------- */
function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function clampLen(s: string, max: number) {
  return s.length > max ? s.slice(0, max) : s;
}
async function safeJson<T = any>(req: Request): Promise<T | null> {
  try { return (await req.json()) as T; } catch { return null; }
}

/* --------------------------- GET --------------------------- */
export async function GET() {
  const envOk =
    !!process.env.SMTP_HOST &&
    !!process.env.SMTP_USER &&
    !!process.env.SMTP_PASS &&
    !!process.env.CONTACT_TO_EMAIL;

  return NextResponse.json({
    service: "contact-api",
    ok: envOk,
    version: "smtp-v4-hardened",
  });
}

/* --------------------------- POST --------------------------- */
type Payload = {
  name?: string;
  email?: string;
  category?: string;
  message?: string;
  website?: string; // honeypot
};

export async function POST(req: Request) {
  // 1. Cross-origin / scripted posts: pretend success, send nothing.
  if (!sameOrigin(req)) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const body = (await safeJson<Payload>(req)) || {};
  const name = clampLen((body.name ?? "").trim(), 100);
  const email = clampLen((body.email ?? "").trim(), 120);
  const category = clampLen((body.category ?? "").trim(), 60);
  const message = clampLen((body.message ?? "").trim(), 3000);
  const website = (body.website ?? "").trim();

  // 2. Honeypot: pretend success, send nothing.
  if (website) return NextResponse.json({ ok: true }, { status: 200 });

  if (!name || !email || !category || !message) {
    return NextResponse.json({ detail: "Missing required fields." }, { status: 400 });
  }
  if (!isValidEmail(email)) {
    return NextResponse.json({ detail: "Invalid email address." }, { status: 400 });
  }

  // 3. Rate limit per IP + global circuit breaker.
  if (!allow(clientIp(req))) {
    return NextResponse.json(
      { detail: "Too many messages right now. Please email jash@jashtechno.com directly." },
      { status: 429 }
    );
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to   = process.env.CONTACT_TO_EMAIL;

  if (!host || !user || !pass || !to) {
    return NextResponse.json(
      { detail: "Server misconfigured: missing SMTP envs." },
      { status: 500 }
    );
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: false,
    requireTLS: true,
    auth: { user, pass },
  });

  if (process.env.NODE_ENV !== "production") {
    try { await transporter.verify(); }
    catch (e: any) {
      console.error("SMTP verify failed:", e?.message || e);
      return NextResponse.json(
        { detail: "SMTP connection failed. Check host/port/user/pass." },
        { status: 500 }
      );
    }
  }

  const subject = `New inquiry (${category}) from ${name}`;
  const html = `
    <h2>New Contact Inquiry</h2>
    <p><strong>Name:</strong> ${escapeHtml(name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    <p><strong>Category:</strong> ${escapeHtml(category)}</p>
    <p><strong>Message:</strong></p>
    <pre style="white-space:pre-wrap;font-family:system-ui,Segoe UI,Roboto,Arial,sans-serif;">${escapeHtml(message)}</pre>
  `;

  try {
    await transporter.sendMail({
      from: `"Jash Techno" <${user}>`,
      to,
      replyTo: email,
      subject,
      html,
      text: `New Contact Inquiry

Name: ${name}
Email: ${email}
Category: ${category}

Message:
${message}`,
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (e: any) {
    console.error("sendMail failed:", e?.message || e);
    return NextResponse.json(
      { detail: "Email send failed. If using Zoho, ensure From equals SMTP_USER and password is an App Password." },
      { status: 500 }
    );
  }
}

/* ------------------------- Utils ------------------------- */
function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
