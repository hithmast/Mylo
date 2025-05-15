// Extract placeholders from content, e.g. {{name}} => "name"
export function extractPlaceholders(content: string): string[] {
  const placeholderRegex = /{{([^{}]+)}}/g;
  const placeholders: string[] = [];
  let match;
  
  while ((match = placeholderRegex.exec(content)) !== null) {
    if (!placeholders.includes(match[1])) {
      placeholders.push(match[1]);
    }
  }
  
  return placeholders;
}

// Format placeholder name for display, e.g. "recipient_name" => "Recipient Name"
export function formatPlaceholderName(placeholder: string): string {
  return placeholder
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Get placeholder tag with curly braces, e.g. "recipient_name" => "{{recipient_name}}"
export function getPlaceholderTag(placeholder: string): string {
  return `{{${placeholder}}}`;
}

// Common placeholder definitions
export interface Placeholder {
  name: string;
  description: string;
  category: 'recipient' | 'sender' | 'meeting' | 'project' | 'other';
}

export const COMMON_PLACEHOLDERS: Placeholder[] = [
  // Recipient information
  {
    name: 'recipient_name',
    description: 'Full name of the recipient',
    category: 'recipient'
  },
  {
    name: 'recipient_first_name',
    description: 'First name of the recipient',
    category: 'recipient'
  },
  {
    name: 'recipient_email',
    description: 'Email address of the recipient',
    category: 'recipient'
  },
  {
    name: 'recipient_company',
    description: 'Company of the recipient',
    category: 'recipient'
  },
  {
    name: 'recipient_job_title',
    description: 'Job title of the recipient',
    category: 'recipient'
  },
  
  // Sender information
  {
    name: 'sender_name',
    description: 'Your full name',
    category: 'sender'
  },
  {
    name: 'sender_first_name',
    description: 'Your first name',
    category: 'sender'
  },
  {
    name: 'sender_email',
    description: 'Your email address',
    category: 'sender'
  },
  {
    name: 'sender_job_title',
    description: 'Your job title',
    category: 'sender'
  },
  {
    name: 'sender_company',
    description: 'Your company name',
    category: 'sender'
  },
  {
    name: 'sender_phone',
    description: 'Your phone number',
    category: 'sender'
  },
  
  // Meeting information
  {
    name: 'meeting_date',
    description: 'Date of the meeting',
    category: 'meeting'
  },
  {
    name: 'meeting_time',
    description: 'Time of the meeting',
    category: 'meeting'
  },
  {
    name: 'meeting_location',
    description: 'Location of the meeting',
    category: 'meeting'
  },
  {
    name: 'meeting_duration',
    description: 'Duration of the meeting',
    category: 'meeting'
  },
  {
    name: 'meeting_link',
    description: 'Virtual meeting link',
    category: 'meeting'
  },
  
  // Project information
  {
    name: 'project_name',
    description: 'Name of the project',
    category: 'project'
  },
  {
    name: 'project_deadline',
    description: 'Deadline of the project',
    category: 'project'
  },
  {
    name: 'project_status',
    description: 'Current status of the project',
    category: 'project'
  },
  {
    name: 'project_manager',
    description: 'Name of the project manager',
    category: 'project'
  }
];