import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from 'date-fns';
import { StudySession } from '../../shared/schema';

export async function getStudyTimeData(view: string, storage: any) {
  const now = new Date();
  let start: Date;
  let end: Date;

  switch (view) {
    case 'daily':
      start = startOfWeek(now);
      end = endOfWeek(now);
      break;
    case 'weekly':
      start = startOfMonth(now);
      end = endOfMonth(now);
      break;
    case 'monthly':
      start = startOfMonth(now);
      end = endOfMonth(now);
      break;
    case 'yearly':
      start = startOfYear(now);
      end = endOfYear(now);
      break;
    default:
      start = startOfDay(now);
      end = endOfDay(now);
  }

  const sessions = await storage.getStudySessions();
  
  // Filter sessions within the date range
  const filteredSessions = sessions.filter((session: StudySession) => {
    const sessionDate = new Date(session.date);
    return sessionDate >= start && sessionDate <= end;
  });

  // Group sessions by date and calculate total duration
  const groupedData = filteredSessions.reduce((acc: any[], session: StudySession) => {
    const date = startOfDay(new Date(session.date)).toISOString();
    const existingEntry = acc.find(entry => entry.date === date);

    if (existingEntry) {
      existingEntry.duration += session.duration;
    } else {
      acc.push({ date, duration: session.duration });
    }

    return acc;
  }, []);

  return groupedData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}