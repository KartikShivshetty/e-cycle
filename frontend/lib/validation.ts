export type FieldErrors = Record<string, string>;

export const REGEX = {
  username: /^[a-zA-Z0-9_]{3,30}$/,
  phone: /^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$|^(\+91[\s-]?)?\d{2,4}[\s-]?\d{3,4}[\s-]?\d{3,4}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  pincode: /^\d{6}$/,
};

export function validateLogin(username: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!username.trim()) {
    errors.username = 'Username is required.';
  } else if (username.trim().length < 3) {
    errors.username = 'Username must be at least 3 characters.';
  }
  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  return errors;
}

export function validateUserRegistration(form: {
  username: string;
  password: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  locality: string;
  pincode: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (!REGEX.username.test(form.username.trim())) {
    errors.username = '3-30 chars using letters, numbers, or underscores only.';
  }
  if (form.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (form.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }
  if (!REGEX.phone.test(form.phone.trim())) {
    errors.phone = 'Enter a valid 10-digit Indian phone number (e.g. +91 98765 43210).';
  }
  if (form.email.trim() && !REGEX.email.test(form.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (form.address.trim().length < 5) {
    errors.address = 'Address must be at least 5 characters.';
  }
  if (!form.locality.trim()) {
    errors.locality = 'Select your locality.';
  }
  if (!REGEX.pincode.test(form.pincode.trim())) {
    errors.pincode = 'PIN code must be exactly 6 digits (e.g. 560038).';
  }
  return errors;
}

export function validateRecyclerRegistration(form: {
  username: string;
  password: string;
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  description: string;
  address: string;
  locality: string;
  pincode: string;
  supportedCategoryIds: number[];
}): FieldErrors {
  const errors: FieldErrors = {};
  if (!REGEX.username.test(form.username.trim())) {
    errors.username = '3-30 chars using letters, numbers, or underscores only.';
  }
  if (form.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }
  if (form.businessName.trim().length < 2) {
    errors.businessName = 'Business name must be at least 2 characters.';
  }
  if (form.contactPerson.trim().length < 2) {
    errors.contactPerson = 'Contact person name is required.';
  }
  if (!REGEX.phone.test(form.phone.trim())) {
    errors.phone = 'Enter a valid Indian phone number.';
  }
  if (!REGEX.email.test(form.email.trim())) {
    errors.email = 'Enter a valid business email address.';
  }
  if (form.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  }
  if (form.address.trim().length < 5) {
    errors.address = 'Facility address must be at least 5 characters.';
  }
  if (!REGEX.pincode.test(form.pincode.trim())) {
    errors.pincode = 'PIN code must be exactly 6 digits.';
  }
  if (!form.supportedCategoryIds.length) {
    errors.supportedCategoryIds = 'Select at least one supported waste category.';
  }
  return errors;
}

export function validateWasteSubmission(form: {
  itemName: string;
  description: string;
  quantity: number;
  estimatedWeight: string;
  pincode: string;
  selectedImage: File | null;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (form.itemName.trim().length < 2) {
    errors.itemName = 'Device / item name must be at least 2 characters.';
  }
  if (form.description.trim().length < 5) {
    errors.description = 'Description must be at least 5 characters.';
  }
  if (!Number.isInteger(form.quantity) || form.quantity < 1 || form.quantity > 500) {
    errors.quantity = 'Quantity must be a whole number between 1 and 500.';
  }
  if (form.estimatedWeight.trim()) {
    const w = Number(form.estimatedWeight);
    if (isNaN(w) || w <= 0 || w > 2000) {
      errors.estimatedWeight = 'Weight must be a positive number up to 2000 kg.';
    }
  }
  if (!REGEX.pincode.test(form.pincode.trim())) {
    errors.pincode = 'PIN code must be exactly 6 digits.';
  }
  if (form.selectedImage) {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!allowed.includes(form.selectedImage.type)) {
      errors.image = 'Only JPEG, PNG, or WebP images are allowed.';
    } else if (form.selectedImage.size > 5 * 1024 * 1024) {
      errors.image = 'Image size must be 5MB or less.';
    }
  }
  return errors;
}

export function validateDisposalRequest(form: {
  wasteItemId: string;
  recyclerId: string;
  disposalMethod: 'pickup' | 'drop_off';
  pickupAddress: string;
  preferredDate: string;
  preferredTime: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (!form.wasteItemId) errors.wasteItemId = 'Select a waste item.';
  if (!form.recyclerId) errors.recyclerId = 'Select a recycling facility.';
  if (form.disposalMethod === 'pickup' && form.pickupAddress.trim().length < 5) {
    errors.pickupAddress = 'Enter a complete pickup address (at least 5 characters).';
  }
  const todayStr = new Date().toISOString().split('T')[0];
  if (!form.preferredDate) {
    errors.preferredDate = 'Select a preferred date.';
  } else if (form.preferredDate < todayStr) {
    errors.preferredDate = 'Preferred date cannot be in the past.';
  }
  if (!form.preferredTime) errors.preferredTime = 'Select a preferred time slot.';
  return errors;
}

export function validateComplaintForm(subject: string, description: string): FieldErrors {
  const errors: FieldErrors = {};
  if (subject.trim().length < 5) {
    errors.subject = 'Subject must be at least 5 characters.';
  }
  if (description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  }
  return errors;
}

export function validateUserProfile(form: {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  locality: string;
  pincode: string;
}): FieldErrors {
  const errors: FieldErrors = {};
  if (form.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }
  if (!REGEX.phone.test(form.phone.trim())) {
    errors.phone = 'Enter a valid 10-digit Indian phone number.';
  }
  if (form.email.trim() && !REGEX.email.test(form.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (form.address.trim().length < 5) {
    errors.address = 'Address must be at least 5 characters.';
  }
  if (!form.locality.trim()) {
    errors.locality = 'Locality is required.';
  }
  if (!REGEX.pincode.test(form.pincode.trim())) {
    errors.pincode = 'PIN code must be exactly 6 digits.';
  }
  return errors;
}

export function validateRecyclerProfile(form: {
  businessName: string;
  contactPerson: string;
  phone: string;
  email: string;
  description: string;
  address: string;
  pincode: string;
  supportedCategoryIds: number[];
}): FieldErrors {
  const errors: FieldErrors = {};
  if (form.businessName.trim().length < 2) {
    errors.businessName = 'Business name must be at least 2 characters.';
  }
  if (form.contactPerson.trim().length < 2) {
    errors.contactPerson = 'Contact person name is required.';
  }
  if (!REGEX.phone.test(form.phone.trim())) {
    errors.phone = 'Enter a valid Indian phone number.';
  }
  if (!REGEX.email.test(form.email.trim())) {
    errors.email = 'Enter a valid business email address.';
  }
  if (form.description.trim().length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  }
  if (form.address.trim().length < 5) {
    errors.address = 'Facility address must be at least 5 characters.';
  }
  if (!REGEX.pincode.test(form.pincode.trim())) {
    errors.pincode = 'PIN code must be exactly 6 digits.';
  }
  if (!form.supportedCategoryIds.length) {
    errors.supportedCategoryIds = 'Select at least one supported waste category.';
  }
  return errors;
}
