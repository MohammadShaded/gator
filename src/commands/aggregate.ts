import { fetchRSSFeed, RSSFeed,RSSItem } from "../lib/RSS/rss.js";

export async function handlerAggregate(cmdName: string, ...args: string[]) {

    const feedUrls = 'https://www.wagslane.dev/index.xml';
    const feed = await fetchRSSFeed(feedUrls);
    printFeed(feed);
}

function printFeed(feed: RSSFeed) { 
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