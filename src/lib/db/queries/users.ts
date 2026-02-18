import { db } from "..";
import { users } from "../schema";
import { eq } from "drizzle-orm";

export async function createUser(name: string) {
  const [result] = await db.insert(users).values({ name: name }).returning();
  return result;
}

export async function getUserByName(name:string){
    
    const result = await db.select().from(users).where(eq(users.name, name));
    return result[0]? result[0] : null;
}

export async function resetUsers(){
  try {
    await db.delete(users);
  } catch (error) {
    throw error;
  }
}

export async function getAllUsers() {
  try {
    const result = await db.select().from(users);
    return result;
  } catch (error) {
    throw error;
  }
}

export async function getUserById(id:string){
    const result = await db.select().from(users).where(eq(users.id, id));
    return result[0]? result[0] : null;
}