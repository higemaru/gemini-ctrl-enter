/**
 * @license
 * Copyright (C) 2026 by KAWABATA, Kazumichi
 * Released under the Zero-Clause BSD License (0BSD).
 * https://opensource.org/licenses/0BSD
 */
 'use strict';

function handleGlobalKeydown(e) {
    // Enterキー以外、または日本語入力中（isComposing）は何もしない
    if (e.key !== 'Enter' || e.isComposing) return;

    // Gemini / Claude のチャットの入力欄かどうか判定。それ以外は何もしない
    // 入力欄が動的生成で、document.querySelector() だと見つからないことがあるので、
    // イベント発生時にチェックするように変更
    // Gemini: ql-editor / Claude: ProseMirror
    const isTargetInput = (e.target.tagName === "DIV" &&
                           (e.target.classList.contains("ql-editor") ||
                            e.target.classList.contains("ProseMirror")) &&
                           e.target.contentEditable === "true");
    if (!isTargetInput) return;

    // キー判定
    const isCtrlEnter = (e.ctrlKey || e.metaKey);
    const isOnlyEnter = !isCtrlEnter && !e.shiftKey;

    if (isCtrlEnter) {
        // Ctrl/Cmd + Enter の場合は、元々の Enter (送信) の挙動にする
        e.preventDefault(); // イベント発生しても、ブラウザの挙動をキャンセル

        const newEvent = new KeyboardEvent("keydown", {
            key: "Enter",
            code: "Enter",
            bubbles: true,
            cancelable: true,
            shiftKey: false,
            ctrlKey: false,
            metaKey: false
        });
        e.target.dispatchEvent(newEvent);
    } else if (isOnlyEnter) {
        // Enter だけの場合は改行する
        e.stopImmediatePropagation(); // イベントの伝播を即時停止→テキストエリア本来の挙動になる
    }
}

document.addEventListener('keydown', handleGlobalKeydown, {capture: true});
