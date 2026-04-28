import React from "react";
import { View, Text } from "react-native";
import Svg, { Path, Defs, LinearGradient, Stop } from "react-native-svg";
import { useColors } from "@/hooks/useColors";

interface AreaChartProps {
  data: { x: number; y: number }[];
  width: number;
  height: number;
}

export function AreaChart({ data, width, height }: AreaChartProps) {
  const colors = useColors();

  if (!data || data.length === 0) return null;

  const minX = Math.min(...data.map(d => d.x));
  const maxX = Math.max(...data.map(d => d.x));
  const minY = 0; // Math.min(...data.map(d => d.y));
  const maxY = Math.max(...data.map(d => d.y)) * 1.1 || 10; // add padding

  const scaleX = (x: number) => ((x - minX) / (maxX - minX || 1)) * width;
  const scaleY = (y: number) => height - ((y - minY) / (maxY - minY || 1)) * height;

  let pathData = `M ${scaleX(data[0].x)} ${scaleY(data[0].y)}`;
  for (let i = 1; i < data.length; i++) {
    pathData += ` L ${scaleX(data[i].x)} ${scaleY(data[i].y)}`;
  }

  const areaPath = `${pathData} L ${scaleX(data[data.length - 1].x)} ${height} L ${scaleX(data[0].x)} ${height} Z`;

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={colors.teal} stopOpacity="0.4" />
            <Stop offset="100%" stopColor={colors.violet} stopOpacity="0.0" />
          </LinearGradient>
        </Defs>
        <Path d={areaPath} fill="url(#areaGrad)" />
        <Path d={pathData} fill="none" stroke={colors.teal} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}
