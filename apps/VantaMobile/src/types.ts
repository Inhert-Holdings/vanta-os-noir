export type TableStatus = "FREE" | "OCCUPIED" | "SENT_TO_KITCHEN" | "READY" | "BILLING";

export type Table = {
  id: string;
  name: string;
  status: TableStatus;
  assignedWaiterId?: string | null;
  orderId?: string | null;
};

export type Area = { id: string; name: string; tables: Table[] };
export type Waiter = { id: string; name: string };
