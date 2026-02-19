# Gator 🐊

A command-line RSS feed aggregator built with TypeScript. Follow your favorite blogs and news sites, and browse their posts right from your terminal.

## Prerequisites

- **Node.js** v18 or higher
- **PostgreSQL** database
- **npm** package manager

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/MohammadShaded/gator.git
   cd gator
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up the database:
   ```bash
   npx drizzle-kit push
   ```

## Configuration

Create a configuration file at `~/.gatorconfig.json` with the following structure:

```json
{
  "db_url": "postgres://username:password@localhost:5432/gator",
  "current_user_name": ""
}
```

Replace the `db_url` with your PostgreSQL connection string.

## Usage

Run commands using:
```bash
npm run start <command> [arguments]
```

### User Management

| Command | Description |
|---------|-------------|
| `register <username>` | Create a new user account |
| `login <username>` | Log in as an existing user |
| `users` | List all registered users |
| `reset` | Delete all users (use with caution!) |

**Examples:**
```bash
npm run start register john
npm run start login john
```

### Feed Management

| Command | Description |
|---------|-------------|
| `addfeed <name> <url>` | Add a new RSS feed and automatically follow it |
| `feeds` | List all available feeds |
| `follow <url>` | Follow an existing feed |
| `following` | List feeds you're following |
| `unfollow <url>` | Unfollow a feed |

**Examples:**
```bash
npm run start addfeed "Hacker News" "https://news.ycombinator.com/rss"
npm run start addfeed "Boot.dev Blog" "https://blog.boot.dev/index.xml"
npm run start follow "https://techcrunch.com/feed/"
npm run start following
```

### Aggregation & Browsing

| Command | Description |
|---------|-------------|
| `agg <interval>` | Start the feed aggregator (runs continuously) |
| `browse [limit]` | Browse recent posts from feeds you follow |

The `agg` command fetches posts from all feeds in a continuous loop. The interval can be specified in milliseconds (`100ms`), seconds (`30s`), minutes (`5m`), or hours (`1h`).

**Examples:**
```bash
# Start aggregating feeds every 5 minutes
npm run start agg 5m

# Browse the 2 most recent posts (default)
npm run start browse

# Browse the 10 most recent posts
npm run start browse 10
```

**Tip:** Run `agg` in one terminal window and use `browse` in another to see new posts as they're fetched.

## Project Structure

```
src/
├── index.ts              # Entry point & command registration
├── config.ts             # Configuration management
├── commands/
│   ├── commands.ts       # Command registry & middleware
│   ├── feeds.ts          # Feed-related commands
│   └── users.ts          # User-related commands
└── lib/
    ├── db/
    │   ├── index.ts      # Database connection
    │   ├── schema.ts     # Drizzle ORM schema
    │   ├── migrations/   # Database migrations
    │   └── queries/      # Database query functions
    └── RSS/
        └── rss.ts        # RSS feed fetching & parsing
```

## Tech Stack

- **TypeScript** - Type-safe JavaScript
- **Drizzle ORM** - Database ORM and migrations
- **PostgreSQL** - Database
- **fast-xml-parser** - RSS/XML parsing
- **tsx** - TypeScript execution


