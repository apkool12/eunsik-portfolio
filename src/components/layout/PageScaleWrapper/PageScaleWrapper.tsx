"use client";

import styled from "@emotion/styled";

const Root = styled.div`
  flex: 1 1 auto;
  width: 100%;
  min-height: 0;
`;

type PageScaleWrapperProps = {
  children: React.ReactNode;
};

export function PageScaleWrapper({ children }: PageScaleWrapperProps) {
  return <Root>{children}</Root>;
}
