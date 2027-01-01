export function createInMemoryItemsRepository(initialItems = []) {
  const items = new Map(initialItems.map((item) => [item.itemId, item]));
  return {
    async list() {
      return [...items.values()];
    },
    async get(itemId) {
      return items.get(itemId) || null;
    },
    async put(item) {
      items.set(item.itemId, item);
      return item;
    },
    // 本番実装と同じ契約: 対象が無ければnull、あれば属性だけをマージする。
    async updateAttributes(itemId, attributes) {
      const existing = items.get(itemId);
      if (!existing) return null;
      const updated = { ...existing, ...attributes, updatedAt: new Date().toISOString() };
      items.set(itemId, updated);
      return updated;
    },
    async delete(itemId) {
      items.delete(itemId);
    },
  };
}

export function createInMemoryCampsRepository(initialCamps = []) {
  const camps = new Map(initialCamps.map((camp) => [camp.campId, camp]));
  return {
    async listByOwner(ownerUserId) {
      return [...camps.values()].filter((camp) => camp.ownerUserId === ownerUserId);
    },
    async findByInviteToken(inviteToken) {
      if (!inviteToken) return null;
      return [...camps.values()].find((camp) => camp.inviteToken === inviteToken) || null;
    },
    async getMany(campIds) {
      return [...camps.values()].filter((camp) => campIds.includes(camp.campId));
    },
    async get(campId) {
      return camps.get(campId) || null;
    },
    async put(camp) {
      camps.set(camp.campId, camp);
      return camp;
    },
    async delete(campId) {
      camps.delete(campId);
    },
  };
}

export function createInMemoryCampMembersRepository(initialMembers = []) {
  const key = (campId, userId) => `${campId}#${userId}`;
  const members = new Map(
    initialMembers.map((member) => [key(member.campId, member.userId), member])
  );
  return {
    async listByUser(userId) {
      return [...members.values()].filter((m) => m.userId === userId);
    },
    async listByCamp(campId) {
      return [...members.values()].filter((m) => m.campId === campId);
    },
    async get(campId, userId) {
      return members.get(key(campId, userId)) || null;
    },
    async put(member) {
      members.set(key(member.campId, member.userId), member);
      return member;
    },
    async delete(campId, userId) {
      members.delete(key(campId, userId));
    },
    async deleteMany(keys) {
      for (const k of keys) members.delete(key(k.campId, k.userId));
    },
  };
}

export function createInMemoryCampItemsRepository(initialCampItems = []) {
  const key = (campId, itemId) => `${campId}#${itemId}`;
  const campItems = new Map(
    initialCampItems.map((campItem) => [
      key(campItem.campId, campItem.itemId),
      campItem,
    ])
  );
  return {
    async listByCamp(campId) {
      return [...campItems.values()].filter((ci) => ci.campId === campId);
    },
    async get(campId, itemId) {
      return campItems.get(key(campId, itemId)) || null;
    },
    async put(campItem) {
      campItems.set(key(campItem.campId, campItem.itemId), campItem);
      return campItem;
    },
    async updateAttributes(campId, itemId, attributes) {
      const existing = campItems.get(key(campId, itemId));
      if (!existing) return null;
      const updated = { ...existing, ...attributes, updatedAt: new Date().toISOString() };
      campItems.set(key(campId, itemId), updated);
      return updated;
    },
    async putIfAbsent(campItem) {
      const existing = campItems.get(key(campItem.campId, campItem.itemId));
      if (existing) return existing;
      campItems.set(key(campItem.campId, campItem.itemId), campItem);
      return campItem;
    },
    async delete(campId, itemId) {
      campItems.delete(key(campId, itemId));
    },
    async putMany(items) {
      for (const item of items) campItems.set(key(item.campId, item.itemId), item);
      return items;
    },
    async deleteMany(keys) {
      for (const k of keys) campItems.delete(key(k.campId, k.itemId));
    },
  };
}
