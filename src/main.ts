import { MarkdownView, Notice, Plugin } from "obsidian";
import { EditorView } from "@codemirror/view";

const PASTE_BLOCKED_MESSAGE = "这里不接受复制来的句子。请用你自己的语言重新写一遍。";
const NOTICE_COOLDOWN_MS = 250;

export default class NoPastePlugin extends Plugin {
	private lastNoticeAt = 0;

	onload() {
		this.registerDomEvent(
			activeDocument,
			"paste",
			(event) => this.blockPasteInMarkdownEditor(event),
			{ capture: true }
		);

		this.registerEvent(
			this.app.workspace.on("editor-paste", (event) => {
				if (event.defaultPrevented) return;
				event.preventDefault();
				event.stopPropagation();
				event.stopImmediatePropagation?.();
				this.showPasteBlockedNotice();
			})
		);

		this.registerEditorExtension(
			EditorView.domEventHandlers({
				paste: (event) => {
					this.blockPaste(event);
					return true;
				},
			})
		);
	}

	private blockPasteInMarkdownEditor(event: ClipboardEvent) {
		const activeView = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (!activeView?.file) return;

		const target = event.target;
		if (!(target instanceof HTMLElement)) return;
		if (!this.isMarkdownEditorTarget(target)) return;

		this.blockPaste(event);
	}

	private isMarkdownEditorTarget(target: HTMLElement) {
		return Boolean(
			target.closest(".markdown-source-view") ||
				target.closest(".cm-editor") ||
				target.closest(".cm-content")
		);
	}

	private blockPaste(event: ClipboardEvent) {
		event.preventDefault();
		event.stopPropagation();
		event.stopImmediatePropagation?.();
		this.showPasteBlockedNotice();
	}

	private showPasteBlockedNotice() {
		const now = Date.now();
		if (now - this.lastNoticeAt > NOTICE_COOLDOWN_MS) {
			this.lastNoticeAt = now;
			new Notice(PASTE_BLOCKED_MESSAGE);
		}
	}
}
