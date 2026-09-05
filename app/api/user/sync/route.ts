import { db } from '@/db/drizzle';
import { users } from '@/db/schema';
import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';

export async function POST() {
  try {
    const { userId } = await auth();
    const clerkUser = await currentUser();

    if (!userId || !clerkUser) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Check if the user exists in the database
    const existingUser = await db.query.users.findFirst({
      where: { clerkId: userId },
    });

    // Get email address from the logged-in user
    const email = clerkUser.emailAddresses[0]?.emailAddress ?? '';
    const name = clerkUser.firstName
      ? `${clerkUser.firstName} ${clerkUser.lastName ?? ''}`.trim()
      : (clerkUser.username ?? email?.split('@')[0] ?? 'Learner');

    if (!existingUser) {
      const [newUser] = await db
        .insert(users)
        .values({
          clerkId: userId,
          email,
          name,
          username: clerkUser.username ?? email?.split('@')[0],
          avatarUrl: clerkUser.imageUrl ?? '',
          points: 0,
          level: 1,
          currentStreak: 0,
          longestStreak: 0,
          lastActive: new Date(),
        })
        .returning();
      return NextResponse.json(
        { success: true, user: newUser, message: 'User created successfully' },
        { status: 200 }
      );
    } else {
      const [updatedUser] = await db
        .update(users)
        .set({
          email,
          name,
          username: clerkUser.username ?? email?.split('@')[0],
          avatarUrl: clerkUser.imageUrl ?? '',
          updatedAt: new Date(),
        })
        .where(eq(users.clerkId, userId))
        .returning();

      return NextResponse.json(
        {
          success: true,
          user: updatedUser,
          message: 'User updated successfully',
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('[USER_SYNC]:', error);
    return NextResponse.json(
      { error: 'Failed to sync user', details: error },
      { status: 500 }
    );
  }
}
