/**
 * @license
 * Copyright (C) 2026 by KAWABATA, Kazumichi
 * Released under the Zero-Clause BSD License (0BSD).
 * https://opensource.org/licenses/0BSD
 */
'use strict';

function handleGlobalKeydown(e) {
    if (e.key !== 'Enter' || e.isComposing) return;

    const isGeminiInput = (e.target.tagName === "DIV" &&
                           e.target.classList.contains("ql-editor") &&
                           e.target.contentEditable === "true");

    const isClaudeInput = (e.target.tagName === "DIV" &&
                           e.target.classList.contains("ProseMirror") &&
                           e.target.contentEditable === "true");

    const isNotebookLMInput = (e.target.contentEditable === "true" ||
                               e.target.tagName === "TEXTAREA");

    if (!isGeminiInput && !isClaudeInput && !isNotebookLMInput) return;

    const isCtrlEnter = (e.ctrlKey || e.metaKey);
    const isOnlyEnter = !isCtrlEnter && !e.shiftKey;

    if (isGeminiInput) {
        if (isCtrlEnter) {
            e.preventDefault();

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
            e.stopImmediatePropagation();
        }
    }

    else if (isClaudeInput) {
        if (isCtrlEnter) {
            e.preventDefault();
            e.stopImmediatePropagation();

            const sendButton = document.querySelector('button[data-testid="chat-input-send"]');
            if (sendButton && !sendButton.disabled) {
                const clickEvent = new MouseEvent('click', {
                    bubbles: true,
                    cancelable: true,
                    view: window
                });
                sendButton.dispatchEvent(clickEvent);
            }
        } else if (isOnlyEnter) {
            e.stopImmediatePropagation();
        }
    }

    else if (isNotebookLMInput) {
        if (isCtrlEnter) {
            e.preventDefault();
            e.stopImmediatePropagation();

            let sendButton = e.target.closest('form')?.querySelector('button[type="submit"]') ||
                             document.querySelector('button.submit-button') ||
                             document.querySelector('button[aria-label="送信"]');

            if (sendButton) {
                sendButton.removeAttribute('disabled');
                sendButton.disabled = false;

                const clickEvent = new MouseEvent('click', {
                    bubbles: true,
                    cancelable: true,
                    view: window
                });
                sendButton.dispatchEvent(clickEvent);
            } else {
                const form = e.target.closest('form');
                if (form) form.requestSubmit();
            }
        } else if (isOnlyEnter) {
            e.stopImmediatePropagation();
        }
    }
}

// documentのcapture段階で処理する
document.addEventListener('keydown', handleGlobalKeydown, {capture: true});
