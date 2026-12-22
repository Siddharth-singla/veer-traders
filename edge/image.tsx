export default function Image({
  fill,
  priority,
  unoptimized,
  style,
  ...attrs
}: any) {
  return (
    <img
      {...attrs}
      style={
        fill
          ? {
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              ...style,
            }
          : style
      }
    />
  );
}
