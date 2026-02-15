import { useEffect, useState } from 'react';
import { FaEdit, FaEye, FaHistory, FaPlus, FaSearch, FaTrash, FaUndo } from 'react-icons/fa';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

import axiosInstance from '../../Helpers/AxiosInstance';
import HomeLayout from '../../layouts/HomeLayout';

function KnowledgeBaseManage() {
    const { role } = useSelector((state) => state.auth);
    const isTrainer = role === 'TRAINER';
    const basePath = isTrainer ? '/trainer/knowledge-base' : '/admin/knowledge-base';
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [pagination, setPagination] = useState({
        page: 1,
        pages: 1,
        total: 0
    });
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [articleToDelete, setArticleToDelete] = useState(null);
    const [showVersionsModal, setShowVersionsModal] = useState(false);
    const [versionsArticle, setVersionsArticle] = useState(null);
    const [versions, setVersions] = useState([]);

    const fetchArticles = async (page = 1) => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page,
                limit: 10
            });

            if (search) params.append('search', search);
            if (statusFilter) params.append('status', statusFilter);

            const response = await axiosInstance.get(`/knowledge-base/admin/articles?${params}`);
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
        fetchArticles();
    }, [search, statusFilter]);

    const handleDelete = async () => {
        try {
            const response = await axiosInstance.delete(`/knowledge-base/admin/articles/${articleToDelete._id}`);
            if (response.data.success) {
                toast.success('Article deleted successfully');
                setShowDeleteModal(false);
                setArticleToDelete(null);
                fetchArticles();
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error deleting article');
        }
    };

    const handleViewVersions = async (article) => {
        try {
            const response = await axiosInstance.get(`/knowledge-base/admin/articles/${article._id}/versions`);
            if (response.data.success) {
                setVersionsArticle(response.data.title);
                setVersions(response.data.versions);
                setShowVersionsModal(true);
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error fetching versions');
        }
    };

    const handleRestoreVersion = async (versionNumber) => {
        try {
            const response = await axiosInstance.post(`/knowledge-base/admin/articles/${versionsArticle._id}/restore`, {
                versionNumber
            });
            if (response.data.success) {
                toast.success(`Restored to version ${versionNumber}`);
                setShowVersionsModal(false);
                fetchArticles();
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error restoring version');
        }
    };

    const handleToggleStatus = async (article) => {
        try {
            const newStatus = article.status === 'published' ? 'draft' : 'published';
            const response = await axiosInstance.put(`/knowledge-base/admin/articles/${article._id}`, {
                status: newStatus
            });
            if (response.data.success) {
                toast.success(`Article ${newStatus === 'published' ? 'published' : 'drafted'} successfully`);
                fetchArticles();
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error updating status');
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'published': return 'badge-success';
            case 'draft': return 'badge-warning';
            case 'archived': return 'badge-ghost';
            default: return 'badge-ghost';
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

    return (
        <HomeLayout>
            <div className='flex flex-col gap-6 lg:pt-10 md:pt-10 pt-0 pb-24'>
                <div className='flex justify-between items-center lg:px-16 md:px-16 px-6'>
                    <div>
                        <h1 className='font-bold lg:text-3xl md:text-3xl text-3xl text-slate-500'>Knowledge Base Management</h1>
                        <p className='text-slate-400 mt-2'>Create and manage knowledge base articles</p>
                    </div>
                    <Link to={`${basePath}/new`} className='btn btn-primary normal-case'>
                        <FaPlus className='mr-2' /> Create Article
                    </Link>
                </div>

                {/* Filters */}
                <div className='lg:px-16 md:px-16 px-6'>
                    <div className='flex flex-wrap gap-4 bg-base-200 p-4 rounded-lg'>
                        <div className='flex-1 min-w-[200px]'>
                            <label className='label'>
                                <span className='label-text'>Search</span>
                            </label>
                            <div className='relative'>
                                <input
                                    type='text'
                                    placeholder='Search articles...'
                                    className='input input-bordered w-full pl-10'
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                                <FaSearch className='absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400' />
                            </div>
                        </div>
                        <div className='w-48'>
                            <label className='label'>
                                <span className='label-text'>Status</span>
                            </label>
                            <select
                                className='select select-bordered w-full'
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value=''>All Status</option>
                                <option value='published'>Published</option>
                                <option value='draft'>Draft</option>
                                <option value='archived'>Archived</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Articles Table */}
                <div className='lg:px-16 md:px-16 px-6'>
                    <div className='overflow-x-auto'>
                        <table className='table text-center'>
                            <thead>
                                <tr className='text-white text-lg'>
                                    <th>Title</th>
                                    <th>Category</th>
                                    <th>Status</th>
                                    <th>Views</th>
                                    <th>Author</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan='7' className='py-8'>
                                            <span className='loading loading-spinner loading-lg text-primary'></span>
                                        </td>
                                    </tr>
                                ) : articles.length === 0 ? (
                                    <tr>
                                        <td colSpan='7' className='py-8 text-slate-400'>
                                            No articles found
                                        </td>
                                    </tr>
                                ) : (
                                    articles.map((article) => (
                                        <tr key={article._id} className='hover:bg-base-300'>
                                            <td className='text-left'>
                                                <div className='font-medium'>{article.title}</div>
                                                <div className='text-sm text-slate-400'>{article.tags?.slice(0, 3).map(t => `#${t}`).join(' ')}</div>
                                            </td>
                                            <td>
                                                <span className={`badge ${getCategoryColor(article.category)} lg:text-sm`}>
                                                    {article.category}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`badge ${getStatusBadge(article.status)} lg:text-sm`}>
                                                    {article.status}
                                                </span>
                                            </td>
                                            <td>{article.views}</td>
                                            <td>{article.author?.name || 'Unknown'}</td>
                                            <td>{new Date(article.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <div className='flex justify-center gap-2 flex-wrap'>
                                                    <Link
                                                        to={`${basePath}/${article._id}/edit`}
                                                        className='btn btn-ghost btn-sm text-blue-500'
                                                        title='Edit'
                                                    >
                                                        <FaEdit />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleViewVersions(article)}
                                                        className='btn btn-ghost btn-sm text-purple-500'
                                                        title='Version History'
                                                    >
                                                        <FaHistory />
                                                    </button>
                                                    <Link
                                                        to={`/knowledge-base/article/${article._id}`}
                                                        target='_blank'
                                                        className='btn btn-ghost btn-sm text-green-500'
                                                        title='View'
                                                    >
                                                        <FaEye />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleToggleStatus(article)}
                                                        className='btn btn-ghost btn-sm text-orange-500'
                                                        title={article.status === 'published' ? 'Unpublish' : 'Publish'}
                                                    >
                                                        <FaUndo />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setArticleToDelete(article);
                                                            setShowDeleteModal(true);
                                                        }}
                                                        className='btn btn-ghost btn-sm text-red-500'
                                                        title='Delete'
                                                    >
                                                        <FaTrash />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className='flex justify-center gap-2 mt-4'>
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
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteModal && articleToDelete && (
                <div className='modal modal-open'>
                    <div className='modal-box'>
                        <h3 className='font-bold text-lg'>Delete Article</h3>
                        <p className='py-4'>Are you sure you want to delete "<span className='font-semibold'>{articleToDelete.title}</span>"? This action cannot be undone.</p>
                        <div className='modal-action'>
                            <button className='btn' onClick={() => {
                                setShowDeleteModal(false);
                                setArticleToDelete(null);
                            }}>Cancel</button>
                            <button className='btn btn-error' onClick={handleDelete}>Delete</button>
                        </div>
                    </div>
                    <div className='modal-backdrop' onClick={() => {
                        setShowDeleteModal(false);
                        setArticleToDelete(null);
                    }}></div>
                </div>
            )}

            {/* Version History Modal */}
            {showVersionsModal && (
                <div className='modal modal-open'>
                    <div className='modal-box max-w-2xl'>
                        <h3 className='font-bold text-lg mb-4'>Version History - {versionsArticle}</h3>
                        <div className='max-h-[60vh] overflow-y-auto'>
                            {versions.length === 0 ? (
                                <p className='text-slate-400'>No version history available</p>
                            ) : (
                                <div className='space-y-4'>
                                    {versions.map((version) => (
                                        <div key={version.versionNumber} className='border border-base-300 rounded-lg p-4'>
                                            <div className='flex justify-between items-start'>
                                                <div>
                                                    <span className='font-semibold'>Version {version.versionNumber}</span>
                                                    <p className='text-sm text-slate-400'>
                                                        {version.changeNotes || 'No change notes'}
                                                    </p>
                                                    <p className='text-xs text-slate-500 mt-1'>
                                                        By {version.modifiedBy?.name || 'Unknown'} on {new Date(version.modifiedAt).toLocaleString()}
                                                    </p>
                                                </div>
                                                <button
                                                    className='btn btn-sm btn-outline'
                                                    onClick={() => handleRestoreVersion(version.versionNumber)}
                                                >
                                                    Restore
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <div className='modal-action'>
                            <button className='btn' onClick={() => setShowVersionsModal(false)}>Close</button>
                        </div>
                    </div>
                    <div className='modal-backdrop' onClick={() => setShowVersionsModal(false)}></div>
                </div>
            )}
        </HomeLayout>
    );
}

export default KnowledgeBaseManage;
