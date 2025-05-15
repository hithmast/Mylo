import {
  users, organizations, templates, signatures, sentEmails, templateCategories, contacts, auditLogs,
  User, Organization, Template, Signature, SentEmail, TemplateCategory, Contact, AuditLog,
  InsertUser, InsertOrganization, InsertTemplate, InsertSignature, InsertSentEmail, 
  InsertTemplateCategory, InsertContact, InsertAuditLog
} from "@shared/schema";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUsersByOrganization(organizationId: number): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, userData: Partial<User>): Promise<User | undefined>;
  deleteUser(id: number): Promise<boolean>;
  
  // Organization methods
  getOrganization(id: number): Promise<Organization | undefined>;
  getOrganizationByDomain(domain: string): Promise<Organization | undefined>;
  getAllOrganizations(): Promise<Organization[]>;
  createOrganization(organization: InsertOrganization): Promise<Organization>;
  updateOrganization(id: number, orgData: Partial<Organization>): Promise<Organization | undefined>;
  deleteOrganization(id: number): Promise<boolean>;
  
  // Template methods
  getTemplate(id: number): Promise<Template | undefined>;
  getTemplatesByOrganization(organizationId: number): Promise<Template[]>;
  getTemplatesByCategory(categoryId: number): Promise<Template[]>;
  createTemplate(template: InsertTemplate): Promise<Template>;
  updateTemplate(id: number, templateData: Partial<Template>): Promise<Template | undefined>;
  deleteTemplate(id: number): Promise<boolean>;
  incrementTemplateUsage(id: number): Promise<boolean>;
  getPopularTemplates(organizationId: number, limit: number): Promise<Template[]>;
  
  // Template Category methods
  getTemplateCategory(id: number): Promise<TemplateCategory | undefined>;
  getTemplateCategoriesByOrganization(organizationId: number): Promise<TemplateCategory[]>;
  createTemplateCategory(category: InsertTemplateCategory): Promise<TemplateCategory>;
  updateTemplateCategory(id: number, categoryData: Partial<TemplateCategory>): Promise<TemplateCategory | undefined>;
  deleteTemplateCategory(id: number): Promise<boolean>;
  
  // Signature methods
  getSignature(id: number): Promise<Signature | undefined>;
  getSignaturesByUser(userId: number): Promise<Signature[]>;
  createSignature(signature: InsertSignature): Promise<Signature>;
  updateSignature(id: number, signatureData: Partial<Signature>): Promise<Signature | undefined>;
  deleteSignature(id: number): Promise<boolean>;
  
  // Email methods
  getSentEmail(id: number): Promise<SentEmail | undefined>;
  getSentEmailsByOrganization(organizationId: number, limit?: number): Promise<SentEmail[]>;
  getSentEmailsByUser(userId: number, limit?: number): Promise<SentEmail[]>;
  createSentEmail(email: InsertSentEmail): Promise<SentEmail>;
  updateSentEmailStatus(id: number, status: string, metadata?: Record<string, any>): Promise<SentEmail | undefined>;
  
  // Contact methods
  getContact(id: number): Promise<Contact | undefined>;
  getContactsByOrganization(organizationId: number): Promise<Contact[]>;
  createContact(contact: InsertContact): Promise<Contact>;
  updateContact(id: number, contactData: Partial<Contact>): Promise<Contact | undefined>;
  deleteContact(id: number): Promise<boolean>;
  
  // Audit logs
  createAuditLog(log: InsertAuditLog): Promise<AuditLog>;
  getAuditLogsByOrganization(organizationId: number, limit?: number): Promise<AuditLog[]>;
}

export class MemStorage implements IStorage {
  private usersDb: Map<number, User>;
  private organizationsDb: Map<number, Organization>;
  private templatesDb: Map<number, Template>;
  private templateCategoriesDb: Map<number, TemplateCategory>;
  private signaturesDb: Map<number, Signature>;
  private sentEmailsDb: Map<number, SentEmail>;
  private contactsDb: Map<number, Contact>;
  private auditLogsDb: Map<number, AuditLog>;
  
