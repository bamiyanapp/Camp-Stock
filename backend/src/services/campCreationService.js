// キャンプ作成と持ち物の初期化（seed）を1つの操作として扱う（issue #574）。
// seedが途中で失敗すると、持ち物が欠けたキャンプだけが残り、利用者が
// やり直すと同名キャンプが2つできる。そのため失敗時は作成したキャンプを
// 削除してから例外を投げ直す（補償処理）。補償自体が失敗した場合は
// ログへ記録し、元の例外を投げる。
export function createCampCreationService({ campsService, campItemsService }) {
  return {
    async create(input, ownerUserId, ownerProfile = {}) {
      const camp = await campsService.create(input, ownerUserId, ownerProfile);
      try {
        await campItemsService.seedAllMatchingItems(camp.campId);
      } catch (error) {
        try {
          await campsService.remove(camp.campId, ownerUserId);
        } catch (cleanupError) {
          console.error(
            `[campCreation] seed失敗後のキャンプ削除にも失敗しました: ${camp.campId}`,
            cleanupError
          );
        }
        throw error;
      }
      return camp;
    },
  };
}
