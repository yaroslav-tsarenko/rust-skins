import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { topUp } from "@/lib/orders";
import { toGbpMinor, formatAmount, type CurrencyCode } from "@/lib/currency";

export const runtime = "nodejs";

const schema = z.object({
  amount: z.number().finite().positive().max(100000),
  currency: z.enum(["GBP", "EUR", "USD"]),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid amount" }, { status: 400 });
  }

  // Fiat paid → HIGHLAND TOKENS credited (1 base minor unit = 1 HT).
  const code = parsed.data.currency as CurrencyCode;
  const tokens = toGbpMinor(parsed.data.amount, code);
  if (!Number.isFinite(tokens) || tokens <= 0) {
    return NextResponse.json({ error: "Enter a valid amount" }, { status: 400 });
  }

  const balanceMinor = await topUp(user.id, tokens, formatAmount(parsed.data.amount, code));
  return NextResponse.json({ ok: true, balanceMinor });
}
