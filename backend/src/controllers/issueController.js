const Issue = require('../models/Issue');

exports.createIssue = async (req, res, next) => {
  try {
    req.body.user_id = req.user.id;
    
    // Automatically set ward_no to user's ward_no if not provided
    if (!req.body.ward_no) {
      req.body.ward_no = req.user.ward_no;
    }

    const issue = await Issue.create(req.body);

    res.status(201).json({ success: true, data: issue });
  } catch (error) {
    next(error);
  }
};

exports.getIssues = async (req, res, next) => {
  try {
    let query;

    // If user is admin, they can see all issues or filter by ward_no
    if (req.user.role === 'sevasetu_admin') {
      if (req.query.ward_no) {
        query = Issue.find({ ward_no: req.query.ward_no });
      } else {
        query = Issue.find();
      }
    } else {
      // Normal users and ward admins can only see issues in their ward
      query = Issue.find({ ward_no: req.user.ward_no });
    }

    const issues = await query.populate('user_id', 'name phone address').sort('-created_at');

    res.status(200).json({ success: true, count: issues.length, data: issues });
  } catch (error) {
    next(error);
  }
};

exports.updateIssueStatus = async (req, res, next) => {
  try {
    let issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({ success: false, error: 'Issue not found' });
    }

    if (req.user.role === 'ward_admin' && issue.ward_no !== req.user.ward_no) {
      return res.status(403).json({ success: false, error: 'Not authorized to update issues in this ward' });
    }

    const updates = { status: req.body.status };
    if (req.body.status === 'Resolved') {
      updates.resolved_at = Date.now();
    }

    issue = await Issue.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: issue });
  } catch (error) {
    next(error);
  }
};

exports.getDashboardStats = async (req, res, next) => {
  try {
    let issues;
    if (req.user.role === 'ward_admin') {
      issues = await Issue.find({ ward_no: req.user.ward_no });
    } else if (req.user.role === 'sevasetu_admin') {
      issues = await Issue.find();
    } else {
      issues = await Issue.find();
    }
    
    const issuesList = issues || [];
    
    const stats = {
      total: issuesList.length,
      pending: issuesList.filter(i => i && i.status === 'Pending').length,
      inProgress: issuesList.filter(i => i && i.status === 'In Progress').length,
      resolved: issuesList.filter(i => i && i.status === 'Resolved').length
    };
    
    res.status(200).json({ success: true, data: stats });
  } catch(error) {
    console.error('getDashboardStats Error:', error);
    next(error);
  }
}

exports.getWardPerformance = async (req, res, next) => {
  try {
    const ward_no = req.user.ward_no;
    
    // Fetch resolved issues for this ward, sorted by resolution date
    const resolvedIssues = await Issue.find({ ward_no: ward_no, status: 'Resolved' })
      .sort('resolved_at')
      .limit(15); 
      
    if (!resolvedIssues || resolvedIssues.length === 0) {
      return res.status(200).json({ success: true, averageDays: 0, data: [] });
    }

    let totalDays = 0;
    const graphData = resolvedIssues.map((issue, index) => {
      const created = new Date(issue.created_at);
      const resolved = new Date(issue.resolved_at);
      const diffTime = Math.abs(resolved - created);
      const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24))); // Minimum 1 day for visualization
      
      totalDays += diffDays;
      
      const shortDesc = issue.description.length > 12 ? issue.description.substring(0, 12) + '...' : issue.description;
      
      return {
        name: `Issue ${index + 1}`,
        desc: shortDesc,
        timeTaken: diffDays
      };
    });

    const averageDays = Math.round(totalDays / resolvedIssues.length);

    res.status(200).json({ success: true, averageDays, data: graphData });
  } catch (error) {
    console.error('getWardPerformance Error:', error);
    next(error);
  }
};
