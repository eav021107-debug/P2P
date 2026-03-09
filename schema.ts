import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// users
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  telegramId: text("telegram_id").unique(),
  username: text("username"),
  role: text("role").default("viewer").notNull(), // seller, buyer, viewer, admin, super_admin
  ratingAvg: integer("rating_avg").default(0),
  reviewsCount: integer("reviews_count").default(0),
  completedDeals: integer("completed_deals").default(0),
  isBanned: boolean("is_banned").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// orders
export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(), // short public number
  title: text("title").notNull(),
  amount: integer("amount").notNull(), // in cents or standard units
  description: text("description"),
  sellerUserId: integer("seller_user_id"),
  buyerUserId: integer("buyer_user_id"),
  status: text("status").notNull().default("WAITING_PAYMENT"), // WAITING_PAYMENT, PAID_ESCROW, DELIVERED, COMPLETED, DISPUTE, CANCELLED, REFUNDED
  paymentProvider: text("payment_provider"),
  paymentMethod: text("payment_method"),
  paymentMetadataJson: text("payment_metadata_json"),
  walletAddress: text("wallet_address"),
  txHash: text("tx_hash"),
  network: text("network"),
  tokenSymbol: text("token_symbol"),
  paymentConfirmedAt: timestamp("payment_confirmed_at"),
  paymentDeadlineAt: timestamp("payment_deadline_at"),
  deliveryDeadlineAt: timestamp("delivery_deadline_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// order_messages
export const orderMessages = pgTable("order_messages", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  authorUserId: integer("author_user_id").notNull(),
  messageType: text("message_type").default("text"),
  text: text("text").notNull(),
  attachmentType: text("attachment_type"),
  attachmentUrl: text("attachment_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

// reviews
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  sellerUserId: integer("seller_user_id").notNull(),
  buyerUserId: integer("buyer_user_id").notNull(),
  rating: integer("rating").notNull(),
  text: text("text"),
  createdAt: timestamp("created_at").defaultNow(),
});

// support_tickets
export const supportTickets = pgTable("support_tickets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  linkedOrderId: integer("linked_order_id"),
  title: text("title").notNull(),
  status: text("status").default("OPEN"), // OPEN, IN_PROGRESS, CLOSED
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// support_messages
export const supportMessages = pgTable("support_messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").notNull(),
  authorUserId: integer("author_user_id").notNull(),
  text: text("text").notNull(),
  attachmentType: text("attachment_type"),
  attachmentUrl: text("attachment_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

// disputes
export const disputes = pgTable("disputes", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull(),
  openedByUserId: integer("opened_by_user_id").notNull(),
  status: text("status").default("OPEN"), // OPEN, RESOLVED
  reason: text("reason").notNull(),
  resolvedByUserId: integer("resolved_by_user_id"),
  resolution: text("resolution"), // REFUNDED, DELIVERED
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// dispute_messages
export const disputeMessages = pgTable("dispute_messages", {
  id: serial("id").primaryKey(),
  disputeId: integer("dispute_id").notNull(),
  authorUserId: integer("author_user_id").notNull(),
  text: text("text").notNull(),
  attachmentType: text("attachment_type"),
  attachmentUrl: text("attachment_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

// notifications
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  href: text("href"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// audit_logs
export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  actorUserId: integer("actor_user_id"),
  entityType: text("entity_type").notNull(),
  entityId: integer("entity_id").notNull(),
  action: text("action").notNull(),
  payloadJson: text("payload_json"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert Schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, updatedAt: true, orderNumber: true });
export const insertOrderMessageSchema = createInsertSchema(orderMessages).omit({ id: true, createdAt: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true });
export const insertSupportTicketSchema = createInsertSchema(supportTickets).omit({ id: true, createdAt: true, updatedAt: true });
export const insertSupportMessageSchema = createInsertSchema(supportMessages).omit({ id: true, createdAt: true });
export const insertDisputeSchema = createInsertSchema(disputes).omit({ id: true, createdAt: true, updatedAt: true });
export const insertDisputeMessageSchema = createInsertSchema(disputeMessages).omit({ id: true, createdAt: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });

// Exports Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type OrderMessage = typeof orderMessages.$inferSelect;
export type InsertOrderMessage = z.infer<typeof insertOrderMessageSchema>;

export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;

export type SupportTicket = typeof supportTickets.$inferSelect;
export type InsertSupportTicket = z.infer<typeof insertSupportTicketSchema>;

export type SupportMessage = typeof supportMessages.$inferSelect;
export type InsertSupportMessage = z.infer<typeof insertSupportMessageSchema>;

export type Dispute = typeof disputes.$inferSelect;
export type InsertDispute = z.infer<typeof insertDisputeSchema>;

export type DisputeMessage = typeof disputeMessages.$inferSelect;
export type InsertDisputeMessage = z.infer<typeof insertDisputeMessageSchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

export type AuditLog = typeof auditLogs.$inferSelect;
