import { createFeed, createFeedFollow, getAllFeeds, getFeedByUrl, getFeedFollowsForUser, deleteFeedFollowByUserAndUrl, markFeedFetched, getNextFeedToFetch, createPost, getPostsForUser } from "src/lib/db/queries/feeds.js";
import { fetchRSSFeed, RSSFeed, RSSItem } from "../lib/RSS/rss.js";
import { getUserById } from "src/lib/db/queries/users.js";
import { Feed, User } from "src/lib/db/schema.js";

function parseDuration(durationStr: string): number {
    const regex = /^(\d+)(ms|s|m|h)$/;
    const match = durationStr.match(regex);
    if (!match) {
        throw new Error(`Invalid duration format: ${durationStr}. Use formats like 1s, 1m, 1h, or 100ms`);
    }
    const value = parseInt(match[1], 10);
    const unit = match[2];
    switch (unit) {
        case 'ms': return value;
        case 's': return value * 1000;
        case 'm': return value * 60 * 1000;
        case 'h': return value * 60 * 60 * 1000;
        default: throw new Error(`Unknown time unit: ${unit}`);
    }
}

function formatDuration(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m${remainingSeconds}s`;
}

function parsePublishedDate(dateStr: string | undefined): Date | null {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? null : date;
}

async function scrapeFeeds() {
    const feed = await getNextFeedToFetch();
    if (!feed) {
        console.log("No feeds to fetch.");
        return;
    }
    
    console.log(`Fetching feed: ${feed.name} (${feed.url})`);
    await markFeedFetched(feed.id);
    
    try {
        const rssFeed = await fetchRSSFeed(feed.url);
        console.log(`Found ${rssFeed.channel.item.length} posts in ${feed.name}`);
        
        for (const item of rssFeed.channel.item) {
            const post = await createPost({
                title: item.title,
                url: item.link,
                description: item.description || null,
                publishedAt: parsePublishedDate(item.pubDate),
                feedId: feed.id,
            });
            if (post) {
                console.log(`  Saved: ${post.title}`);
            }
        }
    } catch (error) {
        console.error(`Error fetching feed ${feed.name}: ${error}`);
    }
}

export async function handlerAggregate(cmdName: string, ...args: string[]) {
    if (args.length < 1) {
        throw new Error("the agg command expects a single argument: time_between_reqs (e.g., 1s, 1m, 1h)");
    }
    
    const timeBetweenRequests = parseDuration(args[0]);
    console.log(`Collecting feeds every ${formatDuration(timeBetweenRequests)}`);
    
    const handleError = (err: Error) => {
        console.error(`Error during scrape: ${err.message}`);
    };
    
    // Run immediately
    scrapeFeeds().catch(handleError);
    
    // Then run on interval
    const interval = setInterval(() => {
        scrapeFeeds().catch(handleError);
    }, timeBetweenRequests);
    
    // Wait for SIGINT to stop
    await new Promise<void>((resolve) => {
        process.on("SIGINT", () => {
            console.log("\nShutting down feed aggregator...");
            clearInterval(interval);
            resolve();
        });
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

export async function handlerBrowse(cmdName: string, user: User, ...args: string[]) {
    const limit = args.length > 0 ? parseInt(args[0], 10) : 2;
    if (isNaN(limit) || limit < 1) {
        throw new Error("Invalid limit. Please provide a positive number.");
    }
    
    const posts = await getPostsForUser(user.id, limit);
    if (posts.length === 0) {
        console.log("No posts found. Follow some feeds and run 'agg' to fetch posts.");
    } else {
        for (const post of posts) {
            console.log(`Title: ${post.title}`);
            console.log(`  Feed: ${post.feedName}`);
            console.log(`  URL: ${post.url}`);
            if (post.publishedAt) {
                console.log(`  Published: ${post.publishedAt.toISOString()}`);
            }
            if (post.description) {
                // Truncate description if too long
                const desc = post.description.length > 200 
                    ? post.description.substring(0, 200) + "..." 
                    : post.description;
                console.log(`  Description: ${desc}`);
            }
            console.log();
        }
    }
}