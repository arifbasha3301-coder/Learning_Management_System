import createError from "../utils/error.js"
import CertificateTemplate from "../models/certificateTemplateModel.js"
import Certificate from "../models/certificateModel.js"
import { v2 } from "cloudinary"
import fs from "fs/promises"
import path from "path"
import mongoose from "mongoose"
import nodemailer from "nodemailer"
import { generateCertificatePdf, generateCertificateImage } from "../utils/generateCertificate.js"

export const uploadTemplate = async(req, res, next) => {
    try {
        const { name, fields, isActive } = req.body

        if (!name) {
            return next(createError(400, "Template name is required"))
        }

        if (!req.file) {
            return next(createError(400, "Template file is required"))
        }

        const ext = path.extname(req.file.originalname).toLowerCase()
        const resourceType = ext === '.pdf' ? 'raw' : 'image'

        const uploadResult = await v2.uploader.upload(req.file.path, {
            resource_type: resourceType,
            folder: "lms-certificate-templates"
        })

        const parsedFields = typeof fields === "string" ? JSON.parse(fields) : fields

        const template = await CertificateTemplate.create({
            name,
            file: {
                public_id: uploadResult.public_id,
                secure_url: uploadResult.secure_url
            },
            fields: parsedFields || {},
            isActive: isActive !== undefined ? Boolean(isActive) : false
        })

        if (template.isActive) {
            await CertificateTemplate.updateMany({ _id: { $ne: template._id } }, { $set: { isActive: false } })
        }

        await fs.rm(`uploads/${req.file.filename}`)

        res.status(201).json({
            success: true,
            message: "Template uploaded successfully",
            template
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const getTemplates = async(_req, res, next) => {
    try {
        const templates = await CertificateTemplate.find({}).sort({ createdAt: -1 })
        res.status(200).json({
            success: true,
            message: "Templates fetched successfully",
            templates
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const activateTemplate = async(req, res, next) => {
    try {
        const { templateId } = req.params
        const template = await CertificateTemplate.findById(templateId)
        if (!template) {
            return next(createError(404, "Template not found"))
        }

        template.isActive = true
        await template.save()

        await CertificateTemplate.updateMany({ _id: { $ne: template._id } }, { $set: { isActive: false } })

        res.status(200).json({
            success: true,
            message: "Template activated",
            template
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const listMyCertificates = async(req, res, next) => {
    try {
        const userId = req.user.id
        const certificates = await Certificate.find({ user: userId })
            .populate("course", "title")
            .sort({ issuedAt: -1 })

        res.status(200).json({
            success: true,
            message: "Certificates fetched successfully",
            certificates
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const getCertificateById = async(req, res, next) => {
    try {
        const { certificateId } = req.params
        const userId = req.user.id

        const certificate = await Certificate.findById(certificateId).populate("course", "title")
        if (!certificate) {
            return next(createError(404, "Certificate not found"))
        }

        if (certificate.user.toString() !== userId) {
            return next(createError(403, "Not authorized to view this certificate"))
        }

        res.status(200).json({
            success: true,
            message: "Certificate fetched successfully",
            certificate
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}

export const downloadCertificate = async(req, res, next) => {
    try {
        const { certificateId } = req.params
        const { format = 'pdf' } = req.query // Default to PDF
        const userId = req.user.id

        const certificate = await Certificate.findById(certificateId).populate("user", "name").populate("course", "title")
        if (!certificate) {
            return next(createError(404, "Certificate not found"))
        }

        if (certificate.user._id.toString() !== userId) {
            return next(createError(403, "Not authorized to download this certificate"))
        }

        // Get the template
        const template = await CertificateTemplate.findById(certificate.template)
        if (!template) {
            return next(createError(404, "Template not found"))
        }

        // Download template from Cloudinary
        const templateUrl = template.file.secure_url.replace('/image/upload/', '/raw/upload/')
        const templateResponse = await fetch(templateUrl)
        if (!templateResponse.ok) {
            return next(createError(500, "Failed to fetch template"))
        }
        const templateBuffer = await templateResponse.arrayBuffer()

        // Write template to temp file
        const templateExt = path.extname(template.file.secure_url).toLowerCase()
        const tempTemplatePath = path.join('uploads', `temp-template-${Date.now()}${templateExt}`)
        await fs.writeFile(tempTemplatePath, Buffer.from(templateBuffer))

        const certData = {
            learnerName: certificate.user?.name || "Learner",
            courseName: certificate.course?.title || "Course",
            completionDate: new Date(certificate.issuedAt).toLocaleDateString(),
            certificateId: certificate.certificateId
        }

        let certificatePath
        let contentType
        let filename

        if (format === 'jpg' || format === 'jpeg') {
            // Generate JPG image
            certificatePath = await generateCertificateImage({
                templatePath: tempTemplatePath,
                templateExt,
                fields: template.fields,
                data: certData
            })
            contentType = 'image/jpeg'
            filename = `certificate-${certificate.certificateId}.jpg`
        } else {
            // Generate PDF (default)
            certificatePath = await generateCertificatePdf({
                templatePath: tempTemplatePath,
                templateExt,
                fields: template.fields,
                data: certData
            })
            contentType = 'application/pdf'
            filename = `certificate-${certificate.certificateId}.pdf`
        }

        // Read the generated certificate
        const certificateBuffer = await fs.readFile(certificatePath)

        // Set proper headers
        res.setHeader('Content-Type', contentType)
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
        res.setHeader('Content-Length', certificateBuffer.byteLength)

        // Clean up temp files
        await fs.rm(tempTemplatePath)
        await fs.rm(certificatePath)

        res.send(certificateBuffer)
    } catch (error) {
        console.error("Download Certificate Error:", error)
        return next(createError(500, error.message || "Failed to download certificate"))
    }
}

export const sendCertificateViaEmail = async(req, res, next) => {
    try {
        const { certificateId } = req.params
        const userId = req.user.id

        const certificate = await Certificate.findById(certificateId).populate("user", "name email").populate("course", "title")
        if (!certificate) {
            return next(createError(404, "Certificate not found"))
        }

        if (certificate.user._id.toString() !== userId) {
            return next(createError(403, "Not authorized to send this certificate"))
        }

        // Get the template
        const template = await CertificateTemplate.findById(certificate.template)
        if (!template) {
            return next(createError(404, "Template not found"))
        }

        // Download template from Cloudinary
        const templateUrl = template.file.secure_url.replace('/image/upload/', '/raw/upload/')
        const templateResponse = await fetch(templateUrl)
        if (!templateResponse.ok) {
            return next(createError(500, "Failed to fetch template"))
        }
        const templateBuffer = await templateResponse.arrayBuffer()

        // Write template to temp file
        const templateExt = path.extname(template.file.secure_url).toLowerCase()
        const tempTemplatePath = path.join('uploads', `temp-template-${Date.now()}${templateExt}`)
        await fs.writeFile(tempTemplatePath, Buffer.from(templateBuffer))

        const certData = {
            learnerName: certificate.user?.name || "Learner",
            courseName: certificate.course?.title || "Course",
            completionDate: new Date(certificate.issuedAt).toLocaleDateString(),
            certificateId: certificate.certificateId
        }

        // Generate PDF certificate for email
        const certificatePath = await generateCertificatePdf({
            templatePath: tempTemplatePath,
            templateExt,
            fields: template.fields,
            data: certData
        })

        // Read the generated certificate PDF
        const certificateBuffer = await fs.readFile(certificatePath)

        // Create email content
        const subject = `Your Course Completion Certificate - ${certificate.course.title}`
        const message = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                <h2 style="color: #2563eb;">Congratulations! 🎉</h2>
                <p>Dear ${certificate.user.name},</p>
                <p>Congratulations on completing the course <strong>${certificate.course.title}</strong>!</p>
                <p>Your certificate of completion is attached to this email.</p>
                <p>Certificate ID: ${certificate.certificateId}</p>
                <p>Issued Date: ${new Date(certificate.issuedAt).toLocaleDateString()}</p>
                <p style="margin-top: 20px;">Thank you for learning with us!</p>
            </div>
        `

        // Send email with PDF attachment
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.GMAIL_ID,
                pass: process.env.APP_PASSWORD
            }
        })

        await transporter.sendMail({
            from: process.env.GMAIL_ID,
            to: certificate.user.email,
            subject: subject,
            html: message,
            attachments: [{
                filename: `certificate-${certificate.certificateId}.pdf`,
                content: certificateBuffer,
                contentType: 'application/pdf'
            }]
        })

        // Clean up temp files
        await fs.rm(tempTemplatePath)
        await fs.rm(certificatePath)

        res.status(200).json({
            success: true,
            message: "Certificate sent to your email successfully"
        })
    } catch (error) {
        console.error("Email Certificate Error:", error)
        return next(createError(500, error.message || "Failed to send certificate email"))
    }
}

// ========== AUTO-GENERATE CERTIFICATE ON COURSE COMPLETION ==========
export const generateCertificateOnCompletion = async(req, res, next) => {
    try {
        const { courseId } = req.params
        const userId = req.user.id

        // Check if certificate already exists
        const existingCert = await Certificate.findOne({ course: courseId, user: userId })
        if (existingCert) {
            return res.status(200).json({
                success: true,
                message: "Certificate already issued",
                certificate: existingCert
            })
        }

        // Get course and user details
        const course = await mongoose.model("Course").findById(courseId)
        const user = await mongoose.model("User").findById(userId)

        if (!course || !user) {
            return next(createError(404, "Course or user not found"))
        }

        // Check if user has completed the course (you may need to adjust this based on your progress logic)
        const progress = await mongoose.model("Progress").findOne({ user: userId, course: courseId })
        if (!progress || progress.completedLectures < progress.totalLectures) {
            return next(createError(400, "Course not completed yet"))
        }

        // Get active template
        const template = await CertificateTemplate.findOne({ isActive: true })
        if (!template) {
            return next(createError(400, "No active certificate template found"))
        }

        // Generate unique certificate ID
        const certificateId = `CERT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

        // Create certificate record
        const certificate = await Certificate.create({
            certificateId,
            user: userId,
            course: courseId,
            template: template._id,
            file: template.file,
            issuedAt: new Date()
        })

        await certificate.populate("user", "name email")
        await certificate.populate("course", "title")

        res.status(201).json({
            success: true,
            message: "Certificate generated successfully",
            certificate
        })
    } catch (error) {
        return next(createError(500, error.message))
    }
}
