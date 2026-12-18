// 参加者バッジ一覧。所有者には参加者を外すボタン、参加者本人には
// 退出ボタンを出す（issue #575）。確認ダイアログは呼び出し側が持つ。
export default function CampMembers({ members, isOwner, isMember, onRemoveMember, onLeave }) {
  if (members.length === 0) {
    return null;
  }
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
      <span className="opacity-70">参加者:</span>
      {members.map((member) => (
        <span key={member.userId} className="badge badge-outline">
          {member.name || member.email || "unknown"}
          {member.role === "owner" && "（作成者）"}
          {isOwner && member.role === "member" && (
            <button
              type="button"
              className="btn btn-xs btn-ghost"
              aria-label={`${member.name || member.email || member.userId}を外す`}
              onClick={() => onRemoveMember(member)}
            >
              外す
            </button>
          )}
        </span>
      ))}
      {isMember && (
        <button type="button" className="btn btn-xs btn-outline" onClick={onLeave}>
          このキャンプから退出
        </button>
      )}
    </div>
  );
}
