import { createUser, findUserByEmail, getUser } from "../users/userStore.ts";

import type { User } from "../users/userStore";

export function saveUser(user: User) {
  createUser(user);
}
export function getUserByEmail(email: string) {
  return findUserByEmail(email);
}
export function checkEmailPassword(email: string, password: string): boolean {
  const usersData: User[] = getUser();
  console.log("userData", usersData);
  return usersData.every((e) => e.email === email, password === password);
}
export function getUserid(email: string): string {
  const usersData = getUser();
  return usersData
    .filter((e) => e.email === email)
    .map((e) => e.id)
    .toString();
}
