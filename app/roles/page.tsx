"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/lib/api";
import { useActor } from "@/app/providers";
import { PageHeader, Card, Badge, Button, TextField, Spinner, Icon } from "@/components/ui";

const SYSTEM_ROLES = [
  { key: "admin", desc: "Full access to everything." },
  { key: "merchant", desc: "Brand portal, catalogue contribution, own analytics." },
  { key: "spot_owner", desc: "Manage spots, fulfil orders, inventory, own analytics." },
  { key: "agent", desc: "Fulfil orders, broadcast tracking, chat, inventory." },
  { key: "customer", desc: "End-customer — no console permissions." },
];

export default function Roles() {
  const { actorUserId } = useActor();
  const roles = useQuery(api.admin.listRoles, actorUserId ? { actorUserId } : "skip");
  const catalog = useQuery(api.admin.permissionsCatalog, actorUserId ? { actorUserId } : "skip");
  const saveRole = useMutation(api.admin.saveRole);

  const [key, setKey] = useState("");
  const [name, setName] = useState("");
  const [perms, setPerms] = useState<string[]>([]);

  const toggle = (v: string) => setPerms((p) => (p.includes(v) ? p.filter((x) => x !== v) : [...p, v]));
  const create = async () => {
    if (!actorUserId || !key || !name) return;
    await saveRole({ actorUserId, key: key.toLowerCase().replace(/\s+/g, "_"), name, permissions: perms });
    setKey(""); setName(""); setPerms([]);
  };

  return (
    <>
      <PageHeader title="Roles & access" subtitle="System roles + tenant-defined custom roles. Enforced server-side on every action." />
      <div className="grid grid-cols-1 gap-6 p-8 lg:grid-cols-2">
        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="mb-3 text-lg font-extrabold text-ink">System roles</h2>
            <div className="space-y-2">
              {SYSTEM_ROLES.map((r) => (
                <div key={r.key} className="flex items-start gap-3 rounded-tile bg-canvas px-4 py-3">
                  <Icon name="shield" size={18} />
                  <div>
                    <p className="font-bold capitalize text-ink">{r.key.replace("_", " ")} <Badge tone="neutral">system</Badge></p>
                    <p className="text-xs text-subtle">{r.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="mb-3 text-lg font-extrabold text-ink">Custom roles</h2>
            {!roles ? (
              <Spinner />
            ) : roles.length === 0 ? (
              <p className="text-sm text-subtle">No custom roles yet.</p>
            ) : (
              <div className="space-y-2">
                {roles.map((r: any) => (
                  <div key={r._id} className="rounded-tile bg-canvas px-4 py-3">
                    <p className="font-bold text-ink">{r.name} <span className="text-subtle">· {r.key}</span></p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {r.permissions.map((p: string) => (
                        <span key={p} className="rounded-pill bg-white px-2 py-0.5 text-xs font-semibold text-subtle">{p}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <Card className="space-y-4 p-6">
          <h2 className="text-lg font-extrabold text-ink">Create a custom role</h2>
          <div className="grid grid-cols-2 gap-3">
            <TextField label="Name" value={name} onChange={setName} placeholder="Regional Manager" />
            <TextField label="Key" value={key} onChange={setKey} placeholder="regional_manager" />
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-ink">Permissions</p>
            {!catalog ? (
              <Spinner />
            ) : (
              <div className="grid max-h-72 grid-cols-1 gap-1 overflow-auto rounded-tile border border-line p-2 sm:grid-cols-2">
                {catalog.map((c: any) => (
                  <label key={c.value} className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm hover:bg-canvas">
                    <input type="checkbox" checked={perms.includes(c.value)} onChange={() => toggle(c.value)} />
                    <span className="text-ink">{c.value}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
          <Button onClick={create} disabled={!actorUserId || !key || !name}><Icon name="plus" size={16} /> Create role</Button>
        </Card>
      </div>
    </>
  );
}
