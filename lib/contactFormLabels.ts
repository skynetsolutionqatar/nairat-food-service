/**
 * Every label, placeholder and message of the contact form. Each one has an English and an Arabic
 * field on the Contact Page document (`<name>` and `<name>Ar`).
 */
export const CONTACT_FORM_LABELS = [
  { name: 'formNameLabel', title: 'Name: label' },
  { name: 'formNamePlaceholder', title: 'Name: placeholder' },
  { name: 'formEmailLabel', title: 'Email: label' },
  { name: 'formEmailPlaceholder', title: 'Email: placeholder' },
  { name: 'formPhoneLabel', title: 'Contact number: label' },
  { name: 'formPhonePlaceholder', title: 'Contact number: placeholder' },
  { name: 'formMessageLabel', title: 'Message: label' },
  { name: 'formMessagePlaceholder', title: 'Message: placeholder' },
  { name: 'formSendingText', title: 'Button text while sending' },
  { name: 'formRequiredError', title: 'Error: required fields missing' },
  { name: 'formSendError', title: 'Error: sending failed' },
  { name: 'formNetworkError', title: 'Error: network problem' },
  { name: 'telLabel', title: 'Phone line label' },
  { name: 'mobileLabel', title: 'Mobile line label' },
  { name: 'whatsappContactLabel', title: 'WhatsApp line label' },
] as const;

export type ContactFormLabelName = (typeof CONTACT_FORM_LABELS)[number]['name'];

/** The English and Arabic field names for every label. */
export const CONTACT_FORM_LABEL_FIELDS: string[] = CONTACT_FORM_LABELS.flatMap(({ name }) => [name, `${name}Ar`]);
