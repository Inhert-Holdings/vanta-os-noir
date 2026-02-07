import type { Area, Waiter } from "./types";

export const demoAreas: Area[] = [
  {
    id: "area-lounge",
    name: "Lounge",
    tables: [
      { id: "t-a1", name: "A1", status: "OCCUPIED", assignedWaiterId: "w1", orderId: "ord-a1" },
      { id: "t-a2", name: "A2", status: "SENT_TO_KITCHEN", assignedWaiterId: "w2", orderId: "ord-a2" },
      { id: "t-a3", name: "A3", status: "READY", assignedWaiterId: "w2", orderId: "ord-a3" },
      { id: "t-a4", name: "A4", status: "FREE", assignedWaiterId: "w1" },
      { id: "t-a5", name: "A5", status: "FREE", assignedWaiterId: null }
    ]
  },
  {
    id: "area-rooftop",
    name: "Rooftop",
    tables: [
      { id: "t-b1", name: "B1", status: "BILLING", assignedWaiterId: "w1", orderId: "ord-b1" },
      { id: "t-b2", name: "B2", status: "FREE", assignedWaiterId: null },
      { id: "t-b3", name: "B3", status: "FREE", assignedWaiterId: null }
    ]
  }
];

export const demoWaiters: Waiter[] = [
  { id: "w1", name: "Drip Waiter 1" },
  { id: "w2", name: "Drip Waiter 2" }
];
