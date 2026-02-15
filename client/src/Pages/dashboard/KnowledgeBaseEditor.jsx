import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import axiosInstance from '../../Helpers/AxiosInstance';
import HomeLayout from '../../layouts/HomeLayout';

function KnowledgeBaseEditor() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditing = Boolean(id);

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(isEditing);
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        excerpt: '',
        category: '',
        tags: '',
        status: 'draft',
        visibility: 'internal',
        changeNotes: ''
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

    useEffect(() => {
        if (isEditing) {
            fetchArticle();
        }
    }, [id]);

    const fetchArticle = async () => {
        try {
            const response = await axiosInstance.get(`/knowledge-base/articles/${id}`);
            if (response.data.success) {
                const article = response.data.article;
                setFormData({
                    title: article.title,
                    content: article.content,
                    excerpt: article.excerpt || '',
                    category: article.category,
                    tags: article.tags?.join(', ') || '',
                    status: article.status,
                    visibility: article.visibility,
                    changeNotes: ''
                });
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error fetching article');
            navigate('/admin/knowledge-base');
        } finally {
            setFetching(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e, newStatus) => {
        e.preventDefault();

        if (!formData.title || !formData.content || !formData.category) {
            toast.error('Please fill in all required fields');
            return;
        }

        setLoading(true);

        try {
            const payload = {
                ...formData,
                tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
                status: newStatus || formData.status
            };

            let response;
            if (isEditing) {
                response = await axiosInstance.put(`/knowledge-base/admin/articles/${id}`, payload);
            } else {
                response = await axiosInstance.post('/knowledge-base/admin/articles', payload);
            }

            if (response.data.success) {
                toast.success(isEditing ? 'Article updated successfully' : 'Article created successfully');
                navigate('/admin/knowledge-base');
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Error saving article');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <HomeLayout>
                <div className='flex justify-center items-center min-h-[50vh]'>
                    <span className='loading loading-spinner loading-lg text-primary'></span>
                </div>
            </HomeLayout>
        );
    }

    return (
        <HomeLayout>
            <div className='flex flex-col gap-6 lg:pt-10 md:pt-10 pt-0 pb-24'>
                <div className='lg:px-16 md:px-16 px-6'>
                    <h1 className='font-bold lg:text-3xl md:text-3xl text-3xl text-slate-500'>
                        {isEditing ? 'Edit Article' : 'Create New Article'}
                    </h1>
                    <p className='text-slate-400 mt-2'>
                        {isEditing ? 'Update your knowledge base article' : 'Create a new knowledge base article'}
                    </p>
                </div>

                <div className='lg:px-16 md:px-16 px-6'>
                    <form className='card bg-base-200'>
                        <div className='card-body space-y-6'>
                            {/* Title */}
                            <div className='form-control'>
                                <label className='label'>
                                    <span className='label-text font-semibold'>Title <span className='text-error'>*</span></span>
                                </label>
                                <input
                                    type='text'
                                    name='title'
                                    placeholder='Enter article title'
                                    className='input input-bordered'
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* Category and Status Row */}
                            <div className='flex flex-col md:flex-row gap-4'>
                                <div className='form-control flex-1'>
                                    <label className='label'>
                                        <span className='label-text font-semibold'>Category <span className='text-error'>*</span></span>
                                    </label>
                                    <select
                                        name='category'
                                        className='select select-bordered'
                                        value={formData.category}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value=''>Select Category</option>
                                        {categoriesList.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className='form-control flex-1'>
                                    <label className='label'>
                                        <span className='label-text font-semibold'>Visibility</span>
                                    </label>
                                    <select
                                        name='visibility'
                                        className='select select-bordered'
                                        value={formData.visibility}
                                        onChange={handleChange}
                                    >
                                        <option value='internal'>Internal (All Staff)</option>
                                        <option value='public'>Public</option>
                                        <option value='restricted'>Restricted</option>
                                    </select>
                                </div>

                                {isEditing && (
                                    <div className='form-control flex-1'>
                                        <label className='label'>
                                            <span className='label-text font-semibold'>Status</span>
                                        </label>
                                        <select
                                            name='status'
                                            className='select select-bordered'
                                            value={formData.status}
                                            onChange={handleChange}
                                        >
                                            <option value='draft'>Draft</option>
                                            <option value='published'>Published</option>
                                            <option value='archived'>Archived</option>
                                        </select>
                                    </div>
                                )}
                            </div>

                            {/* Excerpt */}
                            <div className='form-control'>
                                <label className='label'>
                                    <span className='label-text font-semibold'>Excerpt</span>
                                </label>
                                <textarea
                                    name='excerpt'
                                    placeholder='Brief description of the article (optional)'
                                    className='textarea textarea-bordered'
                                    rows={3}
                                    value={formData.excerpt}
                                    onChange={handleChange}
                                />
                                <label className='label'>
                                    <span className='label-text-alt text-slate-400'>Short summary that appears in search results</span>
                                </label>
                            </div>

                            {/* Content */}
                            <div className='form-control'>
                                <label className='label'>
                                    <span className='label-text font-semibold'>Content <span className='text-error'>*</span></span>
                                </label>
                                <textarea
                                    name='content'
                                    placeholder='Write your article content here...'
                                    className='textarea textarea-bordered'
                                    rows={15}
                                    value={formData.content}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            {/* Tags */}
                            <div className='form-control'>
                                <label className='label'>
                                    <span className='label-text font-semibold'>Tags</span>
                                </label>
                                <input
                                    type='text'
                                    name='tags'
                                    placeholder='tag1, tag2, tag3 (comma separated)'
                                    className='input input-bordered'
                                    value={formData.tags}
                                    onChange={handleChange}
                                />
                                <label className='label'>
                                    <span className='label-text-alt text-slate-400'>Separate tags with commas</span>
                                </label>
                            </div>

                            {/* Change Notes (for editing) */}
                            {isEditing && (
                                <div className='form-control'>
                                    <label className='label'>
                                        <span className='label-text font-semibold'>Change Notes</span>
                                    </label>
                                    <input
                                        type='text'
                                        name='changeNotes'
                                        placeholder='Describe what changed in this version'
                                        className='input input-bordered'
                                        value={formData.changeNotes}
                                        onChange={handleChange}
                                    />
                                </div>
                            )}

                            {/* Actions */}
                            <div className='flex justify-end gap-4 pt-4 border-t border-base-300'>
                                <button
                                    type='button'
                                    className='btn'
                                    onClick={() => navigate('/admin/knowledge-base')}
                                >
                                    Cancel
                                </button>
                                {!isEditing && (
                                    <>
                                        <button
                                            type='button'
                                            className='btn btn-outline'
                                            onClick={(e) => handleSubmit(e, 'draft')}
                                            disabled={loading}
                                        >
                                            Save as Draft
                                        </button>
                                        <button
                                            type='submit'
                                            className='btn btn-primary'
                                            onClick={(e) => handleSubmit(e, 'published')}
                                            disabled={loading}
                                        >
                                            {loading ? <span className='loading loading-spinner'></span> : 'Publish'}
                                        </button>
                                    </>
                                )}
                                {isEditing && (
                                    <button
                                        type='submit'
                                        className='btn btn-primary'
                                        onClick={(e) => handleSubmit(e)}
                                        disabled={loading}
                                    >
                                        {loading ? <span className='loading loading-spinner'></span> : 'Update Article'}
                                    </button>
                                )}
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </HomeLayout>
    );
}

export default KnowledgeBaseEditor;
