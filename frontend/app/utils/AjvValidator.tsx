import { IsbnCheckSum } from './isbn';
import { customizeValidator } from '@rjsf/validator-ajv8';

/*

import type {
 CustomValidator,
 ErrorTransformer,
 FormContextType,
 RawValidationResult,
 StrictRJSFSchema,
 UiSchema,
 ValidationData,
 ValidatorType,
} from '@rjsf/utils';
import type { JSONSchema7 } from 'json-schema';




class IsbnValidator implements ValidatorType<StrictRJSFSchema, FormContextType> {
  validateFormData<T = unknown>(formData: T | undefined, schema: JSONSchema7, customValidate?: CustomValidator<T, JSONSchema7, object> | undefined, transformErrors?: ErrorTransformer<T, JSONSchema7, object> | undefined, uiSchema?: UiSchema<T, JSONSchema7, object> | undefined, getCustomValidateFormData?: (() => T) | undefined): ValidationData<T> {
      throw new Error("Method not implemented.");
  }
  isValid(schema: JSONSchema7, formData: unknown, rootSchema: JSONSchema7): boolean {
      throw new Error("Method not implemented.");
  }
  rawValidation(schema: JSONSchema7, formData?: unknown): RawValidationResult {
      throw new Error("Method not implemented.");
  }
  reset?: (() => void) | undefined;



  
  static validate(isbn: string): boolean {
    // Remove any hyphens or spaces from the ISBN
    const cleanedIsbn = isbn.replace(/[-\s]/g, '');
    return true; // Placeholder for actual validation logic
  }

}

*/

/**
 * Ought to follow all rules openApi indicates. Besides base validation it also checks ISBN format
 */
export const globalValidator = customizeValidator({
 customFormats: {
  ISBN10: (data: string) => {
   // Custom validation logic for ISBN10
   return IsbnCheckSum(data); // Placeholder for actual validation logic
  },

  ISBN13: (data: string) => {
   // Custom validation logic for ISBN13
   return IsbnCheckSum(data); // Placeholder for actual validation logic
  },
 },
});
