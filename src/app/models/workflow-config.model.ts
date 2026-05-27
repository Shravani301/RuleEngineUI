export type FieldType = 'text' | 'number' | 'select' | 'boolean' | 'date';

export interface BaseField {
  key: string;
  label: string;
  type: FieldType | 'object' | 'array';
  required?: boolean;
  min?: number;
  max?: number;
  placeholder?: string;
  hint?: string;
  defaultValue?: any;
  options?: Array<string | { label: string; value: any }>;
}

export interface PrimitiveField extends BaseField {
  type: FieldType;
}

export interface ObjectField extends BaseField {
  type: 'object';
  fields: BaseFieldUnion[];
}

export interface ArrayField extends BaseField {
  type: 'array';
  repeatable: true;
  itemType: ObjectField | ArrayField; // allow nested array/object
}

export type BaseFieldUnion = PrimitiveField | ObjectField | ArrayField;

export interface WorkflowInputConfigSchema {
  workflowName: string;
  sections: (ObjectField | ArrayField)[]; // ✅ fixed here
}

export interface WorkflowInputConfigRecord {
  id: number;
  workflowName: string;
  configJson: WorkflowInputConfigSchema;
  createdAt?: string;
  updatedAt?: string;
}
