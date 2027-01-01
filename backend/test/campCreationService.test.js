import { describe, it, expect, vi } from "vitest";
import { createCampsService } from "../src/services/campsService.js";
import { createCampCreationService } from "../src/services/campCreationService.js";
import {
  createInMemoryCampsRepository,
  createInMemoryCampItemsRepository,
  createInMemoryCampMembersRepository,
} from "./helpers/inMemoryRepositories.js";

// issue #574: 削除時の子レコード掃除と、seed失敗時の補償を検証する。
describe("キャンプ削除・作成の整合性（issue #574）", () => {
  function setup() {
    const campsRepository = createInMemoryCampsRepository();
    const campItemsRepository = createInMemoryCampItemsRepository();
    const campMembersRepository = createInMemoryCampMembersRepository();
    const campsService = createCampsService(
      campsRepository,
      campMembersRepository,
      campItemsRepository
    );
    return { campsRepository, campItemsRepository, campMembersRepository, campsService };
  }

  it("remove: 持ち物状態と参加者を消してから本体を消し、他キャンプは残す", async () => {
    const { campItemsRepository, campMembersRepository, campsService } = setup();
    const camp = await campsService.create({ name: "夏", vehicleType: "car" }, "owner");
    const other = await campsService.create({ name: "秋", vehicleType: "car" }, "owner");
    await campItemsRepository.putMany([
      { campId: camp.campId, itemId: "i1" },
      { campId: other.campId, itemId: "i1" },
    ]);
    await campMembersRepository.put({ campId: camp.campId, userId: "member" });
    await campMembersRepository.put({ campId: other.campId, userId: "member" });

    await campsService.remove(camp.campId, "owner");

    expect(await campItemsRepository.listByCamp(camp.campId)).toEqual([]);
    expect(await campMembersRepository.listByCamp(camp.campId)).toEqual([]);
    expect(await campItemsRepository.listByCamp(other.campId)).toHaveLength(1);
    expect(await campMembersRepository.listByCamp(other.campId)).toHaveLength(1);
    await expect(campsService.get(camp.campId, "owner")).rejects.toThrow(/not found/);
  });

  it("create: seedが失敗したらキャンプを残さず元の例外を投げる", async () => {
    const { campsRepository, campsService } = setup();
    const creation = createCampCreationService({
      campsService,
      campItemsService: {
        async seedAllMatchingItems() {
          throw new Error("seed failed");
        },
      },
    });
    await expect(
      creation.create({ name: "夏", vehicleType: "car" }, "owner")
    ).rejects.toThrow("seed failed");
    expect(await campsRepository.listByOwner("owner")).toEqual([]);
  });

  it("create: 補償の削除も失敗したらログに残し元の例外を投げる", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const creation = createCampCreationService({
      campsService: {
        async create() {
          return { campId: "c1" };
        },
        async remove() {
          throw new Error("cleanup failed");
        },
      },
      campItemsService: {
        async seedAllMatchingItems() {
          throw new Error("seed failed");
        },
      },
    });
    await expect(creation.create({}, "owner")).rejects.toThrow("seed failed");
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
