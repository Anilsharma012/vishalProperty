import {
  profiles,
  userRoles,
  properties,
  enquiries,
  propertySubmissions,
  leads,
  agents,
  type Profile,
  type InsertProfile,
  type UserRole,
  type InsertUserRole,
  type Property,
  type InsertProperty,
  type Enquiry,
  type InsertEnquiry,
  type PropertySubmission,
  type InsertPropertySubmission,
  type Lead,
  type InsertLead,
  type Agent,
  type InsertAgent,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, like, desc, SQL } from "drizzle-orm";

export interface IStorage {
  getProfile(id: string): Promise<Profile | undefined>;
  getProfileByEmail(email: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(id: string, data: Partial<InsertProfile>): Promise<Profile | undefined>;
  
  getUserRole(userId: string): Promise<UserRole | undefined>;
  createUserRole(userRole: InsertUserRole): Promise<UserRole>;
  
  getProperties(filters?: { category?: string; search?: string }): Promise<Property[]>;
  getProperty(id: string): Promise<Property | undefined>;
  createProperty(property: InsertProperty): Promise<Property>;
  updateProperty(id: string, data: Partial<InsertProperty>): Promise<Property | undefined>;
  deleteProperty(id: string): Promise<void>;
  
  getEnquiries(): Promise<Enquiry[]>;
  createEnquiry(enquiry: InsertEnquiry): Promise<Enquiry>;
  
  getPropertySubmissions(userId?: string): Promise<PropertySubmission[]>;
  getPropertySubmission(id: string): Promise<PropertySubmission | undefined>;
  createPropertySubmission(submission: InsertPropertySubmission): Promise<PropertySubmission>;
  updatePropertySubmission(id: string, data: Partial<InsertPropertySubmission>): Promise<PropertySubmission | undefined>;
  deletePropertySubmission(id: string): Promise<void>;
  
  getLeads(): Promise<Lead[]>;
  getLead(id: string): Promise<Lead | undefined>;
  createLead(lead: InsertLead): Promise<Lead>;
  updateLead(id: string, data: Partial<InsertLead>): Promise<Lead | undefined>;
  deleteLead(id: string): Promise<void>;
  
  getAgents(): Promise<Agent[]>;
  getAgent(id: string): Promise<Agent | undefined>;
  createAgent(agent: InsertAgent): Promise<Agent>;
  updateAgent(id: string, data: Partial<InsertAgent>): Promise<Agent | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getProfile(id: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.id, id));
    return profile || undefined;
  }

  async getProfileByEmail(email: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.email, email));
    return profile || undefined;
  }

  async createProfile(data: InsertProfile): Promise<Profile> {
    const [profile] = await db.insert(profiles).values(data).returning();
    return profile;
  }

  async updateProfile(id: string, data: Partial<InsertProfile>): Promise<Profile | undefined> {
    const [profile] = await db.update(profiles).set(data).where(eq(profiles.id, id)).returning();
    return profile || undefined;
  }

  async getUserRole(userId: string): Promise<UserRole | undefined> {
    const [role] = await db.select().from(userRoles).where(eq(userRoles.userId, userId));
    return role || undefined;
  }

  async createUserRole(data: InsertUserRole): Promise<UserRole> {
    const [role] = await db.insert(userRoles).values(data).returning();
    return role;
  }

  async getProperties(filters?: { category?: string; search?: string }): Promise<Property[]> {
    const conditions: SQL[] = [];
    
    if (filters?.category && filters.category !== "all") {
      conditions.push(eq(properties.propertyType, filters.category as any));
    }
    
    if (filters?.search) {
      conditions.push(
        or(
          like(properties.title, `%${filters.search}%`),
          like(properties.location, `%${filters.search}%`),
          like(properties.description, `%${filters.search}%`)
        )!
      );
    }
    
    return await db
      .select()
      .from(properties)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(properties.createdAt));
  }

  async getProperty(id: string): Promise<Property | undefined> {
    const [property] = await db.select().from(properties).where(eq(properties.id, id));
    return property || undefined;
  }

  async createProperty(data: InsertProperty): Promise<Property> {
    const [property] = await db.insert(properties).values(data).returning();
    return property;
  }

  async updateProperty(id: string, data: Partial<InsertProperty>): Promise<Property | undefined> {
    const [property] = await db.update(properties).set(data).where(eq(properties.id, id)).returning();
    return property || undefined;
  }

  async deleteProperty(id: string): Promise<void> {
    await db.delete(properties).where(eq(properties.id, id));
  }

  async getEnquiries(): Promise<Enquiry[]> {
    return await db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
  }

  async createEnquiry(data: InsertEnquiry): Promise<Enquiry> {
    const [enquiry] = await db.insert(enquiries).values(data).returning();
    return enquiry;
  }

  async getPropertySubmissions(userId?: string): Promise<PropertySubmission[]> {
    if (userId) {
      return await db
        .select()
        .from(propertySubmissions)
        .where(eq(propertySubmissions.userId, userId))
        .orderBy(desc(propertySubmissions.createdAt));
    }
    return await db.select().from(propertySubmissions).orderBy(desc(propertySubmissions.createdAt));
  }

  async getPropertySubmission(id: string): Promise<PropertySubmission | undefined> {
    const [submission] = await db.select().from(propertySubmissions).where(eq(propertySubmissions.id, id));
    return submission || undefined;
  }

  async createPropertySubmission(data: InsertPropertySubmission): Promise<PropertySubmission> {
    const [submission] = await db.insert(propertySubmissions).values(data).returning();
    return submission;
  }

  async updatePropertySubmission(id: string, data: Partial<InsertPropertySubmission>): Promise<PropertySubmission | undefined> {
    const [submission] = await db.update(propertySubmissions).set(data).where(eq(propertySubmissions.id, id)).returning();
    return submission || undefined;
  }

  async deletePropertySubmission(id: string): Promise<void> {
    await db.delete(propertySubmissions).where(eq(propertySubmissions.id, id));
  }

  async getLeads(): Promise<Lead[]> {
    return await db.select().from(leads).orderBy(desc(leads.createdAt));
  }

  async getLead(id: string): Promise<Lead | undefined> {
    const [lead] = await db.select().from(leads).where(eq(leads.id, id));
    return lead || undefined;
  }

  async createLead(data: InsertLead): Promise<Lead> {
    const [lead] = await db.insert(leads).values(data).returning();
    return lead;
  }

  async updateLead(id: string, data: Partial<InsertLead>): Promise<Lead | undefined> {
    const [lead] = await db.update(leads).set(data).where(eq(leads.id, id)).returning();
    return lead || undefined;
  }

  async deleteLead(id: string): Promise<void> {
    await db.delete(leads).where(eq(leads.id, id));
  }

  async getAgents(): Promise<Agent[]> {
    return await db.select().from(agents).orderBy(desc(agents.createdAt));
  }

  async getAgent(id: string): Promise<Agent | undefined> {
    const [agent] = await db.select().from(agents).where(eq(agents.id, id));
    return agent || undefined;
  }

  async createAgent(data: InsertAgent): Promise<Agent> {
    const [agent] = await db.insert(agents).values(data).returning();
    return agent;
  }

  async updateAgent(id: string, data: Partial<InsertAgent>): Promise<Agent | undefined> {
    const [agent] = await db.update(agents).set(data).where(eq(agents.id, id)).returning();
    return agent || undefined;
  }
}

export const storage = new DatabaseStorage();
