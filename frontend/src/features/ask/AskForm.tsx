import { SendHorizontal } from 'lucide-react';
import { useState, type SubmitEvent } from 'react';
import styles from './AskForm.module.css';

interface AskFormProps {
  /** True while an answer is on its way: sending is blocked. */
  isWaiting: boolean;
  onAsk: (question: string) => void;
}

/** The text box and Send button at the bottom of the chat. */
export function AskForm({ isWaiting, onAsk }: AskFormProps) {
  const [draft, setDraft] = useState('');

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault(); // a form would otherwise reload the page
    if (draft.trim() === '' || isWaiting) return;
    onAsk(draft);
    setDraft('');
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <input
        className={styles.input}
        type="text"
        aria-label="Your question"
        placeholder="Why is order 17 late?"
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
        }}
      />
      <button className={styles.send} type="submit" aria-label="Send" disabled={isWaiting}>
        <SendHorizontal className={styles.icon} aria-hidden="true" />
      </button>
    </form>
  );
}
