import createError from "../utils/error.js"
import Organization from "../models/organizationModel.js"
import { v2 } from "cloudinary"
import fs from "fs/promises"

// Get organization settings
export const getOrganizationSettings = async(req, res, next) => {
    try {
        let organization = await Organization.findOne()

        if (!organization) {
            // Create default organization settings
            organization = await Organization.create({})
        }

        res.status(200).json({
            success: true,
            organization
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Update organization profile
export const updateOrganizationProfile = async(req, res, next) => {
    try {
        const { organizationName, contactInfo, address } = req.body

        let organization = await Organization.findOne()

        if (!organization) {
            organization = await Organization.create({})
        }

        if (organizationName) organization.organizationName = organizationName
        if (contactInfo) organization.contactInfo = {...organization.contactInfo, ...contactInfo }
        if (address) organization.branding.address = address

        await organization.save()

        res.status(200).json({
            success: true,
            message: "Organization profile updated successfully",
            organization
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Update branding settings
export const updateBranding = async(req, res, next) => {
    try {
        const { companyTagline, footerText, contactEmail, contactPhone, websiteUrl, socialLinks } = req.body

        let organization = await Organization.findOne()

        if (!organization) {
            organization = await Organization.create({})
        }

        if (companyTagline !== undefined) organization.branding.companyTagline = companyTagline
        if (footerText !== undefined) organization.branding.footerText = footerText
        if (contactEmail !== undefined) organization.branding.contactEmail = contactEmail
        if (contactPhone !== undefined) organization.branding.contactPhone = contactPhone
        if (websiteUrl !== undefined) organization.branding.websiteUrl = websiteUrl
        if (socialLinks) organization.branding.socialLinks = {...organization.branding.socialLinks, ...socialLinks }

        await organization.save()

        res.status(200).json({
            success: true,
            message: "Branding settings updated successfully",
            organization
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Upload logo
export const uploadLogo = async(req, res, next) => {
    try {
        if (!req.file) {
            return next(createError(400, "Logo file is required"))
        }

        const uploadResult = await v2.uploader.upload(req.file.path, {
            resource_type: "image",
            folder: "lms-branding"
        })

        let organization = await Organization.findOne()

        if (!organization) {
            organization = await Organization.create({})
        }

        organization.logo = {
            public_id: uploadResult.public_id,
            secure_url: uploadResult.secure_url
        }

        await organization.save()
        await fs.rm(`uploads/${req.file.filename}`)

        res.status(200).json({
            success: true,
            message: "Logo uploaded successfully",
            logo: organization.logo
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Upload favicon
export const uploadFavicon = async(req, res, next) => {
    try {
        if (!req.file) {
            return next(createError(400, "Favicon file is required"))
        }

        const uploadResult = await v2.uploader.upload(req.file.path, {
            resource_type: "image",
            folder: "lms-branding"
        })

        let organization = await Organization.findOne()

        if (!organization) {
            organization = await Organization.create({})
        }

        organization.favicon = {
            public_id: uploadResult.public_id,
            secure_url: uploadResult.secure_url
        }

        await organization.save()
        await fs.rm(`uploads/${req.file.filename}`)

        res.status(200).json({
            success: true,
            message: "Favicon uploaded successfully",
            favicon: organization.favicon
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Update theme settings
export const updateTheme = async(req, res, next) => {
    try {
        const { primaryColor, secondaryColor, accentColor, darkMode } = req.body

        let organization = await Organization.findOne()

        if (!organization) {
            organization = await Organization.create({})
        }

        if (primaryColor !== undefined) organization.theme.primaryColor = primaryColor
        if (secondaryColor !== undefined) organization.theme.secondaryColor = secondaryColor
        if (accentColor !== undefined) organization.theme.accentColor = accentColor
        if (darkMode !== undefined) organization.theme.darkMode = darkMode

        await organization.save()

        res.status(200).json({
            success: true,
            message: "Theme settings updated successfully",
            theme: organization.theme
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Update learning policies
export const updatePolicies = async(req, res, next) => {
    try {
        const {
            privacyPolicy,
            termsOfService,
            refundPolicy,
            courseCompletionCriteria,
            completionPercentage,
            certificateValidity,
            enrollmentValidity,
            allowCertificateDownload,
            requireApprovalForCourses
        } = req.body

        let organization = await Organization.findOne()

        if (!organization) {
            organization = await Organization.create({})
        }

        if (privacyPolicy !== undefined) organization.policies.privacyPolicy = privacyPolicy
        if (termsOfService !== undefined) organization.policies.termsOfService = termsOfService
        if (refundPolicy !== undefined) organization.policies.refundPolicy = refundPolicy
        if (courseCompletionCriteria !== undefined) organization.policies.courseCompletionCriteria = courseCompletionCriteria
        if (completionPercentage !== undefined) organization.policies.completionPercentage = completionPercentage
        if (certificateValidity !== undefined) organization.policies.certificateValidity = certificateValidity
        if (enrollmentValidity !== undefined) organization.policies.enrollmentValidity = enrollmentValidity
        if (allowCertificateDownload !== undefined) organization.policies.allowCertificateDownload = allowCertificateDownload
        if (requireApprovalForCourses !== undefined) organization.policies.requireApprovalForCourses = requireApprovalForCourses

        await organization.save()

        res.status(200).json({
            success: true,
            message: "Learning policies updated successfully",
            policies: organization.policies
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

// Get public organization info (for frontend)
export const getPublicOrganizationInfo = async(req, res, next) => {
    try {
        const organization = await Organization.findOne()

        if (!organization) {
            return res.status(200).json({
                success: true,
                organization: {
                    organizationName: "Learning Management System",
                    branding: {
                        companyTagline: "Empowering Learning"
                    },
                    theme: {
                        primaryColor: "#3b82f6",
                        darkMode: true
                    }
                }
            })
        }

        res.status(200).json({
            success: true,
            organization
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}