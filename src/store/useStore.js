import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateId, simulateAIProcessing } from '../utils/helpers';

const defaultDepartments = [
  { id: 'dept-eng', name: 'Engineering', color: '#3b82f6', description: 'Engineering and technical documents', aiGuide: 'Documents related to engineering designs, technical specifications, CAD drawings, and technical reports.' },
  { id: 'dept-prod', name: 'Production', color: '#f59e0b', description: 'Production and manufacturing documents', aiGuide: 'Documents related to manufacturing processes, production schedules, work orders, and quality control.' },
  { id: 'dept-sales', name: 'Sales', color: '#10b981', description: 'Sales and business development documents', aiGuide: 'Sales proposals, quotations, contracts, client communications, and business development materials.' },
  { id: 'dept-qa', name: 'Quality Assurance', color: '#8b5cf6', description: 'QA and compliance documents', aiGuide: 'Inspection forms, test reports, compliance certifications, ISO documents, and audit reports.' },
  { id: 'dept-inv', name: 'Inventory', color: '#f97316', description: 'Inventory and stock management', aiGuide: 'Stock records, inventory reports, goods received notes, and warehouse management documents.' },
  { id: 'dept-proc', name: 'Procurement', color: '#06b6d4', description: 'Procurement and purchasing documents', aiGuide: 'Purchase orders, supplier contracts, vendor evaluations, and procurement policies.' },
  { id: 'dept-log', name: 'Logistic', color: '#84cc16', description: 'Logistics and supply chain documents', aiGuide: 'Shipping documents, delivery orders, logistics plans, and supply chain reports.' },
  { id: 'dept-pm', name: 'Project Management', color: '#ec4899', description: 'Project management documents', aiGuide: 'Project plans, Gantt charts, project status reports, meeting minutes, and project deliverables.' },
  { id: 'dept-it', name: 'IT', color: '#6366f1', description: 'Information technology documents', aiGuide: 'IT policies, system documentation, software manuals, network diagrams, and IT reports.' },
  { id: 'dept-hr', name: 'HR', color: '#14b8a6', description: 'Human resources documents', aiGuide: 'Employment contracts, HR policies, training materials, performance reviews, and employee records.' },
  { id: 'dept-fac', name: 'Facilities Management', color: '#a78bfa', description: 'Facilities and maintenance documents', aiGuide: 'Maintenance schedules, facility inspection reports, building permits, and asset management documents.' },
  { id: 'dept-legal', name: 'Legal', color: '#f43f5e', description: 'Legal and compliance documents', aiGuide: 'Legal contracts, agreements, compliance documents, regulatory filings, and corporate governance materials.' },
];

const defaultProjects = [
  { id: 'proj-shell', name: 'Shell', color: '#f59e0b', description: 'Shell Oil & Gas Project', aiGuide: 'Documents related to Shell project including contracts, technical specs, and reports.' },
  { id: 'proj-caltex', name: 'Caltex', color: '#ef4444', description: 'Caltex Energy Project', aiGuide: 'Documents related to Caltex project including site documents, safety reports, and engineering drawings.' },
  { id: 'proj-bhp', name: 'BHP', color: '#3b82f6', description: 'BHP Mining Project', aiGuide: 'Documents related to BHP project including mining plans, environmental reports, and operational docs.' },
  { id: 'proj-internal', name: 'Internal', color: '#6366f1', description: 'Internal company documents', aiGuide: 'Internal company policies, procedures, and administrative documents.' },
];

