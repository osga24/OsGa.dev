const FEED_URL = "https://blog.osga.dev/rss.xml";

const load = async (list: HTMLElement) => {
  const response = await fetch(FEED_URL, {
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Blog feed: HTTP ${response.status}`);

  const feed = new DOMParser().parseFromString(
    await response.text(),
    "application/xml",
  );
  const posts = [...feed.querySelectorAll("item")];
  if (posts.length === 0) throw new Error("Blog feed: no posts");

  [...list.children].forEach((row, index) => {
    const post = posts[index];
    if (!post) return row.remove();

    const read = (tag: string) => post.querySelector(tag)?.textContent ?? "";
    row.querySelector("a")!.href = read("link");
    row.querySelector("time")!.textContent = new Date(read("pubDate"))
      .toISOString()
      .slice(0, 10);
    row.querySelector("[data-post-title]")!.textContent = read("title");
  });
  delete list.dataset.loading;
};

export const initLatestPosts = (list: HTMLElement | null) => {
  if (!list) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      load(list).catch((error) => {
        console.warn(error);
        list.remove();
      });
    },
    { rootMargin: "800px" },
  );
  observer.observe(list);
};
