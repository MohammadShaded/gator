import { createFeed, getAllFeeds } from "src/lib/db/queries/feeds.js";
import { fetchRSSFeed, RSSFeed, RSSItem } from "../lib/RSS/rss.js";
import { readConfig } from "src/config.js";
import { getUserById, getUserByName } from "src/lib/db/queries/users.js";
import { Feed, User } from "src/lib/db/schema.js";

export async function handlerAggregate(cmdName: string, ...args: string[]) {

    const feedUrls = 'https://www.wagslane.dev/index.xml';
    const feed = await fetchRSSFeed(feedUrls);
    printFeedContent(feed);
}

function printFeedContent(feed: RSSFeed) {
    console.log(`Feed Title: ${feed.channel.title}`);
    console.log(`Feed Link: ${feed.channel.link}`);
    console.log(`Feed Description: ${feed.channel.description}`);
    console.log("Items:");
    feed.channel.item.forEach(item => {
        console.log(`- Title: ${item.title}`);
        console.log(`  Link: ${item.link}`);
        console.log(`  Description: ${item.description}`);
        console.log(`  Publication Date: ${item.pubDate}`);
    });
}

export async function handlerAddFeed(cmdName: string, ...args: string[]) {
    const currentUserName = readConfig().currentUserName;
    const user = await getUserByName(currentUserName);
    if (!user) {
        throw new Error("No user is currently logged in. Please log in to add a feed.");
    }

    const userId = user.id;

    if (args.length < 2)
        throw new Error("the add feed handler expects two arguments, the feed name and the feed url")
    const feedName = args[0];
    const feedUrl = args[1];
    const newFeed = await createFeed(feedName, feedUrl, userId);
    console.log(`Feed added successfully: ${newFeed.name} (${newFeed.url})`);
}

function printFeed(feed: Feed, user: User){
    console.log(`Feed Name: ${feed.name}`);
    console.log(`Feed URL: ${feed.url}`);
    console.log(`Added by User: ${user.name}`);
}

export async function handlerFeeds(cmdName: string, ...args: string[]) {
    const feeds = await getAllFeeds();
    if (feeds.length === 0) {
        console.log("No feeds found.");
    } else {
        console.log("Feeds:");
        for (const feed of feeds) {
            const user = await getUserById(feed.userId);
            printFeed(feed, user!);
        }
    }
    
}   