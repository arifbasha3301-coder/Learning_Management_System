import { useEffect,useState } from 'react'
import { FaBuilding, FaCog,FaFileAlt, FaPalette, FaSave, FaUpload } from 'react-icons/fa'
import { toast } from 'react-toastify'

import axiosInstance from '../../Helpers/AxiosInstance'
import HomeLayout from '../../layouts/HomeLayout'

const SystemSettings = () => {
    const [activeTab, setActiveTab] = useState('profile')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [organization, setOrganization] = useState({
        organizationName: '',
        logo: { secure_url: '' },
        favicon: { secure_url: '' },
        branding: {
            companyTagline: '',
            footerText: '',
            contactEmail: '',
            contactPhone: '',
            websiteUrl: '',
            socialLinks: {
                facebook: '',
                twitter: '',
                linkedin: '',
                instagram: ''
            }
        },
        theme: {
            primaryColor: '#3b82f6',
            secondaryColor: '#10b981',
            accentColor: '#f59e0b',
            darkMode: true
        },
        policies: {
            privacyPolicy: '',
            termsOfService: '',
            refundPolicy: '',
            courseCompletionCriteria: 'all_lectures',
            completionPercentage: 100,
            certificateValidity: 0,
            enrollmentValidity: 0,
            allowCertificateDownload: true,
            requireApprovalForCourses: false
        },
        contactInfo: {
            supportEmail: '',
            supportPhone: '',
            businessHours: ''
        }
    })

    const [logoFile, setLogoFile] = useState(null)
    const [faviconFile, setFaviconFile] = useState(null)

    useEffect(() => {
        fetchOrganizationSettings()
    }, [])

    const fetchOrganizationSettings = async () => {
        try {
            setLoading(true)
            const response = await axiosInstance.get('/organization')
            if (response.data.success) {
                setOrganization(response.data.organization)
            }
        } catch (error) {
            console.error('Error fetching settings:', error)
            toast.error('Failed to load settings')
        } finally {
            setLoading(false)
        }
    }

    const handleSaveProfile = async () => {
        try {
            setSaving(true)
            const response = await axiosInstance.put('/organization/profile', {
                organizationName: organization.organizationName,
                contactInfo: organization.contactInfo,
                address: organization.branding.address
            })
            if (response.data.success) {
                toast.success('Profile updated successfully')
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to update profile')
        } finally {
            setSaving(false)
        }
    }

    const handleSaveBranding = async () => {
        try {
            setSaving(true)
            const response = await axiosInstance.put('/organization/branding', organization.branding)
            if (response.data.success) {
                toast.success('Branding updated successfully')
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to update branding')
        } finally {
            setSaving(false)
        }
    }

    const handleSaveTheme = async () => {
        try {
            setSaving(true)
            const response = await axiosInstance.put('/organization/theme', organization.theme)
            if (response.data.success) {
                toast.success('Theme updated successfully')
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to update theme')
        } finally {
            setSaving(false)
        }
    }

    const handleSavePolicies = async () => {
        try {
            setSaving(true)
            const response = await axiosInstance.put('/organization/policies', organization.policies)
            if (response.data.success) {
                toast.success('Policies updated successfully')
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to update policies')
        } finally {
            setSaving(false)
        }
    }

    const handleLogoUpload = async () => {
        if (!logoFile) return

        try {
            setSaving(true)
            const formData = new FormData()
            formData.append('logo', logoFile)

            const response = await axiosInstance.post('/organization/upload/logo', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })

            if (response.data.success) {
                setOrganization({
                    ...organization,
                    logo: response.data.logo
                })
                toast.success('Logo uploaded successfully')
                setLogoFile(null)
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to upload logo')
        } finally {
            setSaving(false)
        }
    }

    const handleFaviconUpload = async () => {
        if (!faviconFile) return

        try {
            setSaving(true)
            const formData = new FormData()
            formData.append('favicon', faviconFile)

            const response = await axiosInstance.post('/organization/upload/favicon', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })

            if (response.data.success) {
                setOrganization({
                    ...organization,
                    favicon: response.data.favicon
                })
                toast.success('Favicon uploaded successfully')
                setFaviconFile(null)
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Failed to upload favicon')
        } finally {
            setSaving(false)
        }
    }

    const tabs = [
        { id: 'profile', label: 'Organization Profile', icon: <FaBuilding /> },
        { id: 'branding', label: 'Branding', icon: <FaPalette /> },
        { id: 'theme', label: 'Theme', icon: <FaCog /> },
        { id: 'policies', label: 'Learning Policies', icon: <FaFileAlt /> }
    ]

    if (loading) {
        return (
            <HomeLayout>
                <div className="flex justify-center items-center h-screen">
                    <span className="loading loading-spinner loading-lg text-primary"></span>
                </div>
            </HomeLayout>
        )
    }

    return (
        <HomeLayout>
            <div className="min-h-screen px-6 py-10 pb-24">
                <h1 className="text-3xl font-bold mb-6">System Settings</h1>

                {/* Tabs */}
                <div className="tabs tabs-boxed mb-6">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`tab ${activeTab === tab.id ? 'tab-active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </div>

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div className="card bg-base-200 shadow-xl">
                        <div className="card-body">
                            <h2 className="card-title">Organization Profile</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Organization Name</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="input input-bordered"
                                        value={organization.organizationName}
                                        onChange={(e) => setOrganization({ ...organization, organizationName: e.target.value })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Support Email</span>
                                    </label>
                                    <input
                                        type="email"
                                        className="input input-bordered"
                                        value={organization.contactInfo?.supportEmail || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            contactInfo: { ...organization.contactInfo, supportEmail: e.target.value }
                                        })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Support Phone</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="input input-bordered"
                                        value={organization.contactInfo?.supportPhone || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            contactInfo: { ...organization.contactInfo, supportPhone: e.target.value }
                                        })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Business Hours</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="input input-bordered"
                                        value={organization.contactInfo?.businessHours || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            contactInfo: { ...organization.contactInfo, businessHours: e.target.value }
                                        })}
                                    />
                                </div>
                            </div>
                            <div className="card-actions justify-end mt-4">
                                <button
                                    className="btn btn-primary"
                                    onClick={handleSaveProfile}
                                    disabled={saving}
                                >
                                    <FaSave className="mr-2" />
                                    {saving ? 'Saving...' : 'Save Profile'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Branding Tab */}
                {activeTab === 'branding' && (
                    <div className="card bg-base-200 shadow-xl">
                        <div className="card-body">
                            <h2 className="card-title">Branding Settings</h2>
                            
                            {/* Logo Upload */}
                            <div className="form-control mt-4">
                                <label className="label">
                                    <span className="label-text">Organization Logo</span>
                                </label>
                                <div className="flex items-center gap-4">
                                    {organization.logo?.secure_url && (
                                        <img
                                            src={organization.logo.secure_url}
                                            alt="Logo"
                                            className="w-20 h-20 object-contain rounded-lg border"
                                        />
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="file-input file-input-bordered w-full max-w-xs"
                                        onChange={(e) => setLogoFile(e.target.files[0])}
                                    />
                                    {logoFile && (
                                        <button
                                            className="btn btn-primary"
                                            onClick={handleLogoUpload}
                                            disabled={saving}
                                        >
                                            <FaUpload className="mr-2" />
                                            Upload
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* Favicon Upload */}
                            <div className="form-control mt-4">
                                <label className="label">
                                    <span className="label-text">Favicon</span>
                                </label>
                                <div className="flex items-center gap-4">
                                    {organization.favicon?.secure_url && (
                                        <img
                                            src={organization.favicon.secure_url}
                                            alt="Favicon"
                                            className="w-10 h-10 object-contain rounded-lg border"
                                        />
                                    )}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="file-input file-input-bordered w-full max-w-xs"
                                        onChange={(e) => setFaviconFile(e.target.files[0])}
                                    />
                                    {faviconFile && (
                                        <button
                                            className="btn btn-primary"
                                            onClick={handleFaviconUpload}
                                            disabled={saving}
                                        >
                                            <FaUpload className="mr-2" />
                                            Upload
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Company Tagline</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="input input-bordered"
                                        value={organization.branding?.companyTagline || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            branding: { ...organization.branding, companyTagline: e.target.value }
                                        })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Footer Text</span>
                                    </label>
                                    <input
                                        type="text"
                                        className="input input-bordered"
                                        value={organization.branding?.footerText || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            branding: { ...organization.branding, footerText: e.target.value }
                                        })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Contact Email</span>
                                    </label>
                                    <input
                                        type="email"
                                        className="input input-bordered"
                                        value={organization.branding?.contactEmail || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            branding: { ...organization.branding, contactEmail: e.target.value }
                                        })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Website URL</span>
                                    </label>
                                    <input
                                        type="url"
                                        className="input input-bordered"
                                        value={organization.branding?.websiteUrl || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            branding: { ...organization.branding, websiteUrl: e.target.value }
                                        })}
                                    />
                                </div>
                            </div>

                            {/* Social Links */}
                            <h3 className="text-lg font-semibold mt-4">Social Media Links</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Facebook</span>
                                    </label>
                                    <input
                                        type="url"
                                        className="input input-bordered"
                                        value={organization.branding?.socialLinks?.facebook || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            branding: {
                                                ...organization.branding,
                                                socialLinks: { ...organization.branding.socialLinks, facebook: e.target.value }
                                            }
                                        })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Twitter</span>
                                    </label>
                                    <input
                                        type="url"
                                        className="input input-bordered"
                                        value={organization.branding?.socialLinks?.twitter || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            branding: {
                                                ...organization.branding,
                                                socialLinks: { ...organization.branding.socialLinks, twitter: e.target.value }
                                            }
                                        })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">LinkedIn</span>
                                    </label>
                                    <input
                                        type="url"
                                        className="input input-bordered"
                                        value={organization.branding?.socialLinks?.linkedin || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            branding: {
                                                ...organization.branding,
                                                socialLinks: { ...organization.branding.socialLinks, linkedin: e.target.value }
                                            }
                                        })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Instagram</span>
                                    </label>
                                    <input
                                        type="url"
                                        className="input input-bordered"
                                        value={organization.branding?.socialLinks?.instagram || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            branding: {
                                                ...organization.branding,
                                                socialLinks: { ...organization.branding.socialLinks, instagram: e.target.value }
                                            }
                                        })}
                                    />
                                </div>
                            </div>

                            <div className="card-actions justify-end mt-4">
                                <button
                                    className="btn btn-primary"
                                    onClick={handleSaveBranding}
                                    disabled={saving}
                                >
                                    <FaSave className="mr-2" />
                                    {saving ? 'Saving...' : 'Save Branding'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Theme Tab */}
                {activeTab === 'theme' && (
                    <div className="card bg-base-200 shadow-xl">
                        <div className="card-body">
                            <h2 className="card-title">Theme Settings</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Primary Color</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            className="w-12 h-12 rounded border"
                                            value={organization.theme?.primaryColor || '#3b82f6'}
                                            onChange={(e) => setOrganization({
                                                ...organization,
                                                theme: { ...organization.theme, primaryColor: e.target.value }
                                            })}
                                        />
                                        <input
                                            type="text"
                                            className="input input-bordered flex-1"
                                            value={organization.theme?.primaryColor || '#3b82f6'}
                                            onChange={(e) => setOrganization({
                                                ...organization,
                                                theme: { ...organization.theme, primaryColor: e.target.value }
                                            })}
                                        />
                                    </div>
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Secondary Color</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            className="w-12 h-12 rounded border"
                                            value={organization.theme?.secondaryColor || '#10b981'}
                                            onChange={(e) => setOrganization({
                                                ...organization,
                                                theme: { ...organization.theme, secondaryColor: e.target.value }
                                            })}
                                        />
                                        <input
                                            type="text"
                                            className="input input-bordered flex-1"
                                            value={organization.theme?.secondaryColor || '#10b981'}
                                            onChange={(e) => setOrganization({
                                                ...organization,
                                                theme: { ...organization.theme, secondaryColor: e.target.value }
                                            })}
                                        />
                                    </div>
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Accent Color</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="color"
                                            className="w-12 h-12 rounded border"
                                            value={organization.theme?.accentColor || '#f59e0b'}
                                            onChange={(e) => setOrganization({
                                                ...organization,
                                                theme: { ...organization.theme, accentColor: e.target.value }
                                            })}
                                        />
                                        <input
                                            type="text"
                                            className="input input-bordered flex-1"
                                            value={organization.theme?.accentColor || '#f59e0b'}
                                            onChange={(e) => setOrganization({
                                                ...organization,
                                                theme: { ...organization.theme, accentColor: e.target.value }
                                            })}
                                        />
                                    </div>
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Dark Mode</span>
                                    </label>
                                    <select
                                        className="select select-bordered"
                                        value={organization.theme?.darkMode ? 'true' : 'false'}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            theme: { ...organization.theme, darkMode: e.target.value === 'true' }
                                        })}
                                    >
                                        <option value="true">Enabled</option>
                                        <option value="false">Disabled</option>
                                    </select>
                                </div>
                            </div>
                            <div className="card-actions justify-end mt-4">
                                <button
                                    className="btn btn-primary"
                                    onClick={handleSaveTheme}
                                    disabled={saving}
                                >
                                    <FaSave className="mr-2" />
                                    {saving ? 'Saving...' : 'Save Theme'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Policies Tab */}
                {activeTab === 'policies' && (
                    <div className="card bg-base-200 shadow-xl">
                        <div className="card-body">
                            <h2 className="card-title">Learning Policies</h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                <div className="form-control md:col-span-2">
                                    <label className="label">
                                        <span className="label-text">Privacy Policy</span>
                                    </label>
                                    <textarea
                                        className="textarea textarea-bordered h-24"
                                        value={organization.policies?.privacyPolicy || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            policies: { ...organization.policies, privacyPolicy: e.target.value }
                                        })}
                                        placeholder="Enter privacy policy..."
                                    />
                                </div>
                                <div className="form-control md:col-span-2">
                                    <label className="label">
                                        <span className="label-text">Terms of Service</span>
                                    </label>
                                    <textarea
                                        className="textarea textarea-bordered h-24"
                                        value={organization.policies?.termsOfService || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            policies: { ...organization.policies, termsOfService: e.target.value }
                                        })}
                                        placeholder="Enter terms of service..."
                                    />
                                </div>
                                <div className="form-control md:col-span-2">
                                    <label className="label">
                                        <span className="label-text">Refund Policy</span>
                                    </label>
                                    <textarea
                                        className="textarea textarea-bordered h-24"
                                        value={organization.policies?.refundPolicy || ''}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            policies: { ...organization.policies, refundPolicy: e.target.value }
                                        })}
                                        placeholder="Enter refund policy..."
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Course Completion Criteria</span>
                                    </label>
                                    <select
                                        className="select select-bordered"
                                        value={organization.policies?.courseCompletionCriteria || 'all_lectures'}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            policies: { ...organization.policies, courseCompletionCriteria: e.target.value }
                                        })}
                                    >
                                        <option value="all_lectures">All Lectures Completed</option>
                                        <option value="percentage">Minimum Percentage</option>
                                        <option value="quiz_pass">Pass Quiz</option>
                                    </select>
                                </div>
                                {organization.policies?.courseCompletionCriteria === 'percentage' && (
                                    <div className="form-control">
                                        <label className="label">
                                            <span className="label-text">Completion Percentage</span>
                                        </label>
                                        <input
                                            type="number"
                                            className="input input-bordered"
                                            value={organization.policies?.completionPercentage || 100}
                                            onChange={(e) => setOrganization({
                                                ...organization,
                                                policies: { ...organization.policies, completionPercentage: parseInt(e.target.value) }
                                            })}
                                        />
                                    </div>
                                )}
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Certificate Validity (days, 0 = lifetime)</span>
                                    </label>
                                    <input
                                        type="number"
                                        className="input input-bordered"
                                        value={organization.policies?.certificateValidity || 0}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            policies: { ...organization.policies, certificateValidity: parseInt(e.target.value) }
                                        })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label">
                                        <span className="label-text">Enrollment Validity (days, 0 = lifetime)</span>
                                    </label>
                                    <input
                                        type="number"
                                        className="input input-bordered"
                                        value={organization.policies?.enrollmentValidity || 0}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            policies: { ...organization.policies, enrollmentValidity: parseInt(e.target.value) }
                                        })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label cursor-pointer">
                                        <span className="label-text">Allow Certificate Download</span>
                                    </label>
                                    <input
                                        type="checkbox"
                                        className="toggle toggle-primary"
                                        checked={organization.policies?.allowCertificateDownload || false}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            policies: { ...organization.policies, allowCertificateDownload: e.target.checked }
                                        })}
                                    />
                                </div>
                                <div className="form-control">
                                    <label className="label cursor-pointer">
                                        <span className="label-text">Require Approval for Courses</span>
                                    </label>
                                    <input
                                        type="checkbox"
                                        className="toggle toggle-primary"
                                        checked={organization.policies?.requireApprovalForCourses || false}
                                        onChange={(e) => setOrganization({
                                            ...organization,
                                            policies: { ...organization.policies, requireApprovalForCourses: e.target.checked }
                                        })}
                                    />
                                </div>
                            </div>

                            <div className="card-actions justify-end mt-4">
                                <button
                                    className="btn btn-primary"
                                    onClick={handleSavePolicies}
                                    disabled={saving}
                                >
                                    <FaSave className="mr-2" />
                                    {saving ? 'Saving...' : 'Save Policies'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </HomeLayout>
    )
}

export default SystemSettings
