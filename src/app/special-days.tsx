import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/avatars/Avatar';
import { FadeIn } from '@/components/FadeIn';
import { SameDayIcon, type IconName } from '@/components/icons/SameDayIcon';
import { SPECIAL_DAY_ICONS } from '@/components/icons/semantic';
import { AppText, Button, Card, Chip, ChipGroup, Icon, IconButton, PressableScale, Screen, Stepper, TextField } from '@/components/ui';
import { activeMembers } from '@/domain/family';
import { nextSpecialDate } from '@/domain/questionEngine';
import type { SpecialDay, SpecialDayKind } from '@/domain/types';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { addDays, formatDate, todayISO } from '@/utils/date';
import { createId } from '@/utils/random';
import { goBack } from '@/utils/navigation';

const KINDS: { kind: SpecialDayKind; icon: IconName }[] = [
  { kind: 'birthday', icon: 'cake' },
  { kind: 'vacation', icon: 'suitcase' },
  { kind: 'anniversary', icon: 'rings' },
  { kind: 'schoolStart', icon: 'backpack' },
  { kind: 'schoolEnd', icon: 'school' },
  { kind: 'custom', icon: 'calendarHeart' },
];

const pad = (n: number) => String(n).padStart(2, '0');
const daysInMonth = (month: number) => new Date(2024, month, 0).getDate(); // leap year: 29 Feb allowed

/**
 * Family days with their own question: birthdays, vacations, anniversaries
 * and days the family adds itself. Birthdays store only day and month –
 * never a full date of birth.
 */
