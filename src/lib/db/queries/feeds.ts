import { db } from "..";
import { feeds, feeds_follows, users } from "../schema";
import { eq, and, sql } from "drizzle-orm";

export async function createFeed(name:string,url:string, userId:string){
    const [result] = await db.insert(feeds).values({ name, url, userId }).returning();
    return result;
}

export async function getAllFeeds(){
    return await db.select().from(feeds);
}

export async function getFeedByUrl(url: string) {
    const [feed] = await db.select().from(feeds).where(eq(feeds.url, url));
    return feed;
}

export async function createFeedFollow(feedId: string, userId: string) {
  // 1) insert
  const [newFeedFollow] = await db
    .insert(feeds_follows)
    .values({ feedId, userId })
    .returning();

  // 2) select with joins
  const [result] = await db
    .select({
      id: feeds_follows.id,
      feedId: feeds_follows.feedId,
      userId: feeds_follows.userId,
      createdAt: feeds_follows.createdAt,
      updatedAt: feeds_follows.updatedAt,
      feedName: feeds.name,
      userName: users.name,
    })
    .from(feeds_follows)
    .innerJoin(feeds, eq(feeds_follows.feedId, feeds.id))
    .innerJoin(users, eq(feeds_follows.userId, users.id))
    .where(eq(feeds_follows.id, newFeedFollow.id));

  return result;
}

export async function getFeedFollowsForUser(userId: string) {
  const result = await db
    .select({
      id: feeds_follows.id,
      feedId: feeds_follows.feedId,
      userId: feeds_follows.userId,
      createdAt: feeds_follows.createdAt,
      updatedAt: feeds_follows.updatedAt,
      feedName: feeds.name,
      userName: users.name,
    })
    .from(feeds_follows)
    .innerJoin(feeds, eq(feeds_follows.feedId, feeds.id))
    .innerJoin(users, eq(feeds_follows.userId, users.id))
    .where(eq(feeds_follows.userId, userId));

  return result;
}

export async function deleteFeedFollowByUserAndUrl(userId: string, feedUrl: string) {
  const feed = await getFeedByUrl(feedUrl);
  if (!feed) {
    throw new Error(`Feed with URL ${feedUrl} not found`);
  }
  
  await db
    .delete(feeds_follows)
    .where(and(eq(feeds_follows.userId, userId), eq(feeds_follows.feedId, feed.id)));
}

export async function markFeedFetched(feedId: string) {
  const now = new Date();
  await db
    .update(feeds)
    .set({ lastFetchedAt: now, updatedAt: now })
    .where(eq(feeds.id, feedId));
}

export async function getNextFeedToFetch() {
  const [feed] = await db
    .select()
    .from(feeds)
    .orderBy(sql`${feeds.lastFetchedAt} ASC NULLS FIRST`)
    .limit(1);
  return feed;
}
