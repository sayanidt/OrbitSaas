import Project from '../models/Project.js';
import { logActivity } from './activityLogController.js';
import { emitWebhook } from '../utils/webhookEmitter.js';

export const getProjectById = async (req, res) => {
    try {
        const project = await Project.findOne({ 
            _id: req.params.id, 
            tenantId: req.user.role?.name === 'Super Admin' ? (req.query.tenantId || req.user.tenantId) : req.user.tenantId 
        }).populate('createdBy members', 'name email');
        
        if (!project) return res.status(404).json({ message: 'Project not found' });
        
        // If private, ensure the user is a member, creator, or Super Admin
        if (project.isPrivate && req.user.role?.name !== 'Super Admin' && String(project.createdBy._id) !== String(req.user._id)) {
            const isMember = project.members.some(m => String(m._id) === String(req.user._id));
            if (!isMember) return res.status(403).json({ message: 'This project is private' });
        }

        res.json(project);
    } catch (error) {
        res.status(500).json({ message: 'Server error retrieving project' });
    }
};

export const updateProject = async (req, res) => {
    try {
        const updates = { ...req.body };
        const project = await Project.findOneAndUpdate(
            { _id: req.params.id, tenantId: req.user.tenantId },
            updates,
            { new: true }
        ).populate('createdBy members', 'name email');
        
        if (!project) return res.status(404).json({ message: 'Project not found' });
        
        await logActivity(req.user.tenantId, req.user._id, 'UPDATE_PROJECT', 'Projects', `Project ${project.name} updated`, req.ip);
        res.json(project);
    } catch (error) {
        res.status(500).json({ message: 'Server error updating project' });
    }
};

export const addProjectStatusUpdate = async (req, res) => {
    try {
        const { text, statusColor } = req.body;
        if (!text) return res.status(400).json({ message: 'Update text is required' });

        const project = await Project.findOne({ _id: req.params.id, tenantId: req.user.tenantId });
        if (!project) return res.status(404).json({ message: 'Project not found' });

        // Ensure user has access if private
        if (project.isPrivate && req.user.role?.name !== 'Super Admin' && String(project.createdBy) !== String(req.user._id)) {
            const isMember = project.members.some(m => String(m) === String(req.user._id));
            if (!isMember) return res.status(403).json({ message: 'Access denied' });
        }

        project.statusUpdates.push({
            text,
            author: req.user._id,
            statusColor: statusColor || 'On Track'
        });

        // Optionally update the overall project status based on this update
        if (statusColor === 'Complete') {
             project.status = 'Completed';
        }

        await project.save();

        const populatedProject = await Project.findById(project._id)
            .populate('createdBy members statusUpdates.author', 'name email');

        await logActivity(req.user.tenantId, req.user._id, 'PROJECT_STATUS_UPDATE', 'Projects', `Status update added to ${project.name}`, req.ip);

        res.status(201).json(populatedProject.statusUpdates[populatedProject.statusUpdates.length - 1]);
    } catch (error) {
        res.status(500).json({ message: 'Server error adding status update' });
    }
};

/**
 * @desc    Get all projects for a tenant
 * @route   GET /api/projects
 * @access  Private
 */
export const getProjects = async (req, res) => {
    try {
        let query = {};
        
        if (req.user.role?.name !== 'Super Admin') {
            query.tenantId = req.user.tenantId;
        } else if (req.query.tenantId) {
            query.tenantId = req.query.tenantId;
        }

        let projects = await Project.find(query)
            .populate('createdBy members', 'name email');

        // Filter out private projects the user isn't part of
        if (req.user.role?.name !== 'Super Admin') {
            projects = projects.filter(p => !p.isPrivate || String(p.createdBy._id) === String(req.user._id) || p.members.some(m => String(m._id) === String(req.user._id)));
        }
            
        res.json(projects);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error retrieving projects' });
    }
};

/**
 * @desc    Create a new project
 * @route   POST /api/projects
 * @access  Private
 */
export const createProject = async (req, res) => {
    try {
        const { name, description, status, dueDate } = req.body;
        
        let tenantId = req.user.tenantId;
        if (req.user.role?.name === 'Super Admin' && req.body.tenantId) {
            tenantId = req.body.tenantId;
        }

        if (!tenantId) {
             return res.status(400).json({ message: 'Tenant ID required' });
        }

        const projectData = {
            ...req.body,
            tenantId,
            createdBy: req.user._id
        };

        const project = await Project.create(projectData);

        // Track Activity
        await logActivity(tenantId, req.user._id, 'CREATE_PROJECT', 'Projects', `Project ${req.body.name} created`, req.ip);

        res.status(201).json(project);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error creating project' });
    }
};

/**
 * @desc    Delete a project
 * @route   DELETE /api/projects/:id
 * @access  Private (Admin / Project Owner)
 */
export const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);
        
        if (!project) return res.status(404).json({ message: 'Project not found' });
        
        if (req.user.role?.name !== 'Super Admin' && String(project.tenantId) !== String(req.user.tenantId)) {
             return res.status(403).json({ message: 'Access denied' });
        }

        await Project.findByIdAndDelete(req.params.id);

        // Track Activity
        await logActivity(project.tenantId, req.user._id, 'DELETE_PROJECT', 'Projects', `Project ${project.name} deleted`, req.ip);

        res.json({ message: 'Project removed' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error deleting project' });
    }
};
