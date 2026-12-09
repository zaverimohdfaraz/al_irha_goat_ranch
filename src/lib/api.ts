import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getSession, type Session } from "./auth";
import { connectDB, isDbConfigured } from "./db";
import { Admin } from "@/models";

export class ApiError extends Error {
  constructor(public status: number, message: string, public fields?: Record<string, string>) {
    super(message);
  }
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/** Every admin route handler goes through this: auth check + consistent error responses. */
export function adminRoute<C>(fn: (req: Request, ctx: C, session: Session) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    try {
      const session = await getSession();
      if (!session) throw new ApiError(401, "Your session has expired. Please sign in again.");
      if (!isDbConfigured()) throw new ApiError(503, "Database is not configured. Set MONGODB_URI in your environment.");
      await connectDB();
      // Server-side session check: the account must still exist and the session must not be revoked.
      const admin = await Admin.findById(session.sub).select("sessionVersion role").lean();
      if (!admin || (admin.sessionVersion ?? 1) !== session.ver) throw new ApiError(401, "Your session has ended. Please sign in again.");
      return await fn(req, ctx, { ...session, role: admin.role ?? "owner" });
    } catch (err) {
      return toErrorResponse(err);
    }
  };
}

export function toErrorResponse(err: unknown) {
  if (err instanceof ApiError) {
    return NextResponse.json({ error: err.message, fields: err.fields }, { status: err.status });
  }
  if (err instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of err.issues) fields[issue.path.join(".") || "form"] = issue.message;
    const first = err.issues[0];
    return NextResponse.json(
      { error: first ? `${first.path.join(".") || "Form"}: ${first.message}` : "Please check the form.", fields },
      { status: 400 }
    );
  }
  const e = err as { code?: number; keyValue?: Record<string, unknown>; name?: string; message?: string };
  if (e?.code === 11000) {
    const key = Object.keys(e.keyValue ?? {})[0] ?? "value";
    return NextResponse.json({ error: `That ${key} is already in use. Please choose another.` }, { status: 409 });
  }
  if (e?.name === "CastError") {
    return NextResponse.json({ error: "Item not found." }, { status: 404 });
  }
  console.error(err);
  return NextResponse.json({ error: "Something went wrong on the server. Please try again." }, { status: 500 });
}

export async function readJson(req: Request) {
  try {
    return await req.json();
  } catch {
    throw new ApiError(400, "Invalid request body.");
  }
}
