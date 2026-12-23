import type { Metadata } from "next";
import { SettingsForm } from "@/components/SettingsForm";
import { pageUser } from "@/lib/auth";
import { settingsView } from "@/lib/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function Settings() {
  const user = await pageUser();
  return (
    <div className="page page-narrow">
      <div className="page-head">
        <div>
          <h1>Settings</h1>
          <p>AI is optional. Every step works without it.</p>
        </div>
      </div>
      <SettingsForm initial={await settingsView(user)} />
    </div>
  );
}
