import {useEffect, useState} from 'react';
import {
  getInitialDateRange,
  parseDateKey,
  PeriodType,
  PresetPeriod,
  toDateKey,
} from '../../personal-feed/model/dateRange';

interface UseFriendFeedDateRangeOptions {
  calendarOpen: boolean;
}

export function useFriendFeedDateRange({
  calendarOpen,
}: UseFriendFeedDateRangeOptions) {
  const [initialRange] = useState(getInitialDateRange);
  const [period, setPeriod] = useState<PeriodType>('week');
  const [rangeStart, setRangeStart] = useState(initialRange.start);
  const [rangeEnd, setRangeEnd] = useState(initialRange.end);
  const [draftPeriod, setDraftPeriod] = useState<PeriodType>('week');
  const [draftStart, setDraftStart] = useState(initialRange.start);
  const [draftEnd, setDraftEnd] = useState<string | null>(initialRange.end);
  const [draftYear, setDraftYear] = useState(
    () => parseDateKey(initialRange.start).year,
  );
  const [draftMonth, setDraftMonth] = useState(
    () => parseDateKey(initialRange.start).month,
  );

  useEffect(() => {
    if (!calendarOpen) {
      return;
    }

    const displayDate = parseDateKey(rangeEnd);
    setDraftPeriod(period);
    setDraftStart(rangeStart);
    setDraftEnd(rangeEnd);
    setDraftYear(displayDate.year);
    setDraftMonth(displayDate.month);
  }, [calendarOpen, period, rangeEnd, rangeStart]);

  const selectPreset = (nextPeriod: PresetPeriod) => {
    const today = new Date();
    let start = new Date(today);
    let end = new Date(today);
    if (nextPeriod === 'week') {
      start.setDate(today.getDate() - 6);
    }
    if (nextPeriod === 'month') {
      start = new Date(today.getFullYear(), today.getMonth(), 1);
      end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    }

    setDraftPeriod(nextPeriod);
    setDraftStart(
      toDateKey(start.getFullYear(), start.getMonth() + 1, start.getDate()),
    );
    setDraftEnd(
      toDateKey(end.getFullYear(), end.getMonth() + 1, end.getDate()),
    );
    setDraftYear(today.getFullYear());
    setDraftMonth(today.getMonth() + 1);
  };

  const selectRangeDay = (day: string) => {
    const selectedDate = toDateKey(draftYear, draftMonth, Number(day));
    setDraftPeriod('custom');
    if (draftEnd) {
      setDraftStart(selectedDate);
      setDraftEnd(null);
    } else if (selectedDate < draftStart) {
      setDraftEnd(draftStart);
      setDraftStart(selectedDate);
    } else {
      setDraftEnd(selectedDate);
    }
  };

  const applyDateRange = () => {
    setPeriod(draftPeriod);
    setRangeStart(draftStart);
    setRangeEnd(draftEnd ?? draftStart);
  };

  return {
    applyDateRange,
    draftEnd,
    draftMonth,
    draftPeriod,
    draftStart,
    draftYear,
    rangeEnd,
    rangeStart,
    selectPreset,
    selectRangeDay,
    setDraftMonth,
    setDraftYear,
  };
}
