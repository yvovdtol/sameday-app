import { devWarn } from '@/utils/log';
import { useCallback, useState } from 'react';
import { exportJson, exportText } from '@/domain/exportData';
import { shareTextFile } from '@/services/exportFile';
import { formatDate, todayISO } from '@/utils/date';
import { useApp } from './AppProvider';

/** Export all data (JSON) or the memories as readable text via the share sheet. */
export function useExport() {
  const { data, t, locale, dateLocale } = useApp();
  const [failed, setFailed] = useState(false);
  const run = useCallback(
    async (kind: 'json' | 'text') => {
      setFailed(false);
      try {
        const stamp = todayISO();
        if (kind === 'json') {
          await shareTextFile(`sameday-${stamp}.json`, exportJson(data), 'application/json', t('settings.exportJson'));
        } else {
          const text = exportText(data, locale, {
            title: t('export.title'),
            highlights: t('export.highlights'),
            age: (age) => t('common.yearsShort', { age }),
            formatDate: (iso) => formatDate(iso, dateLocale),
          });
          await shareTextFile(`sameday-${stamp}.txt`, text, 'text/plain', t('settings.exportText'));
        }
      } catch (err) {
        devWarn('Export failed', err);
        setFailed(true);
      }
    },
    [data, t, locale, dateLocale],
  );
  return { exportAs: run, failed };
}
