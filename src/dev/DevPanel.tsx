import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Card } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';
import { RESURFACE_DAYS } from '@/domain/questionEngine';
import { useApp } from '@/state/AppProvider';
import { daysBetween, getDayOffset, setDayOffset, todayISO } from '@/utils/date';
import { DEV_TOOLS_ENABLED } from './devTools';

/**
 * Developer test for returning questions: jump half a year or a year ahead,
 * so a question the family answered before comes back today. Answers given
 * while "travelling" are saved on the simulated date: use the sample family.
 * Not translated on purpose: it never reaches the public app.
 */
export function DevPanel() {
  const { data, actions } = useApp();
  const [offset, setOffset] = useState(getDayOffset());
  if (!DEV_TOOLS_ENABLED) return null;
  const jump = (days: number) => {
    setDayOffset(days);
    setOffset(days);
    const today = todayISO();
    // Make the test predictable: today gets the most recent answered question
    // whose period has passed, so the reveal can be tried straight away.
    const period = RESURFACE_DAYS[data.settings.resurfaceAfter ?? 'year'];
    const due = data.entries
      .filter((e) => e.answers.some((a) => a.answer) && daysBetween(e.date, today) >= period)
      .sort((a, b) => (a.date < b.date ? 1 : -1))[0];
    if (days && due && !data.entries.some((e) => e.date === today)) actions.chooseQuestion(today, due.questionId);
    router.replace('/today');
  };
  return (
    <Card tone="muted" style={{ gap: spacing.sm, borderWidth: 1, borderColor: colors.lineStrong, borderStyle: 'dashed' }}>
      <AppText variant="overline" color={colors.inkMuted}>
        Ontwikkeltest · niet in de publieke app
      </AppText>
      <AppText variant="body" color={colors.inkSoft}>
        Simuleer terugkerende vragen zonder te wachten. De app doet alsof het nu {todayISO()} is
        {offset ? ` (+${offset} dagen)` : ' (echte datum)'}. Antwoorden worden op die datum bewaard: gebruik het voorbeeldgezin.
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        <Button small variant="secondary" label="+ halfjaar" onPress={() => jump(182)} />
        <Button small variant="secondary" label="+ jaar" onPress={() => jump(365)} />
        <Button small variant="secondary" label="+ 2 jaar" onPress={() => jump(730)} />
        {offset ? <Button small variant="ghost" label="Terug naar vandaag" onPress={() => jump(0)} /> : null}
      </View>
    </Card>
  );
}
