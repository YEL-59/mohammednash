import { forwardRef } from "react";

const NextImageShim = forwardRef(({ src, alt, fill, style, className = "", ...rest }, ref) => {
  const combinedStyle = { ...style };
  let combinedClassName = className;

  if (fill) {
    combinedStyle.width = combinedStyle.width ?? "100%";
    combinedStyle.height = combinedStyle.height ?? "100%";
    combinedClassName = `${combinedClassName} w-full h-full`.trim();
  }

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      className={combinedClassName}
      style={combinedStyle}
      {...rest}
    />
  );
});

NextImageShim.displayName = "NextImageShim";

export default NextImageShim;