const defaultDocTypes = [
  { id: 'dt-drawing', name: 'Drawings', color: '#3b82f6', description: 'Technical and engineering drawings', aiGuide: 'CAD files, technical drawings, blueprints, schematics, and engineering diagrams.' },
  { id: 'dt-sop', name: 'SOP', color: '#8b5cf6', description: 'Standard Operating Procedures', aiGuide: 'Standard operating procedures, work instructions, process guides, and operational manuals.' },
  { id: 'dt-manual', name: 'Manual', color: '#06b6d4', description: 'User and technical manuals', aiGuide: 'Equipment manuals, user guides, technical handbooks, and instruction documents.' },
  { id: 'dt-inspection', name: 'Inspection Form', color: '#f59e0b', description: 'Inspection and checklist forms', aiGuide: 'Inspection checklists, audit forms, quality check sheets, and verification forms.' },
  { id: 'dt-contract', name: 'Contract', color: '#ef4444', description: 'Legal contracts and agreements', aiGuide: 'Service contracts, supply agreements, NDA documents, and legal binding agreements.' },
  { id: 'dt-cert', name: 'Certificates', color: '#10b981', description: 'Certifications and compliance docs', aiGuide: 'ISO certificates, calibration certificates, compliance certificates, and training certificates.' },
  { id: 'dt-policy', name: 'Policy', color: '#f97316', description: 'Company policies and procedures', aiGuide: 'Company policies, HR policies, IT policies, and corporate governance documents.' },
  { id: 'dt-quote', name: 'Quotations', color: '#84cc16', description: 'Price quotes and proposals', aiGuide: 'Price quotations, cost estimates, budget proposals, and financial offers.' },
  { id: 'dt-so', name: 'Sales Order', color: '#ec4899', description: 'Sales orders and purchase orders', aiGuide: 'Sales orders, purchase orders, work orders, and procurement orders.' },
  { id: 'dt-grn', name: 'GRN', color: '#14b8a6', description: 'Goods Received Notes', aiGuide: 'Goods received notes, delivery confirmations, receiving reports, and stock intake documents.' },
];

const defaultTags = [
  { id: 'tag-urgent', name: 'Urgent', color: '#ef4444' },
  { id: 'tag-reviewed', name: 'Reviewed', color: '#10b981' },
  { id: 'tag-archived', name: 'Archived', color: '#6b7280' },
  { id: 'tag-confidential', name: 'Confidential', color: '#8b5cf6' },
  { id: 'tag-draft', name: 'Draft', color: '#f59e0b' },
  { id: 'tag-final', name: 'Final', color: '#3b82f6' },
];

const sampleUsers = [
  { id: 'user-admin', name: 'Master Admin', email: 'admin@company.com', role: 'master_admin', department: 'IT', supervisor: null, avatar: null, remark: 'System administrator', active: true },
  { id: 'user-ua', name: 'User Admin', email: 'useradmin@company.com', role: 'user_admin', department: 'HR', supervisor: 'user-mgr1', avatar: null, remark: 'User administrator', active: true },
  { id: 'user-mgr1', name: 'John Manager', email: 'john.manager@company.com', role: 'manager', department: 'Engineering', supervisor: null, avatar: null, remark: 'Engineering Manager', active: true },
  { id: 'user-mgr2', name: 'Sarah Lead', email: 'sarah.lead@company.com', role: 'manager', department: 'Quality Assurance', supervisor: null, avatar: null, remark: 'QA Manager', active: true },
  { id: 'user-staff1', name: 'Alice Wong', email: 'alice.wong@company.com', role: 'staff', department: 'Engineering', supervisor: 'user-mgr1', avatar: null, remark: '', active: true },
  { id: 'user-staff2', name: 'Bob Chen', email: 'bob.chen@company.com', role: 'staff', department: 'Quality Assurance', supervisor: 'user-mgr2', avatar: null, remark: '', active: true },
];

