import { MessageCircleQuestionMark } from 'lucide-react';
import { useState } from 'react';
import { askFactory } from '../../api';
import styles from './AskFactory.module.css';
import { AskPanel } from './AskPanel';
import type { ChatMessage } from './ChatMessages';

/**
 * "Ask the factory": a button in the bottom-right corner of every screen that
 * opens a small chat. The conversation is kept while the chat is closed.
 */
export function AskFactory() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isWaiting, setIsWaiting] = useState(false);

  function addMessage(from: ChatMessage['from'], text: string) {
    // The function form reads the newest list, also when two messages arrive close together.
    setMessages((previous) => [...previous, { id: previous.length, from, text }]);
  }

  async function ask(question: string) {
    addMessage('user', question.trim());
    setIsWaiting(true);
    try {
      const answer = await askFactory(question);
      addMessage('factory', answer.text);
    } catch {
      addMessage('factory', 'The factory did not answer. Try again in a moment.');
    } finally {
      setIsWaiting(false);
    }
  }

  return (
    <>
      {isOpen && (
        <AskPanel
          messages={messages}
          isWaiting={isWaiting}
          onAsk={(question) => {
            void ask(question);
          }}
          onClose={() => {
            setIsOpen(false);
          }}
        />
      )}
      <button
        className={styles.launcher}
        type="button"
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        <MessageCircleQuestionMark className={styles.icon} aria-hidden="true" />
        Ask the factory
      </button>
    </>
  );
}
