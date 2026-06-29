import type {
  InviteMemberFormValues,
  LoginFormValues,
  ProjectFormValues,
  RegisterFormValues,
  Settings,
  TaskFormValues,
  ValidationResult,
} from "@/types";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return emailPattern.test(email.trim());
}

function result<T extends string>(
  errors: Partial<Record<T, string>>,
): ValidationResult<T> {
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateLoginForm(
  values: LoginFormValues,
): ValidationResult<keyof LoginFormValues> {
  const errors: Partial<Record<keyof LoginFormValues, string>> = {};

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!isValidEmail(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  }

  return result(errors);
}

export function validateRegisterForm(
  values: RegisterFormValues,
): ValidationResult<keyof RegisterFormValues> {
  const errors: Partial<Record<keyof RegisterFormValues, string>> = {};

  if (!values.name.trim()) {
    errors.name = "Name is required.";
  }

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!isValidEmail(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return result(errors);
}

export function validateProjectForm(
  values: ProjectFormValues,
): ValidationResult<keyof ProjectFormValues> {
  const errors: Partial<Record<keyof ProjectFormValues, string>> = {};

  if (!values.title.trim()) {
    errors.title = "Project title is required.";
  }

  if (!values.description.trim()) {
    errors.description = "Project description is required.";
  }

  if (!values.status) {
    errors.status = "Select a project status.";
  }

  return result(errors);
}

export function validateTaskForm(
  values: TaskFormValues,
): ValidationResult<keyof TaskFormValues> {
  const errors: Partial<Record<keyof TaskFormValues, string>> = {};

  if (!values.title.trim()) {
    errors.title = "Task title is required.";
  }

  if (!values.description.trim()) {
    errors.description = "Task description is required.";
  }

  if (!values.priority) {
    errors.priority = "Select a priority.";
  }

  if (!values.status) {
    errors.status = "Select a status.";
  }

  if (!values.dueDate) {
    errors.dueDate = "Due date is required.";
  }

  if (!values.projectId) {
    errors.projectId = "Select a project.";
  }

  return result(errors);
}

export function validateInviteMemberForm(
  values: InviteMemberFormValues,
): ValidationResult<keyof InviteMemberFormValues> {
  const errors: Partial<Record<keyof InviteMemberFormValues, string>> = {};

  if (!values.name.trim()) {
    errors.name = "Name is required.";
  }

  if (!values.email.trim()) {
    errors.email = "Email is required.";
  } else if (!isValidEmail(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.role) {
    errors.role = "Select a role.";
  }

  return result(errors);
}

export function validateSettingsForm(
  values: Settings,
): ValidationResult<"profileName" | "profileEmail"> {
  const errors: Partial<Record<"profileName" | "profileEmail", string>> = {};

  if (!values.profileName.trim()) {
    errors.profileName = "Profile name is required.";
  }

  if (!values.profileEmail.trim()) {
    errors.profileEmail = "Profile email is required.";
  } else if (!isValidEmail(values.profileEmail)) {
    errors.profileEmail = "Enter a valid email address.";
  }

  return result(errors);
}
