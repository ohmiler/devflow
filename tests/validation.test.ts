import assert from "node:assert/strict";
import test from "node:test";

import {
  validateLoginForm,
  validateProjectForm,
  validateRegisterForm,
  validateTaskForm,
} from "../utils/validation";

test("validateLoginForm rejects missing and malformed credentials", () => {
  const result = validateLoginForm({ email: "not-an-email", password: "" });

  assert.equal(result.valid, false);
  assert.equal(result.errors.email, "Enter a valid email address.");
  assert.equal(result.errors.password, "Password is required.");
});

test("validateRegisterForm enforces identity, password length, and confirmation", () => {
  const result = validateRegisterForm({
    name: "",
    email: "ada@example.com",
    password: "short",
    confirmPassword: "different",
  });

  assert.equal(result.valid, false);
  assert.equal(result.errors.name, "Name is required.");
  assert.equal(result.errors.password, "Password must be at least 8 characters.");
  assert.equal(result.errors.confirmPassword, "Passwords do not match.");
});

test("validateProjectForm accepts a complete project", () => {
  const result = validateProjectForm({
    title: "Design system refresh",
    description: "Update shared components and tokens.",
    status: "active",
  });

  assert.deepEqual(result, { valid: true, errors: {} });
});

test("validateTaskForm requires task details, due date, and a project", () => {
  const result = validateTaskForm({
    title: "",
    description: "",
    priority: "critical",
    status: "todo",
    dueDate: "",
    projectId: "",
  });

  assert.equal(result.valid, false);
  assert.equal(result.errors.title, "Task title is required.");
  assert.equal(result.errors.description, "Task description is required.");
  assert.equal(result.errors.dueDate, "Due date is required.");
  assert.equal(result.errors.projectId, "Select a project.");
});
