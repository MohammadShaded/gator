import { createFeed, createFeedFollow, getAllFeeds, getFeedByUrl, getFeedFollowsForUser, deleteFeedFollowByUserAndUrl } from "src/lib/db/queries/feeds.js";
import { fetchRSSFeed, RSSFeed, RSSItem } from "../lib/RSS/rss.js";
import { getUserById } from "src/lib/db/queries/users.js";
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

export async function handlerAddFeed(cmdName: string, user: User, ...args: string[]) {
    if (args.length < 2)
        throw new Error("the add feed handler expects two arguments, the feed name and the feed url")
    const feedName = args[0];
    const feedUrl = args[1];
    const newFeed = await createFeed(feedName, feedUrl, user.id);
    const feedFollow = await createFeedFollow(newFeed.id, user.id);
    console.log(`Feed added successfully: ${newFeed.name} (${newFeed.url})`);
    console.log(`${user.name} is now following ${feedFollow.feedName}`);
}

function printFeed(feed: Feed, user: User) {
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
export async function handlerFollow(cmdName: string, user: User, ...args: string[]) {
    if (args.length < 1)
        throw new Error("the follow feed handler expects a single argument, the feed url")
    const url = args[0];
    const feed = await getFeedByUrl(url);
    if (!feed) {
        throw new Error("Feed not found. Please check the URL and try again.");
    }
    const feedFollow = await createFeedFollow(feed.id, user.id);
    console.log(`${feedFollow.userName} is now following ${feedFollow.feedName}`);
}

export async function handlerFollowing(cmdName: string, user: User, ...args: string[]) {
    const feedFollows = await getFeedFollowsForUser(user.id);
    if (feedFollows.length === 0) {
        console.log("You are not following any feeds.");
    } else {
        for (const follow of feedFollows) {
            console.log(`* ${follow.feedName}`);
        }
    }
}

export async function handlerUnfollow(cmdName: string, user: User, ...args: string[]) {
    if (args.length < 1)
        throw new Error("the unfollow handler expects a single argument, the feed url")
    const url = args[0];
    await deleteFeedFollowByUserAndUrl(user.id, url);
    console.log(`Successfully unfollowed ${url}`);
}