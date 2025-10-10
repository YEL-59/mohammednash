import { forwardRef } from "react";
import { Link as RouterLink } from "react-router-dom";

const NextLinkShim = forwardRef(({ href, children, replace, ...rest }, ref) => {
  return (
    <RouterLink ref={ref} to={href} replace={replace} {...rest}>
      {children}
    </RouterLink>
  );
});

NextLinkShim.displayName = "NextLinkShim";

export default NextLinkShim;
