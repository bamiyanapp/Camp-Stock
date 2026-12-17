import { useEffect, useRef } from "react";

// 取り消せない操作（削除・招待リンク再発行）の実行前確認（issue #566）。
// ShareButtonと同じdaisyUIのmodal表示に合わせ、window.confirmは使わない
// （スマホで見た目・文言をアプリ側で揃えるため）。
// openがfalseのときは何も描画しない。キャンセル側へ初期フォーカスを置き、
// 誤タップの勢いで確定ボタンを押してしまわないようにする。
export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "実行する",
  onConfirm,
  onCancel,
}) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (open) {
      cancelRef.current?.focus();
    }
  }, [open]);

  if (!open) {
    return null;
  }

  return (
    <div className="modal modal-open">
      <div
        className="modal-box"
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
      >
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="py-4 text-sm">{message}</p>
        <div className="modal-action">
          <button
            type="button"
            className="btn btn-sm"
            ref={cancelRef}
            onClick={onCancel}
          >
            キャンセル
          </button>
          <button
            type="button"
            className="btn btn-sm btn-error"
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
      <button
        type="button"
        className="modal-backdrop"
        aria-label="ダイアログを閉じる"
        onClick={onCancel}
      />
    </div>
  );
}
