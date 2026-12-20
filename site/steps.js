export const steps = Object.freeze([
  'Retrieve the material most likely to answer the question. Keep the source attached so the answer can be checked.',
  'Call the right tool with validated inputs. Keep actions bounded so a failed call does not cascade.',
  'Check the outcome against the original request and report what actually happened, including any uncertainty.',
]);
