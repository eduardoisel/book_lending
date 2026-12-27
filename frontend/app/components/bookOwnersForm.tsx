import React, {forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Link, useNavigate} from 'react-router';
import {zodBookOwners, getBookOwners} from '../api/requests';
import type { JSONSchema } from 'zod/v4/core';
import { JsonSchemaToInputRestrictions, stringValidate } from '~/utils/inputRestrictions';
import { IsbnCheckSum } from '~/utils/isbn';
import Form, { type IChangeEvent } from '@rjsf/core';
import validator, { customizeValidator } from '@rjsf/validator-ajv8';
import type {RJSFSchema, ValidationData } from '@rjsf/utils';
import spanishLocalizer from "ajv-i18n/localize/es";
import { BookRequests, GetBookOwners } from '~/api/jsonSchemas7/jsonSchemas';

export type Input = {
    ISBN: string;
};

//TODO consider creating global validator
const vdt = customizeValidator({

  customFormats: {

    'ISBN10': (data: string) => {
      // Custom validation logic for ISBN10
      return IsbnCheckSum(data);
    },

    'ISBN13': (data: string) => {
      // Custom validation logic for ISBN13
      return IsbnCheckSum(data);
    }
  

  }

});

/**
* Using {@link GetBookOwners}
*/
const jsonSchema: RJSFSchema = {
  "type": "object",
  "properties": {
    "ISBN": {
      "oneOf": [
        {
          "type": "string",
          "format": "ISBN10",
          "description": "ISBN 10 string. Should respect checksum",
          "maxLength": 10,
          "minLength": 10,
          "pattern": "^([0-9]{9})([0-9X]{1}$)"
        },
        {
          "type": "string",
          "format": "ISBN13",
          "description": "ISBN 13 string. Should respect checksum",
          "maxLength": 13,
          "minLength": 13,
          "pattern": "^([0-9]{13})$"
        }
      ]
    }
  },
  "required": [
    "ISBN"
  ]
};

const PathParameters: Record<string, JSONSchema._JSONSchema> = getBookOwners.parameters.path.toJSONSchema({target: "draft-07"}).properties!!;  //getBookOwners.parameters.path.g
const ISBNRestrictions = JsonSchemaToInputRestrictions(PathParameters["ISBN"]);

//type S = { inputs: Input, validationErrors: ObjectToString<Input> };


export namespace BookOwners {


  export function validation(input: Input): ValidationData<Input>{
    return vdt.validateFormData(input, jsonSchema, undefined, undefined, undefined, undefined);
  }


  function ddd(props: {initialValue?: Input}, ref: React.Ref<ValidationData<Input> | undefined>){
    const [value, setValue] = useState<Input>(props.initialValue ?? {ISBN : ""});
    const [error, setError] = useState<ValidationData<Input> | undefined>(props.initialValue ? validation(props.initialValue) : undefined);

    // Expose validation state to parent
    useImperativeHandle(ref, () => error);
    
    async function handleSubmit(ev: React.SubmitEvent<HTMLFormElement>) {
      ev.preventDefault();
      const validationRes = validation(value);
      if(validationRes.errors.length === 0){
        window.location.href = `/ownersOfBook/${value.ISBN}`;
      } else {
        setError(validationRes)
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
                onChange={(ev: React.ChangeEvent<HTMLInputElement>) =>{
                  if(error?.errorSchema.ISBN?.__errors){
                    const copy = {...error};
                    copy.errorSchema.ISBN!!.__errors = undefined;
                    setError(copy);
                  }
                  setValue({...value, ISBN: ev.currentTarget.value})
                }}
              />
              <span className="error-message">    {error?.errorSchema?.ISBN?.__errors && error.errorSchema.ISBN.__errors[0]}</span>
            </div>
            <div>
              <button type="submit">
                Search owners
              </button>
            </div>
          </fieldset>
        </form>
      </div>
    );
  }

  const Formed = forwardRef(ddd);

    /**
     * Retrieves information for {@link zodBookOwners}. Does not include paging, element may be used outside of 
     * page url and paging is done better with buttons for each page
     * @returns React gui object. Affects url on submission.
     */
    export function OwnersOfBookForm(initialFormData: Input | undefined = undefined, formErrors: React.Ref<ValidationData<Input>> | undefined = undefined): React.JSX.Element {
      return <Formed initialValue={initialFormData} ref={formErrors}/>
    }

}



/*
const navigate = useNavigate();

        async function submitJsonSchema(data: IChangeEvent<Input, RJSFSchema, FormContextType>){
          //window.location.href = `/ownersOfBook/${data.formData.ISBN}`;
          navigate(`/ownersOfBook/${data.formData.ISBN}`);
        }

        //using on action formData should let one not save inputs, letting useState for validation error messages
        //on change would stay to erase validation errors
        //  <Form schema={schema} validator={validator} onSubmit={() =>console.log("Submitting")}></Form>
        return (
            <div>
                <Form schema={jsonSchema} validator={vdt} onSubmit={(dat: IChangeEvent<Input, RJSFSchema, FormContextType>) =>submitJsonSchema(dat)} initialFormData={initialFormData}></Form>
            </div>

        );

*/