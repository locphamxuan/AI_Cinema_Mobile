import { useWindowDimensions } from 'react-native';
import { GRID_COLUMNS, GRID_GAP, GRID_MAX_WIDTH, GRID_SIDE } from '../styles/layout';

/** Width of one poster when a row holds three. */
export function useGridCardWidth(): number {
  const { width } = useWindowDimensions();
  const inner = Math.min(width, GRID_MAX_WIDTH) - GRID_SIDE * 2;
  return Math.floor((inner - GRID_GAP * (GRID_COLUMNS - 1)) / GRID_COLUMNS);
}
