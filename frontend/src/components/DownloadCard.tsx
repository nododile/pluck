"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { ExtractError, buildDownloadUrl, extractMetadata } from "@/lib/api";
import { clipboardReadSupported, readClipboard } from "@/lib/clipboard";
import { buildFilename } from "@/lib/format-utils";
import { isHttpUrl, isTikTokUrl } from "@/lib/url-detection";
import type { ExtractResponse } from "@/types";

import { IconBolt, IconClipboard, IconLoader } from "./icons";
import { PreviewResult } from "./PreviewResult";

/**
 * The crown jewel: the input row + result card.
 *
 * There is no two-step flow. The instant a TikTok link appears in the
 * input (pasted, typed, shared, or auto-filled) we extract it and start
 * the file download. The Download button is only a fallback for the
 * cases where that isn't possible: an empty field, or a retry.
 *
 * State machine:
 *   idle     empty or unrecognized input
 *   working  extracting metadata, download starts the moment it lands
 *   done     file handed to the browser
 *   error    extraction failed; show a friendly message
 *
 * We debounce by 200ms so fast typing doesn't hammer the API, and use
 * AbortController to cancel in-flight requests when the URL changes.
 */

type Status = "idle" | "working" | "done" | "error";

interface State {
  status: Status;
  input: string;
  result: ExtractResponse | null;
  error: string | null;
  filename: string | null;
}

const initialState: State = {
  status: "idle",
  input: "",
  result: null,
  error: null,
  filename: null,
};

const DEBOUNCE_MS = 200;

function triggerBrowserDownload(result: ExtractResponse): string | null {
  const opt = result.options[0];
  if (!opt) return null;
  const filename = buildFilename(result.title, opt.ext);
  const href = buildDownloadUrl(opt, filename, result.platform);
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  return filename;
}

