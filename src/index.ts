import { setUser, readConfig } from "./config.js";
import { CommandRegistry, registerCommand, runCommand, middlewareLoggedIn } from "./commands/commands.js";
import { handlerAddFeed, handlerAggregate, handlerFeeds, handlerFollow, handlerFollowing, handlerUnfollow, handlerBrowse } from "./commands/feeds.js";
import { handlerLogin, handlerRegister, handlerReset,handlerUsers } from "./commands/users.js";
import { conn } from "./lib/db/index.js";

async function main() {

    const commandRegistry: CommandRegistry = {};
    registerCommand(commandRegistry, 'login', handlerLogin);
    registerCommand(commandRegistry, 'register', handlerRegister);
    registerCommand(commandRegistry, 'reset', handlerReset);
    registerCommand(commandRegistry, 'users', handlerUsers);
    registerCommand(commandRegistry, 'agg', handlerAggregate);
    registerCommand(commandRegistry, 'addfeed', middlewareLoggedIn(handlerAddFeed));
    registerCommand(commandRegistry, 'feeds', handlerFeeds);
    registerCommand(commandRegistry, 'follow', middlewareLoggedIn(handlerFollow));
    registerCommand(commandRegistry, 'following', middlewareLoggedIn(handlerFollowing));
    registerCommand(commandRegistry, 'unfollow', middlewareLoggedIn(handlerUnfollow));
    registerCommand(commandRegistry, 'browse', middlewareLoggedIn(handlerBrowse));
    const params = process.argv.slice(2);
    const commandName = params[0]
    const args = params.slice(1);

    await runCommand(commandRegistry, commandName, ...args)
    await conn.end();
    process.exit(0)
}

main();