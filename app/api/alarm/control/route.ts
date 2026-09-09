import { NextRequest, NextResponse } from 'next/server';
import { fetchHDD } from '@/lib/hddService';
import { withExponentialBackoff } from '@/lib/resilience';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { command, addressId, idempotencyKey } = body;

    const executeCommand = async () => {
      return await fetchHDD(`https://hddmaster.com.br/${addressId}`, {
        method: 'POST',
        headers: { 'X-Idempotency-Key': idempotencyKey },
        body: JSON.stringify({ command })
      });
    };

    const result = await withExponentialBackoff(executeCommand);
    return NextResponse.json(result);

  } catch (error: any) {
    if (error.code === 'ETIMEDOUT' || error.httpStatus === 504) {
      // Reconciliação
      try {
        const addressId = (await req.clone().json()).addressId;
        const command = (await req.clone().json()).command;
        
        const currentStatus = await fetchHDD(`https://hddmaster.com.br/${addressId}/status`);
        
        if (currentStatus.state === command) {
          return NextResponse.json({ 
            success: true, 
            reconciled: true, 
            message: "Estado reconciliado com sucesso após timeout." 
          });
        }
      } catch (reconcileError) {
        return NextResponse.json({ error: "Falha crítica no comando do alarme e erro na reconciliação." }, { status: 502 });
      }
    }
    
    return NextResponse.json({ error: error.message }, { status: error.httpStatus || 500 });
  }
}
