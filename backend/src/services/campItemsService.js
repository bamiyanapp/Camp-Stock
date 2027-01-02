import { matchesVehicle } from "../domain/vehicleType.js";
import { NotFoundError, ValidationError } from "../lib/errors.js";
import { assertCampMember, isCampMember } from "./campAuthorization.js";

// キャンプの移動手段（car/bike）に応じて、持ち物マスタのどちらの「既定で
// 持っていくか」フィールドを見る・更新するかを決める（issue #221）。
function defaultUsedFieldFor(campVehicleType) {
  return campVehicleType === "car" ? "defaultUsedForCar" : "defaultUsedForBike";
}

// キャンプごとの持ち物状態は、CampItemsテーブルに「今回使う」として選択された
// アイテムのレコードのみを持つ設計にする（レコードが存在する = used）。
// 積んだかどうか（packed）はそのレコードの属性として管理する。
// 使用/積み込みの操作は、所有者に限らずキャンプの参加者全員に許可する
// （招待リンクによる複数参加者対応、#90）。
export function createCampItemsService({
  campsRepository,
  itemsRepository,
  campItemsRepository,
  campMembersRepository,
  isItemsAdmin = () => true,
}) {
  // 持ち物マスタから削除された持ち物のCampItemsを掃除する（issue #564）。
  // 一覧のScanは結果整合性で、追加直後の持ち物を含まないことがある。そのため、
  // 強い整合性の読み取りで不在を確かめてから削除する。
  // 掃除の失敗は一覧取得を失敗させず、次回の取得で再試行する。
  async function deleteOrphanCampItems(campId, campItems, allItems) {
    const itemIds = new Set(allItems.map((item) => item.itemId));
    const candidates = campItems.filter(
      (campItem) => !itemIds.has(campItem.itemId)
    );
    const results = await Promise.allSettled(
      candidates.map(async ({ itemId }) => {
        const item = await itemsRepository.get(itemId, { consistentRead: true });
        if (!item) {
          await campItemsRepository.delete(campId, itemId);
        }
      })
    );
    results.forEach((result, index) => {
      if (result.status === "rejected") {
        console.error(
          `[campItems] 孤立レコードの削除に失敗しました: ${campId}/${candidates[index].itemId}`,
          result.reason
        );
      }
    });
  }

  return {
    // 持ち物マスタのうち、キャンプの移動手段に対応する候補一覧を、
    // このキャンプでの使用中/積み込み状態とマージして返す。
    async listForCamp(campId, userId) {
      const camp = await campsRepository.get(campId);
      if (!camp) {
        throw new NotFoundError(`camp not found: ${campId}`);
      }
      await assertCampMember(camp, userId, campMembersRepository);
      const [allItems, campItems] = await Promise.all([
        itemsRepository.list(),
        campItemsRepository.listByCamp(campId),
      ]);
      // 移動手段で絞り込む前のallItemsと比較する。移動手段が合わないだけの
      // 持ち物は、移動手段を戻したときに復活させるため残す。
      await deleteOrphanCampItems(campId, campItems, allItems);
      const campItemByItemId = new Map(
        campItems.map((campItem) => [campItem.itemId, campItem])
      );
      return allItems
        .filter((item) => matchesVehicle(item.vehicleType, camp.vehicleType))
        .map((item) => {
          const campItem = campItemByItemId.get(item.itemId);
          return {
            ...item,
            used: Boolean(campItem),
            packed: campItem ? Boolean(campItem.packed) : false,
            assignedUserId: campItem ? campItem.assignedUserId || null : null,
          };
        });
    },

    async setUsed(campId, itemId, used, userId) {
      const [camp, item] = await Promise.all([
        campsRepository.get(campId),
        itemsRepository.get(itemId),
      ]);
      if (!camp) {
        throw new NotFoundError(`camp not found: ${campId}`);
      }
      if (!item) {
        throw new NotFoundError(`item not found: ${itemId}`);
      }
      await assertCampMember(camp, userId, campMembersRepository);

      // 今回の実際の使用/不使用を、キャンプの移動手段に対応する「既定で
      // 持っていくか」の実績として持ち物マスタへ反映する。次回以降の同じ
      // 移動手段のキャンプ作成時（seedAllMatchingItems）はこの実績を引き継ぐ
      // （issue #221）。もう一方の移動手段側の実績には影響しない。
      // マスタは全利用者の共有データのため、反映するのは管理者の操作だけにする
      // （issue #572）。
      const defaultUsedField = defaultUsedFieldFor(camp.vehicleType);
      if (isItemsAdmin(userId) && item[defaultUsedField] !== used) {
        // 属性単位の更新にする（issue #573）。レコード全体を書き戻すと、
        // 同時に行われたマスタ編集（名前の変更等）を古い値で上書きする。
        await itemsRepository.updateAttributes(itemId, {
          [defaultUsedField]: used,
        });
      }

      if (!used) {
        await campItemsRepository.delete(campId, itemId);
        return { campId, itemId, used: false, packed: false, assignedUserId: null };
      }

      // putIfAbsentで、二重実行や同時実行でも既存のpacked・担当者を
      // 初期化しない（issue #573）。
      const now = new Date().toISOString();
      const campItem = await campItemsRepository.putIfAbsent({
        campId,
        itemId,
        packed: false,
        assignedUserId: null,
        addedAt: now,
        updatedAt: now,
      });
      return {
        campId,
        itemId,
        used: true,
        packed: Boolean(campItem.packed),
        assignedUserId: campItem.assignedUserId || null,
      };
    },

    // 新しいキャンプ作成直後に呼び出し、移動手段が対応する持ち物マスタのうち
    // 「既定で持っていく」（defaultUsedForCar/defaultUsedForBike、前回までの
    // 実績を引き継いだ値。フィールド未設定の持ち物は互換のためtrue扱い）と
    // なっている持ち物を「今回使う」状態（used: true）で初期化する
    // （issue #221）。それ以外の持ち物は、選択編集画面（フロントエンドの
    // 持ち物選択ページ）から個別に追加する運用とする。packed（積み込み状態）
    // は常にfalseから始める。
    async seedAllMatchingItems(campId) {
      const camp = await campsRepository.get(campId);
      if (!camp) {
        throw new NotFoundError(`camp not found: ${campId}`);
      }
      const defaultUsedField = defaultUsedFieldFor(camp.vehicleType);
      const allItems = await itemsRepository.list();
      const matchingItems = allItems
        .filter((item) => matchesVehicle(item.vehicleType, camp.vehicleType))
        .filter((item) => item[defaultUsedField] !== false);
      const now = new Date().toISOString();
      // 100件規模を個別Putで同時に投げず、BatchWriteで25件ずつ書く
      // （issue #574）。
      await campItemsRepository.putMany(
        matchingItems.map((item) => ({
          campId,
          itemId: item.itemId,
          packed: false,
          assignedUserId: null,
          addedAt: now,
          updatedAt: now,
        }))
      );
    },

    async setPacked(campId, itemId, packed, userId) {
      const [camp, item] = await Promise.all([
        campsRepository.get(campId),
        itemsRepository.get(itemId),
      ]);
      if (!camp) {
        throw new NotFoundError(`camp not found: ${campId}`);
      }
      if (!item) {
        throw new NotFoundError(`item not found: ${itemId}`);
      }
      await assertCampMember(camp, userId, campMembersRepository);
      // 属性単位の条件付き更新（issue #573）。「今回使う」から外された
      // 直後のレコードを復活させず、担当者の同時更新も消さない。
      const updated = await campItemsRepository.updateAttributes(campId, itemId, {
        packed: Boolean(packed),
      });
      if (!updated) {
        throw new NotFoundError(
          `item is not marked as used for this camp: ${itemId}`
        );
      }
      return {
        campId,
        itemId,
        used: true,
        packed: updated.packed,
        assignedUserId: updated.assignedUserId || null,
      };
    },

    // 持ち物ごとの担当者（誰が持ってくるか）を設定・解除する。「今回使う」に
    // 選択されている（CampItemsレコードが存在する）持ち物のみ対象。
    // nullを渡すと未割り当てに戻す。割り当て先は、そのキャンプの所有者か
    // 参加者でなければならない（issue #565。任意の文字列を担当者にしない）。
    async setAssignee(campId, itemId, assignedUserId, userId) {
      const [camp, item] = await Promise.all([
        campsRepository.get(campId),
        itemsRepository.get(itemId),
      ]);
      if (!camp) {
        throw new NotFoundError(`camp not found: ${campId}`);
      }
      if (!item) {
        throw new NotFoundError(`item not found: ${itemId}`);
      }
      await assertCampMember(camp, userId, campMembersRepository);
      if (
        assignedUserId &&
        !(await isCampMember(camp, assignedUserId, campMembersRepository))
      ) {
        throw new ValidationError(
          `assigned user is not a member of this camp: ${assignedUserId}`
        );
      }
      const updated = await campItemsRepository.updateAttributes(campId, itemId, {
        assignedUserId: assignedUserId || null,
      });
      if (!updated) {
        throw new NotFoundError(
          `item is not marked as used for this camp: ${itemId}`
        );
      }
      return {
        campId,
        itemId,
        used: true,
        packed: Boolean(updated.packed),
        assignedUserId: updated.assignedUserId,
      };
    },
  };
}
