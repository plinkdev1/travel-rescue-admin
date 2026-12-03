"use client";

import { useState } from "react";
import { useMutation, usePaginatedQuery, useQuery } from "convex/react";
import type { FunctionArgs } from "convex/server";
import { api, type Id } from "@/lib/api";
import { useConsole } from "@/lib/console";
import { useRun } from "@/lib/useRun";
import { ago } from "@/lib/format";
import { PageHeader, Card, Badge, Button, EmptyState, Modal, Notice, TextField, Spinner, Icon } from "@/components/ui";

type Role = FunctionArgs<typeof api.invitations.create>["roles"][number];

/** The roles an owner can hand out here (platform staff is invited from the command line only). */
const ROLES: { key: Role; desc: string }[] = [
  { key: "owner", desc: "Runs the business — every permission" },
  { key: "admin", desc: "Every permission in the console" },
  { key: "merchant", desc: "Their own brand's portal and figures" },
  { key: "spot_owner", desc: "Their own spots and stock (partner app)" },
  { key: "agent", desc: "Hands kits over, takes them back (partner app)" },
  { key: "host", desc: "Rents to walk-ins at their place (partner app)" },
  { key: "driver", desc: "Delivery and return legs (driver app)" },
  { key: "servicer", desc: "Inspects and services returned kits (servicer app)" },
];

function roleTone(role: string) {
  if (role === "owner" || role === "admin") return "plum" as const;
  if (role === "customer") return "neutral" as const;
  return "brand" as const;
}

const STATUS_TONE = { active: "success", disabled: "danger", erased: "neutral" } as const;

/**
 * People and their access. There is no "create account" here: an owner invites
 * an address with a role; the person creates their own account with that
 * address — which proves it is theirs — and accepts. Every change is checked by
 * the backend against the signed-in person's own permissions.
 */
