import React from "react";
import { View } from "react-native";
import Svg, { Path, LinearGradient, Stop, Defs } from "react-native-svg";

interface SparklineProps {
  points: { x: number; y: number }[];
  width: number;
  height: number;
  color: string;
}

export function Sparkline({ points, width, height, color }: SparklineProps) {
  if (!points || points.length === 0) return null;

  const minX = Math.min(...points.map((p) => p.x));
  const maxX = Math.max(...points.map((p) => p.x));
  const minY = Math.min(...points.map((p) => p.y));
  const maxY = Math.max(...points.map((p) => p.y)) || 1;

  const scaleX = (x: number) => ((x - minX) / (maxX - minX || 1)) * width;
  const scaleY = (y: number) => height - ((y - minY) / (maxY - minY || 1)) * height * 0.8 - height * 0.1;

  let pathData = `M ${scaleX(points[0].x)} ${scaleY(points[0].y)}`;
  for (let i = 1; i < points.length; i++) {
    pathData += ` L ${scaleX(points[i].x)} ${scaleY(points[i].y)}`;
  }

  const areaPath = `${pathData} L ${scaleX(points[points.length - 1].x)} ${height} L ${scaleX(points[0].x)} ${height} Z`;

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity="0.2" />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Path d={areaPath} fill="url(#grad)" />
        <Path
          d={pathData}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}