'use server';
import { auth, demoBypass, isAllowed } from '@/auth';
import { updateLead } from '@/lib/sheets';
import { revalidatePath } from 'next/cache';

const STATUSES = ['New', 'Replied', 'In DM', 'Not relevant'] as const;
const OWNERS = ['Growth', 'Support', 'Product', ''] as const;

async function guard() {
  if (demoBypass()) return; // the public window is read-only: writes always need a signed-in, allowed user
  const session = await auth();
  if (!isAllowed(session?.user?.email)) throw new Error('Not allowed');
}

export async function setLeadStatus(id: string, status: string) {
  await guard();
  if (!/^[A-Za-z0-9_-]{2,60}$/.test(id) || !(STATUSES as readonly string[]).includes(status)) throw new Error('Invalid input');
  const r = await updateLead(id, { status });
  revalidatePath('/', 'layout');
  return r;
}

export async function setLeadOwner(id: string, owner: string) {
  await guard();
  if (!/^[A-Za-z0-9_-]{2,60}$/.test(id) || !(OWNERS as readonly string[]).includes(owner)) throw new Error('Invalid input');
  const r = await updateLead(id, { owner });
  revalidatePath('/', 'layout');
  return r;
}
