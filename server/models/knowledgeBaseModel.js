import { Schema, model } from "mongoose";

// Article Version Schema for version history
const articleVersionSchema = new Schema({
    versionNumber: {
        type: Number,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    modifiedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    modifiedAt: {
        type: Date,
        default: Date.now
    },
    changeNotes: {
        type: String,
        default: ''
    }
}, { _id: false });

// Knowledge Base Article Schema
const knowledgeBaseArticleSchema = new Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true,
        maxLength: [200, 'Title must be less than 200 characters']
    },
    slug: {
        type: String,
        unique: true,
        lowercase: true
    },
    content: {
        type: String,
        required: [true, 'Content is required']
    },
    excerpt: {
        type: String,
        maxLength: [500, 'Excerpt must be less than 500 characters']
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: [
            'Getting Started',
            'Course Management',
            'User Management',
            'Assessment',
            'Certificates',
            'Reports & Analytics',
            'System Settings',
            'Troubleshooting',
            'Best Practices',
            'General'
        ]
    },
    tags: [{
        type: String,
        trim: true,
        lowercase: true
    }],
    author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['draft', 'published', 'archived'],
        default: 'draft'
    },
    visibility: {
        type: String,
        enum: ['public', 'internal', 'restricted'],
        default: 'internal'
    },
    views: {
        type: Number,
        default: 0
    },
    helpfulCount: {
        type: Number,
        default: 0
    },
    notHelpfulCount: {
        type: Number,
        default: 0
    },
    versions: [articleVersionSchema],
    currentVersion: {
        type: Number,
        default: 1
    },
    relatedArticles: [{
        type: Schema.Types.ObjectId,
        ref: 'KnowledgeBaseArticle'
    }],
    attachments: [{
        name: String,
        url: String,
        type: String,
        size: Number
    }],
    isPinned: {
        type: Boolean,
        default: false
    },
    publishedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

// Generate slug before saving
knowledgeBaseArticleSchema.pre('save', function(next) {
    if (this.isModified('title') && !this.slug) {
        this.slug = this.title
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '') +
            '-' + Date.now();
    }
    next();
});

// Method to create a new version
knowledgeBaseArticleSchema.methods.createVersion = async function(userId, changeNotes = '') {
    const versionData = {
        versionNumber: this.currentVersion,
        title: this.title,
        content: this.content,
        modifiedBy: userId,
        modifiedAt: new Date(),
        changeNotes: changeNotes
    };

    this.versions.push(versionData);
    this.currentVersion += 1;

    // Keep only last 10 versions
    if (this.versions.length > 10) {
        this.versions = this.versions.slice(-10);
    }

    await this.save();
    return this;
};

// Method to restore a version
knowledgeBaseArticleSchema.methods.restoreVersion = async function(versionNumber, userId) {
    const version = this.versions.find(v => v.versionNumber === versionNumber);

    if (!version) {
        throw new Error('Version not found');
    }

    // Save current state as new version before restoring
    await this.createVersion(userId, `Restored from version ${versionNumber}`);

    this.title = version.title;
    this.content = version.content;

    await this.save();
    return this;
};

// Static method to search articles
knowledgeBaseArticleSchema.statics.searchArticles = async function(query, options = {}) {
    const {
        category,
        tags,
        status = 'published',
        page = 1,
        limit = 10
    } = options;

    const filter = { status };

    if (category) {
        filter.category = category;
    }

    if (tags && tags.length > 0) {
        filter.tags = { $in: tags };
    }

    if (query) {
        filter.$or = [
            { title: { $regex: query, $options: 'i' } },
            { content: { $regex: query, $options: 'i' } },
            { tags: { $regex: query, $options: 'i' } }
        ];
    }

    const articles = await this.find(filter)
        .populate('author', 'name email')
        .sort({ isPinned: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

    const total = await this.countDocuments(filter);

    return {
        articles,
        pagination: {
            total,
            page,
            pages: Math.ceil(total / limit),
            limit
        }
    };
};

// Static method to get all categories
knowledgeBaseArticleSchema.statics.getCategories = function() {
    return [
        'Getting Started',
        'Course Management',
        'User Management',
        'Assessment',
        'Certificates',
        'Reports & Analytics',
        'System Settings',
        'Troubleshooting',
        'Best Practices',
        'General'
    ];
};

const KnowledgeBaseArticle = model('KnowledgeBaseArticle', knowledgeBaseArticleSchema);

export default KnowledgeBaseArticle;