export function DownloadCard() {
  const [state, setState] = useState<State>(initialState);
  const [canReadClipboard, setCanReadClipboard] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The URL we most recently started work on, so the same link pasted
  // twice in a row doesn't download twice.
  const startedRef = useRef<string | null>(null);

  // Detect clipboard capability after mount (server-side render safe).
  useEffect(() => {
    setCanReadClipboard(clipboardReadSupported());
  }, []);

  // Cancel in-flight requests on unmount.
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  /** Extract, then immediately hand the file to the browser. */
  const startDownload = useCallback(async (url: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    startedRef.current = url;

    setState((s) => ({ ...s, status: "working", error: null, result: null, filename: null }));

    try {
      const result = await extractMetadata(url, controller.signal);
      if (controller.signal.aborted) return;
      const filename = triggerBrowserDownload(result);
      setState((s) => ({ ...s, status: "done", result, error: null, filename }));
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      startedRef.current = null;
      const message =
        err instanceof ExtractError
          ? err.userMessage
          : "Something went wrong. Try again.";
      setState((s) => ({ ...s, status: "error", error: message, result: null, filename: null }));
    }
  }, []);

  /** Put a value in the field and, if it's a TikTok link, download it. */
  const setInputAndDownload = useCallback(
    (value: string, immediate = false) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      const trimmed = value.trim();

      if (!trimmed) {
        abortRef.current?.abort();
        startedRef.current = null;
        setState({ ...initialState, input: value });
        return;
      }

      setState((s) => ({ ...s, input: value }));

      if (!isTikTokUrl(trimmed)) {
        abortRef.current?.abort();
        startedRef.current = null;
        setState((s) => ({ ...s, status: "idle", result: null, error: null, filename: null }));
        return;
      }

      if (trimmed === startedRef.current) return;

      if (immediate) {
        startDownload(trimmed);
        return;
      }
      debounceRef.current = setTimeout(() => startDownload(trimmed), DEBOUNCE_MS);
    },
    [startDownload],
  );

  // Handle PWA share_target. If the user shared a link to us, ?url=... is set.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const sharedUrl = params.get("url") || params.get("text");
    if (sharedUrl && isHttpUrl(sharedUrl)) {
      // Strip the param so reloads don't re-trigger.
      window.history.replaceState({}, "", window.location.pathname);
      setInputAndDownload(sharedUrl, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputAndDownload(e.target.value);
    },
    [setInputAndDownload],
  );

  const handlePaste = useCallback(async () => {
    const text = await readClipboard();
    if (text == null) {
      // Clipboard blocked or empty, so focus the field for a manual paste.
      inputRef.current?.focus();
      return;
    }
    setInputAndDownload(text, true);
  }, [setInputAndDownload]);

  /** Fallback path: empty field pastes, a finished result saves again. */
  const handleAction = useCallback(() => {
    const trimmed = state.input.trim();
    if (!trimmed) {
      handlePaste();
      return;
    }
    if (state.status === "working") return;
    if (state.status === "done" && state.result) {
      const filename = triggerBrowserDownload(state.result);
      if (filename) setState((s) => ({ ...s, filename }));
      return;
    }
    startedRef.current = null;
    setInputAndDownload(state.input, true);
  }, [state.input, state.status, state.result, handlePaste, setInputAndDownload]);

  const handleSubmit = useCallback(
    (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      handleAction();
    },
    [handleAction],
  );

  const handleClear = useCallback(() => {
    abortRef.current?.abort();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    startedRef.current = null;
    setState(initialState);
    inputRef.current?.focus();
  }, []);

  const trimmed = state.input.trim();
  const wrongSite = state.status === "idle" && isHttpUrl(trimmed) && !isTikTokUrl(trimmed);
  const showResult = state.status !== "idle" || wrongSite;

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit}>
        <div
          className="input-row flex items-center gap-1.5 p-1.5 rounded-lg"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            boxShadow: "0 0 0 4px var(--ring)",
            transition: "border-color 0.15s",
          }}
        >
          {canReadClipboard && (
            <button
              type="button"
              onClick={handlePaste}
              className="btn-ghost flex-shrink-0 text-[13px] px-3.5 py-2.5"
              aria-label="Paste from clipboard"
            >
              <IconClipboard width={16} height={16} />
              <span className="hidden xs:inline">Paste</span>
            </button>
          )}
          <input
            ref={inputRef}
            type="text"
            value={state.input}
            onChange={handleInputChange}
            placeholder={canReadClipboard ? "…or paste a TikTok link here" : "Paste a TikTok link"}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            className="flex-1 min-w-0 bg-transparent border-0 px-1 py-2 text-[15px] outline-none"
            style={{ color: "var(--ink-primary)" }}
            aria-label="TikTok video URL"
          />
          {state.input && (
            <button
              type="button"
              onClick={handleClear}
              className="text-xs px-2 py-1 rounded transition-opacity hover:opacity-100 opacity-60"
              style={{ color: "var(--ink-tertiary)" }}
              aria-label="Clear"
            >
              Clear
            </button>
          )}
          <button
            type="submit"
            className="btn-primary flex-shrink-0"
            disabled={state.status === "working"}
          >
            {state.status === "working" ? (
              <>
                <IconLoader width={16} height={16} />
                <span>Downloading…</span>
              </>
            ) : state.status === "done" ? (
              "Save again"
            ) : (
              "Download"
            )}
          </button>
        </div>
      </form>

      <p
        className="text-center text-xs mt-3 mb-12 flex items-center justify-center gap-1.5"
        style={{ color: "var(--ink-tertiary)" }}
      >
        <IconBolt width={13} height={13} />
        <span>paste a TikTok link and the download starts on its own</span>
      </p>

      {showResult && (
        <PreviewResult
          status={wrongSite ? "wrong-site" : state.status}
          result={state.result}
          error={state.error}
          filename={state.filename}
        />
      )}
    </div>
  );
}
