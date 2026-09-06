import { db } from '@/db/drizzle';
import { auth, currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const clerkUser = await currentUser();
    const username =
      clerkUser?.username ||
      clerkUser?.firstName ||
      clerkUser?.emailAddresses[0]?.emailAddress?.split('@')[0] ||
      'Learner';

    // Check if the user exists in the database
    const dbUser = await db.query.users.findFirst({
      where: { clerkId: userId },
    });

    if (!dbUser) {
      return NextResponse.json({
        username,
        level: 1,
        totalXP: 0,
        currentStreak: 0,
        longestStreak: 0,
        nextLevelPoints: 1000,
        courseInProgress: 0,
        completedCourses: 0,
        totalLessonsCompleted: 0,
        todayProgress: 0,
        todayCompleted: 0,
        remainingToday: 3,
        recentActivity: [],
      });
    }

    // Get enrollments
    const allEnrollments = await db.query.enrollments.findMany({
      where: { userId: dbUser.id },
    });

    const completedCourses = allEnrollments.filter(
      (enrollment) => enrollment.completed
    ).length;
    const coursesInProgress = allEnrollments.filter(
      (enrollment) => !enrollment.completed
    ).length;

    // Get completed lessons
    const completedLessons = await db.query.progress.findMany({
      where: { userId: dbUser.id, completed: true },
      with: {
        lesson: {
          with: {
            course: true,
          },
        },
      },
      orderBy: (progress, { desc }) => [desc(progress.completedAt)],
    });

    return NextResponse.json({ username, completedCourses, coursesInProgress });
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch user stats' },
      { status: 500 }
    );
  }
}
