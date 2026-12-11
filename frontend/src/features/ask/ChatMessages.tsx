import { useEffect, useRef } from 'react';
import styles from './ChatMessages.module.css';

/** One bubble in the chat. */
export interface ChatMessage {
  id: number;
  from: 'user' | 'factory';
  text: string;
}

interface ChatMessagesProps {
  messages: ChatMessage[];
  /** True while the factory is "thinking" about the last question. */
  isWaiting: boolean;
}

/** The conversation so far. Scrolls down by itself when a new message arrives. */
export function ChatMessages({ messages, isWaiting }: ChatMessagesProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, isWaiting]);

  return (
    <div className={styles.messages} role="log" aria-label="Conversation">
      {messages.length === 0 && (
        <p className={styles.hint}>Ask about an order, a station or a purchase. The examples below are a good start.</p>
      )}
      {messages.map((message) => (
        <p key={message.id} className={`${styles.bubble} ${styles[message.from]}`}>
          {message.text}
        </p>
      ))}
      {isWaiting && <p className={`${styles.bubble} ${styles.factory} ${styles.waiting}`}>Looking it up…</p>}
      <div ref={endRef} />
    </div>
  );
}
