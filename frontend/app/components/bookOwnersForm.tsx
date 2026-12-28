import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { IsbnCheckSum } from '~/utils/isbn';
//import Form, { type IChangeEvent } from '@rjsf/core';
import { customizeValidator } from '@rjsf/validator-ajv8';
import type { RJSFSchema, ValidationData } from '@rjsf/utils';
//import spanishLocalizer from 'ajv-i18n/localize/es';

export type Input = {
 ISBN: string;
};

//TODO consider creating global validator
const vdt = customizeValidator({
 customFormats: {
  ISBN10: (data: string) => {
   // Custom validation logic for ISBN10
   return IsbnCheckSum(data);
  },

  ISBN13: (data: string) => {
   // Custom validation logic for ISBN13
   return IsbnCheckSum(data);
  },
 },
});

/**
 * Using GetBookOwners operation
 */
const jsonSchema: RJSFSchema = {
 type: 'object',
 properties: {
  ISBN: {
   oneOf: [
    {
     type: 'string',
     format: 'ISBN10',
     description: 'ISBN 10 string. Should respect checksum',
     maxLength: 10,
     minLength: 10,
     pattern: '^([0-9]{9})([0-9X]{1}$)',
    },
    {
     type: 'string',
     format: 'ISBN13',
     description: 'ISBN 13 string. Should respect checksum',
     maxLength: 13,
     minLength: 13,
     pattern: '^([0-9]{13})$',
    },
   ],
  },
 },
 required: ['ISBN'],
};

//type S = { inputs: Input, validationErrors: ObjectToString<Input> };

export namespace BookOwners {
 export function validation(input: Input): ValidationData<Input> {
  return vdt.validateFormData(input, jsonSchema, undefined, undefined, undefined, undefined);
 }

 function ddd(props: { initialValue?: Input }, ref: React.Ref<ValidationData<Input> | undefined>) {
  const [value, setValue] = useState<Input>(props.initialValue ?? { ISBN: '' });
  const [error, setError] = useState<ValidationData<Input> | undefined>(
   props.initialValue ? validation(props.initialValue) : undefined
  );

  // Expose validation state to parent
  useImperativeHandle(ref, () => error);

  async function handleSubmit(ev: React.SubmitEvent<HTMLFormElement>) {
   ev.preventDefault();
   const validationRes = validation(value);
   if (validationRes.errors.length === 0) {
    window.location.href = `/ownersOfBook/${value.ISBN}`;
   } else {
    setError(validationRes);
   }
  }

  return (
   <div>
    <form onSubmit={handleSubmit}>
     <fieldset>
      <div>
       <label htmlFor="ISBN">ISBN</label>
       <input
        id="ISBN"
        type="text"
        name="ISBN"
        value={value.ISBN}
        onChange={(ev: React.ChangeEvent<HTMLInputElement>) => {
         if (error?.errorSchema.ISBN?.__errors) {
          const copy = { ...error };
          copy.errorSchema.ISBN!.__errors = undefined;
          setError(copy);
         }
         setValue({ ...value, ISBN: ev.currentTarget.value });
        }}
       />
       <span className="error-message">
        {error?.errorSchema?.ISBN?.__errors && error.errorSchema.ISBN.__errors[0]}
       </span>
      </div>
      <div>
       <button type="submit">Search owners</button>
      </div>
     </fieldset>
    </form>
   </div>
  );
 }

 const Formed = forwardRef(ddd);

 /**
  * Retrieves information for list of owners of book with given ISBN. Does not include paging, element may be used outside of
  * page url and paging is done better with buttons for each page
  * @returns React gui object. Affects url on submission.
  */
 export function OwnersOfBookForm(
  initialFormData: Input | undefined = undefined,
  formErrors: React.Ref<ValidationData<Input>> | undefined = undefined
 ): React.JSX.Element {
  return <Formed initialValue={initialFormData} ref={formErrors} />;
 }
}
