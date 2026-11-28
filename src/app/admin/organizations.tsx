import { useState } from 'react';
import { ScrollView, Switch, View } from 'react-native';
import { AdminApi } from '@/api/services';
import { AppText as Text } from '@/components/AppText';
import { Badge, Button, Card, Chip, Empty, ErrorView, Input, Loading, Page, SectionTitle } from '@/components/ui';
import { useApi } from '@/hooks/useApi';
import { useTheme } from '@/hooks/useTheme';
import { OrgType } from '@/types';
import { confirmAction, showMessage } from '@/utils/dialog';

const TYPES: { key: OrgType; label: string }[] = [
  { key: 'club', label: 'CLB' },
  { key: 'union', label: 'Đoàn' },
  { key: 'association', label: 'Hội' },
  { key: 'faculty', label: 'Khoa/Viện' },
  { key: 'other', label: 'Khác' },
];
const typeLabel = (t: OrgType) => TYPES.find((x) => x.key === t)?.label ?? t;

/** Admin quản lý danh sách đơn vị tổ chức cố định (CLB, Đoàn, Hội, khoa...). Ban tổ chức sẽ chọn đơn vị từ danh sách này. */
export default function Organizations() {
  const { colors } = useTheme();
  const { data, loading, error, refreshing, refresh, retry, reload } = useApi(AdminApi.organizations, []);
  const [name, setName] = useState('');
  const [type, setType] = useState<OrgType>('club');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<OrgType | 'all'>('all');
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
    setType('club');
    setEditingId(null);
  };

  const save = async () => {
    setSaving(true);
    try {
      if (editingId) await AdminApi.updateOrganization(editingId, { name, type });
      else await AdminApi.createOrganization({ name, type });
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

  const list = (data ?? []).filter((o) => filter === 'all' || o.type === filter);

  return (
    <Page refreshing={refreshing} onRefresh={refresh}>
      <Card style={{ gap: 12 }}>
        <SectionTitle>{editingId ? 'Sửa đơn vị' : 'Thêm đơn vị tổ chức'}</SectionTitle>
        <Input label="Tên đơn vị" value={name} onChangeText={setName} placeholder="VD: CLB Bóng đá" />
        <View style={{ gap: 6 }}>
          <Text style={{ fontWeight: '600', color: colors.text }}>Loại đơn vị</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {TYPES.map((t) => (
              <Chip key={t.key} label={t.label} active={type === t.key} onPress={() => setType(t.key)} />
            ))}
          </ScrollView>
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {editingId && <Button title="Hủy" variant="outline" style={{ flex: 1 }} onPress={resetForm} />}
          <Button title={editingId ? 'Lưu thay đổi' : 'Thêm đơn vị'} style={{ flex: 2 }} onPress={save} loading={saving} disabled={!name.trim()} />
        </View>
      </Card>

      <SectionTitle>Tất cả đơn vị ({data?.length ?? 0})</SectionTitle>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        <Chip label="Tất cả" active={filter === 'all'} onPress={() => setFilter('all')} />
        {TYPES.map((t) => (
          <Chip key={t.key} label={t.label} active={filter === t.key} onPress={() => setFilter(t.key)} />
        ))}
      </ScrollView>
      {!list.length && <Empty text="Chưa có đơn vị nào" />}
      {list.map((o) => (
        <Card key={o.id} style={{ gap: 10, opacity: o.active ? 1 : 0.7 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontWeight: '800', color: colors.text }}>{o.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Badge label={typeLabel(o.type)} color={colors.primaryDark} bg={colors.primarySoft} />
                <Text style={{ color: colors.muted, fontSize: 12 }}>
                  {o.usage} sự kiện{!o.active ? ' · Đang tắt' : ''}
                </Text>
              </View>
            </View>
            <Switch value={o.active} onValueChange={(v) => act(() => AdminApi.updateOrganization(o.id, { active: v }))} trackColor={{ true: colors.primary }} />
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              title="Sửa"
              variant="outline"
              small
              style={{ flex: 1 }}
              onPress={() => {
                setEditingId(o.id);
                setName(o.name);
                setType(o.type);
              }}
            />
            <Button
              title="Xóa"
              variant="danger"
              small
              style={{ flex: 1 }}
              onPress={() =>
                confirmAction('Xóa đơn vị', `Xóa "${o.name}"? Chỉ xóa được khi chưa có sự kiện nào do đơn vị này tổ chức.`, () =>
                  act(() => AdminApi.deleteOrganization(o.id)), { confirmText: 'Xóa', destructive: true })
              }
            />
          </View>
        </Card>
      ))}
    </Page>
  );
}
