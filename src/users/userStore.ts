import { getUserid } from "../repository/userRepository.ts";

export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
}
const users: User[] = [];

export function createUser(user: User) {
  users.push(user);
}
export function findUserByEmail(email: string) {
  return users.find((e) => e.email === email);
}
export function getUser() {
  return users;
}
const tokens = new Map<string, { userId: string }>();
export function tokenSave(token: string, email: string) {
  tokens.set(token, {
    userId: getUserid(email),
  });
}
export function checkToken(cookieToken: string) {
  if (tokens.has(cookieToken)) {
    for (const userId of tokens.values()) {
      return userId.userId;
    }
  }
}
