import { Router } from "express"
import {
    certificateIssuanceReport,
    courseResultsReport,
    quizPerformanceReport,
    learningProgressReport,
    courseCompletionAnalytics,
    userPerformanceMetrics,
    exportReport
} from "../controller/reportController.js"
import { authorizedRole, isLoggedIn, authorizedPermission } from "../middleware/authMiddleware.js"

const router = Router()

// Quiz performance report - Admin/Trainer/HR only
router.get("/quizzes",
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER'),
    authorizedPermission('report:view'),
    quizPerformanceReport
)

// Certificate issuance report - Admin/Trainer/HR only
router.get("/certificates",
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER'),
    authorizedPermission('report:view'),
    certificateIssuanceReport
)

// Course results report - Admin/Trainer/HR only
router.get("/course/:courseId",
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER'),
    authorizedPermission('report:view'),
    courseResultsReport
)

// Learning Progress Report - Admin view organization-wide progress
router.get("/learning-progress",
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR'),
    authorizedPermission('report:view'),
    learningProgressReport
)

// Course Completion Analytics - Admin/Trainer view
router.get("/course-completion",
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER'),
    authorizedPermission('report:view'),
    courseCompletionAnalytics
)

// User Performance Metrics - Admin view
router.get("/user-performance",
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR'),
    authorizedPermission('report:view'),
    userPerformanceMetrics
)

// Export Report to CSV
router.get("/export/:reportType",
    isLoggedIn,
    authorizedRole('SUPER_ADMIN', 'ADMIN', 'HR', 'TRAINER'),
    authorizedPermission('report:export'),
    exportReport
)

export default router