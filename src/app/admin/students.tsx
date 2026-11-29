import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppText as Text } from '@/components/AppText';
import { AdminApi, EventApi } from '@/api/services';
import { Card, Chip, Empty, ErrorView, Input, Loading } from '@/components/ui';
import { useTheme } from '@/hooks/useTheme';
import { useApi } from '@/hooks/useApi';
import { useDebounced } from '@/hooks/useDebounced';
import { COHORT_OPTIONS, studentSummary } from '@/utils/student';

/** Admin: danh sách sinh viên, lọc theo khoa và khóa, bấm vào để xem lịch sử tham gia. */
export default function Students() {
  const { colors } = useTheme();
  const router = useRouter();
  const [q, setQ] = useState('');
  const [facultyId, setFacultyId] = useState<string>();
  const [cohort, setCohort] = useState<string>();
  const dq = useDebounced(q);
  const facs = useApi(EventApi.faculties, []);
  const { data, loading, error, refreshing, refresh, retry } = useApi(
    () => AdminApi.students({ q: dq.trim() || undefined, facultyId, cohort }),
    [dq, facultyId, cohort],
  );

  if (error) return <ErrorView message={error} onRetry={retry} />;

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      data={data ?? []}
      keyExtractor={(u) => u.id}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      ListHeaderComponent={
        <View style={{ gap: 10 }}>
          <Input value={q} onChangeText={setQ} placeholder="Tìm theo tên, email, mã sinh viên hoặc lớp" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Chip label="Mọi khoa" active={!facultyId} onPress={() => setFacultyId(undefined)} />
            {facs.data?.map((f) => (
              <Chip key={f.id} label={f.name} active={facultyId === f.id} onPress={() => setFacultyId(f.id)} />
            ))}
          </ScrollView>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            <Chip label="Mọi khóa" active={!cohort} onPress={() => setCohort(undefined)} />
            {COHORT_OPTIONS.map((c) => (
              <Chip key={c} label={c} active={cohort === c} onPress={() => setCohort(c)} />
            ))}
          </ScrollView>
          <Text style={{ color: colors.muted }}>{loading ? 'Đang tải…' : `${data?.length ?? 0} sinh viên`}</Text>
        </View>
      }
      ListEmptyComponent={loading ? <Loading /> : <Empty text="Không có sinh viên phù hợp" />}
      renderItem={({ item: u }) => (
        <Pressable onPress={() => router.push(`/admin/student/${u.id}` as any)}>
          <Card style={{ gap: 4 }}>
            <Text style={{ fontWeight: '800', color: colors.text }}>{u.name}</Text>
            <Text style={{ color: colors.muted }}>{studentSummary(u) || u.email}</Text>
            <Text style={{ color: colors.primary, fontWeight: '600' }}>
              Đã đăng ký {u.joinedCount} sự kiện · điểm danh {u.checkedInCount}
            </Text>
          </Card>
        </Pressable>
      )}
    />
  );
}
