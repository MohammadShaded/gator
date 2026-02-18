import { XMLParser } from "fast-xml-parser";

export type RSSFeed = {
    channel: {
        title: string;
        link: string;
        description: string;
        item: RSSItem[];
    };
};

export type RSSItem = {
    title: string;
    link: string;
    description: string;
    pubDate: string;
};

export async function fetchRSSFeed(url: string): Promise<RSSFeed> {
    const response = await fetch(url, {
        headers: {
            "User-Agent": "gator"
        }
    });
    if (!response.ok) {
        throw new Error(`Failed to fetch RSS feed: ${response.statusText}`);
    }

    const jsonResult = await parseRSSFeed(await response.text());
    const extractedFeed = await extractFeed(jsonResult);
    return extractedFeed;
}

async function parseRSSFeed(xml: string): Promise<RSSFeed> {
    const parser = new XMLParser();
    const jsonData = parser.parse(xml);
    return jsonData.rss as RSSFeed;
}

async function extractFeed(feed: RSSFeed): Promise<RSSFeed> {
    if (!feed.channel ) {
        throw new Error("Invalid RSS feed format");
    }
    else if (!feed.channel.title || !feed.channel.link || !feed.channel.description) {
        throw new Error("Missing required channel fields in RSS feed");
    }
    else if (! feed.channel.item || !Array.isArray(feed.channel.item)) {
        feed.channel.item = [];
    }
    else{
        feed.channel.item = feed.channel.item.filter(item => item.title && item.link && item.description && item.pubDate) as RSSItem[];
    }

    return {
        channel: {
            title: feed.channel.title,
            link: feed.channel.link,
            description: feed.channel.description,
            item: feed.channel.item.map(item => ({
                title: item.title,
                link: item.link,
                description: item.description,
                pubDate: item.pubDate
            }))
        }
    };
}