import { describe, expect, it, vi } from "vitest";
import type { ContextType } from "../../../../types";
import { GetNearestItemsIds } from "./item-embedding.service";

const contextReturning = (ids: string[]) =>
  ({
    db: { $queryRaw: vi.fn().mockResolvedValue(ids.map((id) => ({ id }))) },
  }) as unknown as ContextType;

describe("GetNearestItemsIds", () => {
  it("keeps the closest match for a text query", async () => {
    const ids = await GetNearestItemsIds({
      ctx: contextReturning(["a", "b"]),
      embedding: [0],
      limit: 2,
    });

    expect(ids).toEqual(["a", "b"]);
  });

  it("leaves out the item being compared", async () => {
    const ids = await GetNearestItemsIds({
      ctx: contextReturning(["self", "a", "b"]),
      embedding: [0],
      limit: 2,
      excludeItemId: "self",
    });

    expect(ids).toEqual(["a", "b"]);
  });

  it("respects the limit when the compared item is not returned", async () => {
    const ids = await GetNearestItemsIds({
      ctx: contextReturning(["a", "b", "c"]),
      embedding: [0],
      limit: 2,
      excludeItemId: "self",
    });

    expect(ids).toEqual(["a", "b"]);
  });
});
