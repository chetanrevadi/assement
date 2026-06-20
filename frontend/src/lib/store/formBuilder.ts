import { create } from 'zustand';
import type { FormSchema, FormSection, FormField } from '@/lib/types';
import { nanoid } from 'nanoid';

interface FormBuilderState {
  // Current form being edited
  schema: FormSchema;
  isDirty: boolean;
  selectedFieldId: string | null;
  selectedSectionId: string | null;

  // Actions
  setSchema: (schema: FormSchema) => void;
  setFormName: (name: string) => void;
  setFormDescription: (description: string) => void;

  // Section actions
  addSection: (title?: string) => void;
  updateSection: (sectionId: string, updates: Partial<FormSection>) => void;
  deleteSection: (sectionId: string) => void;
  reorderSections: (fromIndex: number, toIndex: number) => void;

  // Field actions
  addField: (sectionId: string, type: FormField['type']) => void;
  updateField: (sectionId: string, fieldId: string, updates: Partial<FormField>) => void;
  deleteField: (sectionId: string, fieldId: string) => void;
  reorderFields: (sectionId: string, fromIndex: number, toIndex: number) => void;
  moveFieldToSection: (fromSectionId: string, toSectionId: string, fieldId: string) => void;

  // Selection
  selectField: (fieldId: string | null, sectionId?: string | null) => void;

  // Reset
  reset: () => void;
}

const defaultSchema: FormSchema = {
  form_name: 'Untitled Form',
  description: '',
  version: '1.0',
  sections: [],
};

export const useFormBuilderStore = create<FormBuilderState>((set, get) => ({
  schema: { ...defaultSchema },
  isDirty: false,
  selectedFieldId: null,
  selectedSectionId: null,

  setSchema: (schema) => set({ schema, isDirty: false }),

  setFormName: (name) =>
    set((s) => ({ schema: { ...s.schema, form_name: name }, isDirty: true })),

  setFormDescription: (description) =>
    set((s) => ({ schema: { ...s.schema, description }, isDirty: true })),

  addSection: (title = 'New Section') =>
    set((s) => ({
      schema: {
        ...s.schema,
        sections: [
          ...s.schema.sections,
          { id: nanoid(), title, fields: [] },
        ],
      },
      isDirty: true,
    })),

  updateSection: (sectionId, updates) =>
    set((s) => ({
      schema: {
        ...s.schema,
        sections: s.schema.sections.map((sec) =>
          sec.id === sectionId ? { ...sec, ...updates } : sec
        ),
      },
      isDirty: true,
    })),

  deleteSection: (sectionId) =>
    set((s) => ({
      schema: {
        ...s.schema,
        sections: s.schema.sections.filter((sec) => sec.id !== sectionId),
      },
      isDirty: true,
      selectedSectionId: null,
      selectedFieldId: null,
    })),

  reorderSections: (fromIndex, toIndex) =>
    set((s) => {
      const sections = [...s.schema.sections];
      const [moved] = sections.splice(fromIndex, 1);
      sections.splice(toIndex, 0, moved);
      return { schema: { ...s.schema, sections }, isDirty: true };
    }),

  addField: (sectionId, type) => {
    const id = nanoid(8);
    const newField: FormField = {
      id,
      label: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
      type,
      internal_name: `field_${id}`,
      required: false,
      placeholder: '',
      description: '',
      validation: {
        min_length: null,
        max_length: null,
        pattern: null,
        min_value: null,
        max_value: null,
        options: type === 'dropdown' || type === 'checkbox' ? ['Option 1', 'Option 2'] : null,
      },
    };
    set((s) => ({
      schema: {
        ...s.schema,
        sections: s.schema.sections.map((sec) =>
          sec.id === sectionId
            ? { ...sec, fields: [...sec.fields, newField] }
            : sec
        ),
      },
      isDirty: true,
      selectedFieldId: id,
      selectedSectionId: sectionId,
    }));
  },

  updateField: (sectionId, fieldId, updates) =>
    set((s) => ({
      schema: {
        ...s.schema,
        sections: s.schema.sections.map((sec) =>
          sec.id === sectionId
            ? {
                ...sec,
                fields: sec.fields.map((f) =>
                  f.id === fieldId ? { ...f, ...updates } : f
                ),
              }
            : sec
        ),
      },
      isDirty: true,
    })),

  deleteField: (sectionId, fieldId) =>
    set((s) => ({
      schema: {
        ...s.schema,
        sections: s.schema.sections.map((sec) =>
          sec.id === sectionId
            ? { ...sec, fields: sec.fields.filter((f) => f.id !== fieldId) }
            : sec
        ),
      },
      isDirty: true,
      selectedFieldId: null,
    })),

  reorderFields: (sectionId, fromIndex, toIndex) =>
    set((s) => ({
      schema: {
        ...s.schema,
        sections: s.schema.sections.map((sec) => {
          if (sec.id !== sectionId) return sec;
          const fields = [...sec.fields];
          const [moved] = fields.splice(fromIndex, 1);
          fields.splice(toIndex, 0, moved);
          return { ...sec, fields };
        }),
      },
      isDirty: true,
    })),

  moveFieldToSection: (fromSectionId, toSectionId, fieldId) =>
    set((s) => {
      let movedField: FormField | undefined;
      const sections = s.schema.sections.map((sec) => {
        if (sec.id === fromSectionId) {
          const field = sec.fields.find((f) => f.id === fieldId);
          movedField = field;
          return { ...sec, fields: sec.fields.filter((f) => f.id !== fieldId) };
        }
        return sec;
      });
      if (!movedField) return {};
      const finalSections = sections.map((sec) => {
        if (sec.id === toSectionId) {
          return { ...sec, fields: [...sec.fields, movedField!] };
        }
        return sec;
      });
      return { schema: { ...s.schema, sections: finalSections }, isDirty: true };
    }),

  selectField: (fieldId, sectionId = null) =>
    set({ selectedFieldId: fieldId, selectedSectionId: sectionId ?? null }),

  reset: () =>
    set({ schema: { ...defaultSchema }, isDirty: false, selectedFieldId: null, selectedSectionId: null }),
}));
