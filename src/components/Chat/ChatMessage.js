export default function ChatMessage({ type = "bot", children, meta }) {
  return (
    <div data-message-type={type}>
      {/* dir="auto": each bubble takes its direction from its own text, so an
          English message stays English-shaped after switching to Arabic. */}
      <div dir="auto">{children}</div>

      {meta ? <span>{meta}</span> : null}
    </div>
  );
}
