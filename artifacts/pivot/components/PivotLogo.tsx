import React from "react";
import Svg, { Path, Defs, LinearGradient, Stop } from "react-native-svg";

export function PivotLogo({ size = 42 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 42 42" fill="none">
      <Defs>
        <LinearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#22D3A6" />
          <Stop offset="100%" stopColor="#885CF6" />
        </LinearGradient>
      </Defs>
      <Path
        d="M21 4L4 30H38L21 4Z"
        stroke="url(#logoGrad)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <Path
        d="M14 26C14 26 18 16 21 16C24 16 28 26 28 26"
        stroke="url(#logoGrad)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M21 16V10"
        stroke="url(#logoGrad)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </Svg>
  );
}
