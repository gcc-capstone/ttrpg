import { useRef, useState, useEffect, useCallback } from "react";
import type { Scenario } from "../session/GlobalStore";

export type AIStatus = "idle" | "loading" | "ready" | "generating" | "error";

export function useAIGM() {
    const workerPointer = useRef<Worker | null>(null);

    const [status, setStatus] = useState<AIStatus>("idle");
    const [progress, setProgress] = useState<number>(0);
    const [text, setText] = useState<string>("");
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const worker = new Worker(new URL("../ai/worker.ts", import.meta.url), { type: "module" });

        worker.onmessage = (event: MessageEvent) => {
            const eventData = event.data;

            switch(eventData.type) {
                case("progress"):
                    setProgress(eventData.progress);
                    break;
                
                case("ready"):
                    setProgress(100);
                    setStatus("ready");
                    break;

                case("token"):
                    setText(eventData.text);
                    break;

                case("done"):
                    setText(eventData.text);
                    setStatus("ready");
                    break;

                case ("error"):
                    setError(eventData.error);
                    setStatus("error");
                    break;
            }
        };

        workerPointer.current = worker;
        return () => worker.terminate();
    }, []);

    const loadAI = useCallback(async () => {
        if (!workerPointer.current || status === "loading" || status === "ready") { return; }

        setError(null);
        setStatus("loading");
        setProgress(0);

        if (navigator.storage?.persist) { await navigator.storage.persist(); }

        workerPointer.current.postMessage({ type: "load" });
    }, [status]);

    const generateAIContent = useCallback((prompt: string | null, scenario: Scenario) => {
        if (!workerPointer.current || status !== "ready") { return; }

        setText("");
        setStatus("generating");
        workerPointer.current.postMessage({ type: "generate", prompt, scenario });
    }, [status]);

    return { status, progress, text, error, loadAI, generateAIContent };
}