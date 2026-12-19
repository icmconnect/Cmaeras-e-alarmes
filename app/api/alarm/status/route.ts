import { NextResponse } from 'next/server';
import { getAlarmPublicStatus } from '@/lib/alarmStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  const status = getAlarmPublicStatus();
  return NextResponse.json({
    success: true,
    state: {
      status: status.status,
      zone: status.zone,
      partition: status.partition,
      lastUser: status.lastUser,
      lastEventAt: status.lastEventAt,
      logicalOnly: status.logicalOnly,
      lastContactIdCode: status.lastContactIdCode,
    },
    totalEvents: status.totalEvents,
    tokenProtected: status.tokenProtected,
  });
}
