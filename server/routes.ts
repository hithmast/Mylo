import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertUserSchema,
  insertOrganizationSchema,
  insertTemplateSchema,
  insertTemplateCategorySchema,
  insertSignatureSchema,
  insertSentEmailSchema,
  insertContactSchema,
  insertAuditLogSchema,
  User,
  EmailStatus
} from "@shared/schema";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import nodemailer from "nodemailer";
import MemoryStore from "memorystore";
import { z } from "zod";
import { extractPlaceholders } from "../shared/utils";

const SessionStore = MemoryStore(session);

// Helper function to create audit logs
const createAuditLog = async (
  req: Request,
  action: string,
  resourceType: string,
  resourceId?: string | number,
  details?: Record<string, any>
) => {
  try {
    const user = req.user as User | undefined;
    
    if (!user) return null;
    
    return await storage.createAuditLog({
      organizationId: user.organizationId,
      userId: user.id,
      action,
      resourceType,
      resourceId: resourceId?.toString(),
      details,
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"]
    });
  } catch (error) {
    console.error("Failed to create audit log:", error);
    return null;
  }
};

// Middleware to check if user is authenticated
const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: "Unauthorized" });
};

// Middleware to check if user has required role
const hasRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user as User | undefined;
    
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    if (roles.includes(user.role) || user.isSuperAdmin) {
      return next();
    }
    
    res.status(403).json({ message: "Forbidden" });
  };
};

