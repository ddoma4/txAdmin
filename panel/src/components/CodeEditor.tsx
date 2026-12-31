import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { basicSetup, EditorView } from "codemirror";
import { keymap } from "@codemirror/view";
import { indentWithTab } from "@codemirror/commands";
import { yaml } from "@codemirror/lang-yaml";
import { StreamLanguage } from "@codemirror/language";
import { shell } from "@codemirror/legacy-modes/mode/shell";
import { oneDark } from "@codemirror/theme-one-dark";
import { cn } from "@/lib/utils";

export type CodeEditorRef = {
    getValue: () => string;
    selectLine: (lineNumber: number) => void;
}

type CodeEditorProps = {
    ref?: Ref<CodeEditorRef>;
    initialValue: string;
    language: 'cfg' | 'yaml';
    label: string;
    className?: string;
}

//The cfg format has the same comments (#) and strings as a shell script. This also makes ctrl+/ work.
const languages = {
    yaml: yaml(),
    cfg: StreamLanguage.define(shell),
}

export default function CodeEditor({ ref, initialValue, language, label, className }: CodeEditorProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const viewRef = useRef<EditorView>(null);

    useEffect(() => {
        const view = new EditorView({
            doc: initialValue,
            parent: containerRef.current!,
            extensions: [
                basicSetup,
                keymap.of([indentWithTab]),
                languages[language],
                EditorView.lineWrapping,
                EditorView.contentAttributes.of({ 'aria-label': label }),
                EditorView.theme({
                    '&': { height: '100%', fontSize: '13px', backgroundColor: 'var(--surface)' },
                    '.cm-scroller': { fontFamily: 'var(--font-mono)' },
                    '.cm-gutters': { backgroundColor: 'var(--surface-secondary)' },
                }),
                oneDark,
            ],
        });
        viewRef.current = view;
        return () => view.destroy();
    }, [initialValue, language]);

    useImperativeHandle(ref, () => ({
        getValue: () => viewRef.current?.state.doc.toString() ?? initialValue,
        selectLine: (lineNumber) => {
            const view = viewRef.current;
            if (!view || lineNumber > view.state.doc.lines) return;
            const line = view.state.doc.line(lineNumber);
            view.dispatch({ selection: { anchor: line.from, head: line.to }, scrollIntoView: true });
            view.focus();
        },
    }), [initialValue]);

    return <div ref={containerRef} className={cn("min-h-0 overflow-hidden rounded-lg border", className)} />;
}
