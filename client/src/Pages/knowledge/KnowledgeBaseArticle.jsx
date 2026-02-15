import { useEffect, useState } from 'react';
import { FaThumbsDown, FaThumbsUp } from 'react-icons/fa';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import axiosInstance from '../../Helpers/AxiosInstance';
import HomeLayout from '../../layouts/HomeLayout';

function KnowledgeBaseArticle() {
    const { id } = useParams();
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [rating, setRating] = useState(null);

    useEffect(() => {
        fetchArticle();
    }, [id]);

    const fetchArticle = async () => {
        try {
            const response = await axiosInstance.get(`/knowledge-base/articles/${id}`);
            if (response.data.success) {
                setArticle(response.data.article);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error fetching article');
        } finally {
            setLoading(false);
        }
    };

    const handleRating = async (helpful) => {
        try {
            const response = await axiosInstance.post(`/knowledge-base/articles/${id}/rate`, { helpful });
            if (response.data.success) {
                setArticle(prev => ({
                    ...prev,
                    helpfulCount: response.data.helpfulCount,
                    notHelpfulCount: response.data.notHelpfulCount
                }));
                setRating(helpful);
                toast.success('Thank you for your feedback!');
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error submitting feedback');
        }
    };

    const getCategoryColor = (category) => {
        const colors = {
            'Getting Started': 'badge-info',
            'Course Management': 'badge-success',
            'User Management': 'badge-warning',
            'Assessment': 'badge-error',
            'Certificates': 'badge-primary',
            'Reports & Analytics': 'badge-secondary',
            'System Settings': 'badge-accent',
            'Troubleshooting': 'badge-neutral',
            'Best Practices': 'badge-primary',
            'General': 'badge-ghost'
        };
        return colors[category] || 'badge-ghost';
    };

    if (loading) {
        return (
            <HomeLayout>
                <div className='flex justify-center items-center min-h-[50vh]'>
                    <span className='loading loading-spinner loading-lg text-primary'></span>
                </div>
            </HomeLayout>
        );
    }

    if (!article) {
        return (
            <HomeLayout>
                <div className='flex flex-col items-center justify-center min-h-[50vh]'>
                    <h2 className='text-2xl font-bold text-slate-500'>Article not found</h2>
                    <p className='text-slate-400 mt-2'>The article you're looking for doesn't exist or has been removed.</p>
                </div>
            </HomeLayout>
        );
    }

    return (
        <HomeLayout>
            <div className='flex flex-col gap-6 lg:pt-10 md:pt-10 pt-0 mb-10'>
                <div className='lg:px-16 md:px-16 px-6'>
                    {/* Breadcrumb */}
                    <div className='text-sm text-slate-400 mb-4'>
                        <a href='/knowledge-base' className='hover:text-primary'>Knowledge Base</a>
                        <span className='mx-2'>/</span>
                        <span>{article.category}</span>
                    </div>

                    {/* Category Badge */}
                    <div className='flex items-center gap-2 mb-4'>
                        <span className={`badge ${getCategoryColor(article.category)}`}>
                            {article.category}
                        </span>
                        {article.isPinned && (
                            <span className='badge badge-warning'>Pinned</span>
                        )}
                    </div>

                    {/* Title */}
                    <h1 className='font-bold lg:text-3xl md:text-3xl text-3xl text-slate-500'>
                        {article.title}
                    </h1>

                    {/* Meta Info */}
                    <div className='flex flex-wrap items-center gap-4 mt-4 text-slate-400 text-sm'>
                        <span>By <span className='font-semibold'>{article.author?.name || 'Unknown'}</span></span>
                        <span>•</span>
                        <span>Published: {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString() : 'Draft'}</span>
                        <span>•</span>
                        <span>Views: {article.views}</span>
                    </div>

                    {/* Tags */}
                    {article.tags && article.tags.length > 0 && (
                        <div className='flex flex-wrap gap-2 mt-4'>
                            {article.tags.map(tag => (
                                <span key={tag} className='badge badge-outline'>
                                    #{tag}
                                </span>
                            ))}
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className='lg:px-16 md:px-16 px-6'>
                    <div className='card bg-base-200'>
                        <div className='card-body prose prose-slate max-w-none'>
                            <div dangerouslySetInnerHTML={{ __html: article.content.replace(/\n/g, '<br/>') }} />
                        </div>
                    </div>
                </div>

                {/* Attachments */}
                {article.attachments && article.attachments.length > 0 && (
                    <div className='lg:px-16 md:px-16 px-6'>
                        <h3 className='font-semibold text-lg mb-3'>Attachments</h3>
                        <div className='flex flex-wrap gap-2'>
                            {article.attachments.map((attachment, idx) => (
                                <a
                                    key={idx}
                                    href={attachment.url}
                                    target='_blank'
                                    rel='noopener noreferrer'
                                    className='btn btn-outline btn-sm'
                                >
                                    📎 {attachment.name}
                                </a>
                            ))}
                        </div>
                    </div>
                )}

                {/* Related Articles */}
                {article.relatedArticles && article.relatedArticles.length > 0 && (
                    <div className='lg:px-16 md:px-16 px-6'>
                        <h3 className='font-semibold text-lg mb-3'>Related Articles</h3>
                        <div className='flex flex-col gap-2'>
                            {article.relatedArticles.map(related => (
                                <a
                                    key={related._id}
                                    href={`/knowledge-base/article/${related._id}`}
                                    className='card bg-base-200 hover:bg-base-300 transition-all'
                                >
                                    <div className='card-body py-2 px-4'>
                                        <span className='font-medium'>{related.title}</span>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                )}

                {/* Feedback */}
                <div className='lg:px-16 md:px-16 px-6'>
                    <div className='card bg-base-200'>
                        <div className='card-body items-center text-center'>
                            <h3 className='card-title'>Was this article helpful?</h3>
                            <p className='text-slate-400'>Your feedback helps us improve our knowledge base</p>
                            <div className='flex gap-4 mt-4'>
                                <button
                                    className={`btn ${rating === true ? 'btn-success' : 'btn-outline'}`}
                                    onClick={() => handleRating(true)}
                                    disabled={rating !== null}
                                >
                                    <FaThumbsUp /> Yes ({article.helpfulCount})
                                </button>
                                <button
                                    className={`btn ${rating === false ? 'btn-error' : 'btn-outline'}`}
                                    onClick={() => handleRating(false)}
                                    disabled={rating !== null}
                                >
                                    <FaThumbsDown /> No ({article.notHelpfulCount})
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </HomeLayout>
    );
}

export default KnowledgeBaseArticle;
