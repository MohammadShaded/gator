import { readConfig } from "../config.js";
import { getUserByName } from "../lib/db/queries/users.js";
import { User } from "../lib/db/schema.js";

export type CommandHandler = (cmdName: string, ...args: string[]) => Promise<void> | void;

export type UserCommandHandler = (
    cmdName: string,
    user: User,
    ...args: string[]
) => Promise<void>;

export type CommandRegistry = {
    [commandName: string]: CommandHandler
}

export function registerCommand(registry:CommandRegistry, cmdName: string, handler:CommandHandler){
    registry[cmdName] = handler;
}

export function middlewareLoggedIn(handler: UserCommandHandler): CommandHandler {
    return async (cmdName: string, ...args: string[]) => {
        const currentUserName = readConfig().currentUserName;
        const user = await getUserByName(currentUserName);
        if (!user) {
            throw new Error(`User ${currentUserName} not found`);
        }
        await handler(cmdName, user, ...args);
    };
}

export async function runCommand(registry: CommandRegistry, cmdName:string, ...args: string[]){
    const handler = registry[cmdName];
    if (!handler)
        throw new Error(`Unknown command: ${cmdName}`)
    await handler(cmdName, ...args);

}
