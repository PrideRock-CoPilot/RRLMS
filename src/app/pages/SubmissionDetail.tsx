import { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  Clock, 
  FileText, 
  Upload, 
  Download,
  Edit,
  Trash2,
  Plus,
  MessageSquare,
  User,
  Calendar,
  AlertCircle,
  GitBranch,
  Send,
  ChevronRight,
  CheckCheck,
  Play,
  Pause
} from 'lucide-react';

type WorkflowState = 
  | 'ANALYST_PRODUCTION' 
  | 'MANAGER_REVIEW' 
  | 'COMPLIANCE_REVIEW' 
  | 'FINAL_APPROVAL' 
  | 'SUBMITTED' 
  | 'REJECTED';

type Task = {
  id: string;
  task_name: string;
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  assignee: string;
  due_date: string;
  created_at: string;
  completed_at: string | null;
  description: string;
};

type Artifact = {
  id: string;
  artifact_name: string;
  artifact_url: string;
  artifact_type: 'REPORT_PACKAGE' | 'SUPPORTING_DOC' | 'APPROVAL_EVIDENCE' | 'CORRESPONDENCE';
  version: string;
  uploaded_by: string;
  uploaded_at: string;
  file_size: string;
  status: 'Active' | 'Archived';
};

type ApprovalStep = {
  step_order: number;
  step_name: string;
  approver_name: string;
  approver_role: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  approved_at: string | null;
  comments: string;
};

type Comment = {
  id: string;
  author: string;
  author_role: string;
  content: string;
  created_at: string;
};

type ActivityLog = {
  id: string;
  action: string;
  actor: string;
  timestamp: string;
  details: string;
};

