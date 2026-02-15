import express from "express";
import {
    createArticle,
    getAllArticles,
    getArticle,
    updateArticle,
    deleteArticle,
    getArticleVersions,
    restoreVersion,
    rateArticle,
    getCategories,
    searchArticles,
    getManageableArticles
} from "../controller/knowledgeBaseController.js";
import { isLoggedIn, authorizedRole, checkAccountStatus } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes (for authenticated users)
router.get('/articles', isLoggedIn, checkAccountStatus, getAllArticles);
router.get('/articles/search', isLoggedIn, checkAccountStatus, searchArticles);
router.get('/articles/categories', isLoggedIn, checkAccountStatus, getCategories);
router.get('/articles/:id', isLoggedIn, checkAccountStatus, getArticle);

// Management routes (Admin/Trainer/Super Admin)
router.get('/admin/articles', isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN', 'TRAINER'), getManageableArticles);
router.post('/admin/articles', isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN', 'TRAINER'), createArticle);
router.put('/admin/articles/:id', isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN', 'TRAINER'), updateArticle);
router.delete('/admin/articles/:id', isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN'), deleteArticle);

// Version history routes
router.get('/admin/articles/:id/versions', isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN', 'TRAINER'), getArticleVersions);
router.post('/admin/articles/:id/restore', isLoggedIn, checkAccountStatus, authorizedRole('SUPER_ADMIN', 'ADMIN', 'TRAINER'), restoreVersion);

// Rating route (all authenticated users)
router.post('/articles/:id/rate', isLoggedIn, checkAccountStatus, rateArticle);

export default router;