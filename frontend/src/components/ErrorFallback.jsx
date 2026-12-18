// ErrorBoundary（dev-standardsからのsymlink）のフォールバック表示。
// 共有版の既定表示はBootstrap 5.3のクラス前提で、Tailwind CSS + daisyUIの
// 本アプリでは中央配置等が効かず左上に寄ってしまう（issue #582）。
// 共有版のrenderFallbackへこの表示を渡し、例外の捕捉・報告のロジックは
// 共有版のまま使う。クラスはdaisyUI・Tailwindのものだけを使う。
export default function ErrorFallback({ reload }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <p className="mb-3 font-bold">エラーが発生しました</p>
      <p className="mb-4 opacity-70">
        画面を再読み込みしてください。繰り返し発生する場合はご報告ください。
      </p>
      <button type="button" className="btn btn-primary" onClick={reload}>
        再読み込み
      </button>
    </div>
  );
}
