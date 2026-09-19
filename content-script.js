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
                           e.target.contentEditable === "true" &&
                           e.target.id !== "prompt-textarea");

    const isChatGPTInput = (e.target.tagName === "DIV" &&
                            e.target.id === "prompt-textarea" &&
                            e.target.classList.contains("ProseMirror") &&
                            e.target.contentEditable === "true");

    const isNotebookLMInput = (e.target.contentEditable === "true" ||
                               e.target.tagName === "TEXTAREA");

    if (!isGeminiInput && !isClaudeInput && !isChatGPTInput && !isNotebookLMInput) return;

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

    else if (isChatGPTInput) {
        if (isCtrlEnter) {
            e.preventDefault();
            e.stopImmediatePropagation();

            const sendButton =
                document.querySelector('button[data-testid="send-button"]') ||
                document.querySelector('#composer-submit-button') ||
                document.querySelector('button[aria-label="Send prompt"]') ||
                document.querySelector('button[aria-label="送信"]');

            if (sendButton &&
                !sendButton.disabled &&
                sendButton.getAttribute("aria-disabled") !== "true") {
                sendButton.click();
            }
        } else if (isOnlyEnter) {
            e.preventDefault();
            e.stopImmediatePropagation();

            const selection = window.getSelection();
            if (!selection || !selection.rangeCount) return;

            const range = selection.getRangeAt(0);
            const br = document.createElement('br');

            range.deleteContents();
            range.insertNode(br);

            range.setStartAfter(br);
            range.collapse(true);

            selection.removeAllRanges();
            selection.addRange(range);

            e.target.dispatchEvent(new InputEvent('input', {
                bubbles: true,
                inputType: 'insertLineBreak',
                data: null
            }));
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

// ChatGPTはwindowのcapture段階で先に処理する
window.addEventListener('keydown', function(e) {
    if (e.key !== 'Enter' || e.isComposing) return;

    const target = e.target;
    const isChatGPTInput =
        target?.tagName === "DIV" &&
        target?.id === "prompt-textarea" &&
        target?.classList.contains("ProseMirror") &&
        target?.contentEditable === "true";

    if (!isChatGPTInput) return;

    handleGlobalKeydown(e);
}, true);

// その他のサイトは従来どおりdocumentのcaptureで処理
document.addEventListener('keydown', handleGlobalKeydown, {capture: true});
