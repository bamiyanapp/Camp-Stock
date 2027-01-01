import { randomUUID } from "node:crypto";
import { ValidationError, NotFoundError } from "../lib/errors.js";
import { assertCampOwner, assertCampMember } from "./campAuthorization.js";
import { requireString, optionalDate } from "../lib/validation.js";

export { assertCampOwner };

const CAMP_VEHICLE_TYPES = ["car", "bike"];

// 上限はissue #577の表に従う（キャンプ名100文字、開催日は実在する日付）。
function validateInput({ name, date, vehicleType }) {
  const validated = {
    name: requireString(name, "name", { max: 100 }),
    date: optionalDate(date, "date"),
  };
  if (!CAMP_VEHICLE_TYPES.includes(vehicleType)) {
    throw new ValidationError("vehicleType must be one of car, bike");
  }
  return validated;
}

export function createCampsService(campsRepository, campMembersRepository, campItemsRepository) {
  return {
    // 自分が所有者のキャンプに加え、招待リンクで参加済みのキャンプも一覧に含める。
    async list(userId) {
      if (!userId) {
        return [];
      }
      const [ownedCamps, memberships] = await Promise.all([
        campsRepository.listByOwner(userId),
        campMembersRepository.listByUser(userId),
      ]);
      // 所有と参加の両方に該当するキャンプは、所有側の1件だけを返す
      const ownedCampIds = new Set(ownedCamps.map((camp) => camp.campId));
      const joinedCamps = await campsRepository.getMany(
        memberships.map((m) => m.campId).filter((campId) => !ownedCampIds.has(campId))
      );
      return [...ownedCamps, ...joinedCamps];
    },

    // 所有者・参加者であれば取得可能（参照系のため、編集不可の参加者にも許可する）。
    async get(campId, userId) {
      const camp = await campsRepository.get(campId);
      if (!camp) {
        throw new NotFoundError(`camp not found: ${campId}`);
      }
      await assertCampMember(camp, userId, campMembersRepository);
      // 招待リンク機能（#92）の実装前に作成されたキャンプはinviteTokenを
      // 持たない（DynamoDBはスキーマレスのため、後から追加したフィールドは
      // 既存レコードに遡って付与されない）。取得時に検知し、その場で
      // 発行・永続化する（issue #145）。
      if (!camp.inviteToken) {
        return campsRepository.put({
          ...camp,
          inviteToken: randomUUID(),
          updatedAt: new Date().toISOString(),
        });
      }
      return camp;
    },

    async create({ name, date, vehicleType }, ownerUserId, ownerProfile = {}) {
      const validated = validateInput({ name, date, vehicleType });
      const now = new Date().toISOString();
      const camp = {
        campId: randomUUID(),
        ...validated,
        vehicleType,
        ownerUserId: ownerUserId || null,
        ownerName: ownerProfile.name || null,
        ownerEmail: ownerProfile.email || null,
        ownerPicture: ownerProfile.picture || null,
        // 招待リンクの元になるトークン。所有者はcampMembersService.
        // regenerateInviteTokenでいつでも再発行できる。
        inviteToken: randomUUID(),
        createdAt: now,
        updatedAt: now,
      };
      return campsRepository.put(camp);
    },

    // キャンプ設定の変更は所有者のみ許可する（参加者は不可）。
    async update(campId, { name, date, vehicleType }, ownerUserId) {
      const existing = await campsRepository.get(campId);
      if (!existing) {
        throw new NotFoundError(`camp not found: ${campId}`);
      }
      assertCampOwner(existing, ownerUserId);
      const validated = validateInput({ name, date, vehicleType });
      const updated = {
        ...existing,
        ...validated,
        vehicleType,
        updatedAt: new Date().toISOString(),
      };
      return campsRepository.put(updated);
    },

    // キャンプの削除は所有者のみ許可する（参加者は不可）。
    // 子レコード（持ち物状態・参加者）を先に消し、最後にキャンプ本体を
    // 消す（issue #574）。途中で失敗してもキャンプ本体が残るため、
    // 利用者は一覧から再度削除できる。逆順だと孤立レコードへ到達する
    // 手段が無くなる。
    async remove(campId, ownerUserId) {
      const existing = await campsRepository.get(campId);
      if (!existing) {
        throw new NotFoundError(`camp not found: ${campId}`);
      }
      assertCampOwner(existing, ownerUserId);
      if (campItemsRepository) {
        const campItems = await campItemsRepository.listByCamp(campId);
        await campItemsRepository.deleteMany(
          campItems.map((ci) => ({ campId: ci.campId, itemId: ci.itemId }))
        );
      }
      const members = await campMembersRepository.listByCamp(campId);
      await campMembersRepository.deleteMany(
        members.map((m) => ({ campId: m.campId, userId: m.userId }))
      );
      await campsRepository.delete(campId);
    },
  };
}
