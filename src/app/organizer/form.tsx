import { useState } from 'react';
import { Platform, View } from 'react-native';
import { AppText as Text } from '@/components/AppText';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { EventApi, OrganizerApi } from '@/api/services';
import { Button, Chip, ErrorView, Input, Loading, Page } from '@/components/ui';
import { useTheme } from '@/hooks/useTheme';
import { useApi } from '@/hooks/useApi';
import { EventItem } from '@/types';
import { showMessage } from '@/utils/dialog';
import { parseDateTimeInput, toDateTimeInput } from '@/utils/format';
import { pickCoverImage } from '@/utils/pickImage';
import { COHORT_OPTIONS } from '@/utils/student';

export default function EventFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  if (!id) return <FormBody />;
  return <EditLoader id={id} />;
}

function EditLoader({ id }: { id: string }) {
  const { data, loading, error, retry } = useApi(() => EventApi.detail(id), [id]);
  if (loading) return <Loading />;
  if (error || !data) return <ErrorView message={error || 'Không tải được sự kiện'} onRetry={retry} />;
  return <FormBody initial={data} />;
}

function defaultTime(hour: number) {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setHours(hour, 0, 0, 0);
  return toDateTimeInput(d.toISOString());
}

function FormBody({ initial }: { initial?: EventItem }) {
  const { colors } = useTheme();
  const router = useRouter();
  const cats = useApi(EventApi.categories, []);
  const orgs = useApi(EventApi.organizations, []);
  const facs = useApi(EventApi.faculties, []);
  const [organizationId, setOrganizationId] = useState(initial?.organizationId ?? '');
  const [facultyIds, setFacultyIds] = useState<string[]>(initial?.targetFacultyIds ?? []);
  const [cohorts, setCohorts] = useState<string[]>(initial?.targetCohorts ?? []);
  const toggle = (list: string[], v: string, set: (l: string[]) => void) =>
    set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const orgList = [...(orgs.data ?? [])];
  if (initial?.organizationId && !orgList.some((o) => o.id === initial.organizationId))
    orgList.push({ id: initial.organizationId, name: initial.organizationName ?? initial.organizationId } as any);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? '');
  const [start, setStart] = useState(initial ? toDateTimeInput(initial.startTime) : defaultTime(9));
  const [end, setEnd] = useState(initial ? toDateTimeInput(initial.endTime) : defaultTime(12));
  const [location, setLocation] = useState(initial?.location ?? '');
  const [capacity, setCapacity] = useState(String(initial?.capacity ?? 50));
  const [image, setImage] = useState(initial?.image ?? '');
  const [audience, setAudience] = useState(initial?.audience ?? '');
  const [rules, setRules] = useState(initial?.rules ?? '');
  const [contact, setContact] = useState(initial?.contact ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'save' | 'submit' | null>(null);

  async function chooseImage() {
    try {
      const uri = await pickCoverImage();
      if (uri) setImage(uri);
    } catch {
      showMessage('Không mở được thư viện ảnh', 'Hãy kiểm tra quyền truy cập ảnh của ứng dụng rồi thử lại.');
    }
  }

  const canResubmit = !initial || ['draft', 'rejected'].includes(initial.status);

  const save = async (andSubmit: boolean) => {
    const startIso = parseDateTimeInput(start);
    const endIso = parseDateTimeInput(end);
    if (!startIso || !endIso) return setError('Thời gian nhập theo dạng 2026-12-20 19:00 (năm-tháng-ngày giờ:phút)');
    setError('');
    setBusy(andSubmit ? 'submit' : 'save');
    try {
      const payload = {
        title, categoryId, location, description, audience, organizationId, targetFacultyIds: facultyIds, targetCohorts: cohorts, rules, contact, image,
        startTime: startIso, endTime: endIso,
        capacity: Number(capacity.replace(/\D/g, '')) || 0,
      };
      const saved = initial ? await OrganizerApi.update(initial.id, payload) : await OrganizerApi.create(payload);
      if (andSubmit) await OrganizerApi.submit(saved.id);
      showMessage(andSubmit ? 'Đã lưu và gửi duyệt' : 'Đã lưu sự kiện');
      router.replace(`/organizer/event/${saved.id}` as any);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Page gap={16}>
      <Stack.Screen options={{ title: initial ? 'Sửa sự kiện' : 'Tạo sự kiện' }} />
      <Input label="Tên sự kiện *" value={title} onChangeText={setTitle} placeholder="VD: Workshop thiết kế UX" />

      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>Danh mục *</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {cats.data?.map((c) => (
            <Chip key={c.id} label={`${c.icon} ${c.name}`} active={categoryId === c.id} onPress={() => setCategoryId(c.id)} />
          ))}
        </View>
      </View>

      <Input label="Bắt đầu *  (năm-tháng-ngày giờ:phút)" value={start} onChangeText={setStart} placeholder="2026-12-20 19:00" autoCapitalize="none" />
      <Input label="Kết thúc *" value={end} onChangeText={setEnd} placeholder="2026-12-20 22:00" autoCapitalize="none" />
      <Input label="Địa điểm *" value={location} onChangeText={setLocation} placeholder="Tên địa điểm, địa chỉ" />

      <Input label="Sức chứa *" value={capacity} onChangeText={setCapacity} keyboardType="number-pad" />

      <Input label="Mô tả *" value={description} onChangeText={setDescription} multiline placeholder="Nội dung chính, diễn giả, lịch trình…" />
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>Đơn vị tổ chức *</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {orgList.map((o) => (
            <Chip key={o.id} label={o.name} active={organizationId === o.id} onPress={() => setOrganizationId(o.id)} />
          ))}
        </View>
      </View>
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: colors.text }}>Đối tượng tham gia</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Chip label="Cả trường" active={!facultyIds.length && !cohorts.length} onPress={() => { setFacultyIds([]); setCohorts([]); }} />
        </View>
        <Text style={{ fontSize: 12, color: colors.muted }}>Khoa (bỏ trống = mọi khoa)</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {facs.data?.map((f) => (
            <Chip key={f.id} label={f.name} active={facultyIds.includes(f.id)} onPress={() => toggle(facultyIds, f.id, setFacultyIds)} />
          ))}
        </View>
        <Text style={{ fontSize: 12, color: colors.muted }}>Khóa (bỏ trống = mọi khóa)</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {COHORT_OPTIONS.map((c) => (
            <Chip key={c} label={c} active={cohorts.includes(c)} onPress={() => toggle(cohorts, c, setCohorts)} />
          ))}
        </View>
      </View>
      <Input label="Lưu ý về đối tượng (không bắt buộc)" value={audience} onChangeText={setAudience} placeholder="VD: Ưu tiên sinh viên năm cuối" />
      <Input label="Quy định" value={rules} onChangeText={setRules} multiline />
      <Input label="Thông tin liên hệ" value={contact} onChangeText={setContact} placeholder="Email / số điện thoại" />
      <View style={{ gap: 8 }}>
        <Text style={{ fontWeight: '600', color: colors.text }}>Ảnh bìa (không bắt buộc)</Text>
        {!!image.trim() && (
          <Image source={{ uri: image.trim() }} style={{ width: '100%', height: 170, borderRadius: 12, backgroundColor: colors.neutralSoft }} contentFit="cover" />
        )}
        {Platform.OS !== 'web' && (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button title={image.trim() ? 'Đổi ảnh' : 'Chọn ảnh từ thư viện'} variant="soft" small onPress={chooseImage} style={{ flex: 1 }} />
            {!!image.trim() && <Button title="Xóa ảnh" variant="outline" small onPress={() => setImage('')} />}
          </View>
        )}
      </View>
      <Input label="Hoặc dán link ảnh" value={image} onChangeText={setImage} autoCapitalize="none" placeholder="https://…" />

      {!!error && <Text style={{ color: colors.danger }}>{error}</Text>}
      <Button title={initial ? 'Lưu thay đổi' : 'Lưu bản nháp'} variant={canResubmit ? 'outline' : 'primary'} onPress={() => save(false)} loading={busy === 'save'} disabled={!!busy} />
      {canResubmit && <Button title="Lưu và gửi duyệt" onPress={() => save(true)} loading={busy === 'submit'} disabled={!!busy} />}
    </Page>
  );
}
