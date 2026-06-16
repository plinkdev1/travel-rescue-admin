"use client";

import { useState } from "react";
import { useMutation, usePaginatedQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { PageHeader, Card, Badge, Button, TextField, Spinner, Icon } from "@/components/ui";

// Assignable roles. There is NO self-signup — accounts are provisioned here only.
const ROLES: { key: string; desc: string }[] = [
  { key: "owner", desc: "Client owner — superadmin" },
  { key: "admin", desc: "Full console access" },
  { key: "merchant", desc: "Brand portal + own analytics" },
  { key: "spot_owner", desc: "Manages spots + inventory" },
  { key: "agent", desc: "Fulfils orders (partner app)" },
  { key: "driver", desc: "Delivery/pickup legs (driver app)" },
  { key: "servicer", desc: "Services returned kits" },
  { key: "customer", desc: "End customer" },
];

function roleTone(role: string) {
  if (role === "owner" || role === "admin") return "plum" as const;
  if (role === "customer") return "neutral" as const;
  return "brand" as const;
}

export default function Users() {
  const { actorUserId } = useActor();
  const { results: users, status, loadMore } = usePaginatedQuery(
    api.admin.listUsersPaged,
    actorUserId ? { actorUserId } : "skip",
    { initialNumItems: 25 },
  );

  const createUser = useMutation(api.admin.createUser);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roles, setRoles] = useState<string[]>(["customer"]);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const toggle = (r: string) => setRoles((p) => (p.includes(r) ? p.filter((x) => x !== r) : [...p, r]));
  const submit = async () => {
    if (!actorUserId || !email || roles.length === 0) return;
    setBusy(true);
    setError(null);
    setOk(null);
    try {
      await createUser({ actorUserId, email: email.trim(), name: name.trim(), roles: roles as any });
      setOk(`Account created for ${email.trim()}.`);
      setName("");
      setEmail("");
      setRoles(["customer"]);
    } catch {
      setError("Could not create — that email may already have an account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Users & access" subtitle="Provision accounts one by one — there is no self-signup. Only owners/admins can create accounts." />
      <div className="grid grid-cols-1 gap-6 p-8 xl:grid-cols-3">
        <Card className="overflow-hidden xl:col-span-2">
          <div className="border-b border-line px-6 py-4">
            <h2 className="text-lg font-extrabold text-ink">Accounts <span className="text-subtle">· {users.length}{status === "CanLoadMore" || status === "LoadingMore" ? "+" : ""}</span></h2>
          </div>
          {status === "LoadingFirstPage" ? (
            <div className="p-6"><Spinner /></div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
                  <th className="px-6 py-3 font-bold">Name</th>
                  <th className="px-6 py-3 font-bold">Email</th>
                  <th className="px-6 py-3 font-bold">Roles</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u: any) => (
                  <tr key={u._id} className="border-b border-line/60">
                    <td className="px-6 py-3 font-semibold text-ink">
                      {u.name} {u.isDemo ? <Badge tone="neutral">demo</Badge> : null}
                    </td>
                    <td className="px-6 py-3 text-subtle">{u.email ?? "—"}</td>
                    <td className="px-6 py-3">
                      <div className="flex flex-wrap gap-1">
                        {u.roles.map((r: string) => (
                          <Badge key={r} tone={roleTone(r)}>{r}</Badge>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {status === "CanLoadMore" || status === "LoadingMore" ? (
            <div className="border-t border-line p-3 text-center">
              <Button size="sm" variant="secondary" disabled={status === "LoadingMore"} onClick={() => loadMore(25)}>
                {status === "LoadingMore" ? "Loading…" : "Load more"}
              </Button>
            </div>
          ) : null}
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="text-lg font-extrabold text-ink">Create an account</h2>
          <TextField label="Full name" value={name} onChange={setName} placeholder="Ana Silva" />
          <TextField label="Email" value={email} onChange={setEmail} placeholder="ana@client.com" />
          <div>
            <p className="mb-2 text-sm font-semibold text-ink">Roles</p>
            <div className="grid grid-cols-1 gap-1 rounded-tile border border-line p-2">
              {ROLES.map((r) => (
                <label key={r.key} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-canvas">
                  <input type="checkbox" checked={roles.includes(r.key)} onChange={() => toggle(r.key)} />
                  <span className="font-semibold capitalize text-ink">{r.key.replace("_", " ")}</span>
                  <span className="text-xs text-subtle">· {r.desc}</span>
                </label>
              ))}
            </div>
          </div>
          {error ? <p className="text-sm font-semibold text-danger">{error}</p> : null}
          {ok ? <p className="text-sm font-semibold text-success">{ok}</p> : null}
          <Button onClick={submit} disabled={!actorUserId || !email || roles.length === 0 || busy}>
            <Icon name="plus" size={16} /> Create account
          </Button>
          <p className="text-xs text-subtle">The person signs in with this email (one-tap demo aside). No password is set in the PoC; live auth activates with keys.</p>
        </Card>
      </div>
    </>
  );
}
