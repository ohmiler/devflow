import { storageKeys } from "@/constants/storage";
import type { LoginFormValues, RegisterFormValues, User } from "@/types";
import { createId } from "@/utils/id";
import {
  readFromStorage,
  removeFromStorage,
  writeToStorage,
} from "./local-storage";

function nameFromEmail(email: string): string {
  const [name] = email.split("@");
  return name
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export const authService = {
  getCurrentUser(): User | null {
    return readFromStorage<User | null>(storageKeys.user, null);
  },

  login(values: LoginFormValues, rememberMe: boolean): User {
    const existing = this.getCurrentUser();
    const user: User = {
      id: existing?.id ?? createId("user"),
      name: existing?.name || nameFromEmail(values.email) || "DevFlow User",
      email: values.email.trim().toLowerCase(),
      rememberMe,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };

    writeToStorage(storageKeys.user, user);
    return user;
  },

  register(values: RegisterFormValues): User {
    const user: User = {
      id: createId("user"),
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      rememberMe: true,
      createdAt: new Date().toISOString(),
    };

    writeToStorage(storageKeys.user, user);
    return user;
  },

  updateUser(user: User): User {
    writeToStorage(storageKeys.user, user);
    return user;
  },

  logout(): void {
    removeFromStorage(storageKeys.user);
  },
};
