import { X } from 'lucide-react';
import { AskForm } from './AskForm';
import styles from './AskPanel.module.css';
import { ChatMessages, type ChatMessage } from './ChatMessages';
import { EXAMPLE_QUESTIONS } from './exampleQuestions';

interface AskPanelProps {
  messages: ChatMessage[];
  isWaiting: boolean;
  onAsk: (question: string) => void;
  onClose: () => void;
}

/** The chat window: title, demo notice, conversation, example questions and the text box. */
export function AskPanel({ messages, isWaiting, onAsk, onClose }: AskPanelProps) {
  return (
    <section
      className={styles.panel}
      aria-label="Ask the factory"
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
    >
      <header className={styles.header}>
        <h2 className={styles.title}>Ask the factory</h2>
        <span className={styles.demoBadge}>Demo</span>
        <button className={styles.close} type="button" aria-label="Close chat" onClick={onClose}>
          <X className={styles.closeIcon} aria-hidden="true" />
        </button>
      </header>
      <p className={styles.notice}>
        Demo placeholder: prepared answers to the example questions. Later the answers will come from the real
        simulation.
      </p>

      <ChatMessages messages={messages} isWaiting={isWaiting} />

      <div className={styles.examples}>
        {EXAMPLE_QUESTIONS.map((question) => (
          <button
            key={question}
            className={styles.example}
            type="button"
            disabled={isWaiting}
            onClick={() => {
              onAsk(question);
            }}
          >
            {question}
          </button>
        ))}
      </div>
      <AskForm isWaiting={isWaiting} onAsk={onAsk} />
    </section>
  );
}