const sampleDocuments = [
  {
    id: 'doc-001', title: 'Shell Project P&ID Diagram Rev3', fileName: 'Shell-Eng-Drawing-PID_Diagram.pdf',
    originalName: 'pid_diagram_rev3.pdf', fileType: 'application/pdf', fileSize: 2847293,
    department: 'Engineering', project: 'Shell', docType: 'Drawings', status: 'approved',
    tags: ['Final', 'Reviewed'], summary: 'Process and Instrumentation Diagram for Shell offshore platform, revision 3 including updated valve specifications.',
    uploadedBy: 'user-staff1', uploadedAt: '2024-12-15T10:30:00Z', updatedAt: '2024-12-16T14:20:00Z',
    approvedBy: 'user-mgr1', version: '3.0', comments: [], url: null,
  },
  {
    id: 'doc-002', title: 'Caltex Site Safety Inspection Form Q4 2024', fileName: 'Caltex-QA-InspectionForm-Site_Safety_Q4.pdf',
    originalName: 'safety_inspection_q4.pdf', fileType: 'application/pdf', fileSize: 1234567,
    department: 'Quality Assurance', project: 'Caltex', docType: 'Inspection Form', status: 'pending',
    tags: ['Urgent'], summary: 'Quarterly safety inspection form for Caltex refinery site Q4 2024. Covers all safety checkpoints and compliance requirements.',
    uploadedBy: 'user-staff2', uploadedAt: '2024-12-18T09:15:00Z', updatedAt: '2024-12-18T09:15:00Z',
    approvedBy: null, version: '1.0', comments: [], url: null,
  },
  {
    id: 'doc-003', title: 'BHP Mining Equipment SOP', fileName: 'BHP-Prod-SOP-Mining_Equipment_Operations.pdf',
    originalName: 'equipment_sop.pdf', fileType: 'application/pdf', fileSize: 3456789,
    department: 'Production', project: 'BHP', docType: 'SOP', status: 'approved',
    tags: ['Final'], summary: 'Standard operating procedures for heavy mining equipment including excavators, dump trucks, and drill rigs at BHP mining site.',
    uploadedBy: 'user-staff1', uploadedAt: '2024-12-10T11:00:00Z', updatedAt: '2024-12-12T16:30:00Z',
    approvedBy: 'user-mgr1', version: '2.1', comments: [], url: null,
  },
  {
    id: 'doc-004', title: 'IT Security Policy 2024', fileName: 'Internal-IT-Policy-IT_Security_Policy_2024.pdf',
    originalName: 'it_security_policy.pdf', fileType: 'application/pdf', fileSize: 987654,
    department: 'IT', project: 'Internal', docType: 'Policy', status: 'approved',
    tags: ['Confidential', 'Final'], summary: 'Comprehensive IT security policy covering data protection, access control, and cybersecurity protocols for 2024.',
    uploadedBy: 'user-ua', uploadedAt: '2024-12-01T08:00:00Z', updatedAt: '2024-12-05T10:00:00Z',
    approvedBy: 'user-mgr1', version: '1.0', comments: [], url: null,
  },
  {
    id: 'doc-005', title: 'Shell Contract Amendment No.5', fileName: 'Shell-Legal-Contract-Shell_Contract_Amendment_5.pdf',
    originalName: 'contract_amendment_5.pdf', fileType: 'application/pdf', fileSize: 756432,
    department: 'Legal', project: 'Shell', docType: 'Contract', status: 'draft',
    tags: ['Confidential', 'Draft'], summary: 'Amendment number 5 to the main Shell service contract covering updated payment terms and scope extension.',
    uploadedBy: 'user-ua', uploadedAt: '2024-12-19T14:00:00Z', updatedAt: '2024-12-19T14:00:00Z',
    approvedBy: null, version: '0.1', comments: [], url: null,
  },
  {
    id: 'doc-006', title: 'BHP ISO 9001 Certificate 2024', fileName: 'BHP-QA-Certificates-ISO_9001_2024.pdf',
    originalName: 'iso9001_cert.pdf', fileType: 'application/pdf', fileSize: 432100,
    department: 'Quality Assurance', project: 'BHP', docType: 'Certificates', status: 'approved',
    tags: ['Final', 'Reviewed'], summary: 'ISO 9001:2015 Quality Management System certification for BHP mining operations, valid through December 2025.',
    uploadedBy: 'user-staff2', uploadedAt: '2024-11-20T10:00:00Z', updatedAt: '2024-11-22T09:00:00Z',
    approvedBy: 'user-mgr2', version: '1.0', comments: [], url: null,
  },
  {
    id: 'doc-007', title: 'Caltex Quotation for Maintenance Services', fileName: 'Caltex-Proc-Quotations-Maintenance_Services_Quote.pdf',
    originalName: 'maintenance_quote.pdf', fileType: 'application/pdf', fileSize: 654321,
    department: 'Procurement', project: 'Caltex', docType: 'Quotations', status: 'rejected',
    tags: ['Draft'], summary: 'Quotation for annual maintenance services at Caltex refinery including preventive maintenance and emergency response.',
    uploadedBy: 'user-staff1', uploadedAt: '2024-12-05T13:00:00Z', updatedAt: '2024-12-07T11:30:00Z',
    approvedBy: null, version: '1.0', comments: [], url: null,
  },
];

