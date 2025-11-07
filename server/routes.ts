import express, { type Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import {
  insertPropertySchema,
  insertEnquirySchema,
  insertPropertySubmissionSchema,
  insertLeadSchema,
  insertAgentSchema,
  insertProfileSchema,
  insertUserRoleSchema,
} from "@shared/schema";
import { z } from "zod";

const router = express.Router();

function asyncHandler(fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

router.get("/properties", asyncHandler(async (req, res) => {
  const category = req.query.category as string | undefined;
  const search = req.query.search as string | undefined;
  const properties = await storage.getProperties({ category, search });
  res.json(properties);
}));

router.get("/properties/:id", asyncHandler(async (req, res) => {
  const property = await storage.getProperty(req.params.id);
  if (!property) {
    return res.status(404).json({ error: "Property not found" });
  }
  res.json(property);
}));

router.post("/properties", asyncHandler(async (req, res) => {
  const data = insertPropertySchema.parse(req.body);
  const property = await storage.createProperty(data);
  res.status(201).json(property);
}));

router.patch("/properties/:id", asyncHandler(async (req, res) => {
  const property = await storage.updateProperty(req.params.id, req.body);
  if (!property) {
    return res.status(404).json({ error: "Property not found" });
  }
  res.json(property);
}));

router.delete("/properties/:id", asyncHandler(async (req, res) => {
  await storage.deleteProperty(req.params.id);
  res.status(204).send();
}));

router.get("/enquiries", asyncHandler(async (req, res) => {
  const enquiries = await storage.getEnquiries();
  res.json(enquiries);
}));

router.post("/enquiries", asyncHandler(async (req, res) => {
  const data = insertEnquirySchema.parse(req.body);
  const enquiry = await storage.createEnquiry(data);
  res.status(201).json(enquiry);
}));

router.get("/property-submissions", asyncHandler(async (req, res) => {
  const userId = req.query.userId as string | undefined;
  const submissions = await storage.getPropertySubmissions(userId);
  res.json(submissions);
}));

router.get("/property-submissions/:id", asyncHandler(async (req, res) => {
  const submission = await storage.getPropertySubmission(req.params.id);
  if (!submission) {
    return res.status(404).json({ error: "Submission not found" });
  }
  res.json(submission);
}));

router.post("/property-submissions", asyncHandler(async (req, res) => {
  const data = insertPropertySubmissionSchema.parse(req.body);
  const submission = await storage.createPropertySubmission(data);
  res.status(201).json(submission);
}));

router.patch("/property-submissions/:id", asyncHandler(async (req, res) => {
  const submission = await storage.updatePropertySubmission(req.params.id, req.body);
  if (!submission) {
    return res.status(404).json({ error: "Submission not found" });
  }
  res.json(submission);
}));

router.delete("/property-submissions/:id", asyncHandler(async (req, res) => {
  await storage.deletePropertySubmission(req.params.id);
  res.status(204).send();
}));

router.get("/leads", asyncHandler(async (req, res) => {
  const leads = await storage.getLeads();
  res.json(leads);
}));

router.get("/leads/:id", asyncHandler(async (req, res) => {
  const lead = await storage.getLead(req.params.id);
  if (!lead) {
    return res.status(404).json({ error: "Lead not found" });
  }
  res.json(lead);
}));

router.post("/leads", asyncHandler(async (req, res) => {
  const data = insertLeadSchema.parse(req.body);
  const lead = await storage.createLead(data);
  res.status(201).json(lead);
}));

router.patch("/leads/:id", asyncHandler(async (req, res) => {
  const lead = await storage.updateLead(req.params.id, req.body);
  if (!lead) {
    return res.status(404).json({ error: "Lead not found" });
  }
  res.json(lead);
}));

router.delete("/leads/:id", asyncHandler(async (req, res) => {
  await storage.deleteLead(req.params.id);
  res.status(204).send();
}));

router.get("/agents", asyncHandler(async (req, res) => {
  const agents = await storage.getAgents();
  res.json(agents);
}));

router.get("/agents/:id", asyncHandler(async (req, res) => {
  const agent = await storage.getAgent(req.params.id);
  if (!agent) {
    return res.status(404).json({ error: "Agent not found" });
  }
  res.json(agent);
}));

router.post("/agents", asyncHandler(async (req, res) => {
  const data = insertAgentSchema.parse(req.body);
  const agent = await storage.createAgent(data);
  res.status(201).json(agent);
}));

router.patch("/agents/:id", asyncHandler(async (req, res) => {
  const agent = await storage.updateAgent(req.params.id, req.body);
  if (!agent) {
    return res.status(404).json({ error: "Agent not found" });
  }
  res.json(agent);
}));

router.get("/profiles/:id", asyncHandler(async (req, res) => {
  const profile = await storage.getProfile(req.params.id);
  if (!profile) {
    return res.status(404).json({ error: "Profile not found" });
  }
  res.json(profile);
}));

router.post("/profiles", asyncHandler(async (req, res) => {
  const data = insertProfileSchema.parse(req.body);
  const profile = await storage.createProfile(data);
  res.status(201).json(profile);
}));

router.patch("/profiles/:id", asyncHandler(async (req, res) => {
  const profile = await storage.updateProfile(req.params.id, req.body);
  if (!profile) {
    return res.status(404).json({ error: "Profile not found" });
  }
  res.json(profile);
}));

router.get("/user-roles/:userId", asyncHandler(async (req, res) => {
  const role = await storage.getUserRole(req.params.userId);
  res.json(role || null);
}));

router.post("/user-roles", asyncHandler(async (req, res) => {
  const data = insertUserRoleSchema.parse(req.body);
  const role = await storage.createUserRole(data);
  res.status(201).json(role);
}));

export default router;
