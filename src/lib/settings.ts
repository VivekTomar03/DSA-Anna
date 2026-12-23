import "server-only";
import { dailyLimit, providerList, usedToday } from "./ai";
import type { ProviderId, TutorLang, User } from "./types";

export type SettingsView = {
  provider: ProviderId | "off";
  model: string;
  lang: TutorLang;
  providers: { id: ProviderId; label: string; last4: string | null }[];
  used: number;
  limit: number;
};

/** What the settings screen may see: never a key, only its last four characters. */
export async function settingsView(user: User): Promise<SettingsView> {
  return {
    provider: user.ai.provider,
    model: user.ai.model,
    lang: user.ai.lang,
    providers: providerList().map((item) => ({ ...item, last4: user.ai.keys[item.id]?.last4 ?? null })),
    used: await usedToday(user.id),
    limit: dailyLimit(),
  };
}
