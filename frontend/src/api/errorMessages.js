// issue #576: 表示文言はフロントエンドが持ち、バックエンドの英語messageは画面へ出さない。
const MESSAGES = {
  VALIDATION: "入力内容を確認してください。",
  UNAUTHORIZED: "ログインが必要です。",
  FORBIDDEN: "この操作を行う権限がありません。",
  NOT_FOUND: "対象が見つかりません。削除された可能性があります。",
  INVITE_NOT_FOUND: "この招待リンクは無効です。新しいリンクを送ってもらってください。",
  NETWORK: "通信できませんでした。電波の状況を確認して再度お試しください。",
};

export function toUserMessage(error) {
  return MESSAGES[error?.code] || "エラーが発生しました。時間をおいて再度お試しください。";
}