const sampleAuditLogs = [
  { id: 'log-001', action: 'UPLOAD', documentId: 'doc-001', documentTitle: 'Shell Project P&ID Diagram Rev3', userId: 'user-staff1', userName: 'Alice Wong', timestamp: '2024-12-15T10:30:00Z', details: 'Document uploaded and AI processing completed' },
  { id: 'log-002', action: 'STATUS_CHANGE', documentId: 'doc-001', documentTitle: 'Shell Project P&ID Diagram Rev3', userId: 'user-mgr1', userName: 'John Manager', timestamp: '2024-12-16T14:20:00Z', details: 'Status changed from Pending to Approved' },
  { id: 'log-003', action: 'UPLOAD', documentId: 'doc-002', documentTitle: 'Caltex Site Safety Inspection Form Q4 2024', userId: 'user-staff2', userName: 'Bob Chen', timestamp: '2024-12-18T09:15:00Z', details: 'Document uploaded and submitted for approval' },
  { id: 'log-004', action: 'UPLOAD', documentId: 'doc-003', documentTitle: 'BHP Mining Equipment SOP', userId: 'user-staff1', userName: 'Alice Wong', timestamp: '2024-12-10T11:00:00Z', details: 'Document uploaded and AI processing completed' },
  { id: 'log-005', action: 'STATUS_CHANGE', documentId: 'doc-007', documentTitle: 'Caltex Quotation for Maintenance Services', userId: 'user-mgr1', userName: 'John Manager', timestamp: '2024-12-07T11:30:00Z', details: 'Status changed to Rejected - Budget exceeds approved limit' },
  { id: 'log-006', action: 'LOGIN', documentId: null, documentTitle: null, userId: 'user-admin', userName: 'Master Admin', timestamp: '2024-12-20T08:00:00Z', details: 'User logged into the system' },
];

