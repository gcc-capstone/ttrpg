import { env, pipeline, TextStreamer } from "@huggingface/transformers";
import { useGlobalStore } from "../session/GlobalStore"
import type { TextGenerationPipeline, ProgressInfo } from "@huggingface/transformers";

env.useBrowserCache = true;

const MODEL: string = "HuggingFaceTB/SmolLM2-360M-Instruct";
let generator: TextGenerationPipeline | null = null;

async function loadAI() {
    try {
        generator = await pipeline("text-generation", MODEL, {
            dtype: "q4",
            device: ("gpu" in navigator) ? "webgpu" : "wasm",
            progress_callback: (info: ProgressInfo) => {
                if (info.status === "progress" && info.progress) { 
                    self.postMessage({ type: "progress", progress: Math.round(info.progress), file: info.file });
                }
            }
        });

        env.allowRemoteModels = false;
        self.postMessage({ type: "ready" });
    }

    catch (e: unknown) {
        if (!(e instanceof Error)) { self.postMessage({ type: "error", error: "Error: Unknown Error"}); return; }
        self.postMessage({ type: "error", error: e.message || "Error: Failed to Load the AI Model"});
    }
}

async function generateAIContent(prompt: string | null) {
    if (!generator) { self.postMessage({ type: "error", error: "Error: AI Model Not Loaded"}); return; }

    const { scenario } = useGlobalStore();

    try {
        const messages = [
            { role: "system", content: "You are an imaginative, vivid game master for a table-top role playing game. Keep responses concise (2-3 sentences) and end with an intriguing hook to get players thinking." },
            { role: "system", content: `The threat is ${ scenario.threat }, the goal is ${ scenario.goal }, the difficulty is ${ scenario.difficulty }, the maturity is ${ scenario.maturity }, and the tone is ${ scenario.tone }.` },
            { role: "user", content: prompt || "Begin a fantastical space opera" }
        ]

        let streamedText = "";
        const streamer = new TextStreamer(generator.tokenizer, {
            skip_prompt: true,
            skip_special_tokens: true,
            callback_function: (token: string) => { streamedText += token; self.postMessage({ type: "token", text: streamedText }); }
        })

        await generator(messages, { max_new_tokens: 180, temperature: 0.8, do_sample: true, repetition_penalty: 1.2, streamer });
        self.postMessage({ type: "done", text: streamedText });
    }

    catch (e: unknown) {
        if (!(e instanceof Error)) { self.postMessage({ type: "error", error: "Error: Unknown Error"}); return; }
        self.postMessage({ type: "error", error: e.message || "Error: Failed to Generate Content"});
    }
}

async function AIHandling(event: MessageEvent) {
    const { type, prompt } = event.data;

    if (type === "load") { loadAI(); }
    if (type === "generate") { generateAIContent(prompt); }
}

self.addEventListener("message", AIHandling)