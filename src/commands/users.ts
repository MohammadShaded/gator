import { get } from 'node:http'
import { setUser } from '../config'
import { getUserByName, createUser } from 'src/lib/db/queries/users'


export async function handlerLogin(cmdName: string, ...args: string[]) {
    if (args.length < 1)
        throw new Error("the login handler expects a single argument, the username")
    const username = args[0];
    setUser(username);
    console.log(`User name has been set: ${username}`)
}

