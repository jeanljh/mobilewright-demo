// Freehand signature, drawn as short line segments so no native library is needed.
import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, View } from 'react-native';
import type { Stroke } from '../../shared/apiTypes';
import { TestIDs } from '../../shared/testIDs';
import { useLatest } from '../hooks/useLatest';
import { styles as ui } from '../ui/styles';
import { colors } from '../ui/theme';

const THICKNESS = 3;

function segments(stroke: Stroke, key: string) {
  return stroke.slice(1).map(([x, y], i) => {
    const [fromX, fromY] = stroke[i];
    const length = Math.hypot(x - fromX, y - fromY);
    return (
      <View
        key={`${key}-${i}`}
        style={[
          styles.segment,
          {
            width: length + THICKNESS,
            left: (x + fromX) / 2 - (length + THICKNESS) / 2,
            top: (y + fromY) / 2 - THICKNESS / 2,
            transform: [{ rotate: `${Math.atan2(y - fromY, x - fromX)}rad` }],
          },
        ]}
      />
    );
  });
}

export function SignaturePad({
  strokes,
  onChange,
}: {
  strokes: Stroke[];
  onChange: (strokes: Stroke[]) => void;
}) {
  const [drawing, setDrawing] = useState<Stroke>([]);
  const current = useRef<Stroke>([]);
  const origin = useRef({ x: 0, y: 0 });
  const latest = useLatest({ strokes, onChange });

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: event => {
          const { locationX, locationY, pageX, pageY } = event.nativeEvent;
          origin.current = { x: pageX - locationX, y: pageY - locationY };
          current.current = [[Math.round(locationX), Math.round(locationY)]];
          setDrawing(current.current);
        },
        onPanResponderMove: event => {
          const { pageX, pageY } = event.nativeEvent;
          current.current = [
            ...current.current,
            [Math.round(pageX - origin.current.x), Math.round(pageY - origin.current.y)],
          ];
          setDrawing(current.current);
        },
        onPanResponderRelease: event => {
          // Add the end point too: a quick flick can arrive with no move events.
          const { pageX, pageY } = event.nativeEvent;
          const end: [number, number] = [
            Math.round(pageX - origin.current.x),
            Math.round(pageY - origin.current.y),
          ];
          latest.current.onChange([...latest.current.strokes, [...current.current, end]]);
          setDrawing([]);
        },
      }),
    [latest],
  );

  return (
    <View
      style={ui.drawingBox}
      testID={TestIDs.inspection.signaturePad}
      collapsable={false}
      {...responder.panHandlers}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {strokes.map((stroke, i) => segments(stroke, `s${i}`))}
        {segments(drawing, 'current')}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  segment: { position: 'absolute', height: THICKNESS, borderRadius: THICKNESS, backgroundColor: colors.text },
});
