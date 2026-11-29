import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppText as Text } from '@/components/AppText';
import { AdminApi } from '@/api/services';
import { Badge, Button, Card, Empty, ErrorView, InfoRow, Loading, Page, SectionTitle, StatBox } from '@/components/ui';
import { useTheme } from '@/hooks/useTheme';
import { useApi } from '@/hooks/useApi';
import { fmtDateTime } from '@/utils/format';

/** Admin: hồ sơ sinh viên và lịch sử tham gia các sự kiện. */
export default function StudentHistory() {
  const { colors } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, loading, error, retry, refreshing, refresh } = useApi(() => AdminApi.student(id), [id]);

  if (loading) return <Loading />;
  if (error || !data) return <ErrorView message={error || 'Không tìm thấy sinh viên'} onRetry={retry} />;
  const { student: s, history } = data;

  return (
    <Page refreshing={refreshing} onRefresh={refresh}>
      <Card style={{ gap: 10 }}>
        <Text style={{ fontSize: 20, fontWeight: '800', color: colors.text }}>{s.name}</Text>
        <InfoRow label="Mã sinh viên" value={s.studentId} />
        <InfoRow label="Khoa" value={s.facultyName} />
        <InfoRow label="Lớp" value={s.className} />
        <InfoRow label="Khóa" value={s.cohort} />
        <InfoRow label="Email" value={s.email} />
      </Card>

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <StatBox label="Đã đăng ký" value={data.joinedCount} />
        <StatBox label="Đã điểm danh" value={data.checkedInCount} tone="good" />
      </View>

      <SectionTitle>Lịch sử tham gia ({history.length})</SectionTitle>
      {history.length === 0 && <Empty text="Chưa đăng ký sự kiện nào" />}
      {history.map((h) => (
        <Card key={h.id} style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontWeight: '800', color: colors.text, flex: 1 }}>{h.eventTitle}</Text>
            {h.status === 'cancelled' ? (
              <Badge label="Đã hủy" color={colors.danger} bg={colors.dangerSoft} />
            ) : h.checkedIn ? (
              <Badge label="Đã điểm danh" color={colors.success} bg={colors.successSoft} />
            ) : (
              <Badge label={h.eventStatus === 'ended' ? 'Vắng mặt' : 'Chưa điểm danh'} color={h.eventStatus === 'ended' ? colors.warning : colors.muted} bg={h.eventStatus === 'ended' ? colors.warningSoft : colors.neutralSoft} />
            )}
          </View>
          <Text style={{ color: colors.muted }}>{fmtDateTime(h.startTime)}{h.location ? ` · ${h.location}` : ''}</Text>
          {!!h.organizationName && <Text style={{ color: colors.muted, fontSize: 12 }}>Đơn vị tổ chức: {h.organizationName}</Text>}
          <Text style={{ color: colors.muted, fontSize: 12 }}>
            Mã vé {h.code} · đăng ký {fmtDateTime(h.createdAt)}
            {h.checkedInAt ? ` · điểm danh ${fmtDateTime(h.checkedInAt)}` : ''}
          </Text>
          <Button title="Xem sự kiện" variant="ghost" small onPress={() => router.push(`/event/${h.eventId}` as any)} />
        </Card>
      ))}
    </Page>
  );
}
