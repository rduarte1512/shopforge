import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { activateSubscription, isValidSubscriptionTier, mapProfileRowToAuthUser } from '@/lib/subscription-db';
import { validMethodForPlan } from '@/lib/subscription-payment-methods';
import { syncClerkSubscriptionMetadata } from '@/lib/clerk-metadata';

// Temporary no-charge access. Only the authenticated account can change its own plan.
export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({error:'Inicia sessão para alterar o plano.'},{status:401});
    if (request.headers.get('sec-fetch-site') === 'cross-site' || !request.headers.get('content-type')?.includes('application/json')) {
      return NextResponse.json({error:'Pedido inválido.'},{status:400});
    }
    const body = await request.json().catch(() => null);
    if (!isValidSubscriptionTier(body?.planId)) return NextResponse.json({error:'Plano inválido.'},{status:400});
    if (!validMethodForPlan(body.planId, body.paymentMethod)) return NextResponse.json({error:'Seleciona um método de pagamento válido.'},{status:400});
    // Reject unexpected fields, including any attempted payment credentials.
    if (Object.keys(body).some(key => key !== 'planId' && key !== 'paymentMethod')) return NextResponse.json({error:'Pedido inválido.'},{status:400});
    const account = await currentUser();
    if (!account || account.id !== userId) return NextResponse.json({error:'Conta indisponível.'},{status:401});
    const profile = await activateSubscription({
      userId,
      tier:body.planId,
      email:account.primaryEmailAddress?.emailAddress ?? account.emailAddresses?.[0]?.emailAddress,
      name:[account.firstName,account.lastName].filter(Boolean).join(' ') || account.username,
    });
    const user = mapProfileRowToAuthUser(profile);
    await syncClerkSubscriptionMetadata({userId,subscriptionTier:user.subscriptionTier,subscriptionStatus:user.subscriptionStatus,role:user.role});
    revalidatePath('/dashboard','layout');
    return NextResponse.json({ok:true,user});
  } catch (error) {
    console.error('Subscription change failed:',error);
    return NextResponse.json({error:'Não foi possível alterar o plano. Tenta novamente.'},{status:500});
  }
}
