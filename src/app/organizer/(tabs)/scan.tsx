import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, Platform, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useFocusEffect } from 'expo-router';
import { OrganizerApi } from '@/api/services';
import { AppText as Text } from '@/components/AppText';
import { Button, Card, Input, Page } from '@/components/ui';
import { useTheme } from '@/hooks/useTheme';
import { fmtTime } from '@/utils/format';

type Result = { ok: true; name: string; event: string; code: string; at: string } | { ok: false; message: string };

export default function Scan() {
  const { colors } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [active, setActive] = useState(true);
  const [cameraKey, setCameraKey] = useState(0); // đổi key để dựng lại camera khi quay lại tab
  const [cameraError, setCameraError] = useState('');
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const last = useRef({ code: '', at: 0 });

  // Chỉ bật camera khi đang ở tab này; dựng lại mỗi lần vào để tránh khung hình đen
  useFocusEffect(
    useCallback(() => {
      setCameraError('');
      setCameraKey((k) => k + 1);
      setActive(true);
      return () => setActive(false);
    }, []),
  );

  // Người dùng cấp quyền trong Cài đặt rồi quay lại app: hỏi lại trạng thái quyền (không bật hộp thoại nếu đã bị chặn)
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && permission && !permission.granted) requestPermission();
    });
    return () => sub.remove();
  }, [permission, requestPermission]);

  const submit = async (raw: string) => {
    const code = raw.trim().toUpperCase();
    if (!code || busy) return;
    const now = Date.now();
    if (last.current.code === code && now - last.current.at < 3000) return; // chống quét lặp liên tục
    last.current = { code, at: now };
    setBusy(true);
    try {
      const r = await OrganizerApi.checkin(code);
      setResult({ ok: true, name: r.userName, event: r.eventTitle, code: r.code, at: r.checkedInAt });
      setManual('');
    } catch (e: any) {
      setResult({ ok: false, message: e.message });
    } finally {
      setBusy(false);
    }
  };

  const blocked = !!permission && !permission.granted && !permission.canAskAgain;

  return (
    <Page>
      {!permission ? (
        <Card style={{ alignItems: 'center' }}>
          <Text style={{ color: colors.muted }}>Đang kiểm tra quyền camera…</Text>
        </Card>
      ) : !permission.granted ? (
        <Card style={{ alignItems: 'center', gap: 12 }}>
          <Text style={{ textAlign: 'center', color: colors.text }}>
            {blocked
              ? 'Quyền camera đang bị tắt. Hãy vào Cài đặt > Ứng dụng > EventApp > Quyền, bật Camera, rồi quay lại đây.'
              : 'Cho phép dùng camera để quét mã QR trên vé của người tham gia.'}
          </Text>
          {blocked ? (
            <Button title="Mở cài đặt" onPress={() => Linking.openSettings()} />
          ) : (
            <Button title="Cho phép camera" onPress={requestPermission} />
          )}
        </Card>
      ) : cameraError ? (
        <Card style={{ alignItems: 'center', gap: 12 }}>
          <Text style={{ textAlign: 'center', color: colors.danger }}>Không mở được camera: {cameraError}</Text>
          <Text style={{ textAlign: 'center', color: colors.muted, fontSize: 12 }}>
            {Platform.OS === 'web'
              ? 'Trên web, camera chỉ hoạt động qua https hoặc localhost. Bạn vẫn có thể nhập mã vé thủ công bên dưới.'
              : 'Hãy đóng các ứng dụng khác đang dùng camera rồi thử lại, hoặc nhập mã vé thủ công bên dưới.'}
          </Text>
          <Button
            title="Thử lại"
            variant="outline"
            onPress={() => {
              setCameraError('');
              setCameraKey((k) => k + 1);
            }}
          />
        </Card>
      ) : (
        <View style={{ height: 300, borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' }}>
          {active && (
            <CameraView
              key={cameraKey}
              style={{ flex: 1 }}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={busy ? undefined : ({ data }) => submit(data)}
              onMountError={(e) => setCameraError(e.message || 'lỗi không xác định')}
            />
          )}
        </View>
      )}

      {result && (
        <Card style={{ backgroundColor: result.ok ? colors.successSoft : colors.dangerSoft, borderColor: result.ok ? colors.successSoft : colors.dangerSoft }}>
          {result.ok ? (
            <>
              <Text style={{ fontSize: 17, fontWeight: '800', color: colors.success }}>✓ Điểm danh thành công</Text>
              <Text style={{ color: colors.text, fontWeight: '700' }}>{result.name}</Text>
              <Text style={{ color: colors.text }}>{result.event}</Text>
              <Text style={{ color: colors.muted }}>Mã vé {result.code} · lúc {fmtTime(result.at)}</Text>
            </>
          ) : (
            <>
              <Text style={{ fontSize: 17, fontWeight: '800', color: colors.danger }}>✕ Không hợp lệ</Text>
              <Text style={{ color: colors.danger }}>{result.message}</Text>
            </>
          )}
        </Card>
      )}

      <Card style={{ gap: 10 }}>
        <Text style={{ fontWeight: '800', color: colors.text }}>Nhập mã vé thủ công</Text>
        <Input value={manual} onChangeText={setManual} placeholder="VD: EVT-A1B2C3" autoCapitalize="characters" />
        <Button title="Điểm danh" variant="outline" onPress={() => submit(manual)} loading={busy} disabled={!manual.trim()} />
        <Text style={{ color: colors.muted, fontSize: 12 }}>
          Mã mẫu để thử: EVT-K1L2M3 (Hội thảo AI), EVT-R7S8T9 (Ngày hội việc làm).
        </Text>
      </Card>
    </Page>
  );
}
