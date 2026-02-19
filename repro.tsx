// Minimal reproduction: tsgo regression in function assignability within JSX props
//
// Passes: tsc 5.9.3, tsgo <= 7.0.0-dev.20260217.1
// Fails:  tsgo >= 7.0.0-dev.20260218.1
//
// When a generic JSX component's children render prop destructures its parameter
// (triggering full resolution of FormikProps<Values>), tsgo incorrectly rejects
// an overloaded callable interface with an optional second parameter being passed
// as a callback prop where the second parameter has an unrelated type.
//
// The same assignment works when:
// - children is `{() => <div/>}` (no destructuring, no full type resolution)
// - Using a direct variable assignment instead of JSX prop
//
// reproduce with: `npm install && npx tsc --noEmit && npx tsgo --noEmit`
//
// If you downgrade to `"@typescript/native-preview": "7.0.0-dev.20260217.1"` in the
// package.json, it does not emit a tsgo violation anymore.

import { Formik } from 'formik';
import { type SWRMutationResponse } from 'swr/mutation';

interface FormData {
  name: string;
  email: string;
}

type TriggerType = SWRMutationResponse<
  { result: string },
  Error,
  string,
  FormData
>['trigger'];

const trigger = null as unknown as TriggerType;

const initialValues: FormData = {
  name: '',
  email: '',
};

// ERROR in tsgo >= 7.0.0-dev.20260218.1:
//   Type 'TriggerWithArgs<...>' is not assignable to type
//     '(values: FormData, formikHelpers: FormikHelpers<FormData>) => void | Promise<any>'.
//   Types of parameters 'options' and 'formikHelpers' are incompatible.
//     Type 'FormikHelpers<FormData>' has no properties in common with
//       type 'SWRMutationConfiguration<...>'.
const element = (
  <Formik initialValues={initialValues} onSubmit={trigger}>
    {({ dirty }) => {
      return <div />;
    }}
  </Formik>
);