const useStore = create(
  persist(
    (set, get) => ({
      // Auth
      currentUser: null,
      users: sampleUsers,

      // Theme
      theme: 'light',

      // Documents
      documents: sampleDocuments,
      uploadQueue: [],

      // Masters
      departments: defaultDepartments,
      projects: defaultProjects,
      docTypes: defaultDocTypes,
      tags: defaultTags,

      // Audit
      auditLogs: sampleAuditLogs,

      // Settings
      settings: {
        companyName: 'Acme Corporation',
        companyAddress: '123 Business Park, Kuala Lumpur, Malaysia',
        companyEmail: 'info@acmecorp.com',
        appName: 'AI DMS',
        appIcon: null,
        maxFileSize: 50,
        allowedExtensions: ['.pdf', '.docx', '.doc', '.pptx', '.xlsx', '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.tiff'],
        namingFormat: 'Format as [Project]-[Department]-[Document Type], file title name.',
      },

      // UI State
      sidebarOpen: true,
      uploadModalOpen: false,
      globalSearchQuery: '',

      // Actions
      setCurrentUser: (user) => set({ currentUser: user }),
      logout: () => set({ currentUser: null }),

      setTheme: (theme) => {
        set({ theme });
        if (theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      },

      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setUploadModalOpen: (open) => set({ uploadModalOpen: open }),
      setGlobalSearchQuery: (q) => set({ globalSearchQuery: q }),

      // Document actions
      addDocument: (doc) => {
        const newDoc = { ...doc, id: generateId('doc'), uploadedAt: new Date().toISOString(), updatedAt: new Date().toISOString(), comments: [] };
        set((state) => ({ documents: [newDoc, ...state.documents] }));
        get().addAuditLog({ action: 'UPLOAD', documentId: newDoc.id, documentTitle: newDoc.title, details: 'Document uploaded and AI processing initiated' });
        return newDoc;
      },

      updateDocument: (id, updates) => {
        set((state) => ({
          documents: state.documents.map(d => d.id === id ? { ...d, ...updates, updatedAt: new Date().toISOString() } : d),
        }));
      },

      deleteDocument: (id) => {
        const doc = get().documents.find(d => d.id === id);
        if (doc) get().addAuditLog({ action: 'DELETE', documentId: id, documentTitle: doc.title, details: 'Document permanently deleted' });
        set((state) => ({ documents: state.documents.filter(d => d.id !== id) }));
      },

      changeDocumentStatus: (id, newStatus, reason = '') => {
        const doc = get().documents.find(d => d.id === id);
        const currentUser = get().currentUser;
        if (doc) {
          get().updateDocument(id, { status: newStatus, approvedBy: newStatus === 'approved' ? currentUser?.id : null });
          get().addAuditLog({
            action: 'STATUS_CHANGE', documentId: id, documentTitle: doc.title,
            details: `Status changed from ${doc.status} to ${newStatus}${reason ? ': ' + reason : ''}`,
          });
        }
      },

      addComment: (docId, content) => {
        const currentUser = get().currentUser;
        const comment = {
          id: generateId('cmt'), content, userId: currentUser?.id, userName: currentUser?.name,
          timestamp: new Date().toISOString(), mentions: [],
        };
        set((state) => ({
          documents: state.documents.map(d =>
            d.id === docId ? { ...d, comments: [...(d.comments || []), comment] } : d
          ),
        }));
      },

      // Upload queue
      addToUploadQueue: (item) => set((state) => ({ uploadQueue: [...state.uploadQueue, item] })),
      updateUploadItem: (id, updates) => set((state) => ({
        uploadQueue: state.uploadQueue.map(i => i.id === id ? { ...i, ...updates } : i),
      })),
      removeFromUploadQueue: (id) => set((state) => ({
        uploadQueue: state.uploadQueue.filter(i => i.id !== id),
      })),
      clearCompletedUploads: () => set((state) => ({
        uploadQueue: state.uploadQueue.filter(i => i.status !== 'complete' && i.status !== 'error'),
      })),

      // User management
      addUser: (user) => {
        const newUser = { ...user, id: generateId('user'), active: true };
        set((state) => ({ users: [...state.users, newUser] }));
        get().addAuditLog({ action: 'USER_CREATE', documentId: null, documentTitle: null, details: `User created: ${newUser.name} (${newUser.email})` });
      },
      updateUser: (id, updates) => set((state) => ({ users: state.users.map(u => u.id === id ? { ...u, ...updates } : u) })),
      deleteUser: (id) => {
        const user = get().users.find(u => u.id === id);
        set((state) => ({ users: state.users.filter(u => u.id !== id) }));
        if (user) get().addAuditLog({ action: 'USER_DELETE', documentId: null, documentTitle: null, details: `User deleted: ${user.name}` });
      },

      // Master data management
      addDepartment: (dept) => set((state) => ({ departments: [...state.departments, { ...dept, id: generateId('dept') }] })),
      updateDepartment: (id, updates) => set((state) => ({ departments: state.departments.map(d => d.id === id ? { ...d, ...updates } : d) })),
      deleteDepartment: (id) => set((state) => ({ departments: state.departments.filter(d => d.id !== id) })),

      addProject: (proj) => set((state) => ({ projects: [...state.projects, { ...proj, id: generateId('proj') }] })),
      updateProject: (id, updates) => set((state) => ({ projects: state.projects.map(p => p.id === id ? { ...p, ...updates } : p) })),
      deleteProject: (id) => set((state) => ({ projects: state.projects.filter(p => p.id !== id) })),

      addDocType: (dt) => set((state) => ({ docTypes: [...state.docTypes, { ...dt, id: generateId('dt') }] })),
      updateDocType: (id, updates) => set((state) => ({ docTypes: state.docTypes.map(t => t.id === id ? { ...t, ...updates } : t) })),
      deleteDocType: (id) => set((state) => ({ docTypes: state.docTypes.filter(t => t.id !== id) })),

      addTag: (tag) => set((state) => ({ tags: [...state.tags, { ...tag, id: generateId('tag') }] })),
      updateTag: (id, updates) => set((state) => ({ tags: state.tags.map(t => t.id === id ? { ...t, ...updates } : t) })),
      deleteTag: (id) => set((state) => ({ tags: state.tags.filter(t => t.id !== id) })),

      // Settings
      updateSettings: (updates) => set((state) => ({ settings: { ...state.settings, ...updates } })),

      // Audit logs
      addAuditLog: (log) => {
        const currentUser = get().currentUser;
        const newLog = {
          id: generateId('log'),
          ...log,
          userId: log.userId || currentUser?.id,
          userName: log.userName || currentUser?.name || 'System',
          timestamp: new Date().toISOString(),
        };
        set((state) => ({ auditLogs: [newLog, ...state.auditLogs] }));
      },

      // Profile update
      updateCurrentUserProfile: (updates) => {
        const currentUser = get().currentUser;
        if (currentUser) {
          const updated = { ...currentUser, ...updates };
          set({ currentUser: updated });
          set((state) => ({ users: state.users.map(u => u.id === currentUser.id ? updated : u) }));
        }
      },
    }),
    {
      name: 'ai-dms-store',
      partialize: (state) => ({
        currentUser: state.currentUser,
        theme: state.theme,
        documents: state.documents,
        departments: state.departments,
        projects: state.projects,
        docTypes: state.docTypes,
        tags: state.tags,
        users: state.users,
        settings: state.settings,
        auditLogs: state.auditLogs,
      }),
    }
  )
);

export default useStore;
