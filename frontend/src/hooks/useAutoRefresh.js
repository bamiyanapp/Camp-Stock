import { useEffect, useRef } from "react";

// 他の参加者の操作を画面へ反映するための自動再取得（issue #579）。
// リアルタイム通信は導入せず、画面復帰時と表示中の一定間隔で再取得する。
// データの取得と反映は呼び出し側に残し、ここでは
// visibilitychangeの登録・解除とタイマーの開始・停止だけを担当する。
export function useAutoRefresh(callback, { intervalMs = 30000 } = {}) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    let timerId = null;

    function startTimer() {
      if (timerId !== null) {
        return;
      }
      timerId = setInterval(() => callbackRef.current(), intervalMs);
    }

    function stopTimer() {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        callbackRef.current();
        startTimer();
      } else {
        stopTimer();
      }
    }

    if (document.visibilityState === "visible") {
      startTimer();
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      stopTimer();
    };
  }, [intervalMs]);
}
