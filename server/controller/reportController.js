import createError from "../utils/error.js"
import QuizAttempt from "../models/quizAttemptModel.js"
import Certificate from "../models/certificateModel.js"
import User from "../models/userModel.js"
import Course from "../models/courseModel.js"
import Progress from "../models/progressModel.js"
import { Payment } from "../models/paymentModel.js"
import { Types } from "mongoose"
import { Parser } from 'json2csv'

export const quizPerformanceReport = async(req, res, next) => {
    try {
        const match = {}
        if (req.query.quizId) {
            match.quiz = new Types.ObjectId(req.query.quizId)
        }

        const report = await QuizAttempt.aggregate([
            { $match: match },
            {
                $group: {
                    _id: "$quiz",
                    attempts: { $sum: 1 },
                    passCount: { $sum: { $cond: ["$passed", 1, 0] } },
                    avgScore: { $avg: "$score" },
                    avgMaxScore: { $avg: "$maxScore" }
                }
            },
            {
                $project: {
                    attempts: 1,
                    passCount: 1,
                    passRate: {
                        $cond: [
                            { $eq: ["$attempts", 0] },
                            0,
                            { $multiply: [{ $divide: ["$passCount", "$attempts"] }, 100] }
                        ]
                    },
                    avgScore: 1,
                    avgMaxScore: 1
                }
            },
            {
                $lookup: {
                    from: "quizzes",
                    localField: "_id",
                    foreignField: "_id",
                    as: "quiz"
                }
            },
            { $unwind: { path: "$quiz", preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: "courses",
                    localField: "quiz.course",
                    foreignField: "_id",
                    as: "course"
                }
            },
            { $unwind: { path: "$course", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    attempts: 1,
                    passCount: 1,
                    passRate: 1,
                    avgScore: 1,
                    avgMaxScore: 1,
                    quizTitle: "$quiz.title",
                    courseTitle: "$course.title"
                }
            }
        ])

        res.status(200).json({
            success: true,
            message: "Quiz performance report",
            report
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const certificateIssuanceReport = async(_req, res, next) => {
    try {
        const report = await Certificate.aggregate([{
                $group: {
                    _id: "$course",
                    issuedCount: { $sum: 1 }
                }
            },
            { $sort: { issuedCount: -1 } },
            {
                $lookup: {
                    from: "courses",
                    localField: "_id",
                    foreignField: "_id",
                    as: "course"
                }
            },
            { $unwind: { path: "$course", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    issuedCount: 1,
                    courseTitle: "$course.title"
                }
            }
        ])

        res.status(200).json({
            success: true,
            message: "Certificate issuance report",
            report
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const courseResultsReport = async(req, res, next) => {
    try {
        const { courseId } = req.params
        if (!courseId) {
            return next(createError(400, "courseId is required"))
        }

        const report = await QuizAttempt.aggregate([
            { $match: { course: new Types.ObjectId(courseId) } },
            {
                $group: {
                    _id: "$quiz",
                    attempts: { $sum: 1 },
                    passCount: { $sum: { $cond: ["$passed", 1, 0] } },
                    avgScore: { $avg: "$score" },
                    avgMaxScore: { $avg: "$maxScore" }
                }
            },
            {
                $project: {
                    attempts: 1,
                    passCount: 1,
                    passRate: {
                        $cond: [
                            { $eq: ["$attempts", 0] },
                            0,
                            { $multiply: [{ $divide: ["$passCount", "$attempts"] }, 100] }
                        ]
                    },
                    avgScore: 1,
                    avgMaxScore: 1
                }
            },
            {
                $lookup: {
                    from: "quizzes",
                    localField: "_id",
                    foreignField: "_id",
                    as: "quiz"
                }
            },
            { $unwind: { path: "$quiz", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    attempts: 1,
                    passCount: 1,
                    passRate: 1,
                    avgScore: 1,
                    avgMaxScore: 1,
                    quizTitle: "$quiz.title"
                }
            }
        ])

        res.status(200).json({
            success: true,
            message: "Course results report",
            report
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Learning Progress Report - Admin view organization-wide progress
export const learningProgressReport = async(req, res, next) => {
    try {
        const { courseId, userId, startDate, endDate } = req.query;

        const match = {};

        if (courseId) {
            match.course = new Types.ObjectId(courseId);
        }

        if (userId) {
            match.user = new Types.ObjectId(userId);
        }

        if (startDate || endDate) {
            match.updatedAt = {};
            if (startDate) match.updatedAt.$gte = new Date(startDate);
            if (endDate) match.updatedAt.$lte = new Date(endDate);
        }

        const report = await Progress.aggregate([
            { $match: match },
            {
                $group: {
                    _id: "$user",
                    totalProgress: { $avg: "$progressPercentage" },
                    completedLessons: { $sum: { $cond: ["$completed", 1, 0] } },
                    totalLessons: { $sum: 1 },
                    lastActivity: { $max: "$updatedAt" },
                    coursesEnrolled: { $addToSet: "$course" }
                }
            },
            {
                $project: {
                    totalProgress: { $round: ["$totalProgress", 2] },
                    completedLessons: 1,
                    totalLessons: 1,
                    completionRate: {
                        $round: [
                            { $multiply: [{ $divide: ["$completedLessons", "$totalLessons"] }, 100] },
                            2
                        ]
                    },
                    lastActivity: 1,
                    coursesEnrolled: { $size: "$coursesEnrolled" }
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },
            { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    totalProgress: 1,
                    completedLessons: 1,
                    totalLessons: 1,
                    completionRate: 1,
                    lastActivity: 1,
                    coursesEnrolled: 1,
                    userName: "$user.name",
                    userEmail: "$user.email"
                }
            },
            { $sort: { totalProgress: -1 } }
        ]);

        // Summary stats
        const summary = await Progress.aggregate([
            { $match: match },
            {
                $group: {
                    _id: null,
                    avgProgress: { $avg: "$progressPercentage" },
                    totalEnrollments: { $sum: 1 },
                    completedCount: { $sum: { $cond: ["$completed", 1, 0] } }
                }
            },
            {
                $project: {
                    avgProgress: { $round: ["$avgProgress", 2] },
                    totalEnrollments: 1,
                    completedCount: 1,
                    completionPercentage: {
                        $round: [
                            { $multiply: [{ $divide: ["$completedCount", "$totalEnrollments"] }, 100] },
                            2
                        ]
                    }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            message: "Learning progress report",
            summary: summary[0] || { avgProgress: 0, totalEnrollments: 0, completedCount: 0, completionPercentage: 0 },
            report
        });
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Course Completion Analytics - Admin/Trainer view
export const courseCompletionAnalytics = async(req, res, next) => {
    try {
        const { trainerId } = req.query;

        // Get all published courses
        const courseMatch = { status: 'published' };
        if (trainerId) {
            courseMatch.createdBy = new Types.ObjectId(trainerId);
        }

        const courses = await Course.find(courseMatch).select('_id title createdBy');
        const courseIds = courses.map(c => c._id);

        const report = await Progress.aggregate([
            { $match: { course: { $in: courseIds } } },
            {
                $group: {
                    _id: "$course",
                    totalEnrollments: { $sum: 1 },
                    completedCount: { $sum: { $cond: ["$completed", 1, 0] } },
                    avgProgress: { $avg: "$progressPercentage" },
                    avgCompletionTime: { $avg: "$completedAt" }
                }
            },
            {
                $project: {
                    totalEnrollments: 1,
                    completedCount: 1,
                    completionRate: {
                        $round: [
                            { $multiply: [{ $divide: ["$completedCount", "$totalEnrollments"] }, 100] },
                            2
                        ]
                    },
                    avgProgress: { $round: ["$avgProgress", 2] }
                }
            },
            {
                $lookup: {
                    from: "courses",
                    localField: "_id",
                    foreignField: "_id",
                    as: "course"
                }
            },
            { $unwind: { path: "$course", preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    totalEnrollments: 1,
                    completedCount: 1,
                    completionRate: 1,
                    avgProgress: 1,
                    courseTitle: "$course.title",
                    courseCategory: "$course.category"
                }
            },
            { $sort: { completionRate: -1 } }
        ]);

        // Overall summary
        const overall = await Progress.aggregate([
            { $match: { course: { $in: courseIds } } },
            {
                $group: {
                    _id: null,
                    totalEnrollments: { $sum: 1 },
                    totalCompleted: { $sum: { $cond: ["$completed", 1, 0] } },
                    overallProgress: { $avg: "$progressPercentage" }
                }
            },
            {
                $project: {
                    totalEnrollments: 1,
                    totalCompleted: 1,
                    overallCompletionRate: {
                        $round: [
                            { $multiply: [{ $divide: ["$totalCompleted", "$totalEnrollments"] }, 100] },
                            2
                        ]
                    },
                    overallProgress: { $round: ["$overallProgress", 2] }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            message: "Course completion analytics",
            summary: overall[0] || { totalEnrollments: 0, totalCompleted: 0, overallCompletionRate: 0, overallProgress: 0 },
            report
        });
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// User Performance Metrics - Admin view
export const userPerformanceMetrics = async(req, res, next) => {
    try {
        const { department, role } = req.query;

        const userMatch = {};
        if (department) userMatch.department = department;
        if (role) userMatch.role = role;

        const users = await User.find(userMatch).select('_id name email role department jobTitle');
        const userIds = users.map(u => u._id);

        // Quiz performance per user
        const quizPerformance = await QuizAttempt.aggregate([
            { $match: { user: { $in: userIds } } },
            {
                $group: {
                    _id: "$user",
                    totalQuizzes: { $sum: 1 },
                    passedQuizzes: { $sum: { $cond: ["$passed", 1, 0] } },
                    avgScore: { $avg: "$score" },
                    avgMaxScore: { $avg: "$maxScore" },
                    totalScore: { $sum: "$score" }
                }
            },
            {
                $project: {
                    totalQuizzes: 1,
                    passedQuizzes: 1,
                    passRate: {
                        $round: [
                            { $multiply: [{ $divide: ["$passedQuizzes", "$totalQuizzes"] }, 100] },
                            2
                        ]
                    },
                    avgScore: { $round: ["$avgScore", 2] },
                    avgMaxScore: { $round: ["$avgMaxScore", 2] },
                    scorePercentage: {
                        $round: [
                            { $multiply: [{ $divide: ["$avgScore", "$avgMaxScore"] }, 100] },
                            2
                        ]
                    }
                }
            }
        ]);

        // Certificate count per user
        const certificateCount = await Certificate.aggregate([
            { $match: { user: { $in: userIds } } },
            {
                $group: {
                    _id: "$user",
                    certificatesEarned: { $sum: 1 }
                }
            }
        ]);

        // Course progress per user
        const courseProgress = await Progress.aggregate([
            { $match: { user: { $in: userIds } } },
            {
                $group: {
                    _id: "$user",
                    coursesEnrolled: { $sum: 1 },
                    coursesCompleted: { $sum: { $cond: ["$completed", 1, 0] } },
                    avgProgress: { $avg: "$progressPercentage" }
                }
            },
            {
                $project: {
                    coursesEnrolled: 1,
                    coursesCompleted: 1,
                    avgProgress: { $round: ["$avgProgress", 2] }
                }
            }
        ]);

        // Merge all data
        const report = users.map(user => {
            const quiz = quizPerformance.find(q => q._id.toString() === user._id.toString()) || {};
            const cert = certificateCount.find(c => c._id.toString() === user._id.toString()) || {};
            const prog = courseProgress.find(p => p._id.toString() === user._id.toString()) || {};

            return {
                userId: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                department: user.department || 'N/A',
                jobTitle: user.jobTitle || 'N/A',
                totalQuizzes: quiz.totalQuizzes || 0,
                passedQuizzes: quiz.passedQuizzes || 0,
                quizPassRate: quiz.passRate || 0,
                avgQuizScore: quiz.scorePercentage || 0,
                certificatesEarned: cert.certificatesEarned || 0,
                coursesEnrolled: prog.coursesEnrolled || 0,
                coursesCompleted: prog.coursesCompleted || 0,
                avgCourseProgress: prog.avgProgress || 0
            };
        });

        res.status(200).json({
            success: true,
            message: "User performance metrics",
            report
        });
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Export Report to CSV
export const exportReport = async(req, res, next) => {
    try {
        const { reportType } = req.params;
        const { format = 'csv' } = req.query;

        let reportData = [];
        let fields = [];

        switch (reportType) {
            case 'learning-progress':
                const progressReport = await learningProgressReport(req, res, () => {});
                reportData = progressReport.report || [];
                fields = ['userName', 'userEmail', 'totalProgress', 'completedLessons', 'totalLessons', 'completionRate', 'coursesEnrolled', 'lastActivity'];
                break;

            case 'course-completion':
                const completionReport = await courseCompletionAnalytics(req, res, () => {});
                reportData = completionReport.report || [];
                fields = ['courseTitle', 'courseCategory', 'totalEnrollments', 'completedCount', 'completionRate', 'avgProgress'];
                break;

            case 'user-performance':
                const perfReport = await userPerformanceMetrics(req, res, () => {});
                reportData = perfReport.report || [];
                fields = ['name', 'email', 'role', 'department', 'jobTitle', 'totalQuizzes', 'passedQuizzes', 'quizPassRate', 'avgQuizScore', 'certificatesEarned', 'coursesEnrolled', 'coursesCompleted', 'avgCourseProgress'];
                break;

            default:
                return next(createError(400, 'Invalid report type'));
        }

        if (format === 'csv') {
            const parser = new Parser({ fields });
            const csv = parser.parse(reportData);

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=${reportType}-report.csv`);
            return res.send(csv);
        }

        res.status(200).json({
            success: true,
            report: reportData
        });
    } catch (error) {
        return next(createError(500, error.message))
    }
}