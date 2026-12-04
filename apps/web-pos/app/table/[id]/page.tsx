"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Chip, GlassPanel, GlowButton } from "@vanta/ui";
import type { Category, Order, OrderItem, OrderType } from "@vanta/shared";
import { apiFetch } from "../../../lib/api";
import { getSession } from "../../../lib/session";

type MenuCategory = Category;

type ModifierSelection = Record<string, Set<string>>;

interface TaxRule {
  id: string;
  name: string;
  rate: number;
  inclusive: boolean;
  active: boolean;
}

interface ServiceRule {
  id: string;
  name: string;
  rate: number;
  dineInOnly: boolean;
  active: boolean;
}

export default function TableOrderPage() {
  const params = useParams();
  const router = useRouter();
  const tableId = params.id as string;
  const [menu, setMenu] = useState<MenuCategory[]>([]);
  const [order, setOrder] = useState<Order | null>(null);
  const [orderType, setOrderType] = useState<OrderType>("DINE_IN");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [modifierSelection, setModifierSelection] = useState<ModifierSelection>({});
  const [notes, setNotes] = useState("");
  const [taxRule, setTaxRule] = useState<TaxRule | null>(null);
  const [serviceRule, setServiceRule] = useState<ServiceRule | null>(null);
  const [tableName, setTableName] = useState<string | null>(null);
  const [approval, setApproval] = useState<{
    reason: string;
    resolve: (value: boolean) => void;
    action: (code: string) => Promise<boolean>;
  } | null>(null);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState<string | null>(null);
  const [approvalBusy, setApprovalBusy] = useState(false);

  const selectedItem = useMemo(() => {
    return menu.flatMap((category) => category.items).find((item) => item.id === selectedItemId) ?? null;
  }, [menu, selectedItemId]);

  const totals = useMemo(() => {
    if (!order) {
      return { subtotal: 0, tax: 0, service: 0, total: 0 };
    }
    const subtotal = order.items.reduce((sum, item) => {
      const modifiers = item.modifiers.reduce((acc, mod) => acc + mod.priceCents, 0);
      return sum + (item.priceCents + modifiers) * item.qty;
    }, 0);

    let tax = 0;
    if (taxRule) {
      tax = taxRule.inclusive
        ? Math.round(subtotal - subtotal / (1 + taxRule.rate))
        : Math.round(subtotal * taxRule.rate);
    }

    let service = 0;
    if (serviceRule && (!serviceRule.dineInOnly || orderType === "DINE_IN")) {
      service = Math.round(subtotal * serviceRule.rate);
    }

    const total = taxRule?.inclusive ? subtotal + service : subtotal + tax + service;
    return { subtotal, tax, service, total };
  }, [order, taxRule, serviceRule, orderType]);

  const itemCount = useMemo(() => {
    return order?.items.reduce((sum, item) => sum + item.qty, 0) ?? 0;
  }, [order]);

  useEffect(() => {
    async function load() {
      const tableRes = await apiFetch(`/tables/${tableId}`);
      if (tableRes.ok) {
        const tableData = await tableRes.json();
        setTableName(tableData.table?.name ?? null);
      }

      const menuRes = await apiFetch(`/menu`);
      const menuData = await menuRes.json();
      setMenu(menuData.categories ?? []);

      const ruleRes = await apiFetch(`/tax-service`);
      const ruleData = await ruleRes.json();
      setTaxRule((ruleData.taxRules ?? [])[0] ?? null);
      setServiceRule((ruleData.serviceRules ?? [])[0] ?? null);

      const orderRes = await apiFetch(`/orders/by-table/${tableId}`);
      if (orderRes.ok) {
        const orderData = await orderRes.json();
        if (orderData?.order) {
          setOrder(orderData.order);
          setOrderType(orderData.order.orderType);
        }
      }
    }

    load();
  }, [tableId]);

  async function ensureOrder() {
    if (order) return order;
    const session = getSession();
    const res = await apiFetch(`/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tableId,
        orderType,
        waiterId: session?.user?.id ?? null
      })
    });
    const data = await res.json();
    setOrder(data.order);
    return data.order as Order;
  }

  async function refreshOrder() {
    const orderRes = await apiFetch(`/orders/by-table/${tableId}`);
    if (orderRes.ok) {
      const orderData = await orderRes.json();
      setOrder(orderData.order);
    }
  }

  function requestApproval(reason: string, action: (code: string) => Promise<boolean>) {
    return new Promise<boolean>((resolve) => {
      setPasscode("");
      setPasscodeError(null);
      setApproval({ reason, resolve, action });
    });
  }

  async function handleApproval() {
    if (!approval) return;
    const trimmed = passcode.trim();
    if (!trimmed) {
      setPasscodeError("Enter the super admin passcode.");
      return;
    }
    setApprovalBusy(true);
    const ok = await approval.action(trimmed);
    setApprovalBusy(false);
    if (ok) {
      approval.resolve(true);
      setApproval(null);
      setPasscode("");
      setPasscodeError(null);
    } else {
      setPasscodeError("Invalid passcode. Try again.");
    }
  }

  function cancelApproval() {
    if (!approval) return;
    approval.resolve(false);
    setApproval(null);
    setPasscode("");
    setPasscodeError(null);
  }

  async function addItem() {
    if (!selectedItem) return;
    const activeOrder = await ensureOrder();
    const selectedOptions = selectedItem.modifierGroups.flatMap((group) =>
      Array.from(modifierSelection[group.id] ?? [])
    );
    await apiFetch(`/orders/${activeOrder.id}/items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemId: selectedItem.id,
        qty: 1,
        notes: notes.trim() ? notes.trim() : undefined,
        modifierOptionIds: selectedOptions
      })
    });
    setSelectedItemId(null);
    setModifierSelection({});
    setNotes("");
    refreshOrder();
  }

  async function updateItem(item: OrderItem, qty: number) {
    if (!order) return;
    const requiresApproval = qty <= 0 || qty < item.qty;
    if (requiresApproval) {
      const approved = await requestApproval("Approve item void/reduction", async (code) => {
        const res =
          qty <= 0
            ? await apiFetch(`/orders/${order.id}/items/${item.id}`, {
                method: "DELETE",
                headers: { "x-super-passcode": code }
              })
            : await apiFetch(`/orders/${order.id}/items/${item.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", "x-super-passcode": code },
                body: JSON.stringify({ qty })
              });
        if (res.status === 401) return false;
        await refreshOrder();
        return true;
      });
      if (!approved) return;
    } else {
      await apiFetch(`/orders/${order.id}/items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qty })
      });
      refreshOrder();
    }
  }

  async function sendToKitchen() {
    if (!order) return;
    await apiFetch(`/orders/${order.id}/send`, { method: "POST" });
    refreshOrder();
  }

  async function pay(method: "CASH" | "CARD") {
    if (!order) return;
    await apiFetch(`/orders/${order.id}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method })
    });
    router.push("/tables");
  }

  async function setOrderTypeRemote(type: OrderType) {
    if (order) {
      const requiresApproval = order.items.length > 0 && order.orderType !== type;
      if (requiresApproval) {
        const approved = await requestApproval("Approve order type change", async (code) => {
          const res = await apiFetch(`/orders/${order.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json", "x-super-passcode": code },
            body: JSON.stringify({ orderType: type })
          });
          if (res.status === 401) return false;
          await refreshOrder();
          return true;
        });
        if (!approved) return;
        setOrderType(type);
      } else {
        await apiFetch(`/orders/${order.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderType: type })
        });
        setOrderType(type);
        refreshOrder();
      }
    } else {
      setOrderType(type);
    }
  }

  return (
    <div className="vanta-app px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">Table</div>
          <h1 className="text-3xl font-semibold">{tableName ?? tableId}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-white/50">
            <span>Status</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-white/80">
              {order?.status ?? "OPEN"}
            </span>
            <span>Items</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-white/80">
              {itemCount}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-[10px] uppercase tracking-widest text-white/60">Order Type</div>
          <Chip
            label="Dine-in"
            selected={orderType === "DINE_IN"}
            tone="accent"
            onClick={() => setOrderTypeRemote("DINE_IN")}
          />
          <Chip
            label="Takeaway"
            selected={orderType === "TAKEAWAY"}
            tone="warning"
            onClick={() => setOrderTypeRemote("TAKEAWAY")}
          />
          <GlowButton tone="ghost" onClick={() => router.push("/tables")}>Back</GlowButton>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[1.2fr_1.1fr_0.9fr]">
        <GlassPanel className="p-6">
          <div className="text-xs uppercase tracking-[0.4em] text-white/50">Menu</div>
          <div className="mt-4 space-y-6">
            {menu.map((category) => (
              <div key={category.id}>
                <div className="mb-3 text-sm font-semibold">{category.name}</div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {category.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left transition hover:bg-white/10"
                      onClick={() => setSelectedItemId(item.id)}
                    >
                      <div className="text-lg font-semibold">{item.name}</div>
                      <div className="mt-2 text-xs text-white/50">{item.description}</div>
                      <div className="mt-4 text-sm text-[color:var(--vanta-accent-strong)]">
                        ${(item.priceCents / 100).toFixed(2)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">Order Stack</div>
              <h2 className="mt-2 text-2xl font-semibold">In Progress</h2>
            </div>
            <GlowButton tone="accent" onClick={sendToKitchen} disabled={!order || order.items.length === 0}>
              Send to Kitchen
            </GlowButton>
          </div>
          <div className="mt-6 space-y-4">
            {(order?.items ?? []).map((item) => (
              <div key={item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-lg font-semibold">{item.name}</div>
                    <div className="mt-2 text-xs text-white/50">
                      {item.modifiers.map((modifier) => modifier.name).join(" / ") || "No modifiers"}
                    </div>
                  </div>
                  <div className="text-sm text-[color:var(--vanta-accent-strong)]">
                    ${(item.priceCents / 100).toFixed(2)}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="h-8 w-8 rounded-full border border-white/20"
                      onClick={() => updateItem(item, item.qty - 1)}
                    >
                      -
                    </button>
                    <span className="min-w-[2rem] text-center">{item.qty}</span>
                    <button
                      type="button"
                      className="h-8 w-8 rounded-full border border-white/20"
                      onClick={() => updateItem(item, item.qty + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="text-xs uppercase tracking-[0.3em] text-white/40"
                    onClick={() => updateItem(item, 0)}
                  >
                    Void
                  </button>
                </div>
              </div>
            ))}
            {!order || order.items.length === 0 ? (
              <div className="text-sm text-white/50">Select items from the menu to begin.</div>
            ) : null}
          </div>
          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">
              Payment Summary
            </div>
            <div className="mt-3 flex items-center justify-between text-sm text-white/60">
              <span>Subtotal</span>
              <span>${(totals.subtotal / 100).toFixed(2)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm text-white/60">
              <span>Tax</span>
              <span>${(totals.tax / 100).toFixed(2)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm text-white/60">
              <span>Service</span>
              <span>${(totals.service / 100).toFixed(2)}</span>
            </div>
            <div className="mt-4 flex items-center justify-between text-lg font-semibold">
              <span>Total</span>
              <span>${(totals.total / 100).toFixed(2)}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <GlowButton tone="accent" onClick={() => pay("CASH")} disabled={!order || order.items.length === 0}>
                Pay Cash
              </GlowButton>
              <GlowButton tone="ghost" onClick={() => pay("CARD")} disabled={!order || order.items.length === 0}>
                Pay Card
              </GlowButton>
            </div>
          </div>
        </GlassPanel>

        <AnimatePresence mode="wait">
          <motion.aside
            key={selectedItem?.id ?? "empty"}
            className="vanta-glass p-6"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 30 }}
            transition={{ duration: 0.25 }}
          >
            <div className="text-xs uppercase tracking-[0.4em] text-white/50">Context</div>
            {selectedItem ? (
              <>
                <h3 className="mt-3 text-2xl font-semibold">{selectedItem.name}</h3>
                <p className="mt-2 text-sm text-white/60">{selectedItem.description}</p>
                <div className="mt-6 space-y-5">
                  {selectedItem.modifierGroups.map((group) => (
                    <div key={group.id}>
                      <div className="text-xs uppercase tracking-[0.3em] text-white/50">
                        {group.name} ({group.minSelect}-{group.maxSelect})
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {group.options.map((option) => {
                          const selected = modifierSelection[group.id]?.has(option.id);
                          return (
                            <Chip
                              key={option.id}
                              label={`${option.name} +$${(option.priceCents / 100).toFixed(2)}`}
                              selected={selected}
                              tone="accent"
                              onClick={() => {
                                setModifierSelection((prev) => {
                                  const next = { ...prev };
                                  const set = new Set(next[group.id] ?? []);
                                  if (set.has(option.id)) {
                                    set.delete(option.id);
                                  } else {
                                    set.add(option.id);
                                  }
                                  next[group.id] = set;
                                  return next;
                                });
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-6">
                  <label className="text-xs uppercase tracking-[0.3em] text-white/50">Notes</label>
                  <textarea
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 p-3 text-sm text-white/80"
                    rows={3}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Allergies, doneness, timing..."
                  />
                </div>
                <div className="mt-6 flex gap-3">
                  <GlowButton tone="accent" onClick={addItem}>Add Item</GlowButton>
                  <GlowButton tone="ghost" onClick={() => setSelectedItemId(null)}>Clear</GlowButton>
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-white/50">
                Select a menu item to reveal modifiers and notes.
              </p>
            )}
          </motion.aside>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {approval ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={cancelApproval}
          >
            <motion.div
              className="w-full max-w-md rounded-2xl border border-white/15 bg-[color:var(--vanta-panel-strong)] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.45)]"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
            >
              <div className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                Super Admin Approval
              </div>
              <h3 className="mt-3 text-2xl font-semibold">Authorization Required</h3>
              <p className="mt-2 text-sm text-white/70">{approval.reason}</p>
              <div className="mt-5 space-y-3">
                <input
                  value={passcode}
                  onChange={(event) => setPasscode(event.target.value)}
                  placeholder="Enter passcode"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40"
                  type="password"
                />
                {passcodeError ? (
                  <div className="text-xs text-[color:var(--vanta-danger)]">{passcodeError}</div>
                ) : null}
              </div>
              <div className="mt-6 flex items-center justify-end gap-3">
                <GlowButton tone="ghost" onClick={cancelApproval} disabled={approvalBusy}>
                  Cancel
                </GlowButton>
                <GlowButton tone="accent" onClick={handleApproval} disabled={approvalBusy}>
                  Approve
                </GlowButton>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
