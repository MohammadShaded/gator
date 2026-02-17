import fs from "fs";
import os from "os";
import path from "path";

export type Config = {
    dbUrl: string,
    currentUserName: string
}

export function setUser(userName: string): void {
    const config = readConfig();
    writeConfig({
        dbUrl: config.dbUrl,
        currentUserName: userName
    });
}

export function readConfig(): Config {
    const path = getConfigFilePath()
    if (!fs.existsSync(path)) {
        throw new Error("Config file not found");
    }
    const rawConfig = JSON.parse(fs.readFileSync(path, { encoding: "utf-8" }));
    return validateConfig(rawConfig);
}


function getConfigFilePath(): string {
    return path.join(os.homedir(), ".gatorconfig.json");
}

function writeConfig(config: Config): void {
    const path = getConfigFilePath()
    const formatedConfig = {
        db_url: config.dbUrl,
        current_user_name: config.currentUserName
    }
    fs.writeFileSync(path, JSON.stringify(formatedConfig), { encoding: "utf-8" })
}

function validateConfig(rawConfig: any): Config {
    if (!rawConfig.db_url || typeof rawConfig.db_url !== "string") {
        throw new Error("Invalid dbUrl in config");
    }
    if (rawConfig.current_user_name && typeof rawConfig.current_user_name !== "string") {
        throw new Error("Invalid currentUserName in config");
    }
    return {
        dbUrl: rawConfig.db_url,
        currentUserName: rawConfig.current_user_name || ""
    };
}