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

    // 対象サイトの入力欄かどうか判定。それ以外は何もしない
    // 入力欄が動的生成で、document.querySelector() だと見つからないことがあるので、
    // イベント発生時にチェックするように変更

    // Gemini: ql-editor (合成イベントで送信が効く)
    const isGeminiInput = (e.target.tagName === "DIV" &&
                           e.target.classList.contains("ql-editor") &&
                           e.target.contentEditable === "true");

    // Claude: ProseMirror (合成イベントが効かなくなったため、送信ボタンを直接クリックする)
    const isClaudeInput = (e.target.tagName === "DIV" &&
                           e.target.classList.contains("ProseMirror") &&
                           e.target.contentEditable === "true");

    // Notebook: contenteditable な div または textarea 全般
    const isNotebookLMInput = (e.target.contentEditable === "true" ||
                               e.target.tagName === "TEXTAREA");

    if (!isGeminiInput && !isClaudeInput && !isNotebookLMInput) return;

    // キー判定
    const isCtrlEnter = (e.ctrlKey || e.metaKey);
    const isOnlyEnter = !isCtrlEnter && !e.shiftKey;

    // ==========================================
    // 1. Gemini の場合の処理
    // ==========================================
    if (isGeminiInput) {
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

    // ==========================================
    // 2. Claude の場合の処理
    // ==========================================
    else if (isClaudeInput) {
        if (isCtrlEnter) {
            e.preventDefault();
            e.stopImmediatePropagation(); // 合成イベントは効かないため、送信ボタンを直接クリックする

            const sendButton = document.querySelector('button[data-testid="chat-input-send"]');
            if (sendButton && !sendButton.disabled) {
                const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true, view: window });
                sendButton.dispatchEvent(clickEvent);
            }
        } else if (isOnlyEnter) {
            // Enter だけの場合は改行する
            e.stopImmediatePropagation();
        }
    }

    // ==========================================
    // 3. NotebookLM の場合の処理
    // ==========================================
    else if (isNotebookLMInput) {
        if (isCtrlEnter) {
            e.preventDefault();
            e.stopImmediatePropagation(); // NotebookLMは完全に止めてボタンクリックに回す

            // ボタンを特定して強制クリック
            let sendButton = e.target.closest('form')?.querySelector('button[type="submit"]') ||
                             document.querySelector('button.submit-button') ||
                             document.querySelector('button[aria-label="送信"]');

            if (sendButton) {
                sendButton.removeAttribute('disabled');
                sendButton.disabled = false;

                const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true, view: window });
                sendButton.dispatchEvent(clickEvent);
            } else {
                const form = e.target.closest('form');
                if (form) form.requestSubmit();
            }
        } else if (isOnlyEnter) {
            // 送信を止めて改行にする
            e.stopImmediatePropagation();
        }
    }
}

document.addEventListener('keydown', handleGlobalKeydown, {capture: true});