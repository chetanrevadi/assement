"""
Pre-defined form templates seeded into the database on startup.
"""

TEMPLATES = [
    {
        "name": "Job Application Form",
        "description": "Comprehensive job application with personal info, experience, skills, and references.",
        "category": "HR",
        "schema": {
            "form_name": "Job Application Form",
            "description": "Apply for a position at our organization.",
            "version": "1.0",
            "sections": [
                {
                    "id": "personal_info",
                    "title": "Personal Information",
                    "fields": [
                        {"id": "first_name", "label": "First Name", "type": "text", "internal_name": "first_name", "required": True, "placeholder": "e.g., John", "validation": {"min_length": 2, "max_length": 50}},
                        {"id": "last_name", "label": "Last Name", "type": "text", "internal_name": "last_name", "required": True, "placeholder": "e.g., Doe", "validation": {"min_length": 2, "max_length": 50}},
                        {"id": "email", "label": "Email Address", "type": "email", "internal_name": "email", "required": True, "placeholder": "john.doe@email.com"},
                        {"id": "phone", "label": "Phone Number", "type": "phone", "internal_name": "phone", "required": True, "placeholder": "+1 (555) 000-0000"},
                        {"id": "date_of_birth", "label": "Date of Birth", "type": "date", "internal_name": "date_of_birth", "required": False},
                    ],
                },
                {
                    "id": "professional_info",
                    "title": "Professional Information",
                    "fields": [
                        {"id": "position", "label": "Position Applied For", "type": "text", "internal_name": "position", "required": True, "placeholder": "e.g., Software Engineer"},
                        {"id": "experience_years", "label": "Years of Experience", "type": "number", "internal_name": "experience_years", "required": True, "validation": {"min_value": 0, "max_value": 50}},
                        {"id": "current_salary", "label": "Current Salary", "type": "currency", "internal_name": "current_salary", "required": False, "placeholder": "e.g., 80000"},
                        {"id": "expected_salary", "label": "Expected Salary", "type": "currency", "internal_name": "expected_salary", "required": True, "placeholder": "e.g., 100000"},
                        {"id": "notice_period", "label": "Notice Period", "type": "dropdown", "internal_name": "notice_period", "required": True, "validation": {"options": ["Immediate", "2 weeks", "1 month", "2 months", "3 months"]}},
                        {"id": "linkedin_url", "label": "LinkedIn Profile", "type": "url", "internal_name": "linkedin_url", "required": False, "placeholder": "https://linkedin.com/in/yourprofile"},
                        {"id": "github_url", "label": "GitHub Profile", "type": "url", "internal_name": "github_url", "required": False, "placeholder": "https://github.com/yourusername"},
                    ],
                },
                {
                    "id": "documents",
                    "title": "Documents",
                    "fields": [
                        {"id": "resume", "label": "Resume / CV", "type": "file", "internal_name": "resume", "required": True, "description": "Upload your resume in PDF format"},
                        {"id": "cover_letter", "label": "Cover Letter", "type": "file", "internal_name": "cover_letter", "required": False},
                    ],
                },
            ],
        },
    },
    {
        "name": "Medical Intake Form",
        "description": "Patient intake form for medical facilities with health history and insurance details.",
        "category": "Healthcare",
        "schema": {
            "form_name": "Medical Intake Form",
            "description": "Please complete this form before your appointment.",
            "version": "1.0",
            "sections": [
                {
                    "id": "patient_info",
                    "title": "Patient Information",
                    "fields": [
                        {"id": "full_name", "label": "Full Name", "type": "text", "internal_name": "full_name", "required": True, "placeholder": "e.g., Jane Smith"},
                        {"id": "date_of_birth", "label": "Date of Birth", "type": "date", "internal_name": "date_of_birth", "required": True},
                        {"id": "gender", "label": "Gender", "type": "dropdown", "internal_name": "gender", "required": True, "validation": {"options": ["Male", "Female", "Non-binary", "Prefer not to say"]}},
                        {"id": "email", "label": "Email Address", "type": "email", "internal_name": "email", "required": True},
                        {"id": "phone", "label": "Phone Number", "type": "phone", "internal_name": "phone", "required": True},
                        {"id": "emergency_contact", "label": "Emergency Contact Name", "type": "text", "internal_name": "emergency_contact", "required": True},
                        {"id": "emergency_phone", "label": "Emergency Contact Phone", "type": "phone", "internal_name": "emergency_phone", "required": True},
                    ],
                },
                {
                    "id": "insurance",
                    "title": "Insurance Information",
                    "fields": [
                        {"id": "insurance_provider", "label": "Insurance Provider", "type": "text", "internal_name": "insurance_provider", "required": False},
                        {"id": "policy_number", "label": "Policy Number", "type": "text", "internal_name": "policy_number", "required": False},
                        {"id": "group_number", "label": "Group Number", "type": "text", "internal_name": "group_number", "required": False},
                    ],
                },
                {
                    "id": "health_history",
                    "title": "Health History",
                    "fields": [
                        {"id": "allergies", "label": "Known Allergies", "type": "textarea", "internal_name": "allergies", "required": False, "placeholder": "List any known allergies"},
                        {"id": "current_medications", "label": "Current Medications", "type": "textarea", "internal_name": "current_medications", "required": False},
                        {"id": "chief_complaint", "label": "Reason for Visit", "type": "textarea", "internal_name": "chief_complaint", "required": True},
                    ],
                },
            ],
        },
    },
    {
        "name": "Invoice Form",
        "description": "Standard invoice form for billing clients for products or services.",
        "category": "Finance",
        "schema": {
            "form_name": "Invoice Form",
            "description": "Submit invoice details for payment processing.",
            "version": "1.0",
            "sections": [
                {
                    "id": "vendor_info",
                    "title": "Vendor Information",
                    "fields": [
                        {"id": "company_name", "label": "Company Name", "type": "text", "internal_name": "company_name", "required": True},
                        {"id": "contact_name", "label": "Contact Name", "type": "text", "internal_name": "contact_name", "required": True},
                        {"id": "email", "label": "Email Address", "type": "email", "internal_name": "email", "required": True},
                        {"id": "tax_id", "label": "Tax ID / EIN", "type": "text", "internal_name": "tax_id", "required": True},
                    ],
                },
                {
                    "id": "invoice_details",
                    "title": "Invoice Details",
                    "fields": [
                        {"id": "invoice_number", "label": "Invoice Number", "type": "text", "internal_name": "invoice_number", "required": True},
                        {"id": "invoice_date", "label": "Invoice Date", "type": "date", "internal_name": "invoice_date", "required": True},
                        {"id": "due_date", "label": "Due Date", "type": "date", "internal_name": "due_date", "required": True},
                        {"id": "amount", "label": "Amount", "type": "currency", "internal_name": "amount", "required": True, "validation": {"min_value": 0}},
                        {"id": "description", "label": "Description of Services", "type": "textarea", "internal_name": "description", "required": True},
                    ],
                },
            ],
        },
    },
    {
        "name": "Vendor Registration Form",
        "description": "Register as an approved vendor with business details and compliance information.",
        "category": "Procurement",
        "schema": {
            "form_name": "Vendor Registration Form",
            "description": "Complete this form to register as an approved vendor.",
            "version": "1.0",
            "sections": [
                {
                    "id": "business_info",
                    "title": "Business Information",
                    "fields": [
                        {"id": "business_name", "label": "Business Name", "type": "text", "internal_name": "business_name", "required": True},
                        {"id": "business_type", "label": "Business Type", "type": "dropdown", "internal_name": "business_type", "required": True, "validation": {"options": ["Sole Proprietor", "LLC", "Corporation", "Partnership", "Non-Profit"]}},
                        {"id": "years_in_business", "label": "Years in Business", "type": "number", "internal_name": "years_in_business", "required": True, "validation": {"min_value": 0}},
                        {"id": "tax_id", "label": "Tax ID / EIN", "type": "text", "internal_name": "tax_id", "required": True},
                        {"id": "website", "label": "Company Website", "type": "url", "internal_name": "website", "required": False},
                    ],
                },
                {
                    "id": "contact_info",
                    "title": "Contact Information",
                    "fields": [
                        {"id": "contact_name", "label": "Primary Contact Name", "type": "text", "internal_name": "contact_name", "required": True},
                        {"id": "email", "label": "Email Address", "type": "email", "internal_name": "email", "required": True},
                        {"id": "phone", "label": "Phone Number", "type": "phone", "internal_name": "phone", "required": True},
                        {"id": "address", "label": "Business Address", "type": "textarea", "internal_name": "address", "required": True},
                    ],
                },
            ],
        },
    },
    {
        "name": "Customer Onboarding Form",
        "description": "Collect key information from new customers to set up their accounts.",
        "category": "Sales",
        "schema": {
            "form_name": "Customer Onboarding Form",
            "description": "Welcome! Please complete this form to get started.",
            "version": "1.0",
            "sections": [
                {
                    "id": "account_info",
                    "title": "Account Information",
                    "fields": [
                        {"id": "company_name", "label": "Company Name", "type": "text", "internal_name": "company_name", "required": True},
                        {"id": "industry", "label": "Industry", "type": "dropdown", "internal_name": "industry", "required": True, "validation": {"options": ["Technology", "Healthcare", "Finance", "Retail", "Manufacturing", "Education", "Other"]}},
                        {"id": "company_size", "label": "Company Size", "type": "dropdown", "internal_name": "company_size", "required": True, "validation": {"options": ["1-10", "11-50", "51-200", "201-1000", "1000+"]}},
                        {"id": "website", "label": "Company Website", "type": "url", "internal_name": "website", "required": False},
                    ],
                },
                {
                    "id": "contact_info",
                    "title": "Primary Contact",
                    "fields": [
                        {"id": "full_name", "label": "Full Name", "type": "text", "internal_name": "full_name", "required": True},
                        {"id": "email", "label": "Work Email", "type": "email", "internal_name": "email", "required": True},
                        {"id": "phone", "label": "Phone Number", "type": "phone", "internal_name": "phone", "required": False},
                        {"id": "role", "label": "Your Role", "type": "text", "internal_name": "role", "required": True, "placeholder": "e.g., CTO, Product Manager"},
                    ],
                },
                {
                    "id": "preferences",
                    "title": "Preferences",
                    "fields": [
                        {"id": "how_heard", "label": "How did you hear about us?", "type": "dropdown", "internal_name": "how_heard", "required": False, "validation": {"options": ["Google Search", "LinkedIn", "Referral", "Conference", "Blog/Article", "Other"]}},
                        {"id": "use_case", "label": "Primary Use Case", "type": "textarea", "internal_name": "use_case", "required": True, "placeholder": "Describe how you plan to use our platform"},
                    ],
                },
            ],
        },
    },
    {
        "name": "Employee Onboarding Form",
        "description": "Collect all necessary information from new employees joining the organization.",
        "category": "HR",
        "schema": {
            "form_name": "Employee Onboarding Form",
            "description": "Welcome to the team! Please complete this form before your start date.",
            "version": "1.0",
            "sections": [
                {
                    "id": "personal_info",
                    "title": "Personal Information",
                    "fields": [
                        {"id": "first_name", "label": "First Name", "type": "text", "internal_name": "first_name", "required": True},
                        {"id": "last_name", "label": "Last Name", "type": "text", "internal_name": "last_name", "required": True},
                        {"id": "email", "label": "Personal Email", "type": "email", "internal_name": "email", "required": True},
                        {"id": "phone", "label": "Phone Number", "type": "phone", "internal_name": "phone", "required": True},
                        {"id": "date_of_birth", "label": "Date of Birth", "type": "date", "internal_name": "date_of_birth", "required": True},
                        {"id": "address", "label": "Home Address", "type": "textarea", "internal_name": "address", "required": True},
                    ],
                },
                {
                    "id": "employment_info",
                    "title": "Employment Details",
                    "fields": [
                        {"id": "department", "label": "Department", "type": "dropdown", "internal_name": "department", "required": True, "validation": {"options": ["Engineering", "Design", "Marketing", "Sales", "Finance", "HR", "Operations"]}},
                        {"id": "manager_name", "label": "Manager Name", "type": "text", "internal_name": "manager_name", "required": True},
                        {"id": "start_date", "label": "Start Date", "type": "date", "internal_name": "start_date", "required": True},
                        {"id": "work_mode", "label": "Work Mode", "type": "dropdown", "internal_name": "work_mode", "required": True, "validation": {"options": ["Remote", "On-site", "Hybrid"]}},
                        {"id": "equipment_needs", "label": "Equipment Needs", "type": "textarea", "internal_name": "equipment_needs", "required": False, "placeholder": "e.g., Laptop preference, monitors, etc."},
                    ],
                },
                {
                    "id": "banking",
                    "title": "Banking & Tax",
                    "fields": [
                        {"id": "bank_name", "label": "Bank Name", "type": "text", "internal_name": "bank_name", "required": True},
                        {"id": "account_number", "label": "Account Number", "type": "text", "internal_name": "account_number", "required": True},
                        {"id": "routing_number", "label": "Routing Number", "type": "text", "internal_name": "routing_number", "required": True},
                        {"id": "tax_form", "label": "W-4 / Tax Form", "type": "file", "internal_name": "tax_form", "required": True},
                    ],
                },
            ],
        },
    },
]
