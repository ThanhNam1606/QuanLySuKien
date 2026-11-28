import { useState } from 'react';
import { Switch, View } from 'react-native';
import { AdminApi } from '@/api/services';
import { AppText as Text } from '@/components/AppText';
import { Button, Card, Empty, ErrorView, Input, Loading, Page, SectionTitle } from '@/components/ui';
import { useApi } from '@/hooks/useApi';
import { useTheme } from '@/hooks/useTheme';
import { confirmAction, showMessage } from '@/utils/dialog';

/** Admin quản lý danh sách khoa: sinh viên sẽ chọn khoa của mình từ danh sách này. */
export default function Faculties() {
  const { colors } = useTheme();
  const { data, loading, error, refreshing, refresh, retry, reload } = useApi(AdminApi.faculties, []);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const act = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      reload();
    } catch (e: any) {
      showMessage('Không thực hiện được', e.message);
    }
  };

  const resetForm = () => {
    setName('');
    setCode('');
    setEditingId(null);
  };

  const save = async () => {
    setSaving(true);
    try {
      if (editingId) await AdminApi.updateFaculty(editingId, { name, code });
      else await AdminApi.createFaculty({ name, code });
      resetForm();
      reload();
    } catch (e: any) {
      showMessage(editingId ? 'Không lưu được' : 'Không thêm được', e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorView message={error} onRetry={retry} />;

  return (
    <Page refreshing={refreshing} onRefresh={refresh}>
      <Card style={{ gap: 12 }}>
        <SectionTitle>{editingId ? 'Sửa khoa' : 'Thêm khoa'}</SectionTitle>
        <Input label="Tên khoa" value={name} onChangeText={setName} placeholder="VD: Công nghệ thông tin" />
        <Input label="Mã khoa (không bắt buộc)" value={code} onChangeText={setCode} placeholder="VD: CNTT" autoCapitalize="characters" />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {editingId && <Button title="Hủy" variant="outline" style={{ flex: 1 }} onPress={resetForm} />}
          <Button title={editingId ? 'Lưu thay đổi' : 'Thêm khoa'} style={{ flex: 2 }} onPress={save} loading={saving} disabled={!name.trim()} />
        </View>
      </Card>

      <SectionTitle>Tất cả khoa ({data?.length ?? 0})</SectionTitle>
      {!data?.length && <Empty text="Chưa có khoa nào" />}
      {data?.map((f) => (
        <Card key={f.id} style={{ gap: 10, opacity: f.active ? 1 : 0.7 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: colors.text }}>{f.name}</Text>
              <Text style={{ color: colors.muted, fontSize: 13 }}>
                {f.code ? `Mã ${f.code} · ` : ''}{f.usage} sinh viên
                {!f.active ? ' · Đang tắt' : ''}
              </Text>
            </View>
            <Switch value={f.active} onValueChange={(v) => act(() => AdminApi.updateFaculty(f.id, { active: v }))} trackColor={{ true: colors.primary }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              title="Sửa"
              variant="outline"
              small
              style={{ flex: 1 }}
              onPress={() => {
                setEditingId(f.id);
                setName(f.name);
                setCode(f.code);
              }}
            />
            <Button
              title="Xóa"
              variant="danger"
              small
              style={{ flex: 1 }}
              onPress={() =>
                confirmAction('Xóa khoa', `Xóa "${f.name}"? Chỉ xóa được khi chưa có sinh viên nào thuộc khoa này.`, () =>
                  act(() => AdminApi.deleteFaculty(f.id)), { confirmText: 'Xóa', destructive: true })
              }
            />
          </View>
        </Card>
      ))}
    </Page>
  );
}
