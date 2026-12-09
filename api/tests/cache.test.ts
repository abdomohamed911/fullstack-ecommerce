import { describe, expect, it, vi } from "vitest";
import { MemoryCache } from "../src/cache";

describe("MemoryCache", () => {
  it("stores and returns a value", async () => {
    const cache = new MemoryCache();
    await cache.set("products:list:a", '{"items":[]}', 60);
    expect(await cache.get("products:list:a")).toBe('{"items":[]}');
    expect(cache.size).toBe(1);
  });

  it("returns null for a missing key", async () => {
    expect(await new MemoryCache().get("nope")).toBeNull();
  });

  it("expires entries after the ttl", async () => {
    vi.useFakeTimers();
    const cache = new MemoryCache();
    await cache.set("k", "v", 1);
    vi.advanceTimersByTime(1500);
    expect(await cache.get("k")).toBeNull();
    vi.useRealTimers();
  });

  it("deletes by prefix only", async () => {
    const cache = new MemoryCache();
    await cache.set("products:list:a", "1", 60);
    await cache.set("products:item:b", "2", 60);
    await cache.set("orders:mine:c", "3", 60);
    await cache.deleteByPrefix("products:");
    expect(await cache.get("products:list:a")).toBeNull();
    expect(await cache.get("products:item:b")).toBeNull();
    expect(await cache.get("orders:mine:c")).toBe("3");
  });
});
