import { db } from "./db";
import { 
  users, orders, orderMessages, reviews, supportTickets, supportMessages, 
  disputes, disputeMessages, notifications, auditLogs,
  type InsertUser, type InsertOrder, type InsertOrderMessage, type InsertReview,
  type InsertSupportTicket, type InsertSupportMessage, type InsertDispute,
  type InsertDisputeMessage, type InsertNotification,
  type User, type Order, type OrderMessage, type Review, type SupportTicket,
  type SupportMessage, type Dispute, type DisputeMessage, type Notification, type AuditLog
} from "@shared/schema";
import { eq, or, and, desc, count } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByTelegramId(telegramId: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserRole(id: number, role: string): Promise<User>;
  banUser(id: number, isBanned: boolean): Promise<User>;
  getAllUsers(): Promise<User[]>;

  // Orders
  getOrder(id: number): Promise<Order | undefined>;
  getOrderByNumber(orderNumber: string): Promise<Order | undefined>;
  getOrders(): Promise<Order[]>;
  getUserOrders(userId: number): Promise<Order[]>;
  createOrder(order: InsertOrder & { orderNumber: string }): Promise<Order>;
  updateOrderStatus(id: number, status: string): Promise<Order>;
  updateOrderBuyer(id: number, buyerId: number): Promise<Order>;

  // Order Messages
  getOrderMessages(orderId: number): Promise<OrderMessage[]>;
  createOrderMessage(message: InsertOrderMessage): Promise<OrderMessage>;

  // Reviews
  createReview(review: InsertReview): Promise<Review>;

  // Support
  getSupportTickets(): Promise<SupportTicket[]>;
  getUserSupportTickets(userId: number): Promise<SupportTicket[]>;
  getSupportTicket(id: number): Promise<SupportTicket | undefined>;
  createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket>;
  updateSupportTicketStatus(id: number, status: string): Promise<SupportTicket>;
  getSupportMessages(ticketId: number): Promise<SupportMessage[]>;
  createSupportMessage(message: InsertSupportMessage): Promise<SupportMessage>;

  // Disputes
  getDisputes(): Promise<Dispute[]>;
  getDispute(id: number): Promise<Dispute | undefined>;
  createDispute(dispute: InsertDispute): Promise<Dispute>;
  resolveDispute(id: number, resolvedByUserId: number, resolution: string): Promise<Dispute>;
  getDisputeMessages(disputeId: number): Promise<DisputeMessage[]>;
  createDisputeMessage(message: InsertDisputeMessage): Promise<DisputeMessage>;

  // Notifications
  getUserNotifications(userId: number): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: number): Promise<Notification>;

  // Admin / Audit
  logAction(actorId: number, entityType: string, entityId: number, action: string, payload?: any): Promise<void>;
  getAdminOverview(): Promise<{ totalOrders: number; totalUsers: number; activeDisputes: number; openTickets: number }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByTelegramId(telegramId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.telegramId, telegramId));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUserRole(id: number, role: string): Promise<User> {
    const [updated] = await db.update(users).set({ role }).where(eq(users.id, id)).returning();
    return updated;
  }

  async banUser(id: number, isBanned: boolean): Promise<User> {
    const [updated] = await db.update(users).set({ isBanned }).where(eq(users.id, id)).returning();
    return updated;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async getOrderByNumber(orderNumber: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber));
    return order;
  }

  async getOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getUserOrders(userId: number): Promise<Order[]> {
    return await db.select().from(orders)
      .where(or(eq(orders.sellerUserId, userId), eq(orders.buyerUserId, userId)))
      .orderBy(desc(orders.createdAt));
  }

  async createOrder(order: InsertOrder & { orderNumber: string }): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async updateOrderStatus(id: number, status: string): Promise<Order> {
    const [updated] = await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, id)).returning();
    return updated;
  }

  async updateOrderBuyer(id: number, buyerUserId: number): Promise<Order> {
    const [updated] = await db.update(orders).set({ buyerUserId, updatedAt: new Date() }).where(eq(orders.id, id)).returning();
    return updated;
  }

  async getOrderMessages(orderId: number): Promise<OrderMessage[]> {
    return await db.select().from(orderMessages).where(eq(orderMessages.orderId, orderId)).orderBy(orderMessages.createdAt);
  }

  async createOrderMessage(message: InsertOrderMessage): Promise<OrderMessage> {
    const [newMessage] = await db.insert(orderMessages).values(message).returning();
    return newMessage;
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getSupportTickets(): Promise<SupportTicket[]> {
    return await db.select().from(supportTickets).orderBy(desc(supportTickets.createdAt));
  }

  async getUserSupportTickets(userId: number): Promise<SupportTicket[]> {
    return await db.select().from(supportTickets).where(eq(supportTickets.userId, userId)).orderBy(desc(supportTickets.createdAt));
  }

  async getSupportTicket(id: number): Promise<SupportTicket | undefined> {
    const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    return ticket;
  }

  async createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket> {
    const [newTicket] = await db.insert(supportTickets).values(ticket).returning();
    return newTicket;
  }

  async updateSupportTicketStatus(id: number, status: string): Promise<SupportTicket> {
    const [updated] = await db.update(supportTickets).set({ status, updatedAt: new Date() }).where(eq(supportTickets.id, id)).returning();
    return updated;
  }

  async getSupportMessages(ticketId: number): Promise<SupportMessage[]> {
    return await db.select().from(supportMessages).where(eq(supportMessages.ticketId, ticketId)).orderBy(supportMessages.createdAt);
  }

  async createSupportMessage(message: InsertSupportMessage): Promise<SupportMessage> {
    const [newMessage] = await db.insert(supportMessages).values(message).returning();
    return newMessage;
  }

  async getDisputes(): Promise<Dispute[]> {
    return await db.select().from(disputes).orderBy(desc(disputes.createdAt));
  }

  async getDispute(id: number): Promise<Dispute | undefined> {
    const [dispute] = await db.select().from(disputes).where(eq(disputes.id, id));
    return dispute;
  }

  async createDispute(dispute: InsertDispute): Promise<Dispute> {
    const [newDispute] = await db.insert(disputes).values(dispute).returning();
    return newDispute;
  }

  async resolveDispute(id: number, resolvedByUserId: number, resolution: string): Promise<Dispute> {
    const [updated] = await db.update(disputes)
      .set({ status: 'RESOLVED', resolvedByUserId, resolution, updatedAt: new Date() })
      .where(eq(disputes.id, id))
      .returning();
    return updated;
  }

  async getDisputeMessages(disputeId: number): Promise<DisputeMessage[]> {
    return await db.select().from(disputeMessages).where(eq(disputeMessages.disputeId, disputeId)).orderBy(disputeMessages.createdAt);
  }

  async createDisputeMessage(message: InsertDisputeMessage): Promise<DisputeMessage> {
    const [newMessage] = await db.insert(disputeMessages).values(message).returning();
    return newMessage;
  }

  async getUserNotifications(userId: number): Promise<Notification[]> {
    return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }

  async markNotificationRead(id: number): Promise<Notification> {
    const [updated] = await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, id)).returning();
    return updated;
  }

  async logAction(actorId: number, entityType: string, entityId: number, action: string, payload?: any): Promise<void> {
    await db.insert(auditLogs).values({
      actorUserId: actorId,
      entityType,
      entityId,
      action,
      payloadJson: payload ? JSON.stringify(payload) : null,
    });
  }

  async getAdminOverview(): Promise<{ totalOrders: number; totalUsers: number; activeDisputes: number; openTickets: number }> {
    const ordersCount = await db.select({ value: count() }).from(orders);
    const usersCount = await db.select({ value: count() }).from(users);
    const disputesCount = await db.select({ value: count() }).from(disputes).where(eq(disputes.status, 'OPEN'));
    const ticketsCount = await db.select({ value: count() }).from(supportTickets).where(or(eq(supportTickets.status, 'OPEN'), eq(supportTickets.status, 'IN_PROGRESS')));

    return {
      totalOrders: ordersCount[0].value,
      totalUsers: usersCount[0].value,
      activeDisputes: disputesCount[0].value,
      openTickets: ticketsCount[0].value,
    };
  }
}

export const storage = new DatabaseStorage();