// Middleware to check if user is a super admin
const isSuperAdmin = (req: Request, res: Response, next: NextFunction) => {
  const user = req.user as User | undefined;
  
  if (!user || !user.isSuperAdmin) {
    return res.status(403).json({ message: "Forbidden: Super Admin access required" });
  }
  
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup session
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "teammail-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: { secure: process.env.NODE_ENV === "production", maxAge: 24 * 60 * 60 * 1000 },
      store: new SessionStore({ checkPeriod: 86400000 }) // prune expired entries every 24h
    })
  );

  // Setup passport
  app.use(passport.initialize());
  app.use(passport.session());

  // Configure local strategy
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        
        if (!user) {
          return done(null, false, { message: "Invalid username or password" });
        }
        
        // In a real app, use bcrypt to compare passwords
        if (user.password !== password) {
          return done(null, false, { message: "Invalid username or password" });
        }
        
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    })
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  // Auth routes
  app.post("/api/auth/login", (req, res, next) => {
    passport.authenticate("local", (err, user, info) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info.message });
      
      req.logIn(user, (err) => {
        if (err) return next(err);
        createAuditLog(req, "login", "auth");
        return res.json({ user });
      });
    })(req, res, next);
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if username already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already taken" });
      }
      
      // Create the user
      const user = await storage.createUser(userData);
      
      // Auto-login the user
      req.logIn(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "Failed to login after registration" });
        }
        createAuditLog(req, "register", "auth");
        return res.status(201).json({ user });
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to register user" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    createAuditLog(req, "logout", "auth");
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to logout" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/session", (req, res) => {
    if (req.isAuthenticated()) {
      return res.json({ user: req.user });
    }
    res.status(401).json({ message: "Not authenticated" });
  });

  // User routes
  app.get("/api/users", isAuthenticated, hasRole(["admin"]), async (req, res) => {
    try {
      const user = req.user as User;
      const users = await storage.getUsersByOrganization(user.organizationId);
      res.json(users);
    } catch (error) {
      res.status(500).json({ message: "Failed to get users" });
    }
  });

  app.get("/api/users/:id", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const targetUser = await storage.getUser(parseInt(req.params.id));
      
      if (!targetUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Users can only see other users in their organization unless they're super admins
      if (targetUser.organizationId !== user.organizationId && !user.isSuperAdmin) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      res.json(targetUser);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Organization routes
  app.get("/api/organizations", isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const organizations = await storage.getAllOrganizations();
      res.json(organizations);
    } catch (error) {
      res.status(500).json({ message: "Failed to get organizations" });
    }
  });

  app.get("/api/organizations/current", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const organization = await storage.getOrganization(user.organizationId);
      
      if (!organization) {
        return res.status(404).json({ message: "Organization not found" });
      }
      
      res.json(organization);
    } catch (error) {
      res.status(500).json({ message: "Failed to get organization" });
    }
  });

  app.post("/api/organizations", isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const orgData = insertOrganizationSchema.parse(req.body);
      const organization = await storage.createOrganization(orgData);
      
      createAuditLog(req, "create", "organization", organization.id);
      res.status(201).json(organization);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create organization" });
    }
  });

  app.put("/api/organizations/:id", isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const orgData = req.body;
      
      const updatedOrg = await storage.updateOrganization(id, orgData);
      
      if (!updatedOrg) {
        return res.status(404).json({ message: "Organization not found" });
      }
      
      createAuditLog(req, "update", "organization", id);
      res.json(updatedOrg);
    } catch (error) {
      res.status(500).json({ message: "Failed to update organization" });
    }
  });

  app.delete("/api/organizations/:id", isAuthenticated, isSuperAdmin, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.deleteOrganization(id);
      
      if (!success) {
        return res.status(404).json({ message: "Organization not found" });
      }
      
      createAuditLog(req, "delete", "organization", id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete organization" });
    }
  });

  // Template Category routes
  app.get("/api/template-categories", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const categories = await storage.getTemplateCategoriesByOrganization(user.organizationId);
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to get template categories" });
    }
  });

  app.post("/api/template-categories", isAuthenticated, hasRole(["admin", "editor"]), async (req, res) => {
    try {
      const user = req.user as User;
      const categoryData = insertTemplateCategorySchema.parse({
        ...req.body,
        organizationId: user.organizationId
      });
      
      const category = await storage.createTemplateCategory(categoryData);
      
      createAuditLog(req, "create", "template_category", category.id);
      res.status(201).json(category);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create template category" });
    }
  });

  // Template routes
  app.get("/api/templates", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const templates = await storage.getTemplatesByOrganization(user.organizationId);
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: "Failed to get templates" });
    }
  });

  app.get("/api/templates/popular", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const limit = parseInt(req.query.limit as string) || 4;
      const templates = await storage.getPopularTemplates(user.organizationId, limit);
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: "Failed to get popular templates" });
    }
  });

  app.get("/api/templates/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const template = await storage.getTemplate(id);
      
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }
      
      const user = req.user as User;
      
      // Users can only access templates in their organization
      if (template.organizationId !== user.organizationId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      res.json(template);
    } catch (error) {
      res.status(500).json({ message: "Failed to get template" });
    }
  });

  app.post("/api/templates", isAuthenticated, hasRole(["admin", "editor"]), async (req, res) => {
    try {
      const user = req.user as User;
      
      // Extract placeholders from the content
      const content = req.body.content || "";
      const placeholders = extractPlaceholders(content);
      
      const templateData = insertTemplateSchema.parse({
        ...req.body,
        organizationId: user.organizationId,
        createdById: user.id,
        placeholders
      });
      
      const template = await storage.createTemplate(templateData);
      
      createAuditLog(req, "create", "template", template.id);
      res.status(201).json(template);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create template" });
    }
  });

  app.put("/api/templates/:id", isAuthenticated, hasRole(["admin", "editor"]), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const user = req.user as User;
      
      // Check if template exists and belongs to user's organization
      const existingTemplate = await storage.getTemplate(id);
      
      if (!existingTemplate) {
        return res.status(404).json({ message: "Template not found" });
      }
      
      if (existingTemplate.organizationId !== user.organizationId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      // Extract placeholders if content is updated
      let placeholders = existingTemplate.placeholders;
      if (req.body.content) {
        placeholders = extractPlaceholders(req.body.content);
      }
      
      const updatedTemplate = await storage.updateTemplate(id, {
        ...req.body,
        placeholders
      });
      
      createAuditLog(req, "update", "template", id);
      res.json(updatedTemplate);
    } catch (error) {
      res.status(500).json({ message: "Failed to update template" });
    }
  });

  app.delete("/api/templates/:id", isAuthenticated, hasRole(["admin", "editor"]), async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const user = req.user as User;
      
      // Check if template exists and belongs to user's organization
      const existingTemplate = await storage.getTemplate(id);
      
      if (!existingTemplate) {
        return res.status(404).json({ message: "Template not found" });
      }
      
      if (existingTemplate.organizationId !== user.organizationId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const success = await storage.deleteTemplate(id);
      
      createAuditLog(req, "delete", "template", id);
      res.json({ success });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete template" });
    }
  });

  // Signature routes
  app.get("/api/signatures", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const signatures = await storage.getSignaturesByUser(user.id);
      res.json(signatures);
    } catch (error) {
      res.status(500).json({ message: "Failed to get signatures" });
    }
  });

  app.post("/api/signatures", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const signatureData = insertSignatureSchema.parse({
        ...req.body,
        userId: user.id,
        organizationId: user.organizationId
      });
      
      const signature = await storage.createSignature(signatureData);
      
      createAuditLog(req, "create", "signature", signature.id);
      res.status(201).json(signature);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create signature" });
    }
  });

  // Email sending routes
  app.post("/api/emails/send", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const organization = await storage.getOrganization(user.organizationId);
      
      if (!organization) {
        return res.status(404).json({ message: "Organization not found" });
      }
      
      // Validate required fields
      const emailData = insertSentEmailSchema.parse({
        ...req.body,
        organizationId: user.organizationId,
        userId: user.id,
        status: "draft" as EmailStatus
      });
      
      // Create the email record
      const email = await storage.createSentEmail(emailData);
      
      // Update email to sent status
      const sentEmail = await storage.updateSentEmailStatus(email.id, "sent");
      
      // If there's a template, increment its usage count
      if (emailData.templateId) {
        await storage.incrementTemplateUsage(emailData.templateId);
      }
      
      // In a real implementation, this would use SMTP to send the actual email
      // For this demo, we'll simulate sending
      if (organization.smtpHost) {
        // In a real app, set up nodemailer with the organization's SMTP settings
        /* 
        const transporter = nodemailer.createTransport({
          host: organization.smtpHost,
          port: organization.smtpPort || 587,
          secure: organization.smtpPort === 465,
          auth: {
            user: organization.smtpUsername,
            pass: organization.smtpPassword,
          },
        });
        
        await transporter.sendMail({
          from: `"${req.body.senderName || organization.defaultSenderName}" <${req.body.senderEmail || organization.defaultSenderEmail}>`,
          to: emailData.recipients.join(", "),
          cc: emailData.cc?.join(", "),
          bcc: emailData.bcc?.join(", "),
          subject: emailData.subject,
          html: emailData.content,
        });
        */
      }
      
      createAuditLog(req, "send", "email", email.id);
      res.status(201).json(sentEmail);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Failed to send email:", error);
      res.status(500).json({ message: "Failed to send email" });
    }
  });

  app.get("/api/emails/sent", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const emails = await storage.getSentEmailsByOrganization(user.organizationId, limit);
      res.json(emails);
    } catch (error) {
      res.status(500).json({ message: "Failed to get sent emails" });
    }
  });

  // Contact routes
  app.get("/api/contacts", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const contacts = await storage.getContactsByOrganization(user.organizationId);
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ message: "Failed to get contacts" });
    }
  });

  app.post("/api/contacts", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const contactData = insertContactSchema.parse({
        ...req.body,
        organizationId: user.organizationId
      });
      
      const contact = await storage.createContact(contactData);
      
      createAuditLog(req, "create", "contact", contact.id);
      res.status(201).json(contact);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create contact" });
    }
  });

  // Statistics routes
  app.get("/api/stats", isAuthenticated, async (req, res) => {
    try {
      const user = req.user as User;
      const organizationId = user.organizationId;
      
      // Get emails sent in the current month
      const now = new Date();
      const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      const sentEmails = await storage.getSentEmailsByOrganization(organizationId);
      
      const emailsThisMonth = sentEmails.filter(email => 
        (email.sentAt && email.sentAt >= firstDayOfMonth) || 
        (email.createdAt >= firstDayOfMonth && email.status === 'sent')
      );
      
      // Calculate open rate (emails opened / emails sent)
      const openedEmails = sentEmails.filter(email => email.status === 'opened' || email.openedAt);
      const openRate = sentEmails.length > 0 ? Math.round((openedEmails.length / sentEmails.length) * 100) : 0;
      
      // Get template count
      const templates = await storage.getTemplatesByOrganization(organizationId);
      
      // Get active users count
      const users = await storage.getUsersByOrganization(organizationId);
      
      const stats = {
        emailsSent: emailsThisMonth.length,
        openRate: `${openRate}%`,
        templates: templates.length,
        activeUsers: users.length
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to get statistics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
