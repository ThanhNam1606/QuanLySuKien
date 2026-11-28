import { ReactElement } from 'react';
import { ColorValue } from 'react-native';
import Svg, { Circle, Line, Path, Polygon, Polyline, Rect } from 'react-native-svg';
import { AppText as Text } from '@/components/AppText';

type IconProps = { color: ColorValue; size: number };

/** Icon nét đơn (1 màu), vẽ trong khung 24x24, tô theo màu tab (xem tabBarActiveTintColor / tabBarInactiveTintColor). */
const ICONS: Record<string, () => ReactElement> = {
  '🧭': () => (<><Circle cx="12" cy="12" r="10" /><Polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" /></>),
  '🔍': () => (<><Circle cx="11" cy="11" r="8" /><Line x1="21" y1="21" x2="16.65" y2="16.65" /></>),
  '📅': () => (<><Rect x="3" y="4" width="18" height="18" rx="2" /><Line x1="16" y1="2" x2="16" y2="6" /><Line x1="8" y1="2" x2="8" y2="6" /><Line x1="3" y1="10" x2="21" y2="10" /></>),
  '🔔': () => (<><Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><Path d="M13.73 21a2 2 0 0 1-3.46 0" /></>),
  '👤': () => (<><Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><Circle cx="12" cy="7" r="4" /></>),
  '📈': () => (<><Polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><Polyline points="17 6 23 6 23 12" /></>),
  '🎫': () => (<><Path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" /><Line x1="13" y1="5" x2="13" y2="7" /><Line x1="13" y1="11" x2="13" y2="13" /><Line x1="13" y1="17" x2="13" y2="19" /></>),
  '👥': () => (<><Path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><Circle cx="9" cy="7" r="4" /><Path d="M23 21v-2a4 4 0 0 0-3-3.87" /><Path d="M16 3.13a4 4 0 0 1 0 7.75" /></>),
  '🚩': () => (<><Path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><Line x1="4" y1="22" x2="4" y2="15" /></>),
  '☰': () => (<><Line x1="3" y1="12" x2="21" y2="12" /><Line x1="3" y1="6" x2="21" y2="6" /><Line x1="3" y1="18" x2="21" y2="18" /></>),
  '📷': () => (<><Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><Circle cx="12" cy="13" r="4" /></>),
  '📊': () => (<><Line x1="18" y1="20" x2="18" y2="10" /><Line x1="12" y1="20" x2="12" y2="4" /><Line x1="6" y1="20" x2="6" y2="14" /></>),
};

/** Giữ nguyên cách gọi tabIcon('🧭') ở các layout; khóa emoji chỉ để chọn icon, không hiển thị. */
export const tabIcon = (key: string) =>
  function Icon({ color, size }: IconProps) {
    const draw = ICONS[key];
    if (!draw) return <Text style={{ fontSize: 20, color: color as string }}>{key}</Text>;
    const s = Math.round(size ?? 24);
    return (
      <Svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {draw()}
      </Svg>
    );
  };
