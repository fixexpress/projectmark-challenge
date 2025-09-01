import { UserRole, ResourceType } from '../types/interfaces';

export const topicSchema = {
  name: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 200
  },
  content: {
    required: true,
    type: 'string',
    minLength: 1
  },
  parentTopicId: {
    required: false,
    type: 'string'
  }
};

export const resourceSchema = {
  topicId: {
    required: true,
    type: 'string'
  },
  url: {
    required: true,
    type: 'string',
    pattern: /^https?:\/\/.+/
  },
  description: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 500
  },
  type: {
    required: true,
    type: 'string',
    enum: Object.values(ResourceType)
  }
};

export const userSchema = {
  name: {
    required: true,
    type: 'string',
    minLength: 1,
    maxLength: 100
  },
  email: {
    required: true,
    type: 'string',
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  role: {
    required: true,
    type: 'string',
    enum: Object.values(UserRole)
  },
  password: {
    required: true,
    type: 'string',
    minLength: 6
  }
};

export class ValidationError extends Error {
  public field: string;
  public code: string;

  constructor(field: string, message: string, code: string = 'VALIDATION_ERROR') {
    super(message);
    this.field = field;
    this.code = code;
    this.name = 'ValidationError';
  }
}

export function validateSchema(data: any, schema: any): void {
  for (const [field, rules] of Object.entries(schema) as [string, any][]) {
    const value = data[field];

    if (rules.required && (value === undefined || value === null)) {
      throw new ValidationError(field, `${field} is required`);
    }

    if (value !== undefined && value !== null) {
      if (rules.type === 'string' && typeof value !== 'string') {
        throw new ValidationError(field, `${field} must be a string`);
      }

      if (rules.minLength && value.length < rules.minLength) {
        throw new ValidationError(field, `${field} must be at least ${rules.minLength} characters`);
      }

      if (rules.maxLength && value.length > rules.maxLength) {
        throw new ValidationError(field, `${field} must be at most ${rules.maxLength} characters`);
      }

      if (rules.pattern && !rules.pattern.test(value)) {
        throw new ValidationError(field, `${field} format is invalid`);
      }

      if (rules.enum && !rules.enum.includes(value)) {
        throw new ValidationError(field, `${field} must be one of: ${rules.enum.join(', ')}`);
      }
    }
  }
}