  private userIdCounter: number;
  private organizationIdCounter: number;
  private templateIdCounter: number;
  private categoryIdCounter: number;
  private signatureIdCounter: number;
  private emailIdCounter: number;
  private contactIdCounter: number;
  private auditLogIdCounter: number;

  constructor() {
    this.usersDb = new Map();
    this.organizationsDb = new Map();
    this.templatesDb = new Map();
    this.templateCategoriesDb = new Map();
    this.signaturesDb = new Map();
    this.sentEmailsDb = new Map();
    this.contactsDb = new Map();
    this.auditLogsDb = new Map();
    
    this.userIdCounter = 1;
    this.organizationIdCounter = 1;
    this.templateIdCounter = 1;
    this.categoryIdCounter = 1;
    this.signatureIdCounter = 1;
    this.emailIdCounter = 1;
    this.contactIdCounter = 1;
    this.auditLogIdCounter = 1;
    
    // Initialize with seed data
    this.initSeedData();
  }
  
  private initSeedData() {
    // Create a sample organization
    const org: InsertOrganization = {
      name: "Acme Inc",
      domain: "acmeinc.com",
      status: "active",
      plan: "enterprise",
      defaultSenderEmail: "team@acmeinc.com",
      defaultSenderName: "Acme Team",
      smtpHost: "smtp.acmeinc.com",
      smtpPort: 587,
      smtpUsername: "smtp@acmeinc.com",
      smtpPassword: "password123"
    };
    const organization = this.createOrganization(org);
    
    // Create a super admin user
    const adminUser: InsertUser = {
      organizationId: organization.id,
      email: "admin@acmeinc.com",
      username: "admin",
      password: "password123",
      firstName: "Alex",
      lastName: "Morgan",
      role: "admin",
      isSuperAdmin: true
    };
    this.createUser(adminUser);
    
    // Create template categories
    const categories = [
      { name: "Sales", description: "Sales related templates" },
      { name: "Support", description: "Support related templates" },
      { name: "Onboarding", description: "Onboarding related templates" },
      { name: "Meetings", description: "Meeting scheduling templates" },
      { name: "Project Management", description: "Project related templates" }
    ];
    
    categories.forEach(cat => {
      this.createTemplateCategory({
        organizationId: organization.id,
        name: cat.name,
        description: cat.description
      });
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.usersDb.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.usersDb.values()).find(
      (user) => user.username === username,
    );
  }
  
  async getUsersByOrganization(organizationId: number): Promise<User[]> {
    return Array.from(this.usersDb.values()).filter(
      (user) => user.organizationId === organizationId,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const now = new Date();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: now
    };
    this.usersDb.set(id, user);
    return user;
  }
  
  async updateUser(id: number, userData: Partial<User>): Promise<User | undefined> {
    const existingUser = await this.getUser(id);
    if (!existingUser) return undefined;
    
    const updatedUser = { ...existingUser, ...userData };
    this.usersDb.set(id, updatedUser);
    return updatedUser;
  }
  
  async deleteUser(id: number): Promise<boolean> {
    return this.usersDb.delete(id);
  }
  
  // Organization methods
  async getOrganization(id: number): Promise<Organization | undefined> {
    return this.organizationsDb.get(id);
  }
  
  async getOrganizationByDomain(domain: string): Promise<Organization | undefined> {
    return Array.from(this.organizationsDb.values()).find(
      (org) => org.domain === domain,
    );
  }
  
  async getAllOrganizations(): Promise<Organization[]> {
    return Array.from(this.organizationsDb.values());
  }
  
  async createOrganization(insertOrg: InsertOrganization): Promise<Organization> {
    const id = this.organizationIdCounter++;
    const now = new Date();
    const organization: Organization = { 
      ...insertOrg, 
      id,
      createdAt: now
    };
    this.organizationsDb.set(id, organization);
    return organization;
  }
  
  async updateOrganization(id: number, orgData: Partial<Organization>): Promise<Organization | undefined> {
    const existingOrg = await this.getOrganization(id);
    if (!existingOrg) return undefined;
    
    const updatedOrg = { ...existingOrg, ...orgData };
    this.organizationsDb.set(id, updatedOrg);
    return updatedOrg;
  }
  
  async deleteOrganization(id: number): Promise<boolean> {
    return this.organizationsDb.delete(id);
  }
  
  // Template methods
  async getTemplate(id: number): Promise<Template | undefined> {
    return this.templatesDb.get(id);
  }
  
  async getTemplatesByOrganization(organizationId: number): Promise<Template[]> {
    return Array.from(this.templatesDb.values()).filter(
      (template) => template.organizationId === organizationId,
    );
  }
  
  async getTemplatesByCategory(categoryId: number): Promise<Template[]> {
    return Array.from(this.templatesDb.values()).filter(
      (template) => template.categoryId === categoryId,
    );
  }
  
  async createTemplate(insertTemplate: InsertTemplate): Promise<Template> {
    const id = this.templateIdCounter++;
    const now = new Date();
    const template: Template = { 
      ...insertTemplate, 
      id,
      usageCount: 0,
      createdAt: now,
      updatedAt: now
    };
    this.templatesDb.set(id, template);
    return template;
  }
  
  async updateTemplate(id: number, templateData: Partial<Template>): Promise<Template | undefined> {
    const existingTemplate = await this.getTemplate(id);
    if (!existingTemplate) return undefined;
    
    const now = new Date();
    const updatedTemplate = { 
      ...existingTemplate, 
      ...templateData,
      updatedAt: now
    };
    this.templatesDb.set(id, updatedTemplate);
    return updatedTemplate;
  }
  
  async deleteTemplate(id: number): Promise<boolean> {
    return this.templatesDb.delete(id);
  }
  
  async incrementTemplateUsage(id: number): Promise<boolean> {
    const template = await this.getTemplate(id);
    if (!template) return false;
    
    template.usageCount = (template.usageCount || 0) + 1;
    this.templatesDb.set(id, template);
    return true;
  }
  
  async getPopularTemplates(organizationId: number, limit: number): Promise<Template[]> {
    return Array.from(this.templatesDb.values())
      .filter(template => template.organizationId === organizationId)
      .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0))
      .slice(0, limit);
  }
  
  // Template Category methods
  async getTemplateCategory(id: number): Promise<TemplateCategory | undefined> {
    return this.templateCategoriesDb.get(id);
  }
  
  async getTemplateCategoriesByOrganization(organizationId: number): Promise<TemplateCategory[]> {
    return Array.from(this.templateCategoriesDb.values()).filter(
      (category) => category.organizationId === organizationId,
    );
  }
  
  async createTemplateCategory(insertCategory: InsertTemplateCategory): Promise<TemplateCategory> {
    const id = this.categoryIdCounter++;
    const now = new Date();
    const category: TemplateCategory = { 
      ...insertCategory, 
      id,
      createdAt: now
    };
    this.templateCategoriesDb.set(id, category);
    return category;
  }
  
  async updateTemplateCategory(id: number, categoryData: Partial<TemplateCategory>): Promise<TemplateCategory | undefined> {
    const existingCategory = await this.getTemplateCategory(id);
    if (!existingCategory) return undefined;
    
    const updatedCategory = { ...existingCategory, ...categoryData };
    this.templateCategoriesDb.set(id, updatedCategory);
    return updatedCategory;
  }
  
  async deleteTemplateCategory(id: number): Promise<boolean> {
    return this.templateCategoriesDb.delete(id);
  }
  
  // Signature methods
  async getSignature(id: number): Promise<Signature | undefined> {
    return this.signaturesDb.get(id);
  }
  
  async getSignaturesByUser(userId: number): Promise<Signature[]> {
    return Array.from(this.signaturesDb.values()).filter(
      (signature) => signature.userId === userId,
    );
  }
  
  async createSignature(insertSignature: InsertSignature): Promise<Signature> {
    const id = this.signatureIdCounter++;
    const now = new Date();
    const signature: Signature = { 
      ...insertSignature, 
      id,
      createdAt: now,
      updatedAt: now
    };
    this.signaturesDb.set(id, signature);
    return signature;
  }
  
  async updateSignature(id: number, signatureData: Partial<Signature>): Promise<Signature | undefined> {
    const existingSignature = await this.getSignature(id);
    if (!existingSignature) return undefined;
    
    const now = new Date();
    const updatedSignature = { 
      ...existingSignature, 
      ...signatureData,
      updatedAt: now
    };
    this.signaturesDb.set(id, updatedSignature);
    return updatedSignature;
  }
  
  async deleteSignature(id: number): Promise<boolean> {
    return this.signaturesDb.delete(id);
  }
  
  // Email methods
  async getSentEmail(id: number): Promise<SentEmail | undefined> {
    return this.sentEmailsDb.get(id);
  }
  
  async getSentEmailsByOrganization(organizationId: number, limit?: number): Promise<SentEmail[]> {
    const emails = Array.from(this.sentEmailsDb.values())
      .filter(email => email.organizationId === organizationId)
      .sort((a, b) => {
        const dateA = a.sentAt || a.createdAt;
        const dateB = b.sentAt || b.createdAt;
        return dateB.getTime() - dateA.getTime();
      });
    
    return limit ? emails.slice(0, limit) : emails;
  }
  
  async getSentEmailsByUser(userId: number, limit?: number): Promise<SentEmail[]> {
    const emails = Array.from(this.sentEmailsDb.values())
      .filter(email => email.userId === userId)
      .sort((a, b) => {
        const dateA = a.sentAt || a.createdAt;
        const dateB = b.sentAt || b.createdAt;
        return dateB.getTime() - dateA.getTime();
      });
    
    return limit ? emails.slice(0, limit) : emails;
  }
  
  async createSentEmail(insertEmail: InsertSentEmail): Promise<SentEmail> {
    const id = this.emailIdCounter++;
    const now = new Date();
    const email: SentEmail = { 
      ...insertEmail, 
      id,
      createdAt: now
    };
    this.sentEmailsDb.set(id, email);
    return email;
  }
  
  async updateSentEmailStatus(id: number, status: string, metadata?: Record<string, any>): Promise<SentEmail | undefined> {
    const existingEmail = await this.getSentEmail(id);
    if (!existingEmail) return undefined;
    
    const now = new Date();
    const updates: Partial<SentEmail> = { status };
    
    // Update timestamp based on status
    if (status === 'sent') updates.sentAt = now;
    if (status === 'opened') updates.openedAt = now;
    if (status === 'clicked') updates.clickedAt = now;
    
    // Update metadata if provided
    if (metadata) {
      updates.metadata = { ...(existingEmail.metadata || {}), ...metadata };
    }
    
    const updatedEmail = { ...existingEmail, ...updates };
    this.sentEmailsDb.set(id, updatedEmail);
    return updatedEmail;
  }
  
  // Contact methods
  async getContact(id: number): Promise<Contact | undefined> {
    return this.contactsDb.get(id);
  }
  
  async getContactsByOrganization(organizationId: number): Promise<Contact[]> {
    return Array.from(this.contactsDb.values()).filter(
      (contact) => contact.organizationId === organizationId,
    );
  }
  
  async createContact(insertContact: InsertContact): Promise<Contact> {
    const id = this.contactIdCounter++;
    const now = new Date();
    const contact: Contact = { 
      ...insertContact, 
      id,
      createdAt: now
    };
    this.contactsDb.set(id, contact);
    return contact;
  }
  
  async updateContact(id: number, contactData: Partial<Contact>): Promise<Contact | undefined> {
    const existingContact = await this.getContact(id);
    if (!existingContact) return undefined;
    
    const updatedContact = { ...existingContact, ...contactData };
    this.contactsDb.set(id, updatedContact);
    return updatedContact;
  }
  
  async deleteContact(id: number): Promise<boolean> {
    return this.contactsDb.delete(id);
  }
  
  // Audit logs
  async createAuditLog(insertLog: InsertAuditLog): Promise<AuditLog> {
    const id = this.auditLogIdCounter++;
    const now = new Date();
    const log: AuditLog = { 
      ...insertLog, 
      id,
      createdAt: now
    };
    this.auditLogsDb.set(id, log);
    return log;
  }
  
  async getAuditLogsByOrganization(organizationId: number, limit?: number): Promise<AuditLog[]> {
    const logs = Array.from(this.auditLogsDb.values())
      .filter(log => log.organizationId === organizationId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    
    return limit ? logs.slice(0, limit) : logs;
  }
}

export const storage = new MemStorage();
