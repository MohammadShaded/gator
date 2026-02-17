import { setUser, readConfig } from '../config'
import { getUserByName, createUser, resetUsers, getAllUsers } from '../lib/db/queries/users.js'


export async function handlerLogin(cmdName: string, ...args: string[]) {
    if (args.length < 1)
        throw new Error("the login handler expects a single argument, the username")
    const username = args[0];
    if (! await isUserExist(username))
        throw new Error("User does not exist")

    setUser(username);
    console.log(`User name has been set: ${username}`)
}

export async function handlerRegister(cmdName: string, ...args: string[]) {
    if (args.length < 1)
        throw new Error("the register handler expects a single argument, the username")
    const username = args[0];
    if (await isUserExist(username)) {
        throw new Error("User already exists")
    }
    const user = await createUser(username);
    setUser(username);
}

async function isUserExist(username: string) {
    const user = await getUserByName(username);
    return user ? true : false;
}


export async function handlerReset(cmdName: string, ...args: string[]) {
    try {
        await resetUsers()
        console.log("All users have been reset")
    } catch (error) {
        throw new Error("Failed to reset users")
    }

}

export async function handlerUsers(cmdName: string, ...args: string[]) {
    const currentUserName = readConfig().currentUserName;
    try {
        const users = await getAllUsers();
        if (users.length === 0) {
            console.log("No users found.");
        } else {
            console.log("Users:");
            users.forEach(user => {
                console.log(`- ${user.name}${user.name === currentUserName ? " (current)" : ""}`);
            });
        }
    } catch (error) {
        throw new Error("Failed to retrieve users: ");
    }
}