import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { CreateActivityDto } from './dto/create-activity.dto.js';
import { ReviewActivityDto } from './dto/review-activity.dto.js';
import { VerificationStatus } from '../generated/prisma/enums.js';

@Injectable()
export class GreenImpactService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateActivityDto, userId: number) {
    return this.prisma.activitySubmission.create({
      data: {
        ...dto,
        userId,
      },
    });
  }

  async findMyActivities(userId: number) {
    return this.prisma.activitySubmission.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findAll() {
    return this.prisma.activitySubmission.findMany({
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        reviewedBy: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async review(
    id: number,
    dto: ReviewActivityDto,
    adminId: number,
  ) {
    const activity = await this.prisma.activitySubmission.findUnique({
      where: { id },
    });

    if (!activity) {
      throw new NotFoundException('Activity submission not found');
    }

    if (activity.status !== VerificationStatus.PENDING) {
      throw new BadRequestException('This activity has already been reviewed');
    }

    if (
      dto.status === VerificationStatus.PENDING ||
      (dto.status === VerificationStatus.REJECTED &&
        (dto.pointsAwarded ?? 0) > 0)
    ) {
      throw new BadRequestException('Invalid review details');
    }

    return this.prisma.$transaction(async (tx) => {
      const points =
        dto.status === VerificationStatus.APPROVED
          ? (dto.pointsAwarded ?? 0)
          : 0;

      const updatedActivity = await tx.activitySubmission.update({
        where: { id },
        data: {
          status: dto.status,
          pointsAwarded: points,
          reviewedById: adminId,
          reviewedAt: new Date(),
        },
      });

      if (points > 0) {
        const user = await tx.user.update({
          where: { id: activity.userId },
          data: {
            points: { increment: points },
          },
        });

        const achievements = await tx.achievement.findMany({
          where: {
            pointsRequired: { lte: user.points },
          },
        });

        const earned = await tx.userAchievement.findMany({
          where: { userId: activity.userId },
          select: { achievementId: true },
        });

        const earnedIds = new Set(
          earned.map((item) => item.achievementId),
        );

        const newAchievements = achievements
          .filter((item) => !earnedIds.has(item.id))
          .map((item) => ({
            userId: activity.userId,
            achievementId: item.id,
          }));

        if (newAchievements.length > 0) {
          await tx.userAchievement.createMany({
            data: newAchievements,
            skipDuplicates: true,
          });
        }
      }

      return updatedActivity;
    });
  }

  async getLeaderboard() {
    return this.prisma.user.findMany({
      where: { points: { gt: 0 } },
      select: {
        id: true,
        name: true,
        points: true,
      },
      orderBy: { points: 'desc' },
      take: 10,
    });
  }

  async getAchievements() {
    return this.prisma.achievement.findMany({
      orderBy: { pointsRequired: 'asc' },
    });
  }
}