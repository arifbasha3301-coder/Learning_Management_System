import createError from "../utils/error.js";
import KnowledgeBaseArticle from "../models/knowledgeBaseModel.js";

// Create a new knowledge base article
export const createArticle = async(req, res, next) => {
    try {
        const { title, content, excerpt, category, tags, status, visibility, relatedArticles, attachments } = req.body;

        if (!title || !content || !category) {
            return next(createError(400, 'Title, content, and category are required'));
        }

        const article = new KnowledgeBaseArticle({
            title,
            content,
            excerpt,
            category,
            tags: tags || [],
            author: req.user.id,
            status: status || 'draft',
            visibility: visibility || 'internal',
            relatedArticles: relatedArticles || [],
            attachments: attachments || [],
            publishedAt: status === 'published' ? new Date() : null
        });

        // Create initial version
        await article.createVersion(req.user.id, 'Initial version');

        await article.save();

        res.status(201).json({
            success: true,
            message: 'Article created successfully',
            article
        });
    } catch (error) {
        return next(createError(500, error.message));
    }
};

// Get all articles (with filters)
export const getAllArticles = async(req, res, next) => {
    try {
        const { page = 1, limit = 10, category, status, search, tags } = req.query;

        const options = {
            page: parseInt(page),
            limit: parseInt(limit),
            category,
            status: status || 'published',
            tags: tags ? tags.split(',') : undefined
        };

        const result = await KnowledgeBaseArticle.searchArticles(search, options);

        res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        return next(createError(500, error.message));
    }
};

// Get articles for management (admin/trainer sees all including drafts)
export const getManageableArticles = async(req, res, next) => {
    try {
        const { page = 1, limit = 10, category, status, search } = req.query;

        const filter = {};

        if (category) filter.category = category;
        if (status) filter.status = status;
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { content: { $regex: search, $options: 'i' } }
            ];
        }

        const articles = await KnowledgeBaseArticle.find(filter)
            .populate('author', 'name email')
            .sort({ isPinned: -1, createdAt: -1 })
            .skip((parseInt(page) - 1) * parseInt(limit))
            .limit(parseInt(limit));

        const total = await KnowledgeBaseArticle.countDocuments(filter);

        res.status(200).json({
            success: true,
            articles,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / parseInt(limit)),
                limit: parseInt(limit)
            }
        });
    } catch (error) {
        return next(createError(500, error.message));
    }
};

// Get single article by ID or slug
export const getArticle = async(req, res, next) => {
    try {
        const { id } = req.params;

        const article = await KnowledgeBaseArticle.findOne({
                $or: [
                    { _id: id },
                    { slug: id }
                ]
            })
            .populate('author', 'name email')
            .populate('relatedArticles', 'title slug');

        if (!article) {
            return next(createError(404, 'Article not found'));
        }

        // Increment views
        article.views += 1;
        await article.save();

        res.status(200).json({
            success: true,
            article
        });
    } catch (error) {
        return next(createError(500, error.message));
    }
};

// Update article
export const updateArticle = async(req, res, next) => {
    try {
        const { id } = req.params;
        const { title, content, excerpt, category, tags, status, visibility, relatedArticles, attachments, changeNotes } = req.body;

        const article = await KnowledgeBaseArticle.findById(id);

        if (!article) {
            return next(createError(404, 'Article not found'));
        }

        // Track changes for version history
        const hasContentChanges = title !== article.title || content !== article.content;

        // Update fields
        if (title) article.title = title;
        if (content) article.content = content;
        if (excerpt !== undefined) article.excerpt = excerpt;
        if (category) article.category = category;
        if (tags) article.tags = tags;
        if (status) {
            article.status = status;
            if (status === 'published' && !article.publishedAt) {
                article.publishedAt = new Date();
            }
        }
        if (visibility) article.visibility = visibility;
        if (relatedArticles) article.relatedArticles = relatedArticles;
        if (attachments) article.attachments = attachments;

        // Create version if content changed
        if (hasContentChanges) {
            await article.createVersion(req.user.id, changeNotes || 'Content updated');
        }

        await article.save();

        res.status(200).json({
            success: true,
            message: 'Article updated successfully',
            article
        });
    } catch (error) {
        return next(createError(500, error.message));
    }
};

// Delete article
export const deleteArticle = async(req, res, next) => {
    try {
        const { id } = req.params;

        const article = await KnowledgeBaseArticle.findByIdAndDelete(id);

        if (!article) {
            return next(createError(404, 'Article not found'));
        }

        res.status(200).json({
            success: true,
            message: 'Article deleted successfully'
        });
    } catch (error) {
        return next(createError(500, error.message));
    }
};

// Restore article version
export const restoreVersion = async(req, res, next) => {
    try {
        const { id } = req.params;
        const { versionNumber } = req.body;

        const article = await KnowledgeBaseArticle.findById(id);

        if (!article) {
            return next(createError(404, 'Article not found'));
        }

        await article.restoreVersion(versionNumber, req.user.id);

        res.status(200).json({
            success: true,
            message: `Article restored to version ${versionNumber}`,
            article
        });
    } catch (error) {
        return next(createError(500, error.message));
    }
};

// Get article versions
export const getArticleVersions = async(req, res, next) => {
    try {
        const { id } = req.params;

        const article = await KnowledgeBaseArticle.findById(id)
            .select('versions currentVersion title')
            .populate('versions.modifiedBy', 'name email');

        if (!article) {
            return next(createError(404, 'Article not found'));
        }

        res.status(200).json({
            success: true,
            versions: article.versions,
            currentVersion: article.currentVersion,
            title: article.title
        });
    } catch (error) {
        return next(createError(500, error.message));
    }
};

// Rate article (helpful/not helpful)
export const rateArticle = async(req, res, next) => {
    try {
        const { id } = req.params;
        const { helpful } = req.body;

        const article = await KnowledgeBaseArticle.findById(id);

        if (!article) {
            return next(createError(404, 'Article not found'));
        }

        if (helpful) {
            article.helpfulCount += 1;
        } else {
            article.notHelpfulCount += 1;
        }

        await article.save();

        res.status(200).json({
            success: true,
            message: 'Thank you for your feedback',
            helpfulCount: article.helpfulCount,
            notHelpfulCount: article.notHelpfulCount
        });
    } catch (error) {
        return next(createError(500, error.message));
    }
};

// Get article categories
export const getCategories = async(req, res, next) => {
    try {
        const categories = KnowledgeBaseArticle.getCategories();

        // Get count for each category
        const categoryCounts = await KnowledgeBaseArticle.aggregate([
            { $match: { status: 'published' } },
            { $group: { _id: '$category', count: { $sum: 1 } } }
        ]);

        const categoryData = categories.map(cat => ({
            name: cat,
            count: (categoryCounts.find(c => c._id === cat) || {}).count || 0
        }));

        res.status(200).json({
            success: true,
            categories: categoryData
        });
    } catch (error) {
        return next(createError(500, error.message));
    }
};

// Search articles
export const searchArticles = async(req, res, next) => {
    try {
        const { q, page = 1, limit = 10 } = req.query;

        if (!q) {
            return next(createError(400, 'Search query is required'));
        }

        const result = await KnowledgeBaseArticle.searchArticles(q, {
            page: parseInt(page),
            limit: parseInt(limit),
            status: 'published'
        });

        res.status(200).json({
            success: true,
            query: q,
            ...result
        });
    } catch (error) {
        return next(createError(500, error.message));
    }
};