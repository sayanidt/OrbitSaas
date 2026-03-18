import Task from '../models/Task.js';
import Project from '../models/Project.js';
import { emitWebhook } from '../utils/webhookEmitter.js';
import { dispatchNotification } from './notificationController.js';

export const getTasksByProject = async (req, res) => {
    try {
        const tasks = await Task.find({ 
            projectId: req.params.projectId, 
            tenantId: req.user.tenantId,
            parentTaskId: null // Top-level tasks by default (Asana view)
        })
        .populate('assignedTo createdBy collaborators', 'name email')
        .populate('dependentOnTasks blockingTasks', 'title status')
        .populate('comments.createdBy', 'name');
        
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getMyTasks = async (req, res) => {
    try {
        const query = {
            assignedTo: req.user._id,
            tenantId: req.user.tenantId
        };

        // Filter by completion if requested
        if (req.query.status) {
            query.status = req.query.status;
        } else if (req.query.completed === 'true') {
             query.status = 'Done';
        } else if (req.query.completed === 'false') {
             query.status = { $ne: 'Done' };
        }

        const tasks = await Task.find(query)
            .populate('projectId', 'name')
            .populate('assignedTo createdBy collaborators', 'name email')
            .sort({ dueDate: 1, createdAt: -1 });

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const logTaskTime = async (req, res) => {
    try {
        const { minutes, description } = req.body;
        if (!minutes || minutes <= 0) return res.status(400).json({ message: 'Valid minutes required' });

        const task = await Task.findOne({ _id: req.params.id, tenantId: req.user.tenantId });
        if (!task) return res.status(404).json({ message: 'Task not found' });

        task.timeTracking.logs.push({
            userId: req.user._id,
            minutes,
            description
        });
        task.timeTracking.loggedMinutes += Number(minutes);
        
        await task.save();
        
        const populatedTask = await Task.findById(task._id).populate('timeTracking.logs.userId assignedTo createdBy', 'name email');
        res.json(populatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getSubtasks = async (req, res) => {
    try {
        const subtasks = await Task.find({
            parentTaskId: req.params.id,
            tenantId: req.user.tenantId
        })
        .populate('assignedTo createdBy collaborators', 'name email')
        .populate('dependentOnTasks blockingTasks', 'title status')
        .populate('comments.createdBy', 'name');

        res.json(subtasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createTask = async (req, res) => {
    try {
        const project = await Project.findOne({ _id: req.params.projectId, tenantId: req.user.tenantId });
        if (!project) return res.status(404).json({ message: 'Project not found' });

        const taskData = {
            ...req.body,
            projectId: req.params.projectId,
            tenantId: req.user.tenantId,
            createdBy: req.user._id,
            completedAt: req.body.status === 'Done' ? new Date() : null
        };

        const task = new Task(taskData);
        const createdTask = await task.save();

        if (req.body.dependentOnTasks && req.body.dependentOnTasks.length > 0) {
            await Task.updateMany(
                { _id: { $in: req.body.dependentOnTasks } },
                { $push: { blockingTasks: createdTask._id } }
            );
        }

        const populatedTask = await Task.findById(createdTask._id)
            .populate('assignedTo createdBy collaborators', 'name email');
        
        emitWebhook(req.user.tenantId, 'task.created', populatedTask);
        
        if (populatedTask.assignedTo) {
            await dispatchNotification(
                req.user.tenantId, 
                populatedTask.assignedTo._id, 
                'Task Assigned', 
                `You've been assigned a new task: "${populatedTask.title}"`, 
                ['in-app', 'email']
            );
        }
        
        res.status(201).json(populatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateTask = async (req, res) => {
    try {
        const updates = { ...req.body };
        
        if (updates.status === 'Done') {
            updates.completedAt = new Date();
        } else if (updates.status && updates.status !== 'Done') {
            updates.completedAt = null;
        }

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, tenantId: req.user.tenantId },
            updates,
            { new: true }
        )
        .populate('assignedTo createdBy collaborators', 'name email')
        .populate('dependentOnTasks blockingTasks', 'title status')
        .populate('comments.createdBy', 'name');

        if (!task) return res.status(404).json({ message: 'Task not found' });

        if (updates.status === 'Done' && task.blockingTasks?.length > 0) {
            // Notify blocked tasks that dependency is resolved (Asana unblock feature)
            task.blockingTasks.forEach(blockedTask => {
               // Pseudo logic: Dispatch notification to the assignee of `blockedTask` that their task is unblocked.
            });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const addComment = async (req, res) => {
    try {
        const { text } = req.body;
        const task = await Task.findOne({ _id: req.params.id, tenantId: req.user.tenantId });
        if (!task) return res.status(404).json({ message: 'Task not found' });

        task.comments.push({ text, createdBy: req.user._id });
        await task.save();

        const updatedTask = await Task.findById(task._id).populate('assignedTo createdBy', 'name email').populate('comments.createdBy', 'name');
        // Simple notification concept can be triggered here
        res.status(201).json(updatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteTask = async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({ _id: req.params.id, tenantId: req.user.tenantId });
        if (!task) return res.status(404).json({ message: 'Task not found' });
        res.json({ message: 'Task removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
