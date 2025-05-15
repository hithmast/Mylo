// SMTP configuration types and utilities
export interface SmtpConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  defaultSenderEmail: string;
  defaultSenderName: string;
  useSsl: boolean;
}

// Validate SMTP config
export function validateSmtpConfig(config: Partial<SmtpConfig>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!config.host) {
    errors.push("SMTP host is required");
  }
  
  if (!config.port) {
    errors.push("SMTP port is required");
  } else if (isNaN(Number(config.port)) || Number(config.port) < 1 || Number(config.port) > 65535) {
    errors.push("SMTP port must be a valid port number (1-65535)");
  }
  
  if (!config.username) {
    errors.push("SMTP username is required");
  }
  
  if (!config.password) {
    errors.push("SMTP password is required");
  }
  
  if (!config.defaultSenderEmail) {
    errors.push("Default sender email is required");
  } else if (!isValidEmail(config.defaultSenderEmail)) {
    errors.push("Default sender email must be a valid email address");
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}

// Check if email is valid
function isValidEmail(email: string): boolean {
  const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return re.test(email);
}

// Common SMTP ports
export const COMMON_SMTP_PORTS = [
  { port: 25, description: "SMTP (unencrypted)" },
  { port: 465, description: "SMTP over SSL" },
  { port: 587, description: "SMTP with STARTTLS" },
  { port: 2525, description: "Alternative SMTP" }
];

// Common SMTP providers and their settings
export const COMMON_SMTP_PROVIDERS = [
  { 
    name: "Gmail",
    host: "smtp.gmail.com",
    port: 587,
    useSsl: false,
    note: "Requires app password if 2FA is enabled"
  },
  { 
    name: "Outlook/Office 365",
    host: "smtp.office365.com",
    port: 587,
    useSsl: false,
    note: "Uses STARTTLS for encryption"
  },
  { 
    name: "Amazon SES",
    host: "email-smtp.us-east-1.amazonaws.com",
    port: 587,
    useSsl: false,
    note: "Region in host may vary, requires AWS credentials"
  },
  { 
    name: "SendGrid",
    host: "smtp.sendgrid.net",
    port: 587,
    useSsl: false,
    note: "Uses API key as username and 'apikey' as password"
  },
  { 
    name: "Mailgun",
    host: "smtp.mailgun.org",
    port: 587,
    useSsl: false,
    note: "Uses SMTP credentials from Mailgun dashboard"
  }
];