export default function Users() {
  const { me, can } = useConsole();
  const { results: users, status, loadMore } = usePaginatedQuery(api.admin.listUsersPaged, {}, { initialNumItems: 25 });
  const invitations = useQuery(api.invitations.list, {});
  // Custom roles are listed only to someone who may read them (roles:manage).
  const customRoles = useQuery(api.admin.listRoles, can("roles:manage") ? {} : "skip");
  const invite = useMutation(api.invitations.create);
  const resend = useMutation(api.invitations.resend);
  const revoke = useMutation(api.invitations.revoke);
  const disable = useMutation(api.admin.disableUser);
  const enable = useMutation(api.admin.enableUser);
  const endSessions = useMutation(api.admin.endUserSessions);
  const { run, busy, error, notice, clear } = useRun();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roles, setRoles] = useState<Role[]>([]);
  const [custom, setCustom] = useState<string[]>([]);
  const [confirmDisable, setConfirmDisable] = useState<{ id: Id<"users">; name: string } | null>(null);

  const toggle = <T,>(list: T[], value: T) => (list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const submit = async () => {
    const address = email.trim();
    const ok = await run(
      "invite",
      () => invite({ email: address, name: name.trim() || undefined, roles, customRoleKeys: custom.length ? custom : undefined }),
      `Invitation sent to ${address}. They create their account with this address and accept it.`,
    );
    if (ok) {
      setName("");
      setEmail("");
      setRoles([]);
      setCustom([]);
    }
  };
  const pending = (invitations ?? []).filter((i) => i.status === "pending");
  const tenantRoles = (customRoles ?? []).filter((r) => !r.isSystem);

  return (
    <>
      <PageHeader title="Users & access" subtitle="Invite people with a role, and manage who can sign in. Nobody can give themselves a role." />
      <div className="grid grid-cols-1 gap-6 p-8 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {error ? <Notice tone="error">{error}</Notice> : null}
          {notice ? <Notice tone="success">{notice}</Notice> : null}

          <Card className="overflow-hidden">
            <div className="border-b border-line px-6 py-4">
              <h2 className="text-lg font-extrabold text-ink">Waiting invitations <span className="text-subtle">· {pending.length}</span></h2>
            </div>
            {invitations === undefined ? (
              <Spinner />
            ) : pending.length === 0 ? (
              <p className="px-6 py-5 text-sm text-subtle">No invitations waiting.</p>
            ) : (
              <ul>
                {pending.map((i) => (
                  <li key={i._id} className="flex flex-wrap items-center gap-3 border-b border-line/60 px-6 py-3 text-sm">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink">{i.name ?? i.email}</p>
                      <p className="text-xs text-subtle">{i.email} · sent {i.sentCount}× · expires {ago(i.expiresAt).replace(" ago", "")}{i.invitedBy ? ` · by ${i.invitedBy}` : ""}</p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {[...i.roles, ...i.customRoleKeys].map((r) => <Badge key={r} tone={roleTone(r)}>{r.replace("_", " ")}</Badge>)}
                    </div>
                    <Button size="sm" variant="ghost" loading={busy === `resend:${i._id}`} disabled={busy !== null} onClick={() => run(`resend:${i._id}`, () => resend({ invitationId: i._id }), `Sent again to ${i.email}.`)}>
                      Resend
                    </Button>
                    <Button size="sm" variant="danger" loading={busy === `revoke:${i._id}`} disabled={busy !== null} onClick={() => run(`revoke:${i._id}`, () => revoke({ invitationId: i._id }), "Invitation withdrawn.")}>
                      Withdraw
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="overflow-hidden">
            <div className="border-b border-line px-6 py-4">
              <h2 className="text-lg font-extrabold text-ink">Accounts <span className="text-subtle">· {users.length}{status === "CanLoadMore" || status === "LoadingMore" ? "+" : ""}</span></h2>
            </div>
            {status === "LoadingFirstPage" ? (
              <Spinner />
            ) : users.length === 0 ? (
              <EmptyState icon="users" title="No accounts yet" />
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-subtle">
                    <th className="px-6 py-3 font-bold">Person</th>
                    <th className="px-6 py-3 font-bold">Roles</th>
                    <th className="px-6 py-3 font-bold">Last sign-in</th>
                    <th className="px-6 py-3 text-right font-bold">Access</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => {
                    const self = u._id === me._id;
                    const fixed = u.isDemo || u.isWalkIn || self;
                    return (
                      <tr key={u._id} className="border-b border-line/60">
                        <td className="px-6 py-3">
                          <p className="font-semibold text-ink">
                            {u.name} {u.isDemo ? <Badge tone="neutral">demo</Badge> : null} {u.isWalkIn ? <Badge tone="neutral">walk-in</Badge> : null} {self ? <Badge tone="brand">you</Badge> : null}
                          </p>
                          <p className="text-xs text-subtle">{u.email ?? "—"}</p>
                        </td>
                        <td className="px-6 py-3">
                          <div className="flex flex-wrap gap-1">
                            {[...u.roles, ...u.customRoleKeys].map((r) => <Badge key={r} tone={roleTone(r)}>{r.replace("_", " ")}</Badge>)}
                          </div>
                        </td>
                        <td className="px-6 py-3 text-subtle">{u.lastSignInAt ? ago(u.lastSignInAt) : "never"}</td>
                        <td className="px-6 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            <Badge tone={STATUS_TONE[u.status as keyof typeof STATUS_TONE] ?? "neutral"}>{u.status}</Badge>
                            {fixed || u.status === "erased" ? null : u.status === "disabled" ? (
                              <Button size="sm" variant="ghost" loading={busy === `enable:${u._id}`} disabled={busy !== null} onClick={() => run(`enable:${u._id}`, () => enable({ userId: u._id }), `${u.name} can sign in again.`)}>
                                Enable
                              </Button>
                            ) : (
                              <>
                                <Button size="sm" variant="ghost" loading={busy === `end:${u._id}`} disabled={busy !== null} onClick={() => run(`end:${u._id}`, () => endSessions({ userId: u._id }), `${u.name} was signed out everywhere.`)}>
                                  Sign out
                                </Button>
                                <Button size="sm" variant="danger" disabled={busy !== null} onClick={() => { clear(); setConfirmDisable({ id: u._id, name: u.name }); }}>
                                  Disable
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {status === "CanLoadMore" || status === "LoadingMore" ? (
              <div className="border-t border-line p-3 text-center">
                <Button size="sm" variant="secondary" loading={status === "LoadingMore"} onClick={() => loadMore(25)}>Load more</Button>
              </div>
            ) : null}
          </Card>
        </div>

        <Card className="h-fit space-y-4 p-6">
          <div className="flex items-center gap-2"><Icon name="send" size={18} /><h2 className="text-lg font-extrabold text-ink">Invite someone</h2></div>
          <TextField label="Name (optional)" value={name} onChange={setName} placeholder="Ana Silva" autoComplete="off" maxLength={80} />
          <TextField label="E-mail address" type="email" value={email} onChange={setEmail} placeholder="ana@example.com" autoComplete="off" inputMode="email" error={email !== "" && !validEmail ? "Enter a valid e-mail address." : null} />
          <fieldset>
            <legend className="mb-2 text-sm font-semibold text-ink">Roles</legend>
            <div className="grid grid-cols-1 gap-1 rounded-tile border border-line p-2">
              {ROLES.map((r) => (
                <label key={r.key} className="flex cursor-pointer items-start gap-2 rounded px-2 py-1.5 text-sm hover:bg-canvas">
                  <input type="checkbox" className="mt-1" checked={roles.includes(r.key)} onChange={() => setRoles((p) => toggle(p, r.key))} />
                  <span><span className="font-semibold capitalize text-ink">{r.key.replace("_", " ")}</span> <span className="text-xs text-subtle">· {r.desc}</span></span>
                </label>
              ))}
              {tenantRoles.map((r) => (
                <label key={r.key} className="flex cursor-pointer items-start gap-2 rounded px-2 py-1.5 text-sm hover:bg-canvas">
                  <input type="checkbox" className="mt-1" checked={custom.includes(r.key)} onChange={() => setCustom((p) => toggle(p, r.key))} />
                  <span><span className="font-semibold text-ink">{r.name}</span> <span className="text-xs text-subtle">· your role · {r.permissions.length} permissions</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <Button full onClick={submit} loading={busy === "invite"} disabled={!validEmail || roles.length + custom.length === 0 || busy !== null}>
            Send invitation
          </Button>
          <p className="text-xs text-subtle">You can only hand out permissions you hold yourself. The invitation is valid for 14 days and can be resent or withdrawn while it waits.</p>
        </Card>
      </div>

      {confirmDisable ? (
        <Modal
          title={`Disable ${confirmDisable.name}?`}
          onClose={() => (busy === null ? setConfirmDisable(null) : undefined)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setConfirmDisable(null)} disabled={busy !== null}>Cancel</Button>
              <Button variant="danger" loading={busy === "disable"} onClick={async () => { await run("disable", () => disable({ userId: confirmDisable.id }), `${confirmDisable.name} can no longer sign in.`); setConfirmDisable(null); }}>
                Disable account
              </Button>
            </>
          }
        >
          <p className="text-sm text-subtle">They are signed out everywhere at once and cannot sign in until the account is enabled again. Nothing is deleted.</p>
        </Modal>
      ) : null}
    </>
  );
}
