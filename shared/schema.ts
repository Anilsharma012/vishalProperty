import { pgTable, uuid, text, timestamp, bigint, integer, pgEnum, boolean } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const appRoleEnum = pgEnum("app_role", ["admin", "user"]);
export const propertyStatusEnum = pgEnum("property_status", ["available", "sold", "pending"]);
export const propertyTypeEnum = pgEnum("property_type", ["flat", "plot", "commercial", "rental"]);
export const submissionStatusEnum = pgEnum("submission_status", ["pending", "approved", "rejected"]);

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey(),
  email: text("email"),
  fullName: text("full_name").notNull(),
  phone: text("phone"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const userRoles = pgTable("user_roles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull(),
  role: appRoleEnum("role").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const properties = pgTable("properties", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  price: bigint("price", { mode: "number" }).notNull(),
  location: text("location").notNull(),
  sector: text("sector"),
  area: integer("area").notNull(),
  areaUnit: text("area_unit").default("sq.ft"),
  propertyType: propertyTypeEnum("property_type").notNull(),
  status: propertyStatusEnum("status").default("available"),
  images: text("images").array(),
  features: text("features").array(),
  createdBy: uuid("created_by"),
  brochureUrl: text("brochure_url"),
  mapLink: text("map_link"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const enquiries = pgTable("enquiries", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone").notNull(),
  message: text("message").notNull(),
  propertyId: uuid("property_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const propertySubmissions = pgTable("property_submissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  price: bigint("price", { mode: "number" }).notNull(),
  location: text("location").notNull(),
  sector: text("sector"),
  area: integer("area").notNull(),
  areaUnit: text("area_unit").default("sq.ft"),
  propertyType: propertyTypeEnum("property_type").notNull(),
  images: text("images").array(),
  features: text("features").array(),
  status: submissionStatusEnum("status").default("pending"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone").notNull(),
  requirement: text("requirement").notNull(),
  budgetMin: integer("budget_min"),
  budgetMax: integer("budget_max"),
  preferredLocalities: text("preferred_localities").array(),
  propertyType: text("property_type").array(),
  bedrooms: integer("bedrooms").array(),
  timeline: text("timeline"),
  source: text("source"),
  status: text("status").default("new"),
  assignedAgent: uuid("assigned_agent"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const agents = pgTable("agents", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  areas: text("areas").array(),
  languages: text("languages").array(),
  kpiLeads: integer("kpi_leads").default(0),
  kpiConversions: integer("kpi_conversions").default(0),
  kyc: boolean("kyc").default(false),
  activeAssignments: integer("active_assignments").default(0),
  availability: text("availability").default("Available"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const propertiesRelations = relations(properties, ({ many }) => ({
  enquiries: many(enquiries),
}));

export const enquiriesRelations = relations(enquiries, ({ one }) => ({
  property: one(properties, {
    fields: [enquiries.propertyId],
    references: [properties.id],
  }),
}));

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;

export type UserRole = typeof userRoles.$inferSelect;
export type InsertUserRole = z.infer<typeof insertUserRoleSchema>;

export type Property = typeof properties.$inferSelect;
export type InsertProperty = z.infer<typeof insertPropertySchema>;

export type Enquiry = typeof enquiries.$inferSelect;
export type InsertEnquiry = z.infer<typeof insertEnquirySchema>;

export type PropertySubmission = typeof propertySubmissions.$inferSelect;
export type InsertPropertySubmission = z.infer<typeof insertPropertySubmissionSchema>;

export type Lead = typeof leads.$inferSelect;
export type InsertLead = z.infer<typeof insertLeadSchema>;

export type Agent = typeof agents.$inferSelect;
export type InsertAgent = z.infer<typeof insertAgentSchema>;

export const insertProfileSchema = createInsertSchema(profiles).omit({ createdAt: true, updatedAt: true });
export const selectProfileSchema = createSelectSchema(profiles);

export const insertUserRoleSchema = createInsertSchema(userRoles).omit({ id: true, createdAt: true });
export const selectUserRoleSchema = createSelectSchema(userRoles);

export const insertPropertySchema = createInsertSchema(properties).omit({ id: true, createdAt: true, updatedAt: true });
export const selectPropertySchema = createSelectSchema(properties);

export const insertEnquirySchema = createInsertSchema(enquiries).omit({ id: true, createdAt: true });
export const selectEnquirySchema = createSelectSchema(enquiries);

export const insertPropertySubmissionSchema = createInsertSchema(propertySubmissions).omit({ id: true, createdAt: true, updatedAt: true });
export const selectPropertySubmissionSchema = createSelectSchema(propertySubmissions);

export const insertLeadSchema = createInsertSchema(leads).omit({ id: true, createdAt: true, updatedAt: true });
export const selectLeadSchema = createSelectSchema(leads);

export const insertAgentSchema = createInsertSchema(agents).omit({ id: true, createdAt: true, updatedAt: true });
export const selectAgentSchema = createSelectSchema(agents);
