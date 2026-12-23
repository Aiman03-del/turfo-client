"use client";
// ============================================================
// Admin page: users (role/block) + payments
// ============================================================
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Ban, Search } from "lucide-react";
import { api } from "@/lib/api";
import { money } from "@/lib/format";
import AuthGate from "@/components/auth/AuthGate";
import { Empty, ErrorState, Fade, Loading, Notice, PageHead, StatusBadge } from "@/components/ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useConfirm } from "@/components/ui/dialog";

// Small Previous/Next pager for the admin tables.
function Pager({ page, totalPages, total, onPage }) {
  if (!totalPages || totalPages < 2) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="muted">Page {page} of {totalPages} · {total} total</span>
      <span className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1}
                onClick={() => onPage(page - 1)}>Previous</Button>
        <Button variant="outline" size="sm" disabled={page >= totalPages}
                onClick={() => onPage(page + 1)}>Next</Button>
      </span>
    </div>
  );
}

// Admin: all users (change role / block-unblock) + all payments.
// You cannot change your own role or block yourself from here.
function Admin({ user }) {
  const [search, setSearch] = useState("");
  const [userPage, setUserPage] = useState(1);
  const [paymentPage, setPaymentPage] = useState(1);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");
  const queryClient = useQueryClient();
  const { ask, confirmDialog } = useConfirm();

  const users = useQuery({
    queryKey: ["admin-users", search, userPage],
    queryFn: () => api(`/admin/users?q=${encodeURIComponent(search)}&page=${userPage}&limit=10`),
    placeholderData: (prev) => prev,
  });
  const payments = useQuery({
    queryKey: ["admin-payments", paymentPage],
    queryFn: () => api(`/admin/payments?page=${paymentPage}&limit=10`),
    placeholderData: (prev) => prev,
  });

  const updateUser = useMutation({
    mutationFn: ({ id, body }) => api(`/admin/users/${id}`, {
      method: "PUT", body: JSON.stringify(body),
    }),
    onSuccess: (_data, { label }) => {
      setActionError("");
      setNotice(label || "User updated.");
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (e) => { setNotice(""); setActionError(e.message); },
  });

  const visibleUsers = users.data?.users || [];

  return (
    <>
      {confirmDialog}
      <PageHead title="Admin" subtitle="Manage users, roles, blocked accounts and payments." />
      {actionError && <div className="mb-6"><Notice tone="error">{actionError}</Notice></div>}
      {notice && <div className="mb-6"><Notice tone="success">{notice}</Notice></div>}

      <Fade>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                    {/* ===== Users Section: role change + block/unblock ===== */}
      <h2 className="text-2xl font-bold">Users</h2>
          <label className="relative basis-full sm:basis-auto">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
            <span className="sr-only">Search users</span>
            <Input value={search} onChange={(e) => { setSearch(e.target.value); setUserPage(1); }}
                   placeholder="Search name, email, role…" className="w-full py-2.5 pl-10 sm:w-64" />
          </label>
        </div>

        {users.isPending ? <Loading label="Loading users…" />
          : users.isError ? <ErrorState message={users.error.message} onRetry={users.refetch} />
          : visibleUsers.length === 0 ? (
            <Empty title="No users found" text="Try a different search." />
          ) : (
            <>
            {/* Mobile/tablet: cards (tables need desktop width) */}
            <div className="grid gap-4 lg:hidden">
              {visibleUsers.map((u) => {
                const isSelf = String(u._id) === String(user.id);
                return (
                  <Card key={u._id} className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold break-words">{u.name}{isSelf && <span className="muted font-normal"> (you)</span>}</p>
                        <p className="muted text-sm break-all">{u.email}</p>
                      </div>
                      {u.isBlocked ? <Badge variant="danger">Blocked</Badge> : <Badge variant="success">Active</Badge>}
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <label>
                        <span className="sr-only">Role for {u.name}</span>
                        <Select value={u.role} disabled={isSelf || updateUser.isPending}
                                ariaLabel={`Role for ${u.name}`} className="w-36 py-2"
                                onValueChange={(role) => updateUser.mutate({
                                  id: u._id, body: { role },
                                  label: `${u.name}’s role is now ${role[0].toUpperCase() + role.slice(1)}.`,
                                })}
                                options={[
                                  { value: "player", label: "Player" },
                                  { value: "owner", label: "Owner" },
                                  { value: "admin", label: "Admin" },
                                ]} />
                      </label>
                      <Button variant={u.isBlocked ? "outline" : "danger"} size="sm"
                              disabled={isSelf || updateUser.isPending}
                              onClick={() => ask({
                                title: `${u.isBlocked ? "Unblock" : "Block"} ${u.name}?`,
                                description: u.isBlocked
                                  ? "They will be able to sign in and use Turfo again."
                                  : "They will not be able to sign in until you unblock them.",
                                confirmLabel: u.isBlocked ? "Unblock" : "Block",
                                destructive: !u.isBlocked,
                                onConfirm: () => updateUser.mutate({
                                  id: u._id, body: { isBlocked: !u.isBlocked },
                                  label: `${u.name} ${u.isBlocked ? "unblocked" : "blocked"}.`,
                                }),
                              })}>
                        <Ban className="h-4 w-4" /> {u.isBlocked ? "Unblock" : "Block"}
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
            <Card className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[640px] text-left text-[15px]">
                <thead>
                  <tr className="border-b border-white/10 text-sm text-white/50">
                    <th className="px-5 py-4 font-medium">User</th>
                    <th className="px-5 py-4 font-medium">Role</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleUsers.map((u) => {
                    const isSelf = String(u._id) === String(user.id);
                    return (
                      <tr key={u._id} className="border-b border-white/5 last:border-0">
                        <td className="px-5 py-4">
                          <span className="block font-semibold">
                            {u.name}{isSelf && <span className="muted font-normal"> (you)</span>}
                          </span>
                          <span className="muted text-sm">{u.email}</span>
                        </td>
                        <td className="px-5 py-4">
                          <label>
                            <span className="sr-only">Role for {u.name}</span>
                            <Select value={u.role} disabled={isSelf || updateUser.isPending}
                                    ariaLabel={`Role for ${u.name}`}
                                    className="w-36 py-2"
                                    onValueChange={(role) => updateUser.mutate({
                                      id: u._id,
                                      body: { role },
                                      label: `${u.name}’s role is now ${role[0].toUpperCase() + role.slice(1)}.` ,
                                    })}
                                    options={[
                                      { value: "player", label: "Player" },
                                      { value: "owner", label: "Owner" },
                                      { value: "admin", label: "Admin" },
                                    ]} />
                          </label>
                        </td>
                        <td className="px-5 py-4">
                          {u.isBlocked
                            ? <Badge variant="danger" >Blocked</Badge>
                            : <Badge variant="success" >Active</Badge>}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Button variant={u.isBlocked ? "outline" : "danger"} size="sm" disabled={isSelf || updateUser.isPending}
                                  
                                  onClick={() => ask({
                                    title: `${u.isBlocked ? "Unblock" : "Block"} ${u.name}?`,
                                    description: u.isBlocked
                                      ? "They will be able to sign in and use Turfo again."
                                      : "They will not be able to sign in until you unblock them.",
                                    confirmLabel: u.isBlocked ? "Unblock" : "Block",
                                    destructive: !u.isBlocked,
                                    onConfirm: () => updateUser.mutate({
                                      id: u._id,
                                      body: { isBlocked: !u.isBlocked },
                                      label: `${u.name} ${u.isBlocked ? "unblocked" : "blocked"}.`,
                                    }),
                                  })}>
                            <Ban className="h-4 w-4" /> {u.isBlocked ? "Unblock" : "Block"}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>
            </>
          )}
        <Pager page={users.data?.page || userPage} totalPages={users.data?.totalPages}
               total={users.data?.total} onPage={setUserPage} />
      </Fade>

      <Fade className="mt-14">
        <h2 className="mb-5 text-2xl font-bold">Payments</h2>
        {payments.isPending ? <Loading label="Loading payments…" />
          : payments.isError ? <ErrorState message={payments.error.message} onRetry={payments.refetch} />
          : (payments.data?.payments || []).length === 0 ? (
            <Empty title="No payments yet" text="Paid bookings will appear here." />
          ) : (
            <>
            <div className="grid gap-4 lg:hidden">
              {payments.data.payments.map((p) => (
                <Card key={p._id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold break-words">{p.turf?.name || "—"}</p>
                      <p className="muted text-sm break-words">{p.player?.name || "—"}{p.player?.email ? ` · ${p.player.email}` : ""}</p>
                    </div>
                    <StatusBadge value={p.paymentStatus} />
                  </div>
                  <p className="mt-3 font-bold">{money(p.totalPrice)}</p>
                  <p className="muted mt-1 text-sm break-all">{p.paymentId || "—"}</p>
                </Card>
              ))}
            </div>
            <Card className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[640px] text-left text-[15px]">
                <thead>
                  <tr className="border-b border-white/10 text-sm text-white/50">
                    <th className="px-5 py-4 font-medium">Turf</th>
                    <th className="px-5 py-4 font-medium">Player</th>
                    <th className="px-5 py-4 font-medium">Amount</th>
                    <th className="px-5 py-4 font-medium">Payment</th>
                    <th className="px-5 py-4 font-medium">Payment ID</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.data.payments.map((p) => (
                    <tr key={p._id} className="border-b border-white/5 last:border-0">
                      <td className="px-5 py-4 font-semibold">{p.turf?.name || "—"}</td>
                      <td className="px-5 py-4">
                        {p.player?.name || "—"}
                        {p.player?.email && <span className="muted block text-sm">{p.player.email}</span>}
                      </td>
                      <td className="px-5 py-4 font-semibold">{money(p.totalPrice)}</td>
                      <td className="px-5 py-4"><StatusBadge value={p.paymentStatus} /></td>
                      <td className="muted max-w-[180px] truncate px-5 py-4 text-sm" title={p.paymentId}>
                        {p.paymentId || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
            </>
          )}
        <Pager page={payments.data?.page || paymentPage} totalPages={payments.data?.totalPages}
               total={payments.data?.total} onPage={setPaymentPage} />
      </Fade>
    </>
  );
}

export default function AdminPage() {
  return (
    <div className="wrap py-12 sm:py-16">
      <AuthGate roles={["admin"]}>{(user) => <Admin user={user} />}</AuthGate>
    </div>
  );
}
