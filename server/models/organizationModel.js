import mongoose from "mongoose";

const organizationSchema = new mongoose.Schema({
    organizationName: {
        type: String,
        default: "My Organization"
    },
    logo: {
        public_id: String,
        secure_url: String
    },
    favicon: {
        public_id: String,
        secure_url: String
    },
    theme: {
        primaryColor: {
            type: String,
            default: "#3b82f6"
        },
        secondaryColor: {
            type: String,
            default: "#10b981"
        },
        accentColor: {
            type: String,
            default: "#f59e0b"
        },
        darkMode: {
            type: Boolean,
            default: true
        }
    },
    branding: {
        companyTagline: {
            type: String,
            default: "Empowering Learning"
        },
        footerText: {
            type: String,
            default: "© 2024 All rights reserved"
        },
        contactEmail: {
            type: String,
            default: ""
        },
        contactPhone: {
            type: String,
            default: ""
        },
        address: {
            type: String,
            default: ""
        },
        websiteUrl: {
            type: String,
            default: ""
        },
        socialLinks: {
            facebook: String,
            twitter: String,
            linkedin: String,
            instagram: String
        }
    },
    policies: {
        privacyPolicy: {
            type: String,
            default: ""
        },
        termsOfService: {
            type: String,
            default: ""
        },
        refundPolicy: {
            type: String,
            default: ""
        },
        courseCompletionCriteria: {
            type: String,
            enum: ["all_lectures", "percentage", "quiz_pass"],
            default: "all_lectures"
        },
        completionPercentage: {
            type: Number,
            default: 100
        },
        certificateValidity: {
            type: Number,
            default: 0 // 0 = lifetime
        },
        enrollmentValidity: {
            type: Number,
            default: 0 // 0 = lifetime in days
        },
        allowCertificateDownload: {
            type: Boolean,
            default: true
        },
        requireApprovalForCourses: {
            type: Boolean,
            default: false
        }
    },
    contactInfo: {
        supportEmail: {
            type: String,
            default: ""
        },
        supportPhone: {
            type: String,
            default: ""
        },
        businessHours: {
            type: String,
            default: "Mon-Fri 9AM-5PM"
        }
    }
}, {
    timestamps: true
});

const Organization = mongoose.model("Organization", organizationSchema);

export default Organization;