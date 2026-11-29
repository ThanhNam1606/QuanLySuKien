import { AppText as Text } from '@/components/AppText';
import { useState } from 'react';
import { View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { SCHOOL_EMAIL_DOMAIN } from '@/api/config';
import { AuthApi, EventApi } from '@/api/services';
import AuthShell from '@/components/AuthShell';
import { Button, Chip, Input } from '@/components/ui';
import { useApi } from '@/hooks/useApi';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/store/authStore';
import { useT } from '@/i18n';
import {
  isSchoolEmail,
  isValidClassName,
  normalizeClassName,
  normalizeCohort,
  normalizeStudentId,
  STUDENT_ID_RE,
} from '@/utils/student';

export default function RegisterScreen() {
  const { colors } = useTheme();
  const t = useT();
  const router = useRouter();
  const setSession = useAuth((s) => s.setSession);
  const faculties = useApi(EventApi.faculties, []);
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [facultyId, setFacultyId] = useState('');
  const [className, setClassName] = useState('');
  const [cohort, setCohort] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!name.trim()) return setError(t('Nhập đầy đủ họ tên'));
    if (!STUDENT_ID_RE.test(normalizeStudentId(studentId))) return setError(t('Mã sinh viên gồm 6 đến 12 chữ cái hoặc chữ số'));
    if (!facultyId) return setError(t('Vui lòng chọn khoa'));
    if (!isValidClassName(className)) return setError(t('Lớp không hợp lệ, ví dụ 24IT2'));
    if (!normalizeCohort(cohort)) return setError(t('Khóa không hợp lệ, ví dụ K24'));
    if (!isSchoolEmail(email)) return setError(t('Chỉ đăng ký bằng email trường ({domain})', { domain: SCHOOL_EMAIL_DOMAIN }));
    if (password.length < 6) return setError(t('Mật khẩu tối thiểu 6 ký tự'));
    if (password !== confirm) return setError(t('Mật khẩu nhập lại không khớp'));
    setError('');
    setLoading(true);
    try {
      const { user, token } = await AuthApi.register({
        name,
        email,
        password,
        studentId: normalizeStudentId(studentId),
        facultyId,
        className: normalizeClassName(className),
        cohort: normalizeCohort(cohort),
      });
      await setSession(user, token);
      router.replace(`/${user.role}` as any);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell back title={t('Đăng ký sinh viên')} subtitle={t('Dùng email trường ({domain}) và thông tin sinh viên của bạn', { domain: SCHOOL_EMAIL_DOMAIN })}>
      <Input label={t('Họ và tên')} value={name} onChangeText={setName} placeholder={t('Nguyễn Văn A')} />
      <Input label={t('Mã sinh viên')} value={studentId} onChangeText={setStudentId} autoCapitalize="characters" autoCorrect={false} placeholder="BIT240201" />
      <View style={{ gap: 6 }}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{t('Khoa')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(faculties.data ?? []).map((f) => (
            <Chip key={f.id} label={f.name} active={facultyId === f.id} onPress={() => setFacultyId(f.id)} />
          ))}
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Input label={t('Lớp')} value={className} onChangeText={setClassName} autoCapitalize="characters" autoCorrect={false} placeholder="24IT2" />
        </View>
        <View style={{ flex: 1 }}>
          <Input label={t('Khóa')} value={cohort} onChangeText={setCohort} autoCapitalize="characters" autoCorrect={false} placeholder="K24" />
        </View>
      </View>
      <Input label={t('Email trường')} value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder={`ten${SCHOOL_EMAIL_DOMAIN}`} />
      <Input label={t('Mật khẩu')} value={password} onChangeText={setPassword} secureTextEntry placeholder={t('Tối thiểu 6 ký tự')} />
      <Input label={t('Nhập lại mật khẩu')} value={confirm} onChangeText={setConfirm} secureTextEntry placeholder={t('Nhập lại mật khẩu')} />
      {!!error && <Text style={{ color: colors.danger }}>{error}</Text>}
      <Button title={t('Đăng ký')} onPress={onSubmit} loading={loading} />
      <Link replace href="/(auth)/login" style={{ color: colors.primary, fontWeight: '600', textAlign: 'center' }}>{t('Đã có tài khoản? Đăng nhập')}</Link>
    </AuthShell>
  );
}
