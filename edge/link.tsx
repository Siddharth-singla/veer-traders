export default function Link({ prefetch, onNavigate, onClick, ...attrs }: any) {
  return (
    <a
      {...attrs}
      onClick={(e) => {
        onClick?.(e);
        if (
          !e.defaultPrevented &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.altKey &&
          !e.shiftKey &&
          !e.button &&
          !attrs.target
        )
          onNavigate?.(e);
      }}
    />
  );
}
