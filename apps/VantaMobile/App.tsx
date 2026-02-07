import React, { useEffect, useMemo, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator
} from "react-native";
import { apiFetch } from "./src/api";
import { demoAreas, demoWaiters } from "./src/demoData";
import { palette, shadows } from "./src/theme";
import type { Area, Table, TableStatus, Waiter } from "./src/types";

export default function App() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);
  const [waiters, setWaiters] = useState<Waiter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const useLocalDemo = true;

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        if (useLocalDemo) {
          setAreas(demoAreas);
          setWaiters(demoWaiters);
          setSelectedAreaId(demoAreas[0]?.id ?? null);
          setLoading(false);
          return;
        }
        const data = await apiFetch<{ areas: Area[]; waiters: Waiter[] }>("/tables");
        setAreas(data.areas ?? []);
        setWaiters(data.waiters ?? []);
        setSelectedAreaId(data.areas?.[0]?.id ?? null);
        setLoading(false);
      } catch (err: any) {
        setAreas(demoAreas);
        setWaiters(demoWaiters);
        setSelectedAreaId(demoAreas[0]?.id ?? null);
        setError("Offline demo mode");
        setLoading(false);
      }
    })();
  }, []);

  const waiterMap = useMemo(() => new Map(waiters.map((w) => [w.id, w.name])), [waiters]);

  const statusGroups = useMemo(() => {
    const area = areas.find((a) => a.id === selectedAreaId) ?? areas[0];
    const tables = area?.tables ?? [];
    const bucket = {
      FREE: [] as Table[],
      OCCUPIED: [] as Table[],
      SENT_TO_KITCHEN: [] as Table[],
      READY: [] as Table[],
      BILLING: [] as Table[]
    };
    tables.forEach((t) => bucket[t.status].push(t));
    return bucket;
  }, [areas, selectedAreaId]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.screen, styles.center]}>
        <StatusBar barStyle="light-content" />
        <ActivityIndicator color={palette.accent} size="large" />
        <Text style={styles.muted}>Loading tables…</Text>
      </SafeAreaView>
    );
  }

  if (error && !areas.length) {
    return (
      <SafeAreaView style={[styles.screen, styles.center]}>
        <StatusBar barStyle="light-content" />
        <Text style={styles.title}>Vanta OS</Text>
        <Text style={styles.error}>{error}</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.kicker}>Inhert Studio · Vanta OS</Text>
        <Text style={styles.title}>Table Universe</Text>
        <Text style={styles.muted}>Live floor view with staff assignments and order status.</Text>
        {error ? <Text style={styles.demoPill}>Demo data</Text> : null}

        <View style={styles.areaRow}>
          {areas.map((area) => (
            <TouchableOpacity
              key={area.id}
              style={[styles.pill, selectedAreaId === area.id && styles.pillActive]}
              onPress={() => setSelectedAreaId(area.id)}
            >
              <Text style={[styles.pillText, selectedAreaId === area.id && styles.pillTextActive]}>{area.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Section label="Free" count={statusGroups.FREE.length}>
          <View style={styles.freeGrid}>
            {statusGroups.FREE.map((t) => (
              <TableCard key={t.id} table={t} waiter={waiterMap.get(t.assignedWaiterId ?? "")} tone="default" />
            ))}
            {statusGroups.FREE.length === 0 && <EmptyCard text="No free tables" />}
          </View>
        </Section>

        <View style={styles.verticalRow}>
          <Section label="Occupied" count={statusGroups.OCCUPIED.length}>
            {statusGroups.OCCUPIED.length ? (
              statusGroups.OCCUPIED.map((t) => (
                <TableCard key={t.id} table={t} waiter={waiterMap.get(t.assignedWaiterId ?? "")} tone="warning" />
              ))
            ) : (
              <EmptyCard text="No occupied tables" />
            )}
          </Section>
          <Section label="Sent" count={statusGroups.SENT_TO_KITCHEN.length}>
            {statusGroups.SENT_TO_KITCHEN.length ? (
              statusGroups.SENT_TO_KITCHEN.map((t) => (
                <TableCard key={t.id} table={t} waiter={waiterMap.get(t.assignedWaiterId ?? "")} tone="info" />
              ))
            ) : (
              <EmptyCard text="No sent tickets" />
            )}
          </Section>
          <Section label="Ready" count={statusGroups.READY.length}>
            {statusGroups.READY.length ? (
              statusGroups.READY.map((t) => (
                <TableCard key={t.id} table={t} waiter={waiterMap.get(t.assignedWaiterId ?? "")} tone="success" />
              ))
            ) : (
              <EmptyCard text="No ready orders" />
            )}
          </Section>
          <Section label="Billing" count={statusGroups.BILLING.length}>
            {statusGroups.BILLING.length ? (
              statusGroups.BILLING.map((t) => (
                <TableCard key={t.id} table={t} waiter={waiterMap.get(t.assignedWaiterId ?? "")} tone="danger" />
              ))
            ) : (
              <EmptyCard text="No billing tables" />
            )}
          </Section>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ label, count, children }: { label: string; count: number; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionLabel}>{label}</Text>
        <Text style={styles.sectionCount}>{count}</Text>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function TableCard({
  table,
  waiter,
  tone
}: {
  table: Table;
  waiter?: string;
  tone: "default" | "success" | "warning" | "danger" | "info";
}) {
  const toneMap = {
    default: { border: palette.border, bar: palette.accent },
    success: { border: "rgba(45,212,160,0.35)", bar: palette.success },
    warning: { border: "rgba(246,195,68,0.45)", bar: palette.warning },
    danger: { border: "rgba(239,78,110,0.45)", bar: palette.danger },
    info: { border: "rgba(127,177,255,0.45)", bar: palette.info }
  }[tone];

  return (
    <View style={[styles.card, { borderColor: toneMap.border }]}>
      <View style={[styles.cardBar, { backgroundColor: toneMap.bar }]} />
      <Text style={styles.cardTitle}>{table.name}</Text>
      <Text style={styles.cardMeta}>{table.status.replace("_", " ")}</Text>
      <Text style={styles.cardMeta}>{waiter ? `Waiter: ${waiter}` : "Unassigned"}</Text>
      <Text style={styles.cardMeta}>{table.orderId ? `Order: ${table.orderId.slice(0, 6)}` : "No open order"}</Text>
    </View>
  );
}

function EmptyCard({ text }: { text: string }) {
  return (
    <View style={styles.emptyCard}>
      <Text style={styles.muted}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background
  },
  container: {
    padding: 18,
    gap: 14
  },
  center: {
    alignItems: "center",
    justifyContent: "center"
  },
  kicker: {
    color: palette.textMuted,
    letterSpacing: 2,
    fontSize: 12,
    textTransform: "uppercase"
  },
  title: {
    color: palette.text,
    fontSize: 26,
    fontWeight: "700",
    marginTop: 4
  },
  muted: {
    color: palette.textMuted,
    fontSize: 13
  },
  error: {
    color: palette.danger,
    marginTop: 8
  },
  areaRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap"
  },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: "rgba(255,255,255,0.02)"
  },
  pillActive: {
    borderColor: palette.accent,
    backgroundColor: "rgba(242,95,76,0.12)"
  },
  pillText: {
    color: palette.textMuted,
    fontSize: 12,
    letterSpacing: 1
  },
  pillTextActive: {
    color: palette.text
  },
  section: {
    gap: 8
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8
  },
  sectionLabel: {
    color: palette.text,
    fontSize: 13,
    letterSpacing: 1,
    textTransform: "uppercase"
  },
  sectionCount: {
    color: palette.textMuted,
    borderWidth: 1,
    borderColor: palette.border,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    fontSize: 11
  },
  sectionBody: {
    gap: 10
  },
  freeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  verticalRow: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap"
  },
  card: {
    width: 160,
    minHeight: 120,
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: palette.card,
    padding: 12,
    position: "relative",
    ...shadows.card
  },
  cardBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16
  },
  cardTitle: {
    color: palette.text,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 6
  },
  cardMeta: {
    color: palette.textMuted,
    fontSize: 12,
    marginTop: 4
  },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.border,
    padding: 12,
    backgroundColor: palette.cardMuted,
    alignItems: "center"
  },
  demoPill: {
    alignSelf: "flex-start",
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
    color: palette.textMuted,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase"
  }
});
