import { randomUUID } from "node:crypto";
import { isValidVehicleType } from "../domain/vehicleType.js";
import { ValidationError, NotFoundError } from "../lib/errors.js";
import {
  requireString,
  optionalString,
  optionalBoolean,
} from "../lib/validation.js";
import { assertItemsAdmin } from "./itemsAuthorization.js";

// 上限はissue #577の表に従う（品名100・カテゴリ50・絵文字16・保管場所100・メモ1000）。
function validateInput(input) {
  const validated = {
    name: requireString(input.name, "name", { max: 100 }),
    category: requireString(input.category, "category", { max: 50 }),
    emoji: optionalString(input.emoji, "emoji", { max: 16 }),
    storageLocation: optionalString(input.storageLocation, "storageLocation", {
      max: 100,
    }),
    notes: optionalString(input.notes, "notes", { max: 1000 }),
  };
  if (!isValidVehicleType(input.vehicleType)) {
    throw new ValidationError(
      "vehicleType must be one of car, bike, both"
    );
  }
  return validated;
}

// 車・バイクそれぞれで「新しいキャンプ作成時に既定で持っていくか」を持つ
// （issue #221）。省略時は既存値、それも無ければtrue。真偽値以外は400（issue #577）。
function resolveDefaultUsed(value, field, fallback) {
  return optionalBoolean(
    value,
    field,
    typeof fallback === "boolean" ? fallback : true
  );
}

// 参照は全員、追加・更新・削除は管理者だけに許可する（issue #572）。
export function createItemsService(
  itemsRepository,
  { isItemsAdmin = () => true } = {}
) {
  return {
    async list() {
      return itemsRepository.list();
    },

    async create(
      { name, category, vehicleType, emoji, storageLocation, notes, defaultUsedForCar, defaultUsedForBike },
      userId
    ) {
      assertItemsAdmin(isItemsAdmin, userId);
      const validated = validateInput({
        name,
        category,
        vehicleType,
        emoji,
        storageLocation,
        notes,
      });
      const now = new Date().toISOString();
      const item = {
        itemId: randomUUID(),
        ...validated,
        vehicleType,
        defaultUsedForCar: resolveDefaultUsed(defaultUsedForCar, "defaultUsedForCar"),
        defaultUsedForBike: resolveDefaultUsed(defaultUsedForBike, "defaultUsedForBike"),
        createdBy: userId || null,
        updatedBy: userId || null,
        createdAt: now,
        updatedAt: now,
      };
      return itemsRepository.put(item);
    },

    async update(
      itemId,
      { name, category, vehicleType, emoji, storageLocation, notes, defaultUsedForCar, defaultUsedForBike },
      userId
    ) {
      // 存在確認より先に判定し、権限の無い相手へIDの有無を教えない。
      assertItemsAdmin(isItemsAdmin, userId);
      const existing = await itemsRepository.get(itemId);
      if (!existing) {
        throw new NotFoundError(`item not found: ${itemId}`);
      }
      const validated = validateInput({
        name,
        category,
        vehicleType,
        emoji,
        storageLocation,
        notes,
      });
      const updated = {
        ...existing,
        ...validated,
        vehicleType,
        defaultUsedForCar: resolveDefaultUsed(
          defaultUsedForCar,
          "defaultUsedForCar",
          existing.defaultUsedForCar
        ),
        defaultUsedForBike: resolveDefaultUsed(
          defaultUsedForBike,
          "defaultUsedForBike",
          existing.defaultUsedForBike
        ),
        updatedBy: userId || null,
        updatedAt: new Date().toISOString(),
      };
      return itemsRepository.put(updated);
    },

    async remove(itemId, userId) {
      assertItemsAdmin(isItemsAdmin, userId);
      const existing = await itemsRepository.get(itemId);
      if (!existing) {
        throw new NotFoundError(`item not found: ${itemId}`);
      }
      await itemsRepository.delete(itemId);
    },
  };
}
