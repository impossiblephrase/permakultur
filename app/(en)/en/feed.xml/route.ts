import { buildFeed } from "@/lib/feed";

export const dynamic = "force-static";

export const GET = () => buildFeed("en");
