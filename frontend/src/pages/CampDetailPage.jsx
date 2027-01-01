import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { toUserMessage } from "../api/errorMessages.js";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { useAuth } from "../auth/useAuth.js";
import ShareButton from "../components/ShareButton.jsx";
import BackLink from "../components/BackLink.jsx";
import { useAutoRefresh } from "../hooks/useAutoRefresh.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import CampMembers from "../components/CampMembers.jsx";
import { groupByCategory } from "./groupByCategory.js";

const VEHICLE_LABELS = { car: "車", bike: "バイク" };
const PACKED_FILTER_LABELS = { unpacked: "未済", packed: "積み込み済み" };

export default function CampDetailPage() {
  const { campId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [camp, setCamp] = useState(null);
  const [items, setItems] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // 積み込み作業中はまだ積んでいないものだけを見たいことが多いため、
  // 一覧はデフォルトで未済のみを表示し、タブで積み込み済みと切り替える。
  const [packedFilter, setPackedFilter] = useState("unpacked");
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  // 参加者を外す／退出する確認（issue #575）。対象メンバーを保持する。
  const [confirmRemoveMember, setConfirmRemoveMember] = useState(null);
  const [confirmLeave, setConfirmLeave] = useState(false);

  // 楽観的更新のリクエスト実行中は、自動再取得の結果を捨てる。
  // 更新完了前の応答（古い値）でチェックが一瞬戻るのを防ぐ（issue #579）。
  const pendingUpdatesRef = useRef(0);

  const reload = useCallback(() => {
    setError(null);
    setLoading(true);
    Promise.all([api.getCamp(campId), api.listCampItems(campId), api.listCampMembers(campId)])
      .then(([campResult, itemsResult, membersResult]) => {
        setCamp(campResult);
        setItems(itemsResult);
        setMembers(membersResult);
      })
      .catch((err) => setError(toUserMessage(err)))
      .finally(() => setLoading(false));
  }, [campId]);

  useEffect(reload, [reload]);

  // 他の参加者の操作を反映する自動再取得（issue #579）。ローディング表示は
  // 出さず、失敗してもエラー表示はしない（次回の再取得に任せる）。
  const refreshSilently = useCallback(() => {
    Promise.all([api.getCamp(campId), api.listCampItems(campId), api.listCampMembers(campId)])
      .then(([campResult, itemsResult, membersResult]) => {
        if (pendingUpdatesRef.current > 0) {
          return;
        }
        setCamp(campResult);
        setItems(itemsResult);
        setMembers(membersResult);
      })
      .catch(() => {});
  }, [campId]);

  useAutoRefresh(refreshSilently);

  // チェック操作のたびに一覧全体を再取得すると、その都度「読み込み中...」を
  // 挟んで画面全体がちらつくため、対象アイテムのみを楽観的に更新する。
  // APIリクエストが失敗した場合のみ、その項目を元の状態に戻す。
  async function handleTogglePacked(itemId, packed) {
    setError(null);
    setItems((prevItems) =>
      prevItems.map((item) => (item.itemId === itemId ? { ...item, packed } : item))
    );
    pendingUpdatesRef.current += 1;
    try {
      await api.setCampItemPacked(campId, itemId, packed);
    } catch (err) {
      setError(toUserMessage(err));
      setItems((prevItems) =>
        prevItems.map((item) => (item.itemId === itemId ? { ...item, packed: !packed } : item))
      );
    } finally {
      pendingUpdatesRef.current -= 1;
    }
  }

  async function handleRemoveMember() {
    const target = confirmRemoveMember;
    setConfirmRemoveMember(null);
    setError(null);
    pendingUpdatesRef.current += 1;
    try {
      await api.removeCampMember(campId, target.userId);
      setMembers((prev) => prev.filter((m) => m.userId !== target.userId));
      // サーバーは外した参加者が担当の持ち物を未割り当てへ戻すため、画面も合わせる。
      setItems((prev) =>
        prev.map((item) =>
          item.assignedUserId === target.userId ? { ...item, assignedUserId: null } : item
        )
      );
    } catch (err) {
      setError(toUserMessage(err));
    } finally {
      pendingUpdatesRef.current -= 1;
    }
  }

  async function handleLeave() {
    setConfirmLeave(false);
    setError(null);
    try {
      await api.removeCampMember(campId, user.sub);
      navigate("/");
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  async function handleRegenerateInvite() {
    setError(null);
    setConfirmRegenerate(false);
    try {
      const updated = await api.regenerateCampInviteToken(campId);
      setCamp(updated);
    } catch (err) {
      setError(toUserMessage(err));
    }
  }

  if (loading) {
    return <p role="status">読み込み中...</p>;
  }
  if (!camp) {
    return <ErrorMessage error={error} className="text-error" />;
  }

  // 「今回使う」持ち物のみをメイン一覧に表示する。今回使うかどうかの選択
  // 自体は、別画面（CampItemSelectionPage）で行う。
  const usedItems = items.filter((item) => item.used);
  const packedCount = usedItems.filter((item) => item.packed).length;
  const visibleItems = usedItems.filter((item) =>
    packedFilter === "packed" ? item.packed : !item.packed
  );
  const isOwner = Boolean(user) && camp.ownerUserId === user.sub;
  const isMember = Boolean(user) && members.some((m) => m.role === "member" && m.userId === user.sub);
  const inviteUrl = camp.inviteToken ? `${window.location.origin}/join/${camp.inviteToken}` : "";

  function assigneeLabel(item) {
    if (!item.assignedUserId) {
      return null;
    }
    const member = members.find((m) => m.userId === item.assignedUserId);
    return member ? member.name || member.email || member.userId : item.assignedUserId;
  }

  return (
    <div>
      <ErrorMessage error={error} />
      <BackLink to="/">← キャンプ一覧へ戻る</BackLink>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-xl font-bold">
          {camp.name}（{VEHICLE_LABELS[camp.vehicleType]}）
        </h2>
        <Link to={`/camps/${campId}/select-items`} className="btn btn-sm btn-primary">
          持ち物を選ぶ
        </Link>
      </div>
      <p className="mb-4 text-sm opacity-70">
        使用予定 {usedItems.length}件中 {packedCount}件 積み込み済み
      </p>

      <CampMembers
        members={members}
        isOwner={isOwner}
        isMember={isMember}
        onRemoveMember={setConfirmRemoveMember}
        onLeave={() => setConfirmLeave(true)}
      />

      {isOwner && (
        <details className="collapse collapse-arrow mb-6 bg-base-200">
          <summary className="collapse-title text-sm font-semibold">招待リンク</summary>
          <div className="collapse-content">
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                className="input input-bordered input-sm flex-1"
                value={inviteUrl}
                aria-label="招待リンク"
                onFocus={(e) => e.target.select()}
              />
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => setConfirmRegenerate(true)}
              >
                再発行
              </button>
            </div>
            <div className="mt-2">
              <ShareButton
                label="QRコードで共有"
                className="btn btn-sm btn-outline"
                getUrl={() => inviteUrl}
              />
            </div>
            <p className="mt-1 text-xs opacity-60">
              このリンクを開いたユーザーは誰でもこのキャンプに参加できます。再発行すると古いリンクは無効になります。
            </p>
          </div>
        </details>
      )}

      {usedItems.length === 0 ? (
        <p className="text-sm opacity-70">
          今回使う持ち物がまだ選択されていません。「持ち物を選ぶ」から選択してください。
        </p>
      ) : (
        <>
          <div role="tablist" className="tabs tabs-boxed tabs-sm mb-4 w-fit">
            {Object.entries(PACKED_FILTER_LABELS).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={packedFilter === value}
                className={`tab ${packedFilter === value ? "tab-active" : ""}`}
                onClick={() => setPackedFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>

          {visibleItems.length === 0 ? (
            <p className="text-sm opacity-70">
              {packedFilter === "packed"
                ? "積み込み済みの持ち物はありません。"
                : "未積み込みの持ち物はありません。"}
            </p>
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between gap-3 px-2 text-xs font-semibold opacity-70">
                <span>品名</span>
                <span>積んだ</span>
              </div>

              {groupByCategory(visibleItems).map(([category, categoryItems]) => (
                <section key={category} className="mb-6">
                  <h3 className="mb-2 font-semibold">{category}</h3>
                  <ul className="flex flex-col gap-1">
                    {categoryItems.map((item) => (
                      <li
                        key={item.itemId}
                        className="flex items-center justify-between gap-3 rounded bg-base-200 p-2"
                      >
                        <span className="flex items-center gap-2">
                          {item.emoji && <span className="mr-1">{item.emoji}</span>}
                          {item.name}
                          {assigneeLabel(item) && (
                            <span className="badge badge-ghost badge-sm">{assigneeLabel(item)}</span>
                          )}
                        </span>
                        <input
                          type="checkbox"
                          className="checkbox"
                          checked={item.packed}
                          aria-label={`${item.name}を積んだ`}
                          onChange={(e) => handleTogglePacked(item.itemId, e.target.checked)}
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </>
          )}
        </>
      )}
      <ConfirmDialog
        open={Boolean(confirmRemoveMember)}
        title="参加者を外しますか"
        message={`${
          confirmRemoveMember?.name || confirmRemoveMember?.email || "この参加者"
        }をこのキャンプから外します。再参加を防ぐには招待リンクを再発行してください。`}
        confirmLabel="外す"
        onConfirm={handleRemoveMember}
        onCancel={() => setConfirmRemoveMember(null)}
      />
      <ConfirmDialog
        open={confirmLeave}
        title="このキャンプから退出しますか"
        message="退出すると、このキャンプは一覧に表示されなくなります。再び参加するには招待リンクが必要です。"
        confirmLabel="退出する"
        onConfirm={handleLeave}
        onCancel={() => setConfirmLeave(false)}
      />
      <ConfirmDialog
        open={confirmRegenerate}
        title="招待リンクを再発行しますか"
        message="再発行すると、現在の招待リンクはすぐに使えなくなります。共有済みの相手には新しいリンクを送り直してください。"
        confirmLabel="再発行する"
        onConfirm={handleRegenerateInvite}
        onCancel={() => setConfirmRegenerate(false)}
      />
    </div>
  );
}