export default function SpecialDaysScreen() {
  const { data, t, dateLocale, actions } = useApp();
  const today = todayISO();
  const members = activeMembers(data.family);
  const days = useMemo(
    () =>
      [...data.specialDays]
        .map((d) => ({ day: d, next: nextSpecialDate(d, today) }))
        .filter((x) => x.next)
        .sort((a, b) => (a.next! < b.next! ? -1 : 1)),
    [data.specialDays, today],
  );

  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<SpecialDayKind>('birthday');
  const [memberId, setMemberId] = useState<string | null>(members[0]?.id ?? null);
  const [title, setTitle] = useState('');
  const [month, setMonth] = useState(Number(today.slice(5, 7)));
  const [day, setDay] = useState(Number(today.slice(8, 10)));
  const [length, setLength] = useState(7);
  const maxDay = daysInMonth(month);
  const safeDay = Math.min(day, maxDay);

  const monthName = (m: number) => formatDate(`2024-${pad(m)}-01`, dateLocale, { month: 'long' });
  const titleOf = (d: SpecialDay) => {
    if (d.kind === 'birthday') {
      const m = data.family?.members.find((x) => x.id === d.memberId);
      return m ? t('specialDays.birthdayOf', { name: m.firstName }) : t('specialDays.birthday');
    }
    if ((d.kind === 'schoolStart' || d.kind === 'schoolEnd') && d.title) return `${t(`specialDays.${d.kind}`)} · ${d.title}`;
    return d.title || t(`specialDays.${d.kind}`);
  };

  const save = () => {
    const mmdd = `${pad(month)}-${pad(safeDay)}`;
    let next: SpecialDay;
    if (kind === 'vacation') {
      // The next time this day and month come around.
      const year = Number(today.slice(0, 4));
      const start = `${year}-${mmdd}` < today ? `${year + 1}-${mmdd}` : `${year}-${mmdd}`;
      next = { id: createId(), kind, title: title.trim(), date: start, until: addDays(start, length - 1) };
    } else if (kind === 'birthday') {
      if (!memberId) return;
      next = { id: createId(), kind, title: '', date: mmdd, memberId };
    } else {
      next = { id: createId(), kind, title: title.trim(), date: mmdd };
    }
    actions.saveSpecialDays([...data.specialDays.filter((d) => !(kind === 'birthday' && d.kind === 'birthday' && d.memberId === memberId)), next]);
    setAdding(false);
    setTitle('');
  };

  const remove = (id: string) => actions.saveSpecialDays(data.specialDays.filter((d) => d.id !== id));

  return (
    <Screen>
      <View style={styles.topBar}>
        <IconButton icon="chevronLeft" label={t('common.back')} onPress={() => goBack()} />
      </View>
      <FadeIn index={0} style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('specialDays.title')}</AppText>
        <AppText color={colors.inkSoft}>{t('specialDays.body')}</AppText>
      </FadeIn>

      <FadeIn index={1} style={{ gap: spacing.sm }}>
        {days.length === 0 && !adding ? (
          <Card tone="muted">
            <AppText color={colors.inkSoft}>{t('specialDays.empty')}</AppText>
          </Card>
        ) : null}
        {days.map(({ day: d, next }) => (
          <Card key={d.id} style={styles.row}>
            {d.kind === 'birthday' && data.family?.members.find((m) => m.id === d.memberId) ? (
              <Avatar member={data.family.members.find((m) => m.id === d.memberId)!} size={36} />
            ) : (
              <SameDayIcon name={SPECIAL_DAY_ICONS[d.kind]} size={32} variant="duo" />
            )}
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="bodyStrong">{titleOf(d)}</AppText>
              <AppText variant="caption" color={colors.inkMuted}>
                {d.kind === 'vacation'
                  ? `${formatDate(d.date, dateLocale, { day: 'numeric', month: 'short' })} – ${formatDate(d.until ?? d.date, dateLocale, { day: 'numeric', month: 'short', year: 'numeric' })}`
                  : `${formatDate(`2024-${d.date.slice(-5)}`, dateLocale, { day: 'numeric', month: 'long' })} · ${t('specialDays.yearly')}`}
                {next === today ? ` · ${t('common.today')}` : ''}
              </AppText>
            </View>
            <PressableScale onPress={() => remove(d.id)} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('specialDays.remove', { name: titleOf(d) })}>
              <Icon name="trash" size={18} color={colors.inkFaint} />
            </PressableScale>
          </Card>
        ))}
      </FadeIn>

      {adding ? (
        <FadeIn index={0}>
          <Card style={{ gap: spacing.md }}>
            <ChipGroup>
              {KINDS.map((k) => (
                <Chip
                  key={k.kind}
                  label={t(`specialDays.${k.kind}`)}
                  selected={kind === k.kind}
                  onPress={() => setKind(k.kind)}
                  leading={<SameDayIcon name={k.icon} size={18} variant={kind === k.kind ? 'line' : 'duo'} color={kind === k.kind ? colors.onAccent : colors.ink} />}
                />
              ))}
            </ChipGroup>

            {kind === 'birthday' ? (
              <View style={{ gap: spacing.xs }}>
                <AppText variant="overline" color={colors.inkMuted}>
                  {t('specialDays.whose')}
                </AppText>
                <ChipGroup>
                  {members.map((m) => (
                    <Chip key={m.id} label={m.firstName} selected={memberId === m.id} onPress={() => setMemberId(m.id)} leading={<Avatar member={m} size={22} />} />
                  ))}
                </ChipGroup>
                <AppText variant="caption" color={colors.inkMuted}>
                  {t('specialDays.birthdayPrivacy')}
                </AppText>
              </View>
            ) : (
              <TextField
                label={t('specialDays.name')}
                value={title}
                onChangeText={setTitle}
                placeholder={t(
                  `specialDays.placeholder${kind === 'vacation' ? 'Vacation' : kind === 'anniversary' ? 'Anniversary' : kind === 'schoolStart' || kind === 'schoolEnd' ? 'School' : 'Custom'}`,
                )}
                maxLength={60}
              />
            )}

            <View style={{ gap: spacing.xs }}>
              <AppText variant="overline" color={colors.inkMuted}>
                {kind === 'vacation' ? t('specialDays.firstDay') : t('specialDays.date')}
              </AppText>
              <View style={styles.dateRow}>
                <Stepper value={safeDay} onChange={setDay} min={1} max={maxDay} label={t('specialDays.day')} />
                <Stepper value={month} onChange={setMonth} min={1} max={12} format={monthName} label={t('specialDays.month')} />
              </View>
            </View>
            {kind === 'vacation' ? (
              <View style={{ gap: spacing.xs }}>
                <AppText variant="overline" color={colors.inkMuted}>
                  {t('specialDays.length')}
                </AppText>
                <Stepper value={length} onChange={setLength} min={1} max={60} format={(n) => t('specialDays.days', { count: n })} label={t('specialDays.length')} />
              </View>
            ) : null}

            <View style={styles.actions}>
              <Button variant="ghost" label={t('common.cancel')} onPress={() => setAdding(false)} />
              <Button label={t('common.save')} icon="check" onPress={save} disabled={kind === 'birthday' && !memberId} style={{ flex: 1 }} />
            </View>
          </Card>
        </FadeIn>
      ) : (
        <Button variant="secondary" icon="plus" iconPosition="left" label={t('specialDays.add')} onPress={() => setAdding(true)} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md },
  dateRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  actions: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
});
