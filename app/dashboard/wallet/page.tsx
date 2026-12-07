import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { getUserTransactions } from "@/lib/orders";
import { Tokens } from "@/components/Price";
import { TOKEN } from "@/lib/tokens";
import { TopUpForm } from "@/components/dashboard/TopUpForm";

export const metadata: Metadata = {
  title: "HIGHLAND TOKENS",
  robots: { index: false, follow: false },
};

export default async function WalletPage() {
  const user = (await getCurrentUser())!;
  const topups = (await getUserTransactions(user.id))
    .filter((t) => t.type === "topup")
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="corner-brackets rounded-xl border border-gold/25 bg-card p-6 shadow-glow-soft">
        <p className="engraved text-[10px] text-sage">Your {TOKEN.name}</p>
        <Tokens minor={user.balanceMinor} className="mt-1 block text-4xl text-gold" />
        <p className="mt-2 text-sm text-sage">Spend tokens on skins at checkout. Unused purchased tokens can be refunded on request — see the {TOKEN.name} Policy.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 font-display text-lg font-semibold text-parchment">Buy {TOKEN.name}</h2>
          <TopUpForm />
        </div>

        <div>
          <h2 className="mb-3 font-display text-lg font-semibold text-parchment">Recent token purchases</h2>
          <div className="card-surface p-4">
            {topups.length === 0 ? (
              <p className="py-6 text-center text-sm text-sage">No token purchases yet.</p>
            ) : (
              <ul className="divide-y divide-hairline">
                {topups.map((t) => (
                  <li key={t.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm text-parchment">{t.description}</p>
                      <p className="text-xs text-sage">
                        {new Date(t.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <Tokens minor={t.amountMinor} className="text-profit" />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
