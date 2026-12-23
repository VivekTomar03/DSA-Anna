"use client";

import { ExternalLink } from "lucide-react";
import { useEffect, useState } from "react";
import type { SettingsView } from "@/lib/settings";
import type { ProviderId } from "@/lib/types";
import { get, message, post } from "./api";

const KEY_PAGES: Record<ProviderId, { url: string; placeholder: string }> = {
  gemini: { url: "https://aistudio.google.com/apikey", placeholder: "AIza..." },
  groq: { url: "https://console.groq.com/keys", placeholder: "gsk_..." },
  openai: { url: "https://platform.openai.com/api-keys", placeholder: "sk-..." },
  anthropic: { url: "https://platform.claude.com/settings/keys", placeholder: "sk-ant-..." },
};

type Model = { id: string; label: string };

export function SettingsForm({ initial }: { initial: SettingsView }) {
  const [settings, setSettings] = useState(initial);
  const [keys, setKeys] = useState<Partial<Record<ProviderId, string>>>({});
  const [models, setModels] = useState<Model[]>([]);
  const [busy, setBusy] = useState("");
  const [status, setStatus] = useState<{ tone: string; text: string } | null>(null);
  const active = settings.provider;

  useEffect(() => {
    if (active === "off") return setModels([]);
    let current = true;
    get<{ models: Model[] }>(`/api/settings/models?provider=${active}`)
      .then((reply) => current && setModels(reply.models))
      .catch((cause) => current && setStatus({ tone: "notice-bad", text: message(cause) }));
    return () => {
      current = false;
    };
  }, [active]);

  async function act(id: string, task: () => Promise<{ settings: SettingsView }>, done: string) {
    setBusy(id);
    setStatus(null);
    try {
      const reply = await task();
      setSettings(reply.settings);
      setStatus({ tone: "notice-good", text: done });
    } catch (cause) {
      setStatus({ tone: "notice-bad", text: message(cause) });
    } finally {
      setBusy("");
    }
  }

  const save = (change: Partial<{ provider: ProviderId | "off"; model: string; lang: string }>, done: string) =>
    act("prefs", () => post("/api/settings", { provider: active, model: settings.model, lang: settings.lang, ...change }, "PUT"), done);

  return (
    <div className="stack-lg">
      {status && (
        <p className={`notice ${status.tone}`} role="status">
          {status.text}
        </p>
      )}

      <section className="panel">
        <div className="panel-head">
          <h2>AI provider</h2>
          <span className="label">{active === "off" ? "AI is off" : "AI is on"}</span>
        </div>
        <div className="panel-body stack">
          <p className="muted small">
            Add your own key to switch AI on. It is stored encrypted and never sent back to this page. Usage is billed by
            your provider.
          </p>
          <div className="provider-list">
            {settings.providers.map((provider) => (
              <div className="provider" key={provider.id} data-active={active === provider.id}>
                <div className="provider-head">
                  <strong className="grow">{provider.label}</strong>
                  {provider.last4 ? <span className="chip">key ••••{provider.last4}</span> : <span className="muted small">no key</span>}
                  {active === provider.id && <span className="chip good">in use</span>}
                  {provider.last4 && active !== provider.id && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={!!busy}
                      onClick={() =>
                        act(
                          provider.id,
                          async () => {
                            const { models: list } = await get<{ models: Model[] }>(`/api/settings/models?provider=${provider.id}`);
                            return post("/api/settings", { provider: provider.id, model: list[0].id, lang: settings.lang }, "PUT");
                          },
                          `Now using ${provider.label}.`,
                        )
                      }
                    >
                      Use this
                    </button>
                  )}
                  {provider.last4 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-quiet btn-danger"
                      disabled={!!busy}
                      onClick={() =>
                        act(provider.id, () => post(`/api/settings/key?provider=${provider.id}`, undefined, "DELETE"), "Key removed.")
                      }
                    >
                      Remove key
                    </button>
                  )}
                </div>
                <form
                  className="provider-body row"
                  onSubmit={(event) => {
                    event.preventDefault();
                    act(
                      provider.id,
                      async () => {
                        const reply = await post<{ settings: SettingsView; models: Model[] }>("/api/settings/key", {
                          provider: provider.id,
                          key: keys[provider.id],
                        });
                        setModels(reply.models);
                        setKeys((current) => ({ ...current, [provider.id]: "" }));
                        return reply;
                      },
                      `${provider.label} key checked and saved. AI is on.`,
                    );
                  }}
                >
                  <input
                    className="input mono grow"
                    type="password"
                    autoComplete="off"
                    aria-label={`${provider.label} API key`}
                    placeholder={provider.last4 ? "Replace the key" : KEY_PAGES[provider.id].placeholder}
                    value={keys[provider.id] ?? ""}
                    onChange={(event) => setKeys((current) => ({ ...current, [provider.id]: event.target.value }))}
                  />
                  <button type="submit" className="btn btn-primary" disabled={!!busy || !keys[provider.id]?.trim()}>
                    {busy === provider.id ? "Checking..." : "Save key"}
                  </button>
                  <a className="small" href={KEY_PAGES[provider.id].url} target="_blank" rel="noreferrer">
                    Get a key <ExternalLink size={11} aria-hidden />
                  </a>
                </form>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Preferences</h2>
          {active !== "off" && (
            <button type="button" className="btn btn-sm" disabled={!!busy} onClick={() => save({ provider: "off" }, "AI is off.")}>
              Turn AI off
            </button>
          )}
        </div>
        <div className="panel-body stack">
          {active !== "off" && (
            <label className="field">
              <span>Model</span>
              <select className="select" value={settings.model} disabled={!!busy} onChange={(e) => save({ model: e.target.value }, "Model saved.")}>
                {!models.some((model) => model.id === settings.model) && <option value={settings.model}>{settings.model}</option>}
                {models.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.label}
                  </option>
                ))}
              </select>
              <span className="hint-text">For notebook photos, pick a model that can read images.</span>
            </label>
          )}
          <label className="field">
            <span>Tutor language</span>
            <select className="select" value={settings.lang} disabled={!!busy} onChange={(e) => save({ lang: e.target.value }, "Language saved.")}>
              <option value="hinglish">Hinglish</option>
              <option value="english">English</option>
            </select>
          </label>
          {active !== "off" && (
            <p className="muted small">
              AI calls today: {settings.used} of {settings.limit}.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
