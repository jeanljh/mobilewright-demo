// Tap to mark a defect, double-tap to zoom, long-press a listed defect to remove it.
import React, { useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import type { DefectPin } from '../../shared/apiTypes';
import { TestIDs } from '../../shared/testIDs';
import { useLatest } from '../hooks/useLatest';
import { testHooks } from '../testing/hooks';
import { Button } from '../ui/components';
import { styles as ui } from '../ui/styles';
import { colors, space } from '../ui/theme';

const ZOOM = 2.5;
/** Moving further than this makes it a drag, not a tap. */
const TAP_SLOP = 10;
/** Two taps this close together, and soon enough, count as a double tap. */
const DOUBLE_TAP_SLOP = 30;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function BladeMap({ pins, onChange }: { pins: DefectPin[]; onChange: (pins: DefectPin[]) => void }) {
  const [zoom, setZoom] = useState(1);
  const size = useRef({ width: 1, height: 1 });
  const touch = useRef({ x: 0, y: 0 });
  const pending = useRef<{ x: number; y: number; timer: ReturnType<typeof setTimeout> }>(undefined);
  // The gesture handlers are created once, so they read current values from here.
  const latest = useLatest({ pins, onChange, zoom });

  const responder = useMemo(() => {
    const addPin = (at: { x: number; y: number }) => {
      const { width, height } = size.current;
      const { pins: current, zoom: scale } = latest.current;
      // Undo the zoom, which is centred on the drawing.
      const x = ((at.x - width / 2) / scale + width / 2) / width;
      const y = ((at.y - height / 2) / scale + height / 2) / height;
      const next = current.reduce((max, pin) => Math.max(max, Number(pin.id.split('-')[1])), 0) + 1;
      latest.current.onChange([...current, { id: `pin-${next}`, x: clamp(x, 0, 1), y: clamp(y, 0, 1) }]);
    };

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: event => {
        touch.current = { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY };
      },
      onPanResponderRelease: (_event, gesture) => {
        if (Math.hypot(gesture.dx, gesture.dy) > TAP_SLOP) {
          return;
        }
        const at = touch.current;
        const first = pending.current;
        if (first) {
          clearTimeout(first.timer);
          pending.current = undefined;
          if (Math.hypot(at.x - first.x, at.y - first.y) <= DOUBLE_TAP_SLOP) {
            setZoom(current => (current === 1 ? ZOOM : 1));
            return;
          }
          addPin(first);
        }
        // Hold off: this may be the first tap of a double tap.
        pending.current = {
          ...at,
          timer: setTimeout(() => {
            pending.current = undefined;
            addPin(at);
          }, testHooks.doubleTapMs),
        };
      },
    });
  }, [latest]);

  return (
    <View>
      <View
        style={ui.drawingBox}
        testID={TestIDs.inspection.blade}
        collapsable={false}
        onLayout={event => (size.current = event.nativeEvent.layout)}
        {...responder.panHandlers}>
        <View style={[StyleSheet.absoluteFill, { transform: [{ scale: zoom }] }]} pointerEvents="none">
          <View style={styles.blade} />
          <View style={styles.root} />
          {pins.map((pin, index) => (
            <View key={pin.id} style={[styles.pin, { left: `${pin.x * 100}%`, top: `${pin.y * 100}%` }]}>
              <Text style={styles.pinText}>{index + 1}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={[ui.row, styles.toolbar]}>
        <Text style={ui.text} testID={TestIDs.inspection.zoom}>
          Zoom {zoom}x
        </Text>
        <Button
          kind="link"
          label="Reset zoom"
          testID={TestIDs.inspection.resetZoom}
          onPress={() => setZoom(1)}
        />
      </View>
      <Text style={ui.cardTitle} testID={TestIDs.inspection.pinCount}>
        Defects marked: {pins.length}
      </Text>
      <Text style={[ui.text, ui.muted]}>Double-tap the blade to zoom. Long-press a defect to remove it.</Text>
      {pins.map((pin, index) => (
        <Pressable
          key={pin.id}
          style={ui.card}
          testID={TestIDs.inspection.pin(index + 1)}
          accessibilityRole="button"
          accessibilityLabel={`Defect ${index + 1}, ${Math.round(pin.x * 100)}% from the root`}
          onLongPress={() => onChange(pins.filter(p => p.id !== pin.id))}>
          <Text style={ui.text}>
            {index + 1}. {Math.round(pin.x * 100)}% from the root
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  blade: {
    position: 'absolute',
    left: '6%',
    right: '3%',
    top: '30%',
    height: '40%',
    backgroundColor: '#dbe4ec',
    borderTopRightRadius: 90,
    borderBottomRightRadius: 20,
  },
  root: {
    position: 'absolute',
    left: '1%',
    width: '6%',
    top: '24%',
    height: '52%',
    backgroundColor: '#9fb0c0',
    borderRadius: 6,
  },
  pin: {
    position: 'absolute',
    width: 22,
    height: 22,
    marginLeft: -11,
    marginTop: -11,
    borderRadius: 11,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinText: { color: colors.primaryText, fontSize: 11, fontWeight: '700' },
  toolbar: { justifyContent: 'space-between', marginVertical: space.s },
});
