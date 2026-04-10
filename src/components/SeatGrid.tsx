import React, { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../utils/theme';

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const COLS = 10;

export const ALL_SEAT_IDS: string[] = ROWS.flatMap((r) =>
  Array.from({ length: COLS }, (_, i) => `${r}${i + 1}`)
);

type Props = {
  occupiedSeats: string[];
  selectedSeats: string[];
  onToggle: (seatId: string) => void;
  maxSelectable: number;
};

function SeatGridInner({ occupiedSeats, selectedSeats, onToggle, maxSelectable }: Props): React.JSX.Element {
  const occupied = useMemo(() => new Set(occupiedSeats), [occupiedSeats]);
  const selected = useMemo(() => new Set(selectedSeats), [selectedSeats]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.screenLabel}>SCREEN</Text>
      <View style={styles.screen} />
      {ROWS.map((row) => (
        <View key={row} style={styles.row}>
          <Text style={styles.rowLabel}>{row}</Text>
          {Array.from({ length: COLS }, (_, i) => {
            const id = `${row}${i + 1}`;
            const isOccupied = occupied.has(id);
            const isSelected = selected.has(id);
            const disabled =
              isOccupied || (!isSelected && selected.size >= maxSelectable && maxSelectable > 0);
            return (
              <Pressable
                key={id}
                onPress={() => !disabled && !isOccupied && onToggle(id)}
                style={[
                  styles.seat,
                  isOccupied && styles.seatOccupied,
                  isSelected && styles.seatSelected,
                  disabled && !isOccupied && styles.seatDisabled,
                ]}
              >
                <Text style={styles.seatText}>{i + 1}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export const SeatGrid = memo(SeatGridInner);

const SEAT = 28;

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  screenLabel: {
    color: colors.onSurfaceVariant,
    letterSpacing: 4,
    marginBottom: spacing.xs,
    fontSize: 12,
  },
  screen: {
    height: 4,
    width: '88%',
    backgroundColor: colors.surfaceVariant,
    borderRadius: radius.sm,
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  rowLabel: {
    width: 20,
    color: colors.onSurfaceVariant,
    fontSize: 12,
    marginRight: spacing.xs,
  },
  seat: {
    width: SEAT,
    height: SEAT,
    marginHorizontal: 2,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seatText: {
    color: colors.onSurface,
    fontSize: 10,
  },
  seatOccupied: {
    backgroundColor: colors.outline,
    opacity: 0.5,
  },
  seatSelected: {
    backgroundColor: colors.primary,
  },
  seatDisabled: {
    opacity: 0.35,
  },
});
