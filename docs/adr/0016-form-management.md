# 0016 Form management

Status: Accepted
Date: 2026-12-24

## Context

A form must keep what the person types, and act when they submit it. Larger forms also check each field and
show its errors. We must decide if the app needs a form library for this.

The app has one form, the payment filters. It has few fields, simple values and one submit action, and it shows
no error next to a field.

## Options

1. **Controlled inputs with local React state.** React holds the text of each input (`useState`), and our own
   function handles the submit.
2. **React Hook Form.** A library that tracks the fields, their errors and the submit. It renders little while
   a person types, and works with schema validators such as Zod.
3. **Formik.** An older library for the same job. It keeps all form values in React state, and has far fewer
   releases than React Hook Form.

## Decision

Option 1.

**Why.** The form has few values and a simple submit flow. A library would add a dependency and its own way to
write a form, and we would not use its main features: field errors, validation rules and lists of fields.

## Consequences

- There is no extra dependency, and the form is plain React.
- We write any validation and error messages ourselves.
- We compare React Hook Form and Formik again when the form scope grows, for example:
  - fields that need validation and their own error messages
  - fields that depend on each other, or that a person can add and remove
  - a form with several steps, such as creating or editing a payment
