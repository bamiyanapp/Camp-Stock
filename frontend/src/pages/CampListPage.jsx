import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client.js";
import { toUserMessage } from "../api/errorMessages.js";
import ErrorMessage from "../components/ErrorMessage.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";

const VEHICLE_LABELS = { car: "車", bike: "バイク" };

export default function CampListPage() {
  const [camps, setCamps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [vehicleType, setVehicleType] = useState("car");
  const [editingCampId, setEditingCampId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editVehicleType, setEditVehicleType] = useState("car");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [searchText, setSearchText] = useState("");

  // 一覧を一度も取得できていない間（取得中・失敗後）は、操作の応答だけでは一覧を組み立てられない。
  const loadedRef = useRef(false);

  // 初回表示と、取得に失敗した後の再試行にだけ使う（issue #570）。
  function reload() {
    setError(null);
    setLoading(true);
    api
      .listCamps()
      .then((result) => {
        loadedRef.current = true;
        setCamps(result);
      })
      .catch((err) => setError(toUserMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(reload, []);

  async function handleCreate(event) {
    setError(null);
    event.preventDefault();
    try {
      const created = await api.createCamp({ name, date: date || null, vehicleType });
      setName("");
      setDate("");
      if (loadedRef.current) {
        setCamps((prev) => [...prev, created]);
      } else {
        reload();
      }
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  async function handleDelete() {
    const campId = deleteTarget.campId;
    setDeleteTarget(null);
    setError(null);
    try {
      await api.deleteCamp(campId);
      setCamps((prev) => prev.filter((camp) => camp.campId !== campId));
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  function startEdit(camp) {
    setEditingCampId(camp.campId);
    setEditName(camp.name);
    setEditDate(camp.date || "");
    setEditVehicleType(camp.vehicleType);
  }

  function cancelEdit() {
    setEditingCampId(null);
  }

  async function handleUpdate(event, campId) {
    setError(null);
    event.preventDefault();
    try {
      const updated = await api.updateCamp(campId, {
        name: editName,
        date: editDate || null,
        vehicleType: editVehicleType,
      });
      setEditingCampId(null);
      setCamps((prev) => prev.map((camp) => (camp.campId === campId ? updated : camp)));
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  // 一覧は全件取得済みのため、検索はクライアント側で絞り込む（issue #569）。
  const normalizedSearch = searchText.trim().toLowerCase();
  const visibleCamps = normalizedSearch
    ? camps.filter((camp) => camp.name.toLowerCase().includes(normalizedSearch))
    : camps;

  return (
    <div>
      <ErrorMessage error={error} />

      <form onSubmit={handleCreate} className="mb-8 flex flex-col gap-2">
        <input
          className="input input-bordered"
          placeholder="キャンプ名"
          aria-label="キャンプ名"
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          className="input input-bordered"
          type="date"
          aria-label="開催日"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <select
          className="select select-bordered"
          aria-label="移動手段"
          value={vehicleType}
          onChange={(e) => setVehicleType(e.target.value)}
        >
          <option value="car">車</option>
          <option value="bike">バイク</option>
        </select>
        <button type="submit" className="btn btn-primary">
          キャンプを作成
        </button>
      </form>

      <label className="mb-4 flex items-center gap-2">
        <span className="text-sm opacity-70">検索</span>
        <input
          className="input input-bordered input-sm"
          type="search"
          aria-label="キャンプを検索"
          placeholder="名前で検索"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
      </label>

      {loading && <p role="status">読み込み中...</p>}
      {!loading && visibleCamps.length === 0 && (
        <p role="status">条件に合うキャンプがありません。</p>
      )}
      {!loading && visibleCamps.length > 0 && (
        <ul className="flex flex-col gap-2">
          {visibleCamps.map((camp) =>
            editingCampId === camp.campId ? (
              <li key={camp.campId} className="card bg-base-200 p-4">
                <form
                  onSubmit={(e) => handleUpdate(e, camp.campId)}
                  className="flex flex-col gap-2"
                >
                  <input
                    className="input input-bordered"
                    aria-label="編集するキャンプ名"
                    maxLength={100}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    required
                  />
                  <input
                    className="input input-bordered"
                    type="date"
                    aria-label="編集する開催日"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                  />
                  <select
                    className="select select-bordered"
                    aria-label="編集する移動手段"
                    value={editVehicleType}
                    onChange={(e) => setEditVehicleType(e.target.value)}
                  >
                    <option value="car">車</option>
                    <option value="bike">バイク</option>
                  </select>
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
              <li key={camp.campId} className="card bg-base-200 p-4">
                <div className="flex items-center justify-between">
                  <Link to={`/camps/${camp.campId}`} className="link link-primary">
                    {camp.name}（{VEHICLE_LABELS[camp.vehicleType]}）
                  </Link>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      aria-label={`${camp.name}を編集`}
                      onClick={() => startEdit(camp)}
                    >
                      編集
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      aria-label={`${camp.name}を削除`}
                      onClick={() => setDeleteTarget(camp)}
                    >
                      削除
                    </button>
                  </div>
                </div>
                {camp.date && <p className="text-sm opacity-70">{camp.date}</p>}
              </li>
            )
          )}
        </ul>
      )}
      <ConfirmDialog
        open={deleteTarget !== null}
        title="キャンプを削除しますか"
        message={
          deleteTarget
            ? `「${deleteTarget.name}」を削除します。参加者・積み込み状態も含め、元に戻せません。`
            : ""
        }
        confirmLabel="削除する"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
