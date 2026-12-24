import { format } from 'date-fns';
import { ImagePlus, SendHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router';
import { Button } from '../../components/Button.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { describeDay, useToday } from '../../lib/dates.js';
import {
  pictureUrl,
  useCircle,
  useMarkSeen,
  useMessages,
  useSendMessage,
  useSendPicture,
} from './queries.js';

function MessageBubble({ message, friend }) {
  const { id, isMine, text, image, sentAt } = message;
  const sender = isMine ? 'You' : friend.name;
  return (
    <li className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
      <span className="sr-only">{sender}</span>
      {image ? (
        <a
          href={pictureUrl(friend.id, id)}
          target="_blank"
          rel="noreferrer"
          className="block max-w-[80%] overflow-hidden rounded-card border border-line sm:max-w-sm"
        >
          <img
            src={pictureUrl(friend.id, id)}
            alt={`Picture from ${isMine ? 'you' : friend.name}. Opens in a new tab.`}
            // The size is known beforehand, so the chat does not jump as pictures load.
            width={image.width}
            height={image.height}
            className="h-auto max-h-80 w-auto max-w-full bg-raised"
          />
        </a>
      ) : (
        <p
          className={`max-w-[80%] rounded-card px-4 py-2.5 whitespace-pre-wrap wrap-anywhere sm:max-w-md ${
            isMine ? 'rounded-br-sm bg-primary text-on-primary' : 'rounded-bl-sm bg-raised'
          }`}
        >
          {text}
        </p>
      )}
      <time dateTime={sentAt} className="mt-1 px-1 text-xs text-muted">
        {format(new Date(sentAt), 'HH:mm')}
      </time>
    </li>
  );
}

function MessageList({ query, friend }) {
  const today = useToday();
  const messages = query.data.pages.flatMap((page) => page.messages).reverse();
  const days = Map.groupBy(messages, ({ sentAt }) => format(new Date(sentAt), 'yyyy-MM-dd'));

  return (
    // Laid out from the bottom, so the newest message stays in view and earlier ones add above it.
    <div
      role="log"
      aria-label={`Chat with ${friend.name}`}
      tabIndex={0}
      className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto overscroll-contain px-3 py-4 sm:px-5"
    >
      <div className="space-y-5">
        {query.hasNextPage && (
          <div className="text-center">
            <Button
              variant="quiet"
              disabled={query.isFetchingNextPage}
              onClick={() => query.fetchNextPage()}
            >
              Show earlier messages
            </Button>
          </div>
        )}
        {messages.length === 0 && (
          <p className="py-10 text-center text-muted">Say hello to {friend.name}.</p>
        )}
        {[...days].map(([day, sent]) => (
          <section key={day}>
            <h2 className="mb-3 text-center font-sans text-xs font-semibold text-muted">
              {describeDay(day, today)}
            </h2>
            <ul className="space-y-3">
              {sent.map((message) => (
                <MessageBubble key={message.id} message={message} friend={friend} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function Composer({ friend }) {
  const [text, setText] = useState('');
  const picker = useRef(null);
  const sendMessage = useSendMessage(friend.id);
  const sendPicture = useSendPicture(friend.id);
  const isSending = sendMessage.isPending || sendPicture.isPending;

  function submit(event) {
    event.preventDefault();
    if (isSending || !text.trim()) return;
    sendPicture.reset();
    sendMessage.mutate(text, {
      // Keeps anything typed while this was being sent.
      onSuccess: () => setText((now) => (now === text ? '' : now)),
    });
  }

  function choosePicture(event) {
    const [file] = event.target.files;
    // Lets the same picture be chosen again.
    event.target.value = '';
    if (!file) return;
    sendMessage.reset();
    sendPicture.mutate(file);
  }

  const error = sendMessage.error ?? sendPicture.error;
  return (
    <form onSubmit={submit} className="border-t border-line p-3">
      {error && (
        <p role="alert" className="mb-2 text-sm text-danger">
          {error.fields?.text ?? error.message}
        </p>
      )}
      <div className="flex items-end gap-2">
        <input
          ref={picker}
          type="file"
          accept="image/*"
          hidden
          aria-label="Choose a picture"
          onChange={choosePicture}
        />
        <button
          type="button"
          aria-label="Send a picture"
          title="Send a picture"
          disabled={isSending}
          onClick={() => picker.current.click()}
          className="grid size-11 shrink-0 place-items-center rounded-control hover:bg-raised disabled:opacity-60"
        >
          <ImagePlus aria-hidden className="size-5" />
        </button>
        <textarea
          aria-label={`Message to ${friend.name}`}
          placeholder={sendPicture.isPending ? 'Sending picture…' : 'Write a message'}
          rows={1}
          value={text}
          maxLength={2000}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            // Enter sends and Shift+Enter starts a line. Touch keyboards keep Enter for new lines.
            const isTouch = window.matchMedia('(pointer: coarse)').matches;
            if (event.key !== 'Enter' || event.shiftKey || isTouch) return;
            if (!event.nativeEvent.isComposing) submit(event);
          }}
          className="field-sizing-content max-h-32 min-h-11 min-w-0 flex-1 resize-none rounded-control border border-control-line bg-surface px-3 py-2"
        />
        <Button type="submit" aria-label="Send" disabled={isSending || !text.trim()}>
          <SendHorizontal aria-hidden className="size-5" />
        </Button>
      </div>
    </form>
  );
}

/** Tells the server what has been read, once it is on screen. */
function useSeen(friend, newest) {
  const { mutate } = useMarkSeen(friend.id);
  const newestId = newest && !newest.isMine ? newest.id : null;
  useEffect(() => {
    if (!newestId) return undefined;
    const mark = () => document.visibilityState === 'visible' && mutate(newestId);
    mark();
    document.addEventListener('visibilitychange', mark);
    return () => document.removeEventListener('visibilitychange', mark);
  }, [mutate, newestId]);
}

export function ChatPage() {
  const friend = useOutletContext();
  const query = useMessages(friend.id);
  const { refetch } = useCircle();
  useSeen(friend, query.data?.pages[0].messages[0]);

  // The friend has left. Refreshing the Circle shows that in place of this page.
  const hasLeft = query.error?.status === 404;
  useEffect(() => {
    if (hasLeft) refetch();
  }, [hasLeft, refetch]);

  return (
    <QueryStatus query={query}>
      {() => (
        <div className="flex h-[calc(100dvh-19rem)] min-h-80 flex-col overflow-hidden rounded-card border border-line bg-surface lg:h-[calc(100dvh-16rem)]">
          <MessageList query={query} friend={friend} />
          <Composer friend={friend} />
        </div>
      )}
    </QueryStatus>
  );
}
