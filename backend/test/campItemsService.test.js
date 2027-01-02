import { describe, it, expect, beforeEach, vi } from "vitest";
import { createCampItemsService } from "../src/services/campItemsService.js";
import {
  createInMemoryItemsRepository,
  createInMemoryCampsRepository,
  createInMemoryCampItemsRepository,
  createInMemoryCampMembersRepository,
} from "./helpers/inMemoryRepositories.js";

describe("campItemsService", () => {
  let itemsRepository;
  let campsRepository;
  let campItemsRepository;
  let campMembersRepository;
  let service;
  let carCamp;
  let carItem;
  let bikeItem;
  let bothItem;

  beforeEach(async () => {
    carItem = {
      itemId: "item-car",
      name: "テント",
      category: "住",
      vehicleType: "car",
    };
    bikeItem = {
      itemId: "item-bike",
      name: "タンクバッグ",
      category: "携帯品",
      vehicleType: "bike",
    };
    bothItem = {
      itemId: "item-both",
      name: "さいふ",
      category: "携帯品",
      vehicleType: "both",
    };
    itemsRepository = createInMemoryItemsRepository([carItem, bikeItem, bothItem]);

    carCamp = {
      campId: "camp-1",
      name: "夏キャンプ",
      vehicleType: "car",
      ownerUserId: "user-1",
      createdAt: "2026-01-01T00:00:00.000Z",
    };
    campsRepository = createInMemoryCampsRepository([carCamp]);

    campItemsRepository = createInMemoryCampItemsRepository();
    campMembersRepository = createInMemoryCampMembersRepository();

    service = createCampItemsService({
      itemsRepository,
      campsRepository,
      campItemsRepository,
      campMembersRepository,
    });
  });

  it("listForCamp: キャンプの移動手段に対応する持ち物のみを候補として返す", async () => {
    const result = await service.listForCamp("camp-1", "user-1");
    const itemIds = result.map((r) => r.itemId).sort();
    expect(itemIds).toEqual(["item-both", "item-car"]);
    expect(result.every((r) => r.used === false && r.packed === false)).toBe(true);
  });

  it("listForCamp: 存在しないcampIdならNotFoundErrorを投げる", async () => {
    await expect(service.listForCamp("missing", "user-1")).rejects.toThrow(/not found/);
  });

  it("listForCamp: 招待されていない他ユーザーはForbiddenErrorを投げる", async () => {
    await expect(service.listForCamp("camp-1", "user-2")).rejects.toMatchObject({
      statusCode: 403,
    });
  });

  it("listForCamp: 参加者（CampMembers）であれば候補一覧を取得できる", async () => {
    await campMembersRepository.put({ campId: "camp-1", userId: "user-2", joinedAt: "2026-01-02T00:00:00.000Z" });
    const result = await service.listForCamp("camp-1", "user-2");
    expect(result.length).toBeGreaterThan(0);
  });

  it("setUsed(true): 持ち物を今回使うものとして選択する", async () => {
    const result = await service.setUsed("camp-1", "item-car", true, "user-1");
    expect(result.used).toBe(true);
    expect(result.packed).toBe(false);

    const list = await service.listForCamp("camp-1", "user-1");
    const target = list.find((r) => r.itemId === "item-car");
    expect(target.used).toBe(true);
  });

  it("setUsed: 対応しない移動手段のitemIdでも例外を投げない（マスタに存在すれば選択可能）", async () => {
    const result = await service.setUsed("camp-1", "item-bike", true, "user-1");
    expect(result.used).toBe(true);
  });

  it("setUsed: 存在しないitemIdならNotFoundErrorを投げる", async () => {
    await expect(
      service.setUsed("camp-1", "missing", true, "user-1")
    ).rejects.toThrow(/not found/);
  });

  it("setUsed: 招待されていない他ユーザーはForbiddenErrorを投げる", async () => {
    await expect(
      service.setUsed("camp-1", "item-car", true, "user-2")
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it("setUsed: 参加者（CampMembers）であれば今回使う選択を操作できる", async () => {
    await campMembersRepository.put({ campId: "camp-1", userId: "user-2", joinedAt: "2026-01-02T00:00:00.000Z" });
    const result = await service.setUsed("camp-1", "item-car", true, "user-2");
    expect(result.used).toBe(true);
  });

  it("setPacked: 使用中の持ち物の積み込み状態を更新する", async () => {
    await service.setUsed("camp-1", "item-car", true, "user-1");
    const result = await service.setPacked("camp-1", "item-car", true, "user-1");
    expect(result.packed).toBe(true);

    const list = await service.listForCamp("camp-1", "user-1");
    const target = list.find((r) => r.itemId === "item-car");
    expect(target.packed).toBe(true);
  });

  it("setPacked: 使用中でない持ち物に対してはNotFoundErrorを投げる", async () => {
    await expect(
      service.setPacked("camp-1", "item-car", true, "user-1")
    ).rejects.toThrow(/not marked as used/);
  });

  it("setPacked: 招待されていない他ユーザーはForbiddenErrorを投げる", async () => {
    await service.setUsed("camp-1", "item-car", true, "user-1");
    await expect(
      service.setPacked("camp-1", "item-car", true, "user-2")
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it("setPacked: 参加者（CampMembers）であれば積み込み状態を操作できる", async () => {
    await service.setUsed("camp-1", "item-car", true, "user-1");
    await campMembersRepository.put({ campId: "camp-1", userId: "user-2", joinedAt: "2026-01-02T00:00:00.000Z" });
    const result = await service.setPacked("camp-1", "item-car", true, "user-2");
    expect(result.packed).toBe(true);
  });

  it("seedAllMatchingItems: キャンプの移動手段に対応する持ち物マスタ全件をused: trueにする", async () => {
    await service.seedAllMatchingItems("camp-1");

    const list = await service.listForCamp("camp-1", "user-1");
    const carItemResult = list.find((r) => r.itemId === "item-car");
    const bothItemResult = list.find((r) => r.itemId === "item-both");
    expect(carItemResult.used).toBe(true);
    expect(bothItemResult.used).toBe(true);
  });

  it("seedAllMatchingItems: 対応しない移動手段の持ち物は候補にそもそも出てこない", async () => {
    await service.seedAllMatchingItems("camp-1");

    const list = await service.listForCamp("camp-1", "user-1");
    expect(list.find((r) => r.itemId === "item-bike")).toBeUndefined();
  });

  it("seedAllMatchingItems: packed（積み込み状態）は常にfalseで初期化する", async () => {
    await service.seedAllMatchingItems("camp-1");

    const list = await service.listForCamp("camp-1", "user-1");
    expect(list.every((r) => r.packed === false)).toBe(true);
  });

  it("seedAllMatchingItems: 存在しないcampIdならNotFoundErrorを投げる", async () => {
    await expect(service.seedAllMatchingItems("missing")).rejects.toThrow(/not found/);
  });

  describe("持ち物の「既定で持っていく」実績（issue #221）", () => {
    it("seedAllMatchingItems: defaultUsedForCarがfalseの持ち物は車キャンプの候補から除外される（未選択で初期化）", async () => {
      await itemsRepository.put({ ...carItem, defaultUsedForCar: false });

      await service.seedAllMatchingItems("camp-1");

      const list = await service.listForCamp("camp-1", "user-1");
      const target = list.find((r) => r.itemId === "item-car");
      expect(target.used).toBe(false);
    });

    it("seedAllMatchingItems: defaultUsedForCar未設定の持ち物は互換のためtrue扱いで初期化される", async () => {
      await service.seedAllMatchingItems("camp-1");

      const list = await service.listForCamp("camp-1", "user-1");
      const target = list.find((r) => r.itemId === "item-car");
      expect(target.used).toBe(true);
    });

    it("setUsed(true): キャンプの移動手段に対応するdefaultUsedフィールドをtrueに更新する", async () => {
      await itemsRepository.put({ ...carItem, defaultUsedForCar: false });

      await service.setUsed("camp-1", "item-car", true, "user-1");

      const updatedItem = await itemsRepository.get("item-car");
      expect(updatedItem.defaultUsedForCar).toBe(true);
    });

    it("setUsed(false): キャンプの移動手段に対応するdefaultUsedフィールドをfalseに更新する", async () => {
      await service.setUsed("camp-1", "item-car", true, "user-1");

      await service.setUsed("camp-1", "item-car", false, "user-1");

      const updatedItem = await itemsRepository.get("item-car");
      expect(updatedItem.defaultUsedForCar).toBe(false);
    });

    it("setUsed: もう一方の移動手段（bike）側のdefaultUsedフィールドには影響しない", async () => {
      await itemsRepository.put({ ...bothItem, defaultUsedForBike: true });

      await service.setUsed("camp-1", "item-both", false, "user-1");

      const updatedItem = await itemsRepository.get("item-both");
      expect(updatedItem.defaultUsedForCar).toBe(false);
      expect(updatedItem.defaultUsedForBike).toBe(true);
    });

    it("次回の同じ移動手段のキャンプ作成では、前回の実績（setUsedで更新されたdefaultUsed）を引き継ぐ", async () => {
      await service.seedAllMatchingItems("camp-1");
      await service.setUsed("camp-1", "item-car", false, "user-1");

      await campsRepository.put({ ...carCamp, campId: "camp-2" });
      await service.seedAllMatchingItems("camp-2");

      const list = await service.listForCamp("camp-2", "user-1");
      const target = list.find((r) => r.itemId === "item-car");
      expect(target.used).toBe(false);
    });
  });

  it("setUsed(false): 使用を解除すると積み込み状態もリセットされる", async () => {
    await service.setUsed("camp-1", "item-car", true, "user-1");
    await service.setPacked("camp-1", "item-car", true, "user-1");

    const result = await service.setUsed("camp-1", "item-car", false, "user-1");
    expect(result.used).toBe(false);
    expect(result.packed).toBe(false);

    const list = await service.listForCamp("camp-1", "user-1");
    const target = list.find((r) => r.itemId === "item-car");
    expect(target.used).toBe(false);
    expect(target.packed).toBe(false);
  });

  describe("マスタから削除した持ち物の扱い（issue #564）", () => {
    it("listForCamp: マスタから削除した持ち物のCampItemsを削除する", async () => {
      await service.setUsed("camp-1", "item-car", true, "user-1");
      await itemsRepository.delete("item-car");

      const list = await service.listForCamp("camp-1", "user-1");

      expect(list.map((r) => r.itemId)).toEqual(["item-both"]);
      expect(await campItemsRepository.get("camp-1", "item-car")).toBeNull();
    });

    it("listForCamp: 移動手段が合わないだけの持ち物のCampItemsは削除しない", async () => {
      await service.setUsed("camp-1", "item-bike", true, "user-1");

      await service.listForCamp("camp-1", "user-1");

      expect(await campItemsRepository.get("camp-1", "item-bike")).not.toBeNull();
    });

    it("listForCamp: 一覧に出なくてもマスタに存在する持ち物のCampItemsは削除しない", async () => {
      await service.setUsed("camp-1", "item-car", true, "user-1");
      // 追加直後の持ち物は、結果整合性のScanに含まれないことがある。
      vi.spyOn(itemsRepository, "list").mockResolvedValue([bothItem]);

      await service.listForCamp("camp-1", "user-1");

      expect(await campItemsRepository.get("camp-1", "item-car")).not.toBeNull();
    });

    it("listForCamp: 孤立レコードの削除に失敗しても一覧を返し、ログに残す", async () => {
      await service.setUsed("camp-1", "item-car", true, "user-1");
      await itemsRepository.delete("item-car");
      const error = new Error("delete failed");
      vi.spyOn(campItemsRepository, "delete").mockRejectedValue(error);
      const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

      const list = await service.listForCamp("camp-1", "user-1");

      expect(list.map((r) => r.itemId)).toEqual(["item-both"]);
      expect(consoleError).toHaveBeenCalledWith(
        expect.stringContaining("item-car"),
        error
      );
      consoleError.mockRestore();
    });

    it("setPacked: 削除済みの持ち物はNotFoundErrorになる", async () => {
      await service.setUsed("camp-1", "item-car", true, "user-1");
      await itemsRepository.delete("item-car");

      await expect(
        service.setPacked("camp-1", "item-car", true, "user-1")
      ).rejects.toMatchObject({ statusCode: 404 });
      const stored = await campItemsRepository.get("camp-1", "item-car");
      expect(stored.packed).toBe(false);
    });

    it("setAssignee: 削除済みの持ち物はNotFoundErrorになる", async () => {
      await service.setUsed("camp-1", "item-car", true, "user-1");
      await itemsRepository.delete("item-car");

      await expect(
        service.setAssignee("camp-1", "item-car", "user-1", "user-1")
      ).rejects.toMatchObject({ statusCode: 404 });
      const stored = await campItemsRepository.get("camp-1", "item-car");
      expect(stored.assignedUserId).toBeNull();
    });
  });

  describe("setAssignee", () => {
    it("今回使う持ち物に担当者を割り当てる", async () => {
      await service.setUsed("camp-1", "item-car", true, "user-1");
      const result = await service.setAssignee("camp-1", "item-car", "user-1", "user-1");
      expect(result.assignedUserId).toBe("user-1");

      const list = await service.listForCamp("camp-1", "user-1");
      const target = list.find((r) => r.itemId === "item-car");
      expect(target.assignedUserId).toBe("user-1");
    });

    it("nullを指定すると担当者を解除する", async () => {
      await service.setUsed("camp-1", "item-car", true, "user-1");
      await service.setAssignee("camp-1", "item-car", "user-1", "user-1");

      const result = await service.setAssignee("camp-1", "item-car", null, "user-1");
      expect(result.assignedUserId).toBeNull();

      const list = await service.listForCamp("camp-1", "user-1");
      expect(list.find((r) => r.itemId === "item-car").assignedUserId).toBeNull();
    });

    it("参加者は他の参加者を担当者として割り当てられる", async () => {
      await service.setUsed("camp-1", "item-car", true, "user-1");
      await campMembersRepository.put({ campId: "camp-1", userId: "user-2", joinedAt: "2026-01-02T00:00:00.000Z" });

      const result = await service.setAssignee("camp-1", "item-car", "user-2", "user-2");
      expect(result.assignedUserId).toBe("user-2");
    });

    it("今回使う状態でない持ち物に対してはNotFoundErrorを投げる", async () => {
      await expect(
        service.setAssignee("camp-1", "item-car", "user-1", "user-1")
      ).rejects.toThrow(/not marked as used/);
    });

    it("招待されていない他ユーザーはForbiddenErrorを投げる", async () => {
      await service.setUsed("camp-1", "item-car", true, "user-1");
      await expect(
        service.setAssignee("camp-1", "item-car", "user-2", "user-2")
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it("メンバーでないユーザーを担当者に指定するとValidationErrorを投げる（#565）", async () => {
      await service.setUsed("camp-1", "item-car", true, "user-1");
      await expect(
        service.setAssignee("camp-1", "item-car", "user-unknown", "user-1")
      ).rejects.toMatchObject({ statusCode: 400 });
      const list = await service.listForCamp("camp-1", "user-1");
      expect(list.find((r) => r.itemId === "item-car").assignedUserId).toBeNull();
    });

    it("積み込み状態は担当者の変更で保持される", async () => {
      await service.setUsed("camp-1", "item-car", true, "user-1");
      await service.setPacked("camp-1", "item-car", true, "user-1");

      const result = await service.setAssignee("camp-1", "item-car", "user-1", "user-1");
      expect(result.packed).toBe(true);
    });
  });

  it("seedAllMatchingItems: 担当者は未割り当て（null）で初期化する", async () => {
    await service.seedAllMatchingItems("camp-1");

    const list = await service.listForCamp("camp-1", "user-1");
    expect(list.every((r) => r.assignedUserId === null)).toBe(true);
  });

  describe("setUsedによるマスタの既定値更新は管理者だけが行う（issue #572）", () => {
    function serviceWithAdmin(adminUserId) {
      return createCampItemsService({
        itemsRepository,
        campsRepository,
        campItemsRepository,
        campMembersRepository,
        isItemsAdmin: (userId) => userId === adminUserId,
      });
    }

    it("非管理者の操作はCampItemsだけを更新し、マスタを変えない", async () => {
      const guarded = serviceWithAdmin("admin-1");

      await guarded.setUsed("camp-1", "item-car", true, "user-1");
      expect(await campItemsRepository.listByCamp("camp-1")).toHaveLength(1);
      await guarded.setUsed("camp-1", "item-car", false, "user-1");
      expect(await campItemsRepository.listByCamp("camp-1")).toHaveLength(0);

      const master = await itemsRepository.get("item-car");
      expect(master.defaultUsedForCar).toBeUndefined();
    });

    it("管理者の操作はマスタの既定値も更新する", async () => {
      await serviceWithAdmin("user-1").setUsed("camp-1", "item-car", false, "user-1");

      const master = await itemsRepository.get("item-car");
      expect(master.defaultUsedForCar).toBe(false);
    });
  });
});

describe("campItemsService 同時操作（issue #573）", () => {
  it("packed更新と担当者更新を続けて実行しても両方の値が残る", async () => {
    const itemsRepository = createInMemoryItemsRepository([
      { itemId: "item-1", name: "テント", vehicleType: "car" },
    ]);
    const campsRepository = createInMemoryCampsRepository([
      { campId: "camp-1", vehicleType: "car", ownerUserId: "user-1" },
    ]);
    const campItemsRepository = createInMemoryCampItemsRepository();
    const campMembersRepository = createInMemoryCampMembersRepository();
    const service = createCampItemsService({
      itemsRepository,
      campsRepository,
      campItemsRepository,
      campMembersRepository,
    });
    await service.setUsed("camp-1", "item-1", true, "user-1");
    // 互いに古いレコードを読んだ後の更新を模すため、属性単位更新である
    // ことを、片方ずつの更新後に他方が残ることで確認する。
    await service.setPacked("camp-1", "item-1", true, "user-1");
    const result = await service.setAssignee("camp-1", "item-1", "user-1", "user-1");
    expect(result.packed).toBe(true);
    expect(result.assignedUserId).toBe("user-1");
    const stored = await campItemsRepository.get("camp-1", "item-1");
    expect(stored.packed).toBe(true);
    expect(stored.assignedUserId).toBe("user-1");
  });

  it("setUsed(true)を2回呼んでもpackedと担当者が保持される", async () => {
    const itemsRepository = createInMemoryItemsRepository([
      { itemId: "item-1", name: "テント", vehicleType: "car" },
    ]);
    const campsRepository = createInMemoryCampsRepository([
      { campId: "camp-1", vehicleType: "car", ownerUserId: "user-1" },
    ]);
    const campItemsRepository = createInMemoryCampItemsRepository();
    const service = createCampItemsService({
      itemsRepository,
      campsRepository,
      campItemsRepository,
      campMembersRepository: createInMemoryCampMembersRepository(),
    });
    await service.setUsed("camp-1", "item-1", true, "user-1");
    await service.setPacked("camp-1", "item-1", true, "user-1");
    await service.setAssignee("camp-1", "item-1", "user-1", "user-1");
    const result = await service.setUsed("camp-1", "item-1", true, "user-1");
    expect(result.packed).toBe(true);
    expect(result.assignedUserId).toBe("user-1");
  });

  it("存在しないレコードへのsetAssigneeはNotFoundErrorになる", async () => {
    const service = createCampItemsService({
      itemsRepository: createInMemoryItemsRepository([{ itemId: "missing" }]),
      campsRepository: createInMemoryCampsRepository([
        { campId: "camp-1", vehicleType: "car", ownerUserId: "user-1" },
      ]),
      campItemsRepository: createInMemoryCampItemsRepository(),
      campMembersRepository: createInMemoryCampMembersRepository(),
    });
    await expect(
      service.setAssignee("camp-1", "missing", null, "user-1")
    ).rejects.toThrow(/not marked as used/);
  });
});
