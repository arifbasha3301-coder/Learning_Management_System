import { useEffect, useState } from 'react';
import { FaBook, FaEye, FaSearch, FaThumbsDown, FaThumbsUp } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

import axiosInstance from '../../Helpers/AxiosInstance';
import HomeLayout from '../../layouts/HomeLayout';

function KnowledgeBaseList() {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [pagination, setPagination] = useState({
        page: 1,
        pages: 1,
        total: 0
    });

    const categoriesList = [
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

    const fetchArticles = async (page = 1) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page,
                limit: 10
            });

            if (search) params.append('search', search);
            if (selectedCategory) params.append('category', selectedCategory);

            const response = await axiosInstance.get(`/knowledge-base/articles?${params}`);
            if (response.data.success) {
                setArticles(response.data.articles);
                setPagination(response.data.pagination);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error fetching articles');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchArticles(1);
    }, []);

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            fetchArticles(1);
        }, 500);

        return () => clearTimeout(delaySearch);
    }, [search, selectedCategory]);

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

    return (
        <HomeLayout>
            <div className='flex flex-col gap-6 lg:pt-10 md:pt-10 pt-0 mb-10'>
                <div className='lg:px-16 md:px-16 px-6'>
                    <h1 className='font-bold lg:text-3xl md:text-3xl text-3xl text-slate-500 flex items-center gap-3'>
                        <FaBook className='text-blue-500' /> Knowledge Base
                    </h1>
                    <p className='text-slate-400 mt-2'>Find answers to your questions in our knowledge base</p>
                </div>

                {/* Search and Filters */}
                <div className='lg:px-16 md:px-16 px-6'>
                    <div className='flex flex-col md:flex-row gap-4'>
                        <div className='flex-1 relative'>
                            <input
                                type='text'
                                placeholder='Search articles by keyword...'
                                className='input input-bordered w-full pl-10'
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            <FaSearch className='absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400' />
                        </div>
                        <select
                            className='select select-bordered md:w-64'
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value=''>All Categories</option>
                            {categoriesList.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Categories Quick Links */}
                <div className='lg:px-16 md:px-16 px-6'>
                    <div className='flex flex-wrap gap-2'>
                        <button
                            className={`badge badge-lg ${selectedCategory === '' ? 'badge-primary' : 'badge-outline'} cursor-pointer`}
                            onClick={() => setSelectedCategory('')}
                        >
                            All
                        </button>
                        {categoriesList.map(cat => (
                            <button
                                key={cat}
                                className={`badge badge-lg ${selectedCategory === cat ? 'badge-primary' : 'badge-outline'} cursor-pointer`}
                                onClick={() => setSelectedCategory(cat)}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Articles List */}
                <div className='lg:px-16 md:px-16 px-6'>
                    {loading ? (
                        <div className='flex justify-center py-12'>
                            <span className='loading loading-spinner loading-lg text-primary'></span>
                        </div>
                    ) : articles.length === 0 ? (
                        <div className='text-center py-12 text-slate-400'>
                            <FaBook className='text-6xl mx-auto mb-4 opacity-50' />
                            <p className='text-xl'>No articles found</p>
                            <p className='text-sm mt-2'>Try adjusting your search or filters</p>
                        </div>
                    ) : (
                        <div className='grid gap-4'>
                            {articles.map(article => (
                                <Link
                                    key={article._id}
                                    to={`/knowledge-base/article/${article._id}`}
                                    className='card bg-base-200 hover:bg-base-300 transition-all'
                                >
                                    <div className='card-body'>
                                        <div className='flex justify-between items-start'>
                                            <div className='flex-1'>
                                                <div className='flex items-center gap-2 mb-2'>
                                                    <span className={`badge ${getCategoryColor(article.category)}`}>
                                                        {article.category}
                                                    </span>
                                                    {article.isPinned && (
                                                        <span className='badge badge-warning'>Pinned</span>
                                                    )}
                                                </div>
                                                <h2 className='card-title text-lg'>
                                                    {article.title}
                                                </h2>
                                                {article.excerpt && (
                                                    <p className='text-slate-400 mt-2 line-clamp-2'>
                                                        {article.excerpt}
                                                    </p>
                                                )}
                                                <div className='flex flex-wrap gap-2 mt-3'>
                                                    {article.tags.slice(0, 5).map(tag => (
                                                        <span key={tag} className='badge badge-outline badge-sm'>
                                                            #{tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className='flex flex-col items-end gap-2 text-sm text-slate-400 ml-4'>
                                                <div className='flex items-center gap-1'>
                                                    <FaEye /> {article.views}
                                                </div>
                                                <div className='flex items-center gap-1'>
                                                    <FaThumbsUp className='text-green-500' /> {article.helpfulCount}
                                                </div>
                                                <div className='flex items-center gap-1'>
                                                    <FaThumbsDown className='text-red-500' /> {article.notHelpfulCount}
                                                </div>
                                            </div>
                                        </div>
                                        <div className='flex justify-between items-center mt-4 pt-4 border-t border-base-300'>
                                            <span className='text-sm text-slate-400'>
                                                By {article.author?.name || 'Unknown'} • {new Date(article.createdAt).toLocaleDateString()}
                                            </span>
                                            <span className='text-primary font-semibold'>Read more →</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                    <div className='flex justify-center gap-2 mt-6'>
                        <button
                            className='btn btn-sm'
                            disabled={pagination.page === 1}
                            onClick={() => fetchArticles(pagination.page - 1)}
                        >
                            Previous
                        </button>
                        <span className='flex items-center px-4'>
                            Page {pagination.page} of {pagination.pages}
                        </span>
                        <button
                            className='btn btn-sm'
                            disabled={pagination.page === pagination.pages}
                            onClick={() => fetchArticles(pagination.page + 1)}
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </HomeLayout>
    );
}

export default KnowledgeBaseList;
