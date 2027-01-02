import { useEffect, useRef, useState } from "react";
import { api } from "../api/client.js";
import { toUserMessage } from "../api/errorMessages.js";
import ErrorMessage from "../components/ErrorMessage.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import {
  VEHICLE_LABELS,
  FILTER_OPTIONS,
  NEW_CATEGORY_OPTION,
  useUniqueCategories,
  isDefaultUsed,
  DefaultUsedSummary,
  ItemFormFields,
} from "./ItemsPage.parts.jsx";

// canEdit: 持ち物マスタの追加・編集・削除UIを表示するか（issue #572）。
export default function ItemsPage({ canEdit = true }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("");
  const [categorySelection, setCategorySelection] = useState(NEW_CATEGORY_OPTION);
  const [newCategory, setNewCategory] = useState("");
  const [vehicleType, setVehicleType] = useState("both");
  const [defaultUsedForCar, setDefaultUsedForCar] = useState(true);
  const [defaultUsedForBike, setDefaultUsedForBike] = useState(true);
  const [filterVehicleType, setFilterVehicleType] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [editingItemId, setEditingItemId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editEmoji, setEditEmoji] = useState("");
  const [editCategorySelection, setEditCategorySelection] = useState(NEW_CATEGORY_OPTION);
  const [editNewCategory, setEditNewCategory] = useState("");
  const [editVehicleType, setEditVehicleType] = useState("both");
  const [editDefaultUsedForCar, setEditDefaultUsedForCar] = useState(true);
  const [editDefaultUsedForBike, setEditDefaultUsedForBike] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const uniqueCategories = useUniqueCategories(items);
  const category = categorySelection === NEW_CATEGORY_OPTION ? newCategory : categorySelection;
  const editCategory =
    editCategorySelection === NEW_CATEGORY_OPTION ? editNewCategory : editCategorySelection;

  // 一覧を一度も取得できていない間（取得中・失敗後）は、操作の応答だけでは一覧を組み立てられない。
  const loadedRef = useRef(false);

  // 初回表示と、取得に失敗した後の再試行にだけ使う（issue #570）。
  function reload() {
    setError(null);
    setLoading(true);
    api
      .listItems()
      .then((result) => {
        loadedRef.current = true;
        setItems(result);
      })
      .catch((err) => setError(toUserMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(reload, []);

  async function handleCreate(event) {
    setError(null);
    event.preventDefault();
    try {
      const created = await api.createItem({ name, emoji, category, vehicleType, defaultUsedForCar, defaultUsedForBike });
      setName("");
      setEmoji("");
      setCategorySelection(NEW_CATEGORY_OPTION);
      setNewCategory("");
      setDefaultUsedForCar(true);
      setDefaultUsedForBike(true);
      if (loadedRef.current) {
        setItems((prev) => [...prev, created]);
      } else {
        reload();
      }
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  async function handleDelete() {
    const itemId = deleteTarget.itemId;
    setDeleteTarget(null);
    setError(null);
    try {
      await api.deleteItem(itemId);
      setItems((prev) => prev.filter((item) => item.itemId !== itemId));
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  function startEdit(item) {
    setEditingItemId(item.itemId);
    setEditName(item.name);
    setEditEmoji(item.emoji || "");
    setEditCategorySelection(item.category);
    setEditNewCategory("");
    setEditVehicleType(item.vehicleType);
    setEditDefaultUsedForCar(isDefaultUsed(item.defaultUsedForCar));
    setEditDefaultUsedForBike(isDefaultUsed(item.defaultUsedForBike));
  }

  function cancelEdit() {
    setEditingItemId(null);
  }

  async function handleUpdate(event, item) {
    setError(null);
    event.preventDefault();
    try {
      const updated = await api.updateItem(item.itemId, {
        name: editName,
        emoji: editEmoji,
        category: editCategory,
        vehicleType: editVehicleType,
        storageLocation: item.storageLocation,
        notes: item.notes,
        defaultUsedForCar: editDefaultUsedForCar,
        defaultUsedForBike: editDefaultUsedForBike,
      });
      setEditingItemId(null);
      setItems((prev) => prev.map((current) => (current.itemId === item.itemId ? updated : current)));
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  // 一覧は全件取得済みのため、検索はクライアント側で絞り込む（issue #569）。
  // サーバー側ページングはissue #563の設計と一体で決める。
  const normalizedSearch = searchText.trim().toLowerCase();
  const visibleItems = items.filter((item) => {
    if (filterVehicleType !== "all" && item.vehicleType !== filterVehicleType) {
      return false;
    }
    if (!normalizedSearch) return true;
    return [item.name, item.category, item.storageLocation]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(normalizedSearch));
  });

  return (
    <div>
      <ErrorMessage error={error} />

      {canEdit ? (
        <form onSubmit={handleCreate} className="mb-8 flex flex-col gap-2">
          <ItemFormFields
            emoji={emoji}
            onEmojiChange={setEmoji}
            name={name}
            onNameChange={setName}
            uniqueCategories={uniqueCategories}
            categorySelection={categorySelection}
            onCategorySelectionChange={setCategorySelection}
            newCategory={newCategory}
            onNewCategoryChange={setNewCategory}
            vehicleType={vehicleType}
            onVehicleTypeChange={setVehicleType}
            defaultUsedForCar={defaultUsedForCar}
            defaultUsedForBike={defaultUsedForBike}
            onChangeForCar={setDefaultUsedForCar}
            onChangeForBike={setDefaultUsedForBike}
          />
          <button type="submit" className="btn btn-primary">
            持ち物を追加
          </button>
        </form>
      ) : (
        <p className="mb-4 text-sm opacity-70">追加・編集・削除は、管理者だけができます。</p>
      )}

      <label className="mb-2 flex items-center gap-2">
        <span className="text-sm opacity-70">検索</span>
        <input
          className="input input-bordered input-sm"
          type="search"
          aria-label="持ち物を検索"
          placeholder="品名・区分・保管場所"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
      </label>

      <label className="mb-4 flex items-center gap-2">
        <span className="text-sm opacity-70">区分で絞り込み</span>
        <select
          className="select select-bordered select-sm"
          value={filterVehicleType}
          onChange={(e) => setFilterVehicleType(e.target.value)}
        >
          {FILTER_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      {loading && <p role="status">読み込み中...</p>}
      {!loading && visibleItems.length === 0 && (
        <p role="status">条件に合う持ち物がありません。</p>
      )}
      {!loading && visibleItems.length > 0 && (
        <ul className="flex flex-col gap-2">
          {visibleItems.map((item) =>
            editingItemId === item.itemId ? (
              <li key={item.itemId} className="card bg-base-200 p-4">
                <form
                  onSubmit={(e) => handleUpdate(e, item)}
                  className="flex flex-col gap-2"
                >
                  <ItemFormFields
                    labelPrefix="編集する"
                    emoji={editEmoji}
                    onEmojiChange={setEditEmoji}
                    name={editName}
                    onNameChange={setEditName}
                    uniqueCategories={uniqueCategories}
                    categorySelection={editCategorySelection}
                    onCategorySelectionChange={setEditCategorySelection}
                    newCategory={editNewCategory}
                    onNewCategoryChange={setEditNewCategory}
                    vehicleType={editVehicleType}
                    onVehicleTypeChange={setEditVehicleType}
                    defaultUsedForCar={editDefaultUsedForCar}
                    defaultUsedForBike={editDefaultUsedForBike}
                    onChangeForCar={setEditDefaultUsedForCar}
                    onChangeForBike={setEditDefaultUsedForBike}
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="btn btn-sm btn-primary">
                      保存
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={cancelEdit}
                    >
                      キャンセル
                    </button>
                  </div>
                </form>
              </li>
            ) : (
              <li
                key={item.itemId}
                className="card flex-row items-center justify-between bg-base-200 p-4"
              >
                <div>
                  <span className="badge badge-outline mr-2">{item.category}</span>
                  {item.emoji && <span className="mr-1">{item.emoji}</span>}
                  {item.name}
                  <span className="badge badge-ghost ml-2">
                    {VEHICLE_LABELS[item.vehicleType]}
                  </span>
                  <DefaultUsedSummary item={item} />
                </div>
                {canEdit && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      aria-label={`${item.name}を編集`}
                      onClick={() => startEdit(item)}
                    >
                      編集
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      aria-label={`${item.name}を削除`}
                      onClick={() => setDeleteTarget(item)}
                    >
                      削除
                    </button>
                  </div>
                )}
              </li>
            )
          )}
        </ul>
      )}
      <ConfirmDialog
        open={deleteTarget !== null}
        title="持ち物を削除しますか"
        message={
          deleteTarget
            ? `「${deleteTarget.name}」を持ち物マスタから削除します。使用中のキャンプの一覧からも消えます。元に戻せません。`
            : ""
        }
        confirmLabel="削除する"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