export function SubmissionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Mock submission data
  const [submission] = useState({
    id: id || 'SUB-2026-001',
    report_id: 'RPT-001',
    report_name: 'Monthly Enrollment Report',
    payor: 'Medicaid',
    state: 'MN',
    lob: 'Individual',
    period_start: '2026-02-01',
    period_end: '2026-02-28',
    due_date: '2026-03-15',
    submission_date: '2026-03-12',
    report_format: 'Excel',
    layout_version: 'v2.1.0',
    workflow_state: 'MANAGER_REVIEW' as WorkflowState,
    created_by: 'Mike Chen',
    created_at: '2026-03-01 09:00:00',
  });

  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 'TASK-001',
      task_name: 'Data Extraction and Validation',
      status: 'COMPLETED',
      assignee: 'Mike Chen',
      due_date: '2026-03-05',
      created_at: '2026-03-01 09:00:00',
      completed_at: '2026-03-04 16:30:00',
      description: 'Extract enrollment data from warehouse and validate against business rules',
    },
    {
      id: 'TASK-002',
      task_name: 'Report Generation',
      status: 'COMPLETED',
      assignee: 'Mike Chen',
      due_date: '2026-03-08',
      created_at: '2026-03-04 16:30:00',
      completed_at: '2026-03-07 14:15:00',
      description: 'Generate final report package in required format',
    },
    {
      id: 'TASK-003',
      task_name: 'Manager Review',
      status: 'IN_PROGRESS',
      assignee: 'Sarah Johnson',
      due_date: '2026-03-12',
      created_at: '2026-03-07 14:15:00',
      completed_at: null,
      description: 'Review report for accuracy and completeness',
    },
    {
      id: 'TASK-004',
      task_name: 'Compliance Review',
      status: 'TODO',
      assignee: 'Emily Davis',
      due_date: '2026-03-14',
      created_at: '2026-03-07 14:15:00',
      completed_at: null,
      description: 'Verify compliance with regulatory requirements',
    },
  ]);

  const [artifacts, setArtifacts] = useState<Artifact[]>([
    {
      id: 'ART-001',
      artifact_name: 'Monthly_Enrollment_Report_Feb2026.xlsx',
      artifact_url: 'https://storage.example.com/reports/monthly_enrollment_feb2026.xlsx',
      artifact_type: 'REPORT_PACKAGE',
      version: 'v1.0',
      uploaded_by: 'Mike Chen',
      uploaded_at: '2026-03-07 14:15:00',
      file_size: '2.4 MB',
      status: 'Active',
    },
    {
      id: 'ART-002',
      artifact_name: 'Data_Validation_Report.pdf',
      artifact_url: 'https://storage.example.com/reports/validation_report.pdf',
      artifact_type: 'SUPPORTING_DOC',
      version: 'v1.0',
      uploaded_by: 'Mike Chen',
      uploaded_at: '2026-03-04 16:45:00',
      file_size: '856 KB',
      status: 'Active',
    },
  ]);

  const [approvalSteps, setApprovalSteps] = useState<ApprovalStep[]>([
    {
      step_order: 1,
      step_name: 'Analyst Review',
      approver_name: 'Mike Chen',
      approver_role: 'Analyst',
      status: 'Approved',
      approved_at: '2026-03-07 14:15:00',
      comments: 'Data validated and report generated successfully',
    },
    {
      step_order: 2,
      step_name: 'Manager Approval',
      approver_name: 'Sarah Johnson',
      approver_role: 'Manager',
      status: 'Pending',
      approved_at: null,
      comments: '',
    },
    {
      step_order: 3,
      step_name: 'Compliance Review',
      approver_name: 'Emily Davis',
      approver_role: 'Compliance Officer',
      status: 'Pending',
      approved_at: null,
      comments: '',
    },
  ]);

  const [comments, setComments] = useState<Comment[]>([
    {
      id: 'CMT-001',
      author: 'Mike Chen',
      author_role: 'Analyst',
      content: 'Report package completed. All data validation checks passed. Ready for manager review.',
      created_at: '2026-03-07 14:20:00',
    },
    {
      id: 'CMT-002',
      author: 'Sarah Johnson',
      author_role: 'Manager',
      content: 'Reviewing the report. Will provide feedback by EOD.',
      created_at: '2026-03-10 09:30:00',
    },
  ]);

  const [activityLog] = useState<ActivityLog[]>([
    {
      id: 'ACT-001',
      action: 'Submission Created',
      actor: 'Mike Chen',
      timestamp: '2026-03-01 09:00:00',
      details: 'Initial submission created for Feb 2026 reporting period',
    },
    {
      id: 'ACT-002',
      action: 'Task Completed',
      actor: 'Mike Chen',
      timestamp: '2026-03-04 16:30:00',
      details: 'Completed: Data Extraction and Validation',
    },
    {
      id: 'ACT-003',
      action: 'Task Completed',
      actor: 'Mike Chen',
      timestamp: '2026-03-07 14:15:00',
      details: 'Completed: Report Generation',
    },
    {
      id: 'ACT-004',
      action: 'Artifact Uploaded',
      actor: 'Mike Chen',
      timestamp: '2026-03-07 14:15:00',
      details: 'Uploaded: Monthly_Enrollment_Report_Feb2026.xlsx',
    },
    {
      id: 'ACT-005',
      action: 'Approval Step Completed',
      actor: 'Mike Chen',
      timestamp: '2026-03-07 14:15:00',
      details: 'Approved: Analyst Review',
    },
    {
      id: 'ACT-006',
      action: 'Workflow Advanced',
      actor: 'System',
      timestamp: '2026-03-07 14:15:00',
      details: 'Workflow state changed to MANAGER_REVIEW',
    },
  ]);

  // Modal states
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showArtifactModal, setShowArtifactModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [selectedApprovalStep, setSelectedApprovalStep] = useState<ApprovalStep | null>(null);
  const [newComment, setNewComment] = useState('');

  // Form states
  const [taskFormData, setTaskFormData] = useState({
    task_name: '',
    assignee: 'Mike Chen',
    due_date: new Date().toISOString().split('T')[0],
    description: '',
  });

  const [artifactFormData, setArtifactFormData] = useState({
    artifact_name: '',
    artifact_url: '',
    artifact_type: 'REPORT_PACKAGE' as Artifact['artifact_type'],
  });

  const [approvalFormData, setApprovalFormData] = useState({
    decision: 'Approved' as 'Approved' | 'Rejected',
    comments: '',
  });

  const currentUser = 'Sarah Johnson';
  const currentUserRole = 'Manager';

  // Handlers
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const newTask: Task = {
      id: `TASK-${String(tasks.length + 1).padStart(3, '0')}`,
      task_name: taskFormData.task_name,
      status: 'TODO',
      assignee: taskFormData.assignee,
      due_date: taskFormData.due_date,
      created_at: new Date().toISOString(),
      completed_at: null,
      description: taskFormData.description,
    };
    setTasks([...tasks, newTask]);
    setShowTaskModal(false);
    setTaskFormData({
      task_name: '',
      assignee: 'Mike Chen',
      due_date: new Date().toISOString().split('T')[0],
      description: '',
    });
  };

  const handleUpdateTaskStatus = (taskId: string, newStatus: Task['status']) => {
    setTasks(tasks.map(task => 
      task.id === taskId 
        ? { 
            ...task, 
            status: newStatus,
            completed_at: newStatus === 'COMPLETED' ? new Date().toISOString() : null
          } 
        : task
    ));
  };

  const handleAddArtifact = (e: React.FormEvent) => {
    e.preventDefault();
    const newArtifact: Artifact = {
      id: `ART-${String(artifacts.length + 1).padStart(3, '0')}`,
      artifact_name: artifactFormData.artifact_name,
      artifact_url: artifactFormData.artifact_url,
      artifact_type: artifactFormData.artifact_type,
      version: 'v1.0',
      uploaded_by: currentUser,
      uploaded_at: new Date().toISOString(),
      file_size: '1.2 MB',
      status: 'Active',
    };
    setArtifacts([...artifacts, newArtifact]);
    setShowArtifactModal(false);
    setArtifactFormData({
      artifact_name: '',
      artifact_url: '',
      artifact_type: 'REPORT_PACKAGE',
    });
  };

  const handleDeleteArtifact = (artifactId: string) => {
    if (window.confirm('Are you sure you want to delete this artifact?')) {
      setArtifacts(artifacts.filter(a => a.id !== artifactId));
    }
  };

  const handleApprovalAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApprovalStep) return;

    setApprovalSteps(approvalSteps.map(step =>
      step.step_order === selectedApprovalStep.step_order
        ? {
            ...step,
            status: approvalFormData.decision,
            approved_at: new Date().toISOString(),
            comments: approvalFormData.comments,
          }
        : step
    ));

    setShowApprovalModal(false);
    setSelectedApprovalStep(null);
    setApprovalFormData({ decision: 'Approved', comments: '' });
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: `CMT-${String(comments.length + 1).padStart(3, '0')}`,
      author: currentUser,
      author_role: currentUserRole,
      content: newComment,
      created_at: new Date().toISOString(),
    };
    setComments([...comments, comment]);
    setNewComment('');
  };

  const getWorkflowStateColor = (state: WorkflowState) => {
    switch (state) {
      case 'ANALYST_PRODUCTION':
        return 'bg-blue-100 text-blue-800';
      case 'MANAGER_REVIEW':
        return 'bg-purple-100 text-purple-800';
      case 'COMPLIANCE_REVIEW':
        return 'bg-yellow-100 text-yellow-800';
      case 'FINAL_APPROVAL':
        return 'bg-orange-100 text-orange-800';
      case 'SUBMITTED':
        return 'bg-green-100 text-green-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTaskStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'IN_PROGRESS':
        return 'bg-blue-100 text-blue-800';
      case 'TODO':
        return 'bg-gray-100 text-gray-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTaskStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'COMPLETED':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'IN_PROGRESS':
        return <Play className="w-4 h-4 text-blue-600" />;
      case 'TODO':
        return <Clock className="w-4 h-4 text-gray-600" />;
      case 'CANCELLED':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="p-6 bg-[#e8f5f0] min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/submission-queue')}
          className="mb-4 flex items-center gap-2 text-gray-600 hover:text-gray-800"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Submission Queue
        </button>
        
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{submission.id}</h1>
            <p className="text-lg text-gray-700">{submission.report_name}</p>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
              <span>{submission.payor} • {submission.state} • {submission.lob}</span>
              <span>Period: {submission.period_start} to {submission.period_end}</span>
              <span>Layout: <span className="font-mono font-semibold text-purple-700">{submission.layout_version}</span></span>
            </div>
          </div>
          <div className="text-right">
            <div className={`inline-block px-4 py-2 rounded-lg text-sm font-semibold ${getWorkflowStateColor(submission.workflow_state)}`}>
              {submission.workflow_state.replace(/_/g, ' ')}
            </div>
            <div className="text-sm text-gray-600 mt-2">
              Due: {submission.due_date}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-3 gap-6">
        {/* Left Column - 2/3 width */}
        <div className="col-span-2 space-y-6">
          {/* Approval Workflow */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-[#2d8b5f]" />
              Approval Workflow
            </h2>
            <div className="space-y-3">
              {approvalSteps.map((step, index) => (
                <div key={step.step_order} className="flex items-start gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full font-semibold ${
                      step.status === 'Approved' 
                        ? 'bg-green-600 text-white' 
                        : step.status === 'Rejected'
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-300 text-gray-700'
                    }`}>
                      {step.status === 'Approved' ? (
                        <CheckCircle className="w-5 h-5" />
                      ) : step.status === 'Rejected' ? (
                        <XCircle className="w-5 h-5" />
                      ) : (
                        step.step_order
                      )}
                    </div>
                    {index < approvalSteps.length - 1 && (
                      <div className={`w-0.5 h-12 ${step.status === 'Approved' ? 'bg-green-600' : 'bg-gray-300'}`} />
                    )}
                  </div>
                  <div className="flex-1 pb-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-800">{step.step_name}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {step.approver_name} • {step.approver_role}
                        </p>
                        {step.approved_at && (
                          <p className="text-xs text-gray-500 mt-1">
                            {step.status === 'Approved' ? 'Approved' : 'Rejected'} on {step.approved_at}
                          </p>
                        )}
                        {step.comments && (
                          <p className="text-sm text-gray-700 mt-2 bg-gray-50 p-3 rounded border-l-4 border-[#2d8b5f]">
                            {step.comments}
                          </p>
                        )}
                      </div>
                      {step.status === 'Pending' && step.approver_name === currentUser && (
                        <button
                          onClick={() => {
                            setSelectedApprovalStep(step);
                            setShowApprovalModal(true);
                          }}
                          className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] text-sm font-medium"
                        >
                          Review
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tasks */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <CheckCheck className="w-5 h-5 text-[#2d8b5f]" />
                Tasks
              </h2>
              <button
                onClick={() => setShowTaskModal(true)}
                className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2 text-sm"
              >
                <Plus className="w-4 h-4" />
                Add Task
              </button>
            </div>
            <div className="space-y-3">
              {tasks.map((task) => (
                <div key={task.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="mt-1">
                        {getTaskStatusIcon(task.status)}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{task.task_name}</h3>
                        <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {task.assignee}
                          </span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Due: {task.due_date}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getTaskStatusColor(task.status)}`}>
                        {task.status.replace('_', ' ')}
                      </span>
                      {task.status !== 'COMPLETED' && task.status !== 'CANCELLED' && (
                        <select
                          value={task.status}
                          onChange={(e) => handleUpdateTaskStatus(task.id, e.target.value as Task['status'])}
                          className="text-xs border border-gray-300 rounded px-2 py-1"
                        >
                          <option value="TODO">To Do</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="COMPLETED">Completed</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Artifacts */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#2d8b5f]" />
                Artifacts
              </h2>
              <button
                onClick={() => setShowArtifactModal(true)}
                className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] flex items-center gap-2 text-sm"
              >
                <Upload className="w-4 h-4" />
                Upload Artifact
              </button>
            </div>
            <div className="space-y-3">
              {artifacts.map((artifact) => (
                <div key={artifact.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <h3 className="font-semibold text-gray-800">{artifact.artifact_name}</h3>
                        <span className="px-2 py-0.5 bg-purple-100 text-purple-800 text-xs font-semibold rounded">
                          {artifact.version}
                        </span>
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                          {artifact.artifact_type.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>{artifact.file_size}</span>
                        <span>Uploaded by {artifact.uploaded_by}</span>
                        <span>{artifact.uploaded_at}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => window.open(artifact.artifact_url, '_blank')}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteArtifact(artifact.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - 1/3 width */}
        <div className="space-y-6">
          {/* Comments */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#2d8b5f]" />
              Comments
            </h2>
            
            {/* Add Comment Form */}
            <form onSubmit={handleAddComment} className="mb-4">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f] text-sm"
              />
              <button
                type="submit"
                className="mt-2 px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f] text-sm flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                Post Comment
              </button>
            </form>

            {/* Comments List */}
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {comments.map((comment) => (
                <div key={comment.id} className="border-l-4 border-[#2d8b5f] bg-gray-50 p-3 rounded">
                  <div className="flex items-center gap-2 mb-1">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="font-semibold text-sm text-gray-800">{comment.author}</span>
                    <span className="text-xs text-gray-500">• {comment.author_role}</span>
                  </div>
                  <p className="text-sm text-gray-700 mb-1">{comment.content}</p>
                  <p className="text-xs text-gray-500">{comment.created_at}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Timeline */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#2d8b5f]" />
              Activity Timeline
            </h2>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {activityLog.map((activity) => (
                <div key={activity.id} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 bg-[#2d8b5f] rounded-full mt-2" />
                    <div className="w-0.5 h-full bg-gray-200 mt-1" />
                  </div>
                  <div className="flex-1 pb-4">
                    <p className="font-semibold text-sm text-gray-800">{activity.action}</p>
                    <p className="text-xs text-gray-600 mt-1">{activity.details}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {activity.actor} • {activity.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">Add New Task</h2>
              <button onClick={() => setShowTaskModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleAddTask} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Task Name *
                  </label>
                  <input
                    type="text"
                    value={taskFormData.task_name}
                    onChange={(e) => setTaskFormData({ ...taskFormData, task_name: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Assignee *
                    </label>
                    <select
                      value={taskFormData.assignee}
                      onChange={(e) => setTaskFormData({ ...taskFormData, assignee: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    >
                      <option value="Mike Chen">Mike Chen</option>
                      <option value="Sarah Johnson">Sarah Johnson</option>
                      <option value="Emily Davis">Emily Davis</option>
                      <option value="John Smith">John Smith</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Due Date *
                    </label>
                    <input
                      type="date"
                      value={taskFormData.due_date}
                      onChange={(e) => setTaskFormData({ ...taskFormData, due_date: e.target.value })}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={taskFormData.description}
                    onChange={(e) => setTaskFormData({ ...taskFormData, description: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowTaskModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f]"
                >
                  Add Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Artifact Modal */}
      {showArtifactModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">Upload Artifact</h2>
              <button onClick={() => setShowArtifactModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleAddArtifact} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Artifact Name *
                  </label>
                  <input
                    type="text"
                    value={artifactFormData.artifact_name}
                    onChange={(e) => setArtifactFormData({ ...artifactFormData, artifact_name: e.target.value })}
                    required
                    placeholder="Monthly_Report_Feb2026.xlsx"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Artifact URL / Path *
                  </label>
                  <input
                    type="text"
                    value={artifactFormData.artifact_url}
                    onChange={(e) => setArtifactFormData({ ...artifactFormData, artifact_url: e.target.value })}
                    required
                    placeholder="https://storage.example.com/file.xlsx"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Artifact Type *
                  </label>
                  <select
                    value={artifactFormData.artifact_type}
                    onChange={(e) => setArtifactFormData({ ...artifactFormData, artifact_type: e.target.value as Artifact['artifact_type'] })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  >
                    <option value="REPORT_PACKAGE">Report Package</option>
                    <option value="SUPPORTING_DOC">Supporting Document</option>
                    <option value="APPROVAL_EVIDENCE">Approval Evidence</option>
                    <option value="CORRESPONDENCE">Correspondence</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowArtifactModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#2d8b5f] text-white rounded-md hover:bg-[#3d9b6f]"
                >
                  Upload Artifact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Approval Modal */}
      {showApprovalModal && selectedApprovalStep && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full">
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">Approval Decision</h2>
              <button onClick={() => setShowApprovalModal(false)} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleApprovalAction} className="p-6">
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-gray-800 mb-2">{selectedApprovalStep.step_name}</h3>
                <p className="text-sm text-gray-600">
                  You are reviewing this submission as <strong>{selectedApprovalStep.approver_role}</strong>
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Decision *
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="decision"
                        value="Approved"
                        checked={approvalFormData.decision === 'Approved'}
                        onChange={(e) => setApprovalFormData({ ...approvalFormData, decision: e.target.value as 'Approved' | 'Rejected' })}
                        className="text-green-600 focus:ring-green-500"
                      />
                      <span className="flex items-center gap-1 text-green-700 font-medium">
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="decision"
                        value="Rejected"
                        checked={approvalFormData.decision === 'Rejected'}
                        onChange={(e) => setApprovalFormData({ ...approvalFormData, decision: e.target.value as 'Approved' | 'Rejected' })}
                        className="text-red-600 focus:ring-red-500"
                      />
                      <span className="flex items-center gap-1 text-red-700 font-medium">
                        <XCircle className="w-4 h-4" />
                        Reject
                      </span>
                    </label>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Comments {approvalFormData.decision === 'Rejected' && '*'}
                  </label>
                  <textarea
                    value={approvalFormData.comments}
                    onChange={(e) => setApprovalFormData({ ...approvalFormData, comments: e.target.value })}
                    required={approvalFormData.decision === 'Rejected'}
                    rows={4}
                    placeholder={approvalFormData.decision === 'Rejected' ? 'Please provide a reason for rejection...' : 'Add optional comments...'}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2d8b5f] focus:border-[#2d8b5f]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowApprovalModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-6 py-2 text-white rounded-md ${
                    approvalFormData.decision === 'Approved'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  Submit {approvalFormData.decision}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
