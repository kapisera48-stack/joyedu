'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/auth-store';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000';

interface Participant {
  userId: string;
  name: string;
  role: 'STUDENT' | 'TEACHER';
  raisedHand: boolean;
}

interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  message: string;
  timestamp: string;
}

export function useClassroom(sessionId: string | null) {
  const socketRef = useRef<Socket | null>(null);
  const accessToken = useAuthStore((s) => s.accessToken);
  const [connected, setConnected] = useState(false);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId || !accessToken) return;

    const socket = io(WS_URL, {
      path: '/socket.io',
      auth: { token: accessToken },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      setError(null);
      socket.emit('classroom:join', { sessionId });
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('connect_error', (err) => {
      setError(err.message);
      setConnected(false);
    });

    socket.on('classroom:participants', (data: Participant[]) => {
      setParticipants(data);
    });

    socket.on('classroom:user-joined', (participant: Participant) => {
      setParticipants((prev) => {
        if (prev.some((p) => p.userId === participant.userId)) return prev;
        return [...prev, participant];
      });
    });

    socket.on('classroom:user-left', (userId: string) => {
      setParticipants((prev) => prev.filter((p) => p.userId !== userId));
    });

    socket.on('classroom:message', (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('classroom:hand-raised', ({ userId, raised }: { userId: string; raised: boolean }) => {
      setParticipants((prev) =>
        prev.map((p) => (p.userId === userId ? { ...p, raisedHand: raised } : p)),
      );
    });

    return () => {
      socket.emit('classroom:leave', { sessionId });
      socket.disconnect();
      socketRef.current = null;
    };
  }, [sessionId, accessToken]);

  const sendMessage = useCallback((message: string) => {
    socketRef.current?.emit('classroom:message', { sessionId, message });
  }, [sessionId]);

  const raiseHand = useCallback((raised: boolean) => {
    socketRef.current?.emit('classroom:raise-hand', { sessionId, raised });
  }, [sessionId]);

  const leave = useCallback(() => {
    socketRef.current?.emit('classroom:leave', { sessionId });
    socketRef.current?.disconnect();
  }, [sessionId]);

  return {
    connected,
    participants,
    messages,
    error,
    sendMessage,
    raiseHand,
    leave,
  };
}
