"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getStoredToken } from "@/lib/api";
import { queryKeys } from "@/lib/query-client";

export interface PipelineWebSocketOptions {
  enabled?: boolean;
  onStageChange?: (data: any) => void;
}

export function usePipelineWebSocket(options: PipelineWebSocketOptions = {}) {
  const { enabled = true, onStageChange } = options;
  const queryClient = useQueryClient();
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  const connect = useCallback(() => {
    if (typeof window === "undefined" || !enabled) return;

    const token = getStoredToken();
    if (!token) return;

    // Derive WS host
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
    let wsBase: string;
    try {
      const parsed = new URL(apiUrl, window.location.href);
      const protocol = parsed.protocol === "https:" ? "wss:" : "ws:";
      wsBase = `${protocol}//${parsed.host}`;
    } catch {
      wsBase = "ws://localhost:8000";
    }

    const wsUrl = `${wsBase}/ws/pipeline?token=${encodeURIComponent(token)}`;

    try {
      const ws = new WebSocket(wsUrl);
      socketRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        reconnectAttemptsRef.current = 0;
        // Invalidate on fresh connect or reconnect to catch up on any missed updates
        queryClient.invalidateQueries({ queryKey: queryKeys.pipeline.all });
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === "stage_change") {
            // Instantly invalidate pipeline and leads queries for reactive UI update
            queryClient.invalidateQueries({ queryKey: queryKeys.pipeline.all });
            queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
            if (onStageChange) {
              onStageChange(data);
            }
          }
        } catch {
          // Non-JSON ping/pong or keepalive frame
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        socketRef.current = null;
        if (!enabled) return;

        // Exponential backoff reconnect: 1s, 2s, 4s, 8s, max 30s
        const delay = Math.min(1000 * 2 ** reconnectAttemptsRef.current, 30000);
        reconnectAttemptsRef.current += 1;
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, delay);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch (err) {
      console.warn("WebSocket connection error:", err);
    }
  }, [enabled, queryClient, onStageChange]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [connect]);

  return { isConnected };
}